// Run from the repository root with node --test tests/night-rain.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const html=readFileSync('games/night-rain/index.html','utf8');
const src=html.split('<script id="engine">')[1].split('</script>')[0];
const game=Function(src+'; return {start,step,KEY,save,restore,decode,predict,actions,goods,sale,penalty,pack,reserved,encounter}')();
const {start,step,KEY,save,restore,decode,predict,actions,goods,sale,penalty,pack,reserved,encounter}=game;
const run=(s,...cmds)=>cmds.reduce(step,s);
const next='next',hit='play:hit';
const door=run(start(453),next,next,next,next);
const enter='stairs:enter',knock='stairs:knock',rewrite='stairs:rewrite';
const shop=run(door,'play:demo',enter,knock,knock,next,'settle',next);
const visit=run(shop,next,'go:visit');
const street=run(shop,next,'reserve:1','go:sell');
function finish(s){
 while(s.at!=='end'){
  if(s.history.length>100)throw Error('loop');
  s=step(s,s.fight?hit:['dawn','close'].includes(s.at)?'settle':next);
 }
 return s;
}
const word=(s,w,o,sticker=false)=>'play:'+actions(s).find(a=>a.word===w&&a.obj===o&&!a.lock&&!!a.item===sticker).id;
test('First night has only two actions, demonstration costs nothing, salt stays in stock',()=>{
 assert.equal(door.money,100);assert.equal(door.energy,0);
 assert.deepEqual(actions(door).map(m=>m.id),['hit','demo']);
 const free=step(door,'play:demo');
 assert.equal(free.at,'silent');assert.equal(free.charge,door.charge);
 assert.deepEqual(free.items,door.items);assert.equal(shop.money,400);
 assert.equal(shop.level,1);assert.ok(shop.words.includes('聚'));
});
test('Entire run without spending, upgrades, signatures or combinations',()=>{
 let s=run(door,hit,hit,enter,knock,knock,next,'settle',next,next,'go:visit');
 s=finish(s);assert.equal(s.money,760);assert.equal(s.level,1);assert.equal(s.skill,'');
 assert.equal(s.items[0].def,'salt');assert.equal(s.results.street.turns,3);
 assert.equal(s.visit.won,true);assert.deepEqual(decode(JSON.stringify(s)),s);
});
test('3 basic actions vs 2 with the permanent word, group changes the next hit',()=>{
 const normal=finish(street);
 const grouped=step(street,word(street,'聚','聲音'));
 assert.equal(grouped.fight.left,1);assert.equal(grouped.charge,street.charge-1);
 assert.equal(normal.results.street.turns,3);
 assert.equal(finish(grouped).results.street.turns,2);
 assert.ok(finish(grouped).words.includes('聚'));
});
test('退 has three effects and keeps the permanent word',()=>{
 let s=step(visit,word(visit,'退','積水'));
 assert.equal(s.rep,visit.rep-1);assert.equal(s.at,'shore');
 s=run(s,next,hit);s=step(s,word(s,'退','聲音'));
 assert.equal(s.fight.left,1);assert.equal(s.fight.count,0);
 s=run(s,hit,next);const before=s.erosion;
 s=step(s,word(s,'退','門牌'));assert.equal(s.at,'call');assert.equal(s.erosion,before+2);
 assert.ok(s.words.includes('退'));
});
test('Different object slot changes the effect and counter. Paid delay pauses the counter.',()=>{
 const a=step(street,word(street,'聚','聲音')),b=step(street,word(street,'聚','門口'));
 assert.equal(a.fight.count,1);assert.equal(b.fight.count,2);
 const delayed=step(street,'play:'+actions(street).find(m=>m.lock).id);
 assert.equal(delayed.money,street.money-20);assert.equal(delayed.fight.count,0);
 assert.equal(delayed.fight.lock,true);
});
test('Day 2 level 1 delivery and level 2 upgrade differ. Sticker substitutes for a charge.',()=>{
 assert.equal(street.energy,1);assert.equal(street.level,1);
 const s=run(shop,'upgrade','buy:patch',next,'pack:2','go:visitFind');
 assert.equal(s.energy,0);assert.equal(s.level,2);assert.equal(pack(s).length,2);
 const t=step(s,word(s,'聚','積水',true));assert.equal(t.charge,s.charge);
 assert.equal(pack(t).length,1);assert.equal(t.words.length,s.words.length);
 assert.throws(()=>step(shop,'buy:patch'));assert.throws(()=>run(shop,next,'go:visitFind'));
});
test('Reserved, carried, pending and returned items are mutually exclusive. Net costs are not charged twice.',()=>{
 let s=run(shop,'buy:salt','buy:tape',next,'pack:2','reserve:2','reserve:3');
 assert.equal(pack(s).length,0);const r=sale(s,reserved(s));
 assert.equal(r.cost,40);assert.equal(r.net,320);
 s=step(s,'go:sell');assert.deepEqual(s.pending,r);assert.equal(reserved(s).length,0);
 const end=finish(decode(JSON.stringify(s)));assert.deepEqual(end.results.sale,r);
 assert.equal(end.money,670);assert.equal(end.items.find(i=>i.def==='tape').state,'in_stock');
 assert.throws(()=>step(end,'settle'));
});
test('Delivery outcomes for every ordered 1–3 item set, including fakes, are deterministic',()=>{
 const defs=Object.keys(goods).filter(k=>k!=='plate');
 const options=defs.flatMap(def=>[true,false].map(authentic=>({def,authentic,cost:goods[def].price})));
 const seen=new Set();let cases=0;
 function check(group){
  if(group.length){
   const r=sale(shop,group);
   assert.deepEqual(r,sale(structuredClone(shop),structuredClone(group)));
   assert.equal(r.items.length,group.length);assert.equal(r.net,r.money-r.cost);
   assert.ok(Number.isFinite(r.score));seen.add(r.grade);cases++;
  }
  if(group.length<3)for(const item of options)check([...group,{...item,id:group.length+1}]);
 }
 check([]);assert.equal(cases,1110);assert.equal(seen.size,4);
});
test('Counter dominates, catastrophic loss does not schedule another night',()=>{
 const s=run(shop,'buy:cell',next,'reserve:1','reserve:2','go:sell');
 assert.equal(s.pending.grade,0);assert.equal(s.pending.fit,'相剋');
 assert.equal(finish(s).items.length,1);assert.equal(finish(s).money,375);
});
test('Visit failure pays full fee and exactly one penalty. Last hit wins at the limit.',()=>{
 for(const [ops,loss] of [[['pack:1'],'遺失'],[[],'扣 30']]){
  const initial=run(shop,next,...ops,'go:visit');
  const dangerous=step(initial,word(initial,'退','門檻'));
  const failed=step(dangerous,hit);assert.equal(failed.visit.won,false);
  assert.ok(failed.visit.loss.startsWith(loss));assert.equal(failed.visit.fee,360);
  const end=finish(failed);assert.equal(end.money,400+360-(ops.length?0:30));
  assert.equal(end.xp,initial.xp+20);assert.equal(end.charge,dangerous.charge);
  assert.equal(end.rep,dangerous.rep);assert.equal(end.items.length,ops.length?1:2);
  const win=step(dangerous,word(dangerous,'退','積水'));assert.equal(win.visit.won,true);
 }
 const poor=run(shop,'upgrade','buy:patch',next,'go:visit');
 const lost=run(poor,word(poor,'退','門檻'),hit);
 assert.equal(lost.money,20);assert.equal(lost.visit.loss,'口碑 −1');assert.equal(finish(lost).money,380);
});
test('Fixed seed selects one carried item, never a quest object',()=>{
 const a=run(shop,'buy:cord',next,'pack:1','pack:2','go:visit');
 const b=decode(JSON.stringify(a));assert.equal(penalty(a,'test'),penalty(b,'test'));
 assert.deepEqual(pack(a),pack(b));assert.equal(pack(a).length,1);
});
test('Broken transaction log, forged balances and invalid JSON fall back one phase',()=>{
 const m=new Map(),db={setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)};
 const s=run(shop,next,'reserve:1');
 const verified=save(db,s,'go:sell');
 assert.deepEqual(restore(db,0).state,verified);
 for(const raw of ['{',JSON.stringify({...verified,transactions:undefined}),JSON.stringify({...verified,money:999}),JSON.stringify({...verified,pending:{}})]){
  m.set(KEY,raw);const restored=restore(db,0);assert.deepEqual(restored.state,s);
  assert.deepEqual(step(restored.state,'go:sell'),verified);
 }
});
test('Failed storage write leaves the entire previous transaction intact',()=>{
 const old=JSON.stringify(shop);
 const db={getItem:()=>old,setItem(){throw Error('quota')}};
 assert.throws(()=>save(db,shop,'upgrade'));assert.equal(JSON.stringify(shop),old);
});
test('At high erosion four groups remain beatable. No final-hit counter loss.',()=>{
 const s=structuredClone(street);s.erosion=4;encounter(s,'street');
 assert.equal(s.fight.total,4);assert.equal(run(s,hit,hit,hit,hit).at,'hush');
 assert.equal(predict({left:1,count:2,max:3},{hit:1}).lost,false);
});
test('Both door endings lead to the same two stair choices and landing rewards',()=>{
 for(const guard of [['play:demo'],[hit,hit]]){
  const silent=run(door,...guard);
  assert.throws(()=>step(silent,next));
  const sign=step(silent,enter);
  assert.equal(sign.at,'stairs');assert.equal(sign.fight,null);
  assert.deepEqual(sign.words,['退','封']);assert.equal(sign.charge,1);
  assert.throws(()=>step(sign,hit));assert.throws(()=>step(sign,'play:write000'));
  assert.throws(()=>step(sign,enter));assert.throws(()=>step({...sign,charge:0},rewrite));
  for(const [path,total] of [[[knock,knock],3],[[rewrite],2]]){
   const landing=run(sign,...path);
   assert.equal(landing.at,'capture');assert.equal(landing.charge,total);
   assert.deepEqual(landing.words,['退','封','聚']);
   assert.equal(landing.xp,door.xp+20);assert.equal(landing.erosion,door.erosion+1);
   assert.equal(landing.energy,door.energy);assert.deepEqual(landing.items,door.items);
   assert.equal(landing.money,door.money);assert.equal(landing.rep,door.rep);
   assert.equal(landing.results.stairs.turns,undefined);
   assert.deepEqual(decode(JSON.stringify(landing)),landing);
   assert.throws(()=>step(landing,knock));assert.throws(()=>step(landing,rewrite));
   assert.equal(run(landing,next,'settle').charge,total+1);
  }
 }
});
test('First knock stays on 2F through reload, second knock alone takes the group to 1F',()=>{
 const sign=run(door,'play:demo',enter);
 const first=step(sign,knock);
 assert.deepEqual(first,{...sign,history:[...sign.history,knock]});
 const resumed=decode(JSON.stringify(first));
 assert.throws(()=>step(resumed,rewrite));
 assert.equal(step(resumed,knock).at,'capture');
 assert.equal(decode(JSON.stringify({...first,charge:2})),null);
});
test('Resume a v5.3.1 save after one stair hit without replaying combat or granting extra charge',()=>{
 // Reconstruct the changed fields from the v5.3.1 snapshot, seed 453.
 const old=step(door,'play:demo');
 old.history.push(next,hit);old.at='stairs';old.words=['退','封'];old.charge=1;
 old.transactions.push({id:'borrow',label:'收回門框上的舊碎片，取回「退、封」與充能 1'});
 old.fight={left:1,total:2,max:3,count:1,turns:1,used:['hit'],last:'驅散　還有 1 段。',boost:0,lock:false};
 const resumed=decode(JSON.stringify(old));
 assert.deepEqual(resumed,old);assert.throws(()=>step(resumed,hit));
 const landing=step(resumed,knock);
 assert.equal(landing.at,'capture');assert.equal(landing.charge,3);
 assert.deepEqual(decode(JSON.stringify(landing)),landing);
});
