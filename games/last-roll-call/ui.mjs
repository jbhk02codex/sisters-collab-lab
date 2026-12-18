import {roles,tags,skills,names,levels,base,initialSkills,unlockSteps,configure,create,move,moves,cast,targets,endRound,occupant,distance,avail,living} from './engine.mjs'
import {renderStealth,stealthAction,steerKey} from './stealth.mjs';
const $=x=>document.getElementById(x), clone=x=>JSON.parse(JSON.stringify(x));
const keys=['主動','被動','觸發'], medals=['一滴血核彈','永動骷髏','撞牆連環車禍','冰火五重天'];
const sectionNames={story:'點名遠征',lab:'契約編成',training:'訓練場',battle:'戰役',codex:'圖鑑'};
const KEY='last-roll-call-v1';
const fresh=()=>({team:base(),presets:[null,null,null],clear:[],found:[],records:[],peak:0,ach:[],washed:false,ts:0,seals:{},checkpoint:null});
let save=fresh();try{save={...save,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
let cloudText='此瀏覽器存檔';
function persist(){save.ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(save))}catch{cloudText='存檔不可用';}}
let tab='story', r=0,slot=0,tag='',message='',view=null,mode='training',stage=0,diff=1,actor='a0',pick=null,playback='normal',shown=null,timer=null,
 dummy={hp:180,n:3,res:'none',wall:true,positions:[17,10,24,31,4]}, editing=false,marked=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unlocked=()=>new Set([...initialSkills,...unlockSteps.flatMap((a,i)=>save.clear.includes(i)?a:[])]);
