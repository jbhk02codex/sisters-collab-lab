export const roles=[['劍士','劍',120,'移動後傷害 +25%'],['術士','術',92,'施加的狀態持續時間加倍'],['祭司','祭',105,'自傷會醫治隊友，訓練場可切換復活測試']];
export const tags=['擊退','撞牆','眩暈','流血','燃燒','冰凍','召喚','獻祭','護盾','低血','自傷','冷卻重置','處決','連鎖增傷','位移','爆炸','受傷','擊殺','治療'];
const rows=[
['重擊','擊退','近戰，打擊目標並推開 1 格。撞到障礙會眩暈。',1,0],
['旋風斬','擊退','攻擊周圍 1 格內所有敵人並推開。',0,2],
['火球','燃燒','遠攻並點燃目標；若已冰凍，可觸發碎裂。',4,1],
['冰錐','冰凍','遠攻並冰凍目標；冰凍時不能行動。',3,1],
['召喚骷髏','召喚','在附近空格召喚骷髏；回合末攻擊後自行崩解。',2,1],
['血祭','自傷 獻祭 低血','犧牲自身生命（最低 1 HP）；若有盾，可接護盾轉傷害。',0,2],
['護盾術','護盾','為目標友軍加盾，可指定自己。',3,1],
['處決','處決 低血','對 35% 血量以下目標造成雙倍傷害。',1,2],
['閃現','位移','移到指定空格，無視中間障礙。',3,1],
['毒霧','流血','遠距區域傷害，讓範圍內敵人流血。',3,1],
['撞牆增傷','撞牆 眩暈','撞牆時追加傷害。', '撞牆'],
['流血爆炸','流血 爆炸','流血生效時，炸傷目標及鄰近敵人。','流血'],
['低血增傷','低血','自己低於 35% HP 時提高傷害。','低血'],
['護盾轉傷害','護盾 自傷','自傷時消耗自身護盾，下一次對敵傷害獲得加成。','自傷'],
['召喚物強化','召喚','提高骷髏傷害及生命。','召喚'],
['燃燒蔓延','燃燒','燃燒首次生效時延燒至最近一名未燃燒的相鄰敵人。','燃燒'],
['冰火融爆','冰凍 燃燒','火攻冰凍敵人或冰攻燃燒敵人都可觸發追加傷害。','燃燒'],
['移動增傷','位移','移動後提高本回合傷害。','位移'],
['冷卻縮減','冷卻重置','每次施放後縮短技能冷卻。','冷卻重置'],
['不穩定轉化','護盾','連鎖中每 3 段消耗不穩定值轉成護盾。','連鎖增傷'],
['擊退時追加攻擊','擊退','擊退發生時追加一擊，再打一下原目標。','擊退'],
['眩暈時處決判定','眩暈 處決','眩暈時追加攻擊；低血時傷害更高。','眩暈'],
['召喚物死亡時爆炸','召喚 爆炸','自己的骷髏死亡時，炸傷周圍；無鄰敵則炸最近敵人。','召喚物死亡'],
['爆炸時召喚','爆炸 召喚','爆炸後在附近空格召喚一隻即刻攻擊、崩解的骷髏。','爆炸'],
['受傷時反擊','受傷','受到敵人直接傷害時，對攻擊者反擊。','受傷'],
['擊殺時冷卻重置','擊殺 冷卻重置','擊殺後重設冷卻並獲得一次額外行動。','擊殺'],
['自傷時全隊增傷','自傷 連鎖增傷','自傷時提高全隊下一次直接攻擊傷害。','自傷'],
['護盾回響','護盾 爆炸','護盾吸收傷害會反擊攻擊者；破裂時再對周圍敵人爆炸。','護盾破裂'],
['連鎖達五段時全場燃燒','連鎖增傷 燃燒','每條連鎖首次達 5 段時，全場敵人燃燒。','連鎖五段'],
['治療時清除狀態並增傷','治療','有效治療友軍時清除其負面狀態，並強化下一擊。','治療']
];
export const skills=rows.map(([name,tag,desc,key,cd],id)=>({id,name,tags:tag.split(' '),desc,key,cd,kind:Math.floor(id/10)}));
export const names=['點名教室','撞牆走廊','開闊庭院','骸骨巢穴','抗性回廊','契約之心'];
const levels=[
 {wall:[17,24],mobs:[[11,50],[19,58]],desc:'練習走位與連鎖；敵人沒有特殊抗性。'},
 {wall:[7,8,9,10,11,12,22,23,24,25,26,27],mobs:[[16,65],[18,74],[20,70]],desc:'狹窄牆面能用來擊退撞牆。'},
 {wall:[],mobs:[[10,67],[11,68],[17,74],[18,72]],desc:'敵人集中，試試範圍與狀態。'},
 {wall:[9,23],mobs:[[12,95,'nest'],[18,78],[20,68]],desc:'巢主每隔兩回合派出新敵人。'},
 {wall:[15,16,23],mobs:[[12,100,'fire'],[19,105,'push'],[25,110,'stun']],desc:'三名敵人各自抗火、抗擊退、免疫眩暈。'},
 {wall:[9,16,23],mobs:[[13,220,'boss'],[12,85,'push'],[19,68,'fire']],desc:'契約之心定期震擊全隊，半血後強化。'}
];
export {levels};
const clone=x=>JSON.parse(JSON.stringify(x));
export const base=()=>[[[0,1],[1,1],[10,1],[17,1],[20,1],null],[[[2,1],[3,1],[15,1],[16,1],null,null]][0],[[5,1],[6,1],[12,1],[13,1],[26,1],[29,1]]];
export const initialSkills=[0,1,2,3,5,6,10,12,13,15,16,17,20,26,29];
export const unlockSteps=[[4,14,22,23],[7,18,21,25],[9,11,24],[8,19,27],[28],[]];
export const pos=i=>[i%7,Math.floor(i/7)];
export const distance=(a,b)=>{const [x,y]=pos(a),[u,v]=pos(b);return Math.abs(x-u)+Math.abs(y-v)};
const valid=i=>Number.isInteger(i)&&i>=0&&i<35;
export function configure(team,r,slot,id,lv=1){
 const x=clone(team);if(id===null){x[r][slot]=null;return x;}
 if(!skills[id]||skills[id].kind!==Math.floor(slot/2)||!Number.isInteger(lv)||lv<1||lv>3||
    x[r].some((e,i)=>i!==slot&&e?.[0]===id))return null;
 x[r][slot]=[id,lv];return x[r].reduce((n,e)=>n+(e?.[1]||0),0)<=10?x:null;
}
const unit=(id,name,side,p,hp,more={})=>({id,name,side,p,hp,max:hp,shield:0,st:{},cd:{},charge:0,moved:false,acted:false,bonus:0,...more});
export function create({team=base(),mode='battle',stage=0,diff=1,roster=[0,1,2],dummy={hp:180,n:3,res:'none',wall:true},seal=null}={}){
 const s={mode,stage,diff,team:clone(team),round:1,unstable:0,total:0,last:0,peak:0,cap:0,
  log:[],found:[],undos:0,result:null,walls:[],units:[],sid:0,flags:{},steps:0};
 const party=[14,21,28];
 s.units=roles.flatMap(([n,,hp],r)=>roster.includes(r)?[unit('a'+r,n,'ally',party[r],hp,{r})]:[]);
 if(mode==='training'){
  s.walls=dummy.wall?[5,12,19,26]:[];
  const pts=Array.isArray(dummy.positions)?dummy.positions:[17,10,24,31,4];
  for(let i=0;i<dummy.n;i++)s.units.push(unit('e'+i,'木樁 '+(i+1),'enemy',pts[i],dummy.hp,{res:dummy.res,dummy:true}));
 }else{
  const l=levels[stage];s.walls=[...l.wall];
  if(seal){
   const bonus=seal.rank==='S'?24:seal.rank==='A'?14:8;
   for(const a of living(s,'ally'))a.shield+=bonus;
   s.unstable=Math.max(0,12-(seal.chalk||0)*6);
   write(s,'點名契約｜'+seal.rank+' 評級：全員 '+bonus+' 護盾；剩餘粉筆 '+seal.chalk+' 支，起始不穩定值 '+s.unstable+'。');
  }
  if(diff===3&&stage!==1)s.walls.push(32);
  const mobs=l.mobs.concat(diff>=2?[[stage===1?19:6,64,stage%2?'push':'fire']]:[]);
  mobs.forEach(([p,h,res],i)=>s.units.push(unit('e'+i,res==='boss'?'契約之心':res==='nest'?'骸骨巢主':res==='fire'?'抗火影':res==='push'?'鐵錨影':res==='stun'?'無眠影':'巡遊殘影','enemy',p,h,{res})));
 }
 return s;
}
export const living=(s,side)=>s.units.filter(u=>u.hp>0&&(!side||u.side===side));
export const occupant=(s,p)=>living(s).find(u=>u.p===p);
const pass=(s,p)=>valid(p)&&!s.walls.includes(p)&&!occupant(s,p);
const neighbors=p=>[p-1,p+1,p-7,p+7].filter(x=>valid(x)&&distance(p,x)===1);
export function moves(s,u,n=2){
 if(!u||u.hp<=0)return [];
 let seen=new Set([u.p]), front=[u.p], out=[];
 for(let i=0;i<n;i++){let next=[];for(const p of front)for(const q of neighbors(p))if(!seen.has(q)&&pass(s,q)){seen.add(q);next.push(q);out.push(q);}front=next;}
 return out;
}
const eq=(s,u,id)=>s.team[u?.r]?.find(x=>x?.[0]===id)?.[1]||0;
export const avail=(s,u)=>s.team[u?.r]?.slice(0,2).filter(Boolean)||[];
export function targets(s,u,id){
 if(!u||u.hp<=0||u.acted||s.result||!avail(s,u).some(x=>x[0]===id)||u.cd[id]>0||u.st.lock>=s.round)return [];
 const range=skills[id].key, opp=living(s,'enemy');
 if(id===1||id===5)return [u.p];
 if(id===4||id===8)return Array.from({length:35},(_,i)=>i).filter(i=>pass(s,i)&&distance(i,u.p)<=range);
 if(id===6)return living(s,'ally').filter(x=>distance(x.p,u.p)<=range).map(x=>x.p);
 return opp.filter(x=>distance(x.p,u.p)<=range).map(x=>x.p);
}
const write=(s,msg)=>{s.log.push(msg);if(s.log.length>240)s.log.shift();};
const nearest=(s,p,side)=>living(s,side).sort((a,b)=>distance(a.p,p)-distance(b.p,p))[0];
function backlash(s,rng){
 const roll=Math.min(2,Math.floor(rng()*3));s.cap++;s.unstable=0;
 if(roll===0){for(const a of living(s,'ally'))a.hp=Math.max(0,a.hp-23);write(s,'反噬｜全隊各失去 23 HP');}
 if(roll===1){for(const a of living(s,'ally'))a.st.lock=s.round+1;write(s,'反噬｜技能封鎖至下回合結束');}
 if(roll===2){for(const e of living(s,'enemy'))e.st.rage=2;write(s,'反噬｜全體敵人狂暴兩回合');}
}
const heat=(s,n,rng)=>{s.unstable=Math.min(100,s.unstable+n);s.flags.maxHeat=Math.max(s.flags.maxHeat||0,s.unstable);if(s.unstable>=100)backlash(s,rng);};
function resolve(s,root,owner,rng){
 const q=[...root], repeated={}, outcomes=new Set();let n=0,fired5=false;
 const add=(type,v)=>q.push({type,...v});const emit=(type,a,b,val=0)=>add(type,{a,b,val});
 function damage(a,b,base,label,st=''){
  if(!b||b.hp<=0)return;
  let power=base*(1+Math.max(0,n-1)*.2);
  if(a?.side!=='enemy'){
   if(a?.r===0&&a.moved)power*=1.25;
   if(a?.moved) power*=1+.12*eq(s,a,17);
   if(a&&a.hp/a.max<.35)power*=1+.35*eq(s,a,12);
   if(a?.bonus){power+=a.bonus;a.bonus=0;}
  }
  if(st==='燃燒'&&b.res==='fire')power*=.25;
  const hit=Math.max(1,Math.round(power)), absorbed=Math.min(hit,b.shield);
  b.shield-=absorbed;
  if(absorbed&&b.side==='ally'&&a?.side==='enemy'&&eq(s,b,27))emit('護盾反擊',b,a,absorbed);
  if(absorbed&&!b.shield)emit('護盾破裂',b,a);
  const lost=hit-absorbed;
  if(b.side==='enemy'){s.total+=hit;b.hp=Math.max(b.dummy?1:0,b.hp-lost);}
  else b.hp=Math.max(0,b.hp-lost);
  write(s,`↳ ${label}｜${b.name} ${hit} 傷害${absorbed?'（盾吸收 '+absorbed+'）':''} · ×${(1+Math.max(0,n-1)*.2).toFixed(1)}`);
  if(lost&&b.hp>0&&a?.side!==b.side)emit('受傷',b,a,lost);
  if(!b.hp){emit('擊殺',a,b);if(b.side==='summon')emit('召喚物死亡',s.units.find(u=>u.id===b.master),b);}
 }
 function status(a,b,key,len){
  if(!b||b.hp<=0||key==='眩暈'&&b.res==='stun')return;
  if(key==='冰凍'&&b.st['燃燒'])emit('寒冰融爆',a,b);
  b.st[key]=Math.max(b.st[key]||0,len*(a?.r===1?2:1));
  emit(key,a,b);
 }
 function summon(a,p,fast){
  if(!a||a.hp<=0)return;
  if(!pass(s,p))p=neighbors(p).find(x=>pass(s,x));
  if(!pass(s,p))return;
  const v=eq(s,a,14), k=unit('s'+ ++s.sid,'骷髏','summon',p,23+v*10,{master:a.id });
  s.units.push(k);write(s,'↳ 骷髏加入戰場');
  if(fast){damage(a,nearest(s,p,'enemy'),9+v*4,'骷髏突襲');k.hp=0;emit('召喚物死亡',a,k);}
 }
 for(let i=0;i<q.length&&i<140&&!s.result;i++){
  const e=q[i],{a,b,val=0}=e;
  if(e.type==='root'){e.fn({damage,status,summon,emit});continue;}
  const combos=(e.type==='連鎖五段'?living(s,'ally').flatMap(x=>[[x,28,eq(s,x,28)]]):
  (a?.r===undefined?[]:(s.team[a.r]||[]).filter(Boolean).map(([id,l])=>[a,id,l])));
  for(const [src,id,l] of combos){
   if(!l||!src?.hp||!((id>=20||[10,11,13,15,16].includes(id))&&(skills[id].key===e.type||id===16&&e.type==='寒冰融爆'||id===27&&e.type==='護盾反擊')))continue;
   if(id===16&&!(e.type==='寒冰融爆'?b?.st['燃燒']:b?.st['冰凍'])||id===24&&b?.side!=='enemy')continue;
   if(id===13&&!src.shield||id===15&&!living(s,'enemy').some(x=>distance(x.p,b.p)===1&&x!==b&&!x.st['燃燒']))continue;
   if(n>=45)break;
   n++;outcomes.add(id);const k=src.id+'-'+id;repeated[k]=(repeated[k]||0)+1;
   const prior=s.cap;
   write(s,`第 ${n} 段｜${skills[id].name} ← ${e.type}`);
   heat(s,4+(repeated[k]>1?4:0),rng);
   if(s.cap!==prior){i=q.length;break;}
   if(n>=5&&!fired5){fired5=true;emit('連鎖五段',owner,b);}
   const convert=eq(s,src,19);if(convert&&n%3===0){const used=Math.min(s.unstable,convert*5);s.unstable-=used;src.shield+=used*2;write(s,`↳ 不穩定轉化：${used} 點轉為 ${used*2} 護盾`);}
   switch(id){
    case 10: damage(src,b,11+6*l,'撞牆增傷');break;
    case 11: case 22: case 27:{
      if(id===27&&e.type==='護盾反擊'){damage(src,b,Math.max(1,Math.round(val*(.6+.2*l))),'護盾反擊');break;}
      const center=id===27?src.p:(b?.p??src.p), near=living(s,'enemy').filter(x=>distance(x.p,center)<=1);
      if(!near.length&&id===22){const t=nearest(s,center,'enemy');if(t)near.push(t);}
      for(const t of near)damage(src,t,10+6*l,'爆炸');emit('爆炸',src,b||src);break;}
    case 13: src.bonus+=Math.round(src.shield*(.9+.45*l));src.shield=0;emit('護盾破裂',src,b);break;
    case 15:{const t=living(s,'enemy').find(x=>distance(x.p,b.p)===1&&x!==b&&!x.st['燃燒']);status(src,t,'燃燒',l>=2?3:2);if(t)damage(src,t,6+3*l,'延燒','燃燒');break;}
    case 16: delete b.st[e.type==='寒冰融爆'?'燃燒':'冰凍'];damage(src,b,12+6*l,'冰火融爆');emit('爆炸',src,b);break;
    case 20: damage(src,b,7+3*l,'擊退追加');break;
    case 21: damage(src,b,(b?.hp/b?.max<.35?24:10)+5*l,'眩暈處決');break;
    case 23: summon(src,b?.p??src.p,true);break;
    case 24: damage(src,b,8+4*l,'反擊');break;
    case 25: src.cd={};src.acted=false;break;
    case 26: for(const x of living(s,'ally'))x.bonus+=6+5*l;break;
    case 28: for(const x of living(s,'enemy')){status(src,x,'燃燒',2);damage(src,x,5+4*l,'全場燃燒','燃燒');}break;
    case 29: b.st={};b.bonus+=6+4*l;break;
   }
  }
  if(n>=45){write(s,'連鎖過長：本次事件結算到此，下一個行動可再啟動。');break;}
 }
 s.last=n;s.peak=Math.max(s.peak,n);
 const recipes=[[12,13,26],[14,22,23],[10,21,25],[15,16,28]];
 recipes.forEach((list,i)=>{const equipped=id=>living(s,'ally').some(u=>eq(s,u,id));
  const ok=i===0?outcomes.has(13)&&outcomes.has(26)&&list.every(equipped)&&owner?.hp/owner?.max<.35:
    i===1?outcomes.has(22)&&outcomes.has(23)&&equipped(14):list.every(x=>outcomes.has(x));
  if(ok&&!s.found.includes(i)){s.found.push(i);write(s,'新發現｜圖鑑新增一筆連鎖與稱號');}
 });
 if(!living(s,'ally').length)s.result='loss';
 if(s.mode==='battle'&&!living(s,'enemy').length&&s.result!=='loss')s.result='win';
}
export function move(s,id,p){
 const u=s.units.find(x=>x.id===id);
 if(s.result||u?.moved||!moves(s,u).includes(p))return false;
 u.p=p;u.moved=true;s.steps++;write(s,u.name+'｜移動');return true;
}
export function cast(s,who,id,p,rng=Math.random){
 const u=s.units.find(x=>x.id===who); if(!targets(s,u,id).includes(p))return false;
 const lv=eq(s,u,id), f=6+lv*4,t=occupant(s,p);
 u.acted=true;u.cd[id]=Math.max(0,skills[id].cd+1-(eq(s,u,18)?(eq(s,u,18)>=3?2:1):0));
 s.flags.lastSkill=id;write(s,u.name+'｜'+skills[id].name+' Lv.'+lv);
 resolve(s,[{type:'root',fn:({damage,status,summon,emit})=>{
   const push=b=>{
    if(!b||b.hp<=0||b.res==='push')return;
    const [x,y]=pos(u.p),[a,c]=pos(b.p);
    const dx=Math.abs(a-x)>=Math.abs(c-y)?Math.sign(a-x):0,dy=dx?0:Math.sign(c-y),nx=a+dx,ny=c+dy;
    const np=ny*7+nx;
    if(nx>=0&&nx<7&&ny>=0&&ny<5&&pass(s,np))b.p=np;
    else{emit('撞牆',u,b);status(u,b,'眩暈',1);}
    emit('擊退',u,b);
   };
   switch(id){
    case 0: damage(u,t,14+f,'重擊');push(t);break;
    case 1: for(const b of living(s,'enemy').filter(b=>distance(u.p,b.p)===1)){damage(u,b,11+f,'旋風斬');push(b);}break;
    case 2: damage(u,t,12+f,'火球','燃燒');status(u,t,'燃燒',lv>=3?3:2);break;
    case 3: damage(u,t,7+f,'冰錐');status(u,t,'冰凍',lv>=3?2:1);break;
    case 4: summon(u,p,false);break;
    case 5:{
     const cost=Math.min(u.hp-1,Math.round(u.max*(lv===3?.99:lv===2?.77:.60)));
     u.hp-=cost;heat(s,10+Math.round(cost/5),rng);emit('自傷',u,u,cost);
     if(u.r===2){const ally=s.units.filter(x=>x.side==='ally'&&x!==u).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(ally&&ally.hp<ally.max){ally.hp=Math.min(ally.max,ally.hp+Math.max(1,Math.round(cost*.35)));write(s,ally.name+'｜恢復生命');emit('治療',u,ally);}}
     break;}
    case 6: t.shield+=17+f*2;if(u.r===2&&t.hp<t.max){t.hp=Math.min(t.max,t.hp+f);emit('治療',u,t);}break;
    case 7: damage(u,t,(18+f)*(t.hp/t.max<.35?2:1),'處決');break;
    case 8: u.p=p;u.moved=true;break;
    case 9: for(const b of living(s,'enemy').filter(x=>distance(p,x.p)<=1)){damage(u,b,5+f,'毒霧');status(u,b,'流血',2);}break;
   }
 }}],u,rng);
 return true;
}
export function endRound(s,rng=Math.random){
 if(s.result)return;
 const q=[];const event=(type,a,b)=>q.push({type,a,b});
 const root=fn=>({type:'root',fn});
 for(const k of living(s,'summon'))q.push(root(({damage,emit})=>{
  const a=s.units.find(u=>u.id===k.master),b=nearest(s,k.p,'enemy');damage(a,b,9+eq(s,a,14)*5,'骷髏斬擊');k.hp=0;emit('召喚物死亡',a,k);
 }));
 for(const b of living(s,'enemy'))q.push(root(({damage})=>{
  if(!b.hp)return;
  const owner=s.units.find(x=>x.id==='a1')||living(s,'ally')[0];
  for(const key of ['燃燒','流血'])if(b.st[key])damage(owner,b,7,key,key);
  const frozen=b.st['冰凍']||b.st['眩暈'];
  for(const key of ['燃燒','流血','冰凍','眩暈','rage'])if(b.st[key])b.st[key]--;
  if(s.mode==='training'||frozen||!b.hp)return;
  if(b.res==='nest'&&s.round%2===0){const p=neighbors(b.p).find(x=>pass(s,x));if(p!==undefined){s.units.push(unit('min'+ ++s.sid,'巢穴僕從','enemy',p,30));write(s,'巢主｜喚出僕從');}}
  const a=nearest(s,b.p,'ally'); if(!a)return;
  if(b.res==='boss'&&(s.round%3===0||b.hp<=b.max/2&&s.round%2===0)){for(const x of living(s,'ally'))damage(b,x,18+s.diff*3,'鐘塔震擊');return;}
  if(s.diff===3&&s.round%3===0&&distance(a.p,b.p)<=3){damage(b,a,18,'追獵標記');return;}
  let dst=moves(s,b,s.diff===3?2:1).sort((x,y)=>distance(x,a.p)-distance(y,a.p))[0];
  if(distance(b.p,a.p)>1&&dst!==undefined&&distance(dst,a.p)<distance(b.p,a.p))b.p=dst;
  const k=nearest(s,b.p,'summon'), target=k&&distance(k.p,b.p)<=1?k:a;
  if(distance(target.p,b.p)<=1)damage(b,target,(11+(b.res==='boss'?10:0)+s.diff*3)*(b.st.rage?1.65:1),'敵方攻擊');
 }));
 resolve(s,q,living(s,'ally')[0],rng);
 if(s.result)return;
 s.round++;for(const a of living(s,'ally')){a.acted=a.moved=false;for(const k of Object.keys(a.cd))a.cd[k]=Math.max(0,a.cd[k]-1);}
 write(s,'回合 '+s.round+'｜我方行動');
}
