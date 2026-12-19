// 任務：夜雨寄物所 v5 驗收 ｜ Codex ｜ 2026-12-20 ｜ v5.0.0
// Run with node --test tests/rule-shop.test.cjs from the repository root.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('games/rule-shop/index.html','utf8');
function script(id){return html.split('<script id="'+id+'"')[1].split('</script>')[0].replace(/^[^>]*>/,'')}
const api=Function('document',script('engine')+'\nreturn {transact,loadSave,decode,settle,SAVE,BAK,judge,data,bag,stock,preview,view,capacity,add,takeRoute,newGame}')({getElementById:id=>({textContent:script(id)})});
const {SAVE,BAK,judge,data,stock,bag}=api;
function runner(raw){
 const store=new Map(raw?[[SAVE,raw]]:[]);
 const db={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 let s=api.loadSave(db,314159);
 const go=(a,v)=>s=api.transact(db,s,a,v);
 const cards=(...arr)=>arr.forEach(act=>go('play',{act}));
 const reload=()=>s=api.loadSave(db,1);
 const get=()=>s;
 const saved=()=>db.getItem(SAVE);
 return {db,go,cards,reload,get,saved};
}
function night1(r,kind='visit',goods=''){
 const {go,cards,get}=r;
 go('open');assert.equal(get().cash,100);
 if(goods==='salt')go('hint',0);
 go('deal',goods==='salt'?'0':'pass');
 if(goods==='cell')go('buy','cell');
 go('dusk');
 if(kind==='sale')go('reserve','inv_1');
 go('route',kind);
 if(kind==='sale'){
  assert.equal(stock(get(),'sold_pending').length,1);
  assert.throws(()=>go('pack','inv_1'));go('search');
 }
 go('start');cards('hit','seal','hit');go('start');
 if(kind==='visit'){cards('hit','seal','hit','hit');go('start')}
 cards('hit','hit','seal','hit');
 assert.equal(get().step,'won');go('endnight');
 return get();
}
test('零升級、零消耗、零拼句、零招牌通關。相同三群存檔分別三步和兩步',()=>{
 const r=runner();night1(r);r.go('dawn');r.go('dusk');r.go('route','skip');r.go('start');
 const split=r.saved();
 for(const seq of [['hit','hit','hit'],['lure','hit']]){
  const {go,cards,get}=runner(split);cards(...seq);
  assert.equal(get().fight.start,3);assert.equal(get().fight.turn,seq.length);assert.equal(get().step,'won');
  go('endnight');go('ring');go('report');assert.equal(get().level,1);assert.equal(get().step,'report');
  assert.deepEqual(get().items.map(x=>x.defId),['plate']);
 }
});
test('收購、搜刮、進貨、升級與攜帶；隔日與章末入帳防重',()=>{
 const r=runner(),{go,get,reload}=r;
 const s=night1(r,'sale','salt');assert.equal(s.cash,370);assert.equal(s.rep,6);assert.equal(s.report.length,6);
 const raw=r.saved();reload();api.settle(get());assert.equal(JSON.stringify(get()),raw);
 go('dawn');assert.equal(get().energy,3);go('upgrade');assert.equal(get().energy,4);
 go('grow','1');assert.equal(api.capacity(get()),5);assert.equal(get().items[0].defId,'tape');
 go('dusk');go('reserve','inv_2');go('route','sale');
 assert.equal(get().pending.rank,0);go('start');r.cards('lure','hit');go('endnight');go('ring');go('report');
 assert.equal(get().forced,true);assert.equal(get().journal.length,2);assert.match(get().report[4],/後續/);
});
test('嚴重失敗強制事件先行，侵蝕 4 變四群；仍可平打',()=>{
 const r=runner(),{go,get,cards}=r;night1(r,'sale','cell');go('dawn');go('dusk');go('route','skip');
 assert.deepEqual(get().route,['forced','chorus']);go('start');cards('hit','ward','hit');go('start');cards('hit','hit','hit','hit');assert.equal(get().step,'won');
});
test('固定種子、未鑑定遮罩、失敗時只遺失一件；相同存檔重讀',()=>{
 const r=runner(),{go,get,cards}=r;go('open');
 for(const x of get().offers)assert.deepEqual(Object.keys(api.view(x)),['name','info']);
 go('deal','1');go('buy','cell');go('dusk');go('route','visit');go('pack','inv_1');go('pack','inv_2');go('start');cards('hit','order','hit');go('start');
 const snap=r.saved(),loss=()=>{const a=runner(snap);a.cards('hit','hit');assert.equal(bag(a.get()).length,1);return a.get().pending.loss};
 assert.equal(loss(),loss());assert.match(loss(),/遺失/);
});
test('所有 1 至 3 件組合、真假與兩委託皆有唯一結果，順序無關',()=>{
 let n=0;
 const all=data.goods.flatMap(d=>[true,false].map(authentic=>({defId:d.id,authentic})));
 function check(a){
  if(a.length)for(const q of data.quests.slice(1)){
   let j=judge(a,q),k=judge(a.slice().reverse(),q);
   assert.equal(j.score,k.score);assert.equal(j.rank,k.rank);
   assert.equal(j.rank,j.score>=2?3:j.score>=0?2:j.score>=-2?1:0);
   assert.ok(Math.abs(j.delta)<=2);n++;
  }
  if(a.length<3)for(const x of all)check(a.concat({...x,instanceId:'i'+a.length}));
 }
 check([]);assert.equal(n,3768);
});
test('交易寫入中斷不更新，壞檔回上一階段，舊格式遷移',()=>{
 const r=runner();r.go('open');r.go('deal','pass');r.go('dusk');
 const raw=r.saved(),{db}=r,write=db.setItem;
 db.setItem=(k,v)=>{if(k===SAVE)throw Error('quota');write(k,v)};
 assert.throws(()=>r.go('route','visit'),/quota/);assert.equal(r.saved(),raw);
 db.setItem=write;r.go('route','visit');db.setItem(SAVE,'bad');assert.equal(r.reload().phase,'dusk');
 const x=JSON.parse(raw);x.saveVersion=4;delete x.journal;assert.equal(api.decode(JSON.stringify(x)).saveVersion,5);
});
test('相鄰連攜、缺槽、三級成本，手牌每場一次',()=>{
 const r=runner(),{go,get}=r;night1(r);go('dawn');go('dusk');go('route','skip');go('start');
 const v=slots=>api.preview(get(),slots);
 assert.equal(v(['fifth','','']).tier,1);assert.equal(v(['','','lower']).tier,2);
 assert.equal(v(['fifth','','may']).bonus,0);assert.equal(v(['fifth','caller','lower']).bonus,2);
 assert.equal(v(['','','may']).tier,3);
 r.cards('order');assert.throws(()=>r.cards('order'));
});
test('親赴失敗照付委託金，只扣一項，不給支線經驗或充能',()=>{
 for(const mode of ['item','cash','rep']){
  const {go,get,cards}=runner();go('open');go('deal','pass');
  if(mode==='item')go('buy','cell');
  if(mode==='rep'){go('buy','salt');go('buy','salt')}
  go('dusk');go('route','visit');if(mode==='item')go('pack','inv_1');
  go('start');cards('hit','seal','hit');go('start');cards('hit','hit');
  assert.equal(get().step,'won');assert.equal(get().charge,0);
  go('start');cards('hit','hit','seal','hit');go('endnight');
  assert.equal(get().cash,{item:380,cash:370,rep:320}[mode]);assert.equal(get().rep,mode==='rep'?4:5);
  assert.equal(get().xp,40);assert.equal(get().charge,1);assert.equal(get().items.length,mode==='rep'?2:0);
 }
});
test('第二天補貨修正貼紙，預留、出門、改字只扣一實例',()=>{
 const r=runner(),{go,get}=r;night1(r);go('dawn');go('upgrade');go('buy','fix');go('dusk');go('reserve','inv_1');go('route','visit');
 go('pack','inv_1');assert.equal(stock(get()).length,0);go('start');
 const n=get().charge;
 go('play',{act:'edit',arg:{slots:['','','lower'],method:'inv_1'}});
 assert.equal(get().items.length,0);assert.equal(get().charge,n);
});
test('固定種子交貨、回存再結算，未命中實例退回，黃昏選擇鎖定',()=>{
 const r=runner(),{go,get,cards,reload}=r;go('open');go('deal','1');go('buy','salt');go('dusk');go('reserve','inv_1');go('reserve','inv_2');
 go('route','sale');const saved=get().pending;assert.deepEqual(reload().pending,saved);assert.throws(()=>go('route','visit'));
 go('start');cards('hit','seal','hit');go('start');cards('hit','hit','seal','hit');go('endnight');
 assert.equal(stock(get()).length,1);assert.equal(stock(get())[0].instanceId,'inv_1');assert.equal(get().journal[0].locked.seed,saved.seed);
});