const roster=()=>[0,1,2];
const stageOpen=i=>!!save.seals[Math.floor(i/2)]&&(i===0||save.clear.includes(i-1));
const button=(label,action,arg='',other='')=>`<button type="button" data-do="${action}" data-v="${arg}" ${other}>${label}</button>`;
const option=(v,t,sel)=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(t)}</option>`;
function resetGame(){
 const us=unlocked();
 const team=mode==='battle'?save.team.map(a=>a.map(e=>e&&!us.has(e[0])?null:e)):save.team;
 view=create({mode,team,stage,diff,roster:mode==='battle'?roster():[0,1,2],dummy,seal:mode==='battle'?save.seals[Math.floor(stage/2)]:null});
 actor='a0';pick=null;editing=false;shown=null;clearTimeout(timer);
}
function lab(inArena=false){
 const team=save.team, matchKind=Math.floor(slot/2), installed=team[r][slot], us=unlocked();
 const candidate=skills.filter(x=>x.kind===matchKind&&(!tag||x.tags.includes(tag)));
 const selected=team[r].filter(Boolean).map(([id])=>skills[id]);
 const triggers=selected.filter(x=>[10,11,13,15,16].includes(x.id)||x.kind===2);
 const emits={0:['擊退','撞牆','眩暈'],1:['擊退','撞牆','眩暈'],2:['燃燒'],3:['冰凍'],4:['召喚','召喚物死亡'],5:['自傷','治療','護盾破裂'],6:['護盾','治療'],7:['擊殺'],8:['位移'],9:['流血'],10:['擊殺'],11:['爆炸'],13:['護盾破裂'],15:['燃燒'],16:['爆炸'],20:['擊殺'],21:['擊殺'],22:['爆炸'],23:['召喚物死亡'],26:['連鎖增傷'],27:['爆炸'],28:['燃燒']};
 const links=selected.flatMap(a=>triggers.filter(b=>(emits[a.id]||[]).includes(b.key)).map(b=>a.name+' → '+b.name));
 return `<div class="spread"><section class="panel">
 <div class="row between"><h2>編成</h2><span class="badge">${10-team[r].reduce((n,x)=>n+(x?.[1]||0),0)}／10 點可用</span></div>
 <div class="row">${roles.map(([n],i)=>button(n,'role',i,`aria-pressed="${i===r}"`)).join('')}</div>
 <p class="sub small">${roles[r][3]}。每級 1 點，每技最高 3 級。</p>
 <div class="slots">${team[r].map((e,i)=>button(`<small>${keys[Math.floor(i/2)]} ${i%2+1}</small>${e?skills[e[0]].name+' · '+e[1]+' 級':'未裝備'}`,'slot',i,`class="slot" aria-pressed="${i===slot}" data-slot="${i}"`)).join('')}</div>
 <div class="row">${button('升 1 級','up','',!installed||installed[1]===3?'disabled':'')}${button('卸下','remove','',!installed?'disabled':'')}${button('免費洗點','wash')}</div>
 <p class="notice" role="status">${esc(message)}</p>
 <h3>連鎖預覽</h3><div class="tag-preview">${links.length?links.map(esc).join('<br>'):'把有對應觸發條件的技能放進同一角色。'}</div>
 <h3>三套全隊配裝</h3>
 ${save.presets.map((p,i)=>`<div class="row" style="margin:.25rem 0"><span class="badge">套裝 ${i+1}</span>${button('儲存','preset-save',i)}${button(p?'載入':'空槽','preset-load',i,p?'':'disabled')}</div>`).join('')}
 </section><section class="panel"><div class="row between"><h2>${keys[matchKind]}技能池</h2><label class="field">標籤篩選<select id="filter">${option('','全部',tag)}${tags.map(t=>option(t,t,tag)).join('')}</select></label></div>
 <p class="sub small">先點左側技能槽，再點技能即可裝備。電腦也可拖到對應槽位。球場式實驗不設解鎖限制；戰役只啟用已解鎖技能。</p>
 <div class="cards">${candidate.length?candidate.map(s=>button(`<b>${s.name}</b><span class="chips">${s.tags.join(' · ')}</span><span class="sub">${s.desc}</span>${us.has(s.id)?'':'<span class="chips">戰役尚未解鎖</span>'}`,'equip',s.id,'class="skill" draggable="true"')).join(''):'<p class="blank">這類沒有相符技能。</p>'}</div>
 </section></div>`.replace('球場式實驗','訓練場');
}
function stageControls(){
 return `<section class="panel stage"><div class="row between"><div><h2>${names[stage]}</h2><p class="sub small">${levels[stage].desc}</p></div>
 <label class="field">難度<select id="difficulty">${[1,2,3].map((a,i)=>option(a,['標準','加壓 · 額外抗性敵人','夢魘 · 加壓＋追獵規則'][i],diff)).join('')}</select></label></div>
 <div class="row">${names.map((n,i)=>button((save.clear.includes(i)?'✓ ':'')+n,'stage',i,`aria-pressed="${stage===i}" ${!stageOpen(i)?'disabled':''}`)).join('')}</div>
 <p class="small sub">已解鎖 ${unlocked().size}／30 個技能、${roster().length}／3 名角色。訓練場可先試全部。</p></section>`;
}
function trainControls(){
 return `<section class="panel stage"><div class="row between"><h2>訓練場 · 木樁不會死亡</h2>${button(editing?'結束調位':'調整站位','position','',`aria-pressed="${editing}"`)}</div>
 <div class="row"><label class="field">木樁血量<input id="dummyhp" type="number" min="10" max="9999" value="${dummy.hp}"></label><label class="field">數量<select id="dummyn">${[1,2,3,4,5].map(n=>option(n,n,dummy.n)).join('')}</select></label><label class="field">抗性<select id="dummyres">${[['none','無'],['fire','抗火'],['push','抗擊退'],['stun','免疫眩暈']].map(([k,n])=>option(k,n,dummy.res)).join('')}</select></label><label class="field">地形<select id="dummywall">${option('1','有牆',dummy.wall?'1':'0')}${option('0','空地',dummy.wall?'1':'0')}</select></label></div>
 ${editing?`<div class="row"><label class="field">要移動的木樁<select id="marked">${Array.from({length:dummy.n},(_,i)=>option(i,i+1,marked)).join('')}</select></label><p class="sub">點棋盤上的空格放置木樁。</p></div>`:''}
 </section>`;
}
function arena(){
 const s=view,u=s.units.find(x=>x.id===actor&&x.hp>0), ids=pick===null?[]:targets(s,u,pick);
 const go=!s.result&&u&&!u.moved&&pick===null?moves(s,u):[];
 const legend={ally:'友軍',summon:'骷髏',enemy:'敵人'};
 const units=Array.from({length:35},(_,i)=>{
  const x=occupant(s,i),wall=s.walls.includes(i),possible=go.includes(i)||ids.includes(i),set=editing&&!x&&!wall;
  const symbol=roles[x?.r]?.[1]||(x?.side==='summon'?'骨':x?.dummy?'樁':x?'影':'');
  const stat=x&&(x.shield?'盾':x.st['冰凍']?'冰':x.st['眩暈']?'暈':x.st['燃燒']?'火':x.st['流血']?'血':'');
  return button(x?`<b>${symbol}</b><small>${x.hp}${x.shield?'+'+x.shield:''}</small>${stat?`<span class="tag">${stat}</span>`:''}`:'','tile',i,`class="tile ${x?.side||''} ${wall?'wall':''} ${go.includes(i)||set?'in':''} ${ids.includes(i)?'hit':''} ${x?.id===actor?'sel':''}" aria-label="${esc(x?.name|| (wall?'牆':'空格'))} 第 ${Math.floor(i/7)+1} 列第 ${i%7+1} 格${x?'，'+x.hp+' HP':''}" ${possible||set||x?.side==='ally'?'':'disabled'}`);
 }).join('');
 const bs=s.log.slice(0,shown??s.log.length).slice(-64);
 return `${mode==='training'?trainControls():stageControls()}<div class="spread arena"><section class="panel">
 <div class="row between"><h2>回合 ${s.round}</h2><span class="badge">${s.result==='win'?'通關':s.result==='loss'?'隊伍全滅':'我方回合'}</span></div>
 <div class="stats"><div><strong>${s.total}</strong>總傷害</div><div><strong>${s.last}</strong>本次連鎖</div><div><strong>${s.peak}</strong>最高連鎖</div><div><strong>${s.unstable}</strong>不穩定值</div></div>
 <div class="meter"><progress max="100" value="${s.unstable}" aria-label="不穩定值"></progress></div>
 <div class="grid" aria-label="戰場棋盤">${units}</div>
 <p class="units sub">綠框可移動 · 金框可施放 · 盾吸收傷害 · 冰／暈暫停行動</p>
 <div class="row">${living(s,'ally').map(a=>button(a.name+(a.acted?' ✓':''),'actor',a.id,`aria-pressed="${a.id===actor}"`)).join('')}</div>
 <div class="row" style="margin:.45rem 0">${u?avail(s,u).map(([id,l])=>button(skills[id].name+' '+l+(u.cd[id]>0?'（冷卻 '+u.cd[id]+'）':''),'cast',id,`aria-pressed="${pick===id}" ${targets(s,u,id).length?'':'disabled'}`)).join(''):''}</div>
 <p class="notice" role="status">${esc(message|| (pick!==null?'點金框選擇目標。':'每位角色每回合可移動一次、施放一次。'))}</p>
 <div class="row">${button('結束回合','next','',s.result?'disabled':'class="em"')}${button('重開戰場','restart')}${mode==='training'?button('儲存測試','record'):''}</div>
 ${s.result==='win'?'<p class="goal">契約已完成。戰役進度與技能獎勵已儲存。可回到點名遠征查看下一步。</p>':s.result==='loss'?'<p class="goal">隊伍全滅。重開後可換技能或降低難度。</p>':''}
 </section><section class="panel"><div class="row between"><h2>連鎖紀錄</h2>
 <label class="field">播放<select id="playback">${[['normal','逐段'],['fast','加速'],['skip','即時']].map(([a,b])=>option(a,b,playback)).join('')}</select></label></div>
 <div class="row">${shown!==null?button('跳過播放','skip'):''}<span class="sub small">每多一段，該段傷害倍率 +20%。滿 100 觸發反噬。已反噬 ${s.cap} 次。</span></div>
 <ol class="log" id="log" aria-label="戰鬥事件">${bs.length?bs.map(t=>`<li class="${t.startsWith('第')?'chain':''}">${esc(t)}</li>`).join(''):'<li>施放技能或結束回合後，這裡會顯示明細。</li>'}</ol>
 ${mode==='training'?`<details><summary>訓練場即時換裝</summary><p class="sub small">戰場保留位置與統計，換裝後更新技能。</p></details>${save.records.length?`<h3>測試紀錄</h3><div class="records">${save.records.slice(0,6).map((x,i)=>`<article>測試 ${save.records.length-i} · 傷害 ${x.d} · 最高 ${x.c} 段 · 反噬 ${x.b} 次 <br><span class="sub small">${x.setup.map(esc).join('、')}</span></article>`).join('')}</div>`:''}`:''}
 </section></div>${mode==='training'?'<div style="margin-top:.65rem">'+lab(true)+'</div>':''}`;
}
function codex(){
 const us=unlocked();
 return `<div class="spread"><section class="panel"><h2>實驗圖鑑</h2><p>最高連鎖：<b>${save.peak}</b> 段。已發現 ${save.found.length}／4 條特殊連鎖。</p><div class="records">${medals.map((n,i)=>`<article><b>${save.found.includes(i)?n:'尚未發現'}</b><div class="sub small">${save.found.includes(i)?'已解鎖稱號：'+['殘火持有者','骸骨工程師','走廊清盤人','熱寂之前'][i]:'在訓練場或戰役中自行找出連鎖。'}</div></article>`).join('')}</div><h3>成就</h3><div class="records">${['連鎖 10 段','不穩定值 99 時通關','未洗點通關'].map((x,i)=>`<article>${save.ach.includes(i)?'✓ ':'未達成 · '}${x}</article>`).join('')}</div></section>
 <section class="panel"><h2>戰役解鎖 ${us.size}／30</h2><div class="cards">${skills.map(s=>`<span class="badge" style="${us.has(s.id)?'':'opacity:.62'}">${us.has(s.id)?'✓ ':'未解鎖 · '}${s.name}</span>`).join('')}</div></section></div>`;
}
function draw(){
 $('cloud').textContent=cloudText;
 $('nav').innerHTML=Object.entries(sectionNames).map(([k,v])=>button(v,'tab',k,`aria-pressed="${tab===k}"`)).join('');
 $('screen').innerHTML=tab==='story'?renderStealth(save):tab==='battle'&&!stageOpen(stage)?'<section class="panel"><h2>戰役尚未開放</h2><p>先到點名遠征找回名字、召喚開門，才能進入該區戰役。</p>'+button('回到點名遠征','tab','story')+'</section>':tab==='lab'?lab():tab==='codex'?codex():arena();
 const log=$('log');if(log)log.scrollTop=log.scrollHeight;
}
function replay(from){
 clearTimeout(timer);
 if(!view||playback==='skip'||view.log.length<=from+1){shown=null;return}
 shown=Math.min(view.log.length,from+1);
 const tick=()=>{
  if(!view||shown===null)return;
  if(++shown>=view.log.length){shown=null;draw();return;}
  const l=$('log');if(l){const li=document.createElement('li');li.textContent=view.log[shown-1];li.className=li.textContent.startsWith('第')?'chain':'';l.append(li);l.scrollTop=l.scrollHeight;}
  timer=setTimeout(tick,playback==='fast'?38:155);
 };
 timer=setTimeout(tick,playback==='fast'?38:155);
}
function progress(){
 let change=false;
 for(const i of view.found)if(!save.found.includes(i)){save.found.push(i);change=true;}
 if(view.peak>save.peak){save.peak=view.peak;change=true;}
 const achieve=i=>{if(!save.ach.includes(i)){save.ach.push(i);change=true}};
 if(view.peak>=10)achieve(0);
 if(mode==='battle'&&view.result==='win'){
  if(!save.clear.includes(stage)){save.clear.push(stage);change=true;}
  if(view.unstable===99)achieve(1);
  if(!save.washed)achieve(2);
 }
 if(change)persist();
}
function updateTeam(x){
 if(!x){message='裝不上：可能已裝過、不是同類槽位，或技能點不足。';return;}
 save.team=x;message='編成已更新。';persist();
 if(view&&mode==='training')view.team=clone(x);
}
function handle(a,v){
 const n=Number(v);
 if(a.startsWith('s-')){
  const next=stealthAction(a.slice(2),v,save,persist);
  if(Number.isInteger(next)&&stageOpen(next)){tab='battle';mode='battle';stage=next;resetGame();message='';}
  return;
 }
 if(a==='tab'){
  tab=v;message='';tag='';if(v==='training'||v==='battle'){if(v==='battle'&&!stageOpen(stage)){const n=names.findIndex((_,i)=>stageOpen(i)&&!save.clear.includes(i));stage=n<0?0:n;}if(!view||mode!==v||view.stage!==stage){mode=v;resetGame();}}
 }else if(a==='role'){r=n;message='';}
 else if(a==='slot'){slot=n;tag='';message='';}
 else if(a==='equip')updateTeam(configure(save.team,r,slot,n,save.team[r][slot]?.[0]===n?save.team[r][slot][1]:1));
 else if(a==='up'){const x=save.team[r][slot];if(x)updateTeam(configure(save.team,r,slot,x[0],x[1]+1));}
 else if(a==='remove')updateTeam(configure(save.team,r,slot,null));
 else if(a==='wash'){
  const x=clone(save.team);x[r]=Array(6).fill(null);save.washed=true;updateTeam(x);message='已全額退還 10 點，不扣任何資源。';
 }else if(a==='preset-save'){save.presets[n]=clone(save.team);persist();message='已儲存套裝 '+(n+1)+'。';}
 else if(a==='preset-load'&&save.presets[n]){updateTeam(clone(save.presets[n]));message='已載入套裝 '+(n+1)+'。';}
 else if(a==='stage'){if(stageOpen(n)){stage=n;resetGame();message='';}}
 else if(a==='actor'){actor=v;pick=null;message='';}
 else if(a==='cast'){pick=pick===n?null:n;message=pick===null?'':skills[n].desc;}
 else if(a==='tile'){
  const x=occupant(view,n);
  if(editing&&mode==='training'&&!x&&!view.walls.includes(n)){dummy.positions[marked]=n;const e=view.units.find(x=>x.id==='e'+marked);if(e)e.p=n;}
  else if(pick!==null&&cast(view,actor,pick,n)){
   const previous=before;pick=null;message='';progress();replay(previous);
  }else if(x?.side==='ally'){actor=x.id;pick=null;message='';}
  else if(pick===null&&move(view,actor,n)){message='';shown=null;}
 }else if(a==='next'){endRound(view);pick=null;message='';if(!living(view,'ally').some(x=>x.id===actor))actor=living(view,'ally')[0]?.id;progress();replay(before);}
 else if(a==='restart'){resetGame();message='';}
 else if(a==='position'){editing=!editing;message='';}
 else if(a==='skip'){shown=null;clearTimeout(timer);}
 else if(a==='record'){
  save.records.unshift({d:view.total,c:view.peak,b:view.cap,setup:save.team.flat().filter(Boolean).map(([i,l])=>skills[i].name+' '+l)});
  save.records=save.records.slice(0,12);persist();message='已儲存此場總傷害、連鎖、反噬與編成。';
 }
}
let before=0;
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');if(!b)return;
 before=view?.log.length||0;handle(b.dataset.do,b.dataset.v);draw();
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='filter')tag=value;
 else if(id==='difficulty'){diff=Number(value);resetGame();}
 else if(id==='playback'){playback=value;if(value==='skip'){shown=null;clearTimeout(timer);}}
 else if(id==='marked')marked=Number(value);
 else if(id.startsWith('dummy')){
  if(id==='dummyhp')dummy.hp=Math.max(10,Math.min(9999,Number(value)||180));
  if(id==='dummyn'){dummy.n=Number(value);marked=Math.min(marked,dummy.n-1);}
  if(id==='dummyres')dummy.res=value;
  if(id==='dummywall')dummy.wall=value==='1';
  if(dummy.wall){const taken=new Set([14,21,28]);dummy.positions=dummy.positions.map((p,i)=>{const out=[5,12,19,26].includes(p)||taken.has(p)?[17,10,24,31,4,11,18,25,32].find(q=>!taken.has(q)&&!dummy.positions.includes(q)):p;taken.add(out);return out;});}
  resetGame();
 }else return;
 draw();
});
document.addEventListener('dragstart',e=>{const b=e.target.closest('.skill');if(b&&e.dataTransfer)e.dataTransfer.setData('text/plain',b.dataset.v);});
document.addEventListener('dragover',e=>{if(e.target.closest('[data-slot]'))e.preventDefault();});
document.addEventListener('drop',e=>{const b=e.target.closest('[data-slot]');if(!b)return;e.preventDefault();const raw=e.dataTransfer.getData('text/plain');if(!/^\d{1,2}$/.test(raw))return;slot=Number(b.dataset.slot);handle('equip',raw);draw();});
draw();

document.addEventListener('keydown',e=>{if(tab==='story'&&steerKey(e,save,persist)){e.preventDefault();draw();}});
