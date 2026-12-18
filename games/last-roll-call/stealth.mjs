// Map layouts, line-of-sight and route algorithms adapted from Mimi’s 點名簿.
      var W = 9, H = 7, MAX_MP = 4, MAX_ALERT = 3;
      var DIRS = [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}];

      export var LEVELS = [
        {
          id: 1, title: "走廊", subtitle: "1 名巡邏 · 1 個名字",
          intro: "夜自習結束後的走廊。點名簿上少了一個名字，先把它找回來。點亮起的格子移動。",
          map: ["#########","#P......#","#.##.##.#","#...N...#","#.##.##.#","#L.....E#","#########"],
          names: ["燈芯"],
          patrols: [{ start:{x:4,y:1}, facing:1, speed:2,
            waypoints:[{x:7,y:1},{x:6,y:5},{x:2,y:5},{x:1,y:3},{x:1,y:1}] }],
          par: 6
        },
        {
          id: 2, title: "教室", subtitle: "2 名巡邏 · 2 個名字 · 置物櫃可躲藏",
          intro: "課桌椅還排得整整齊齊，像是有人剛離開。櫃子裡有粉筆，也能藏人。",
          map: ["#########","#P..D..N#","#.D...D.#","#L.DCD.L#","#.D...D.#","#N..D..E#","#########"],
          names: ["白墨", "薄荷"],
          patrols: [
            { start:{x:3,y:2}, facing:1, speed:2, waypoints:[{x:5,y:2},{x:5,y:4},{x:3,y:4}] },
            { start:{x:6,y:5}, facing:3, speed:2, waypoints:[{x:2,y:5},{x:1,y:3},{x:6,y:3}] }
          ],
          par: 9
        },
        {
          id: 3, title: "禮堂", subtitle: "3 名巡邏 · 3 個名字 · 巡邏腳步更快",
          intro: "禮堂的布幕後有人在點名，一個一個念，卻沒有人回答。今晚把名字全帶出去。",
          map: ["#########","#P..#..N#","#.D.#.D.#","#N..D..C#","#.D...DL#","#L.C.N.E#","#########"],
          names: ["暮鐘", "紙鶴", "長夜"],
          patrols: [
            { start:{x:6,y:1}, facing:2, speed:3, waypoints:[{x:7,y:3},{x:5,y:5},{x:6,y:1}] },
            { start:{x:2,y:1}, facing:2, speed:2, waypoints:[{x:1,y:4},{x:3,y:5},{x:2,y:1}] },
            { start:{x:5,y:2}, facing:2, speed:3, waypoints:[{x:5,y:4},{x:3,y:3},{x:5,y:2}] }
          ],
          par: 12
        }
      ];

      export function levelDef(id) {
        for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
        return LEVELS[0];
      }
      export function tileAt(def, p) {
        if (p.x < 0 || p.x >= W || p.y < 0 || p.y >= H) return "#";
        return def.map[p.y].charAt(p.x);
      }
      export function key(p) { return p.x + "," + p.y; }
      export function samePos(a, b) { return a.x === b.x && a.y === b.y; }
      export function isObstacle(def, p) { var t = tileAt(def, p); return t === "#" || t === "D"; }
      export function walkable(def, p, doorOpen) {
        var t = tileAt(def, p);
        if (t === "#" || t === "D") return false;
        if (t === "E") return doorOpen;
        return true;
      }
      export function findTiles(def, ch) {
        var out = [];
        for (var y = 0; y < H; y++) for (var x = 0; x < W; x++)
          if (tileAt(def, {x:x,y:y}) === ch) out.push({x:x,y:y});
        return out;
      }
      export function bfsPath(def, from, to, doorOpen, blocked) {
        if (samePos(from, to)) return [];
        var prev = {}, seen = {}, queue = [from];
        seen[key(from)] = true;
        while (queue.length) {
          var cur = queue.shift();
          for (var i = 0; i < DIRS.length; i++) {
            var next = { x: cur.x + DIRS[i].x, y: cur.y + DIRS[i].y };
            var k = key(next);
            if (seen[k]) continue;
            if (!walkable(def, next, doorOpen)) continue;
            if (blocked[k] && !samePos(next, to)) continue;
            seen[k] = true; prev[k] = cur;
            if (samePos(next, to)) {
              var path = [next], step = cur;
              while (!samePos(step, from)) { path.unshift(step); step = prev[key(step)]; }
              return path;
            }
            queue.push(next);
          }
        }
        return null;
      }
      export function reachableTiles(def, from, mp, doorOpen, blocked) {
        var result = {}, queue = [{ pos: from, path: [] }], seen = {};
        seen[key(from)] = true;
        while (queue.length) {
          var item = queue.shift();
          if (item.path.length >= mp) continue;
          for (var i = 0; i < DIRS.length; i++) {
            var next = { x: item.pos.x + DIRS[i].x, y: item.pos.y + DIRS[i].y };
            var k = key(next);
            if (seen[k] || blocked[k]) continue;
            if (!walkable(def, next, doorOpen)) continue;
            seen[k] = true;
            var nextPath = item.path.concat([next]);
            result[k] = nextPath;
            queue.push({ pos: next, path: nextPath });
          }
        }
        return result;
      }
      export function visionTiles(def, patrol) {
        var fwd = DIRS[patrol.facing], side = DIRS[(patrol.facing + 1) % 4];
        var offsets = [[1,0],[2,-1],[2,0],[2,1],[3,-1],[3,0],[3,1]];
        var out = {};
        offsets.forEach(function (o) {
          var target = { x: patrol.pos.x + fwd.x * o[0] + side.x * o[1],
                         y: patrol.pos.y + fwd.y * o[0] + side.y * o[1] };
          if (target.x < 0 || target.x >= W || target.y < 0 || target.y >= H) return;
          if (isObstacle(def, target)) return;
          var steps = Math.max(Math.abs(target.x - patrol.pos.x), Math.abs(target.y - patrol.pos.y));
          var blocked = false;
          for (var i = 1; i < steps; i++) {
            var mid = { x: Math.round(patrol.pos.x + (target.x - patrol.pos.x) * i / steps),
                        y: Math.round(patrol.pos.y + (target.y - patrol.pos.y) * i / steps) };
            if (isObstacle(def, mid)) { blocked = true; break; }
          }
          if (!blocked) out[key(target)] = true;
        });
        return out;
      }
      export function playerSeen(def, game) {
        if (game.hidden) return false;
        return game.patrols.some(function (p) { return visionTiles(def, p)[key(game.player)]; });
      }
      export function patrolStep(def, patrol) {
        var patrolDef = def.patrols[patrol.idx];
        var target = null;
        if (patrol.mode === "investigate" && patrol.target) {
          target = patrol.target;
          if (samePos(patrol.pos, target)) { patrol.mode = "look"; patrol.look = 2; return null; }
        } else if (patrol.mode === "return") {
          var best = null;
          patrolDef.waypoints.forEach(function (wpPos, i) {
            var path = bfsPath(def, patrol.pos, wpPos, false, {});
            var len = path ? path.length : 999;
            if (!best || len < best.len) best = { wp: i, len: len };
          });
          if (best) { patrol.wp = best.wp; patrol.mode = "route"; }
        }
        if (patrol.mode === "route") {
          var wpPos = patrolDef.waypoints[patrol.wp % patrolDef.waypoints.length];
          if (samePos(patrol.pos, wpPos)) {
            patrol.wp = (patrol.wp + 1) % patrolDef.waypoints.length;
            wpPos = patrolDef.waypoints[patrol.wp];
          }
          target = wpPos;
        }
        if (!target) return null;
        var path = bfsPath(def, patrol.pos, target, false, {});
        if (!path || path.length === 0) {
          if (patrol.mode === "investigate") { patrol.mode = "look"; patrol.look = 2; }
          return null;
        }
        var next = path[0];
        var dx = next.x - patrol.pos.x, dy = next.y - patrol.pos.y;
        for (var i = 0; i < DIRS.length; i++)
          if (DIRS[i].x === dx && DIRS[i].y === dy) patrol.facing = i;
        patrol.pos = next;
        if (patrol.mode === "investigate" && patrol.target && samePos(patrol.pos, patrol.target)) {
          patrol.mode = "look"; patrol.look = 2;
        }
        return next;
      }
      export function cloneGame(game) { return JSON.parse(JSON.stringify(game)); }
      export function previewSteps(def, game) {
        var out = {}, sim = cloneGame(game);
        sim.patrols.forEach(function (patrol) {
          if (patrol.mode === "look") return;
          for (var i = 0; i < patrol.speed; i++) {
            var stepped = patrolStep(def, patrol);
            if (!stepped) break;
            out[key(stepped)] = true;
          }
        });
        return out;
      }
      export function newGame(def) {
        return {
          levelId: def.id,
          player: findTiles(def, "P")[0] || {x:1,y:1},
          mp: MAX_MP, turn: 1, alert: 0, spotted: 0, hidden: false,
          names: [], namesLeft: findTiles(def, "N"), chalkLeft: findTiles(def, "C"),
          chalk: 0, doorOpen: false, student: null,
          patrols: def.patrols.map(function (pd, i) {
            return { idx: i, pos: {x:pd.start.x, y:pd.start.y}, facing: pd.facing,
                     wp: 0, mode: "route", target: null, look: 0, speed: pd.speed };
          }),
          status: "playing", message: def.intro
        };
      }
      export function ratingFor(def, game) {
        if (game.spotted === 0 && game.turn <= def.par) return "S";
        if (game.spotted <= 1) return "A";
        return "B";
      }
      export function objectiveText(def, game) {
        if (game.doorOpen) return "門開了，走出去。";
        if (game.namesLeft.length > 0)
          return "找回名字 " + game.names.length + "/" + def.names.length + "，避開紅色視線。";
        return "名字齊了。走到門邊，點名召喚學生開門。";
      }
const man=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const door=d=>findTiles(d,'E')[0];
const dirs=['↑','→','↓','←'];
export function paths(d,g){
 return reachableTiles(d,g.player,g.mp,g.doorOpen,Object.fromEntries(g.patrols.map(p=>[key(p.pos),true])));
}
function sneak(g){g.status='caught';g.message='巡邏逮到你了。可復原一步，或重新從入口出發。';}
export function patrol(d,g){
 let seen=false;
 function detect(){
  if(seen||!playerSeen(d,g))return;
  seen=true;g.alert++;g.spotted++;g.message='被巡邏看見了！警戒升高一格。';
  if(g.alert>=MAX_ALERT)sneak(g);
 }
 detect();
 for(const p of g.patrols){
  if(g.status!=='playing')break;
  if(p.mode==='look'){
   p.facing=(p.facing+1)%4;
   if(--p.look<=0){p.mode='return';p.target=null;}
   detect();continue;
  }
  for(let i=0;i<p.speed&&g.status==='playing';i++){
   if(!patrolStep(d,p))break;
   if(!g.hidden&&samePos(p.pos,g.player)){sneak(g);break;}
   detect();
  }
 }
 if(g.status==='playing'){
  if(!seen){g.alert=Math.max(0,g.alert-1);g.message=g.hidden?'你藏在置物櫃裡。移動就會出來。':objectiveText(d,g);}
  g.turn++;g.mp=MAX_MP;
 }
}
export function forecast(d,g){
 const sim=cloneGame(g);const out=new Set();const vision=new Set(g.patrols.flatMap(p=>Object.keys(visionTiles(d,p))));
 for(const p of sim.patrols){
  if(p.mode==='look'){p.facing=(p.facing+1)%4;Object.keys(visionTiles(d,p)).forEach(k=>vision.add(k));continue;}
  for(let i=0;i<p.speed;i++){const step=patrolStep(d,p);if(!step)break;out.add(key(step));Object.keys(visionTiles(d,p)).forEach(k=>vision.add(k));}
 }
 return {out,vision};
}
export function step(d,state,action,value=''){
 const g=cloneGame(state);
 if(g.status!=='playing')return null;
 const adjacent=man(g.player,door(d))===1;
 if(action==='summon'){
  if(!adjacent||g.namesLeft.length||g.doorOpen)return null;
  g.doorOpen=true;g.message='你唸出名字，無名學生替你把門推開。走進出口。';return g;
 }
 if(action==='hide'){
  if(tileAt(d,g.player)!=='L'||g.hidden)return null;
  g.hidden=true;patrol(d,g);return g;
 }
 if(action==='wait'){patrol(d,g);return g;}
 if(action==='lure'){
  if(!g.chalk||!g.mp)return null;
  const [x,y]=String(value).split(',').map(Number),p={x,y};
  if(!Number.isInteger(x)||!Number.isInteger(y)||!walkable(d,p,false)||man(g.player,p)>4||man(g.player,p)<1)return null;
  const can=g.patrols.map(v=>({v,dist:bfsPath(d,v.pos,p,false,{})?.length})).filter(x=>Number.isInteger(x.dist)).sort((a,b)=>a.dist-b.dist);
  if(!can.length)return null;
  can[0].v.mode='investigate';can[0].v.target=p;
  g.chalk--;g.mp--;g.message='粉筆敲中地面，最近的巡邏轉向聲源。';
  if(!g.mp)patrol(d,g);return g;
 }
 if(action!=='move')return null;
 const path=paths(d,g)[value];if(!path)return null;
 g.hidden=false;g.mp-=path.length;
 for(const p of path){
  g.player=p;
  const ni=g.namesLeft.findIndex(x=>samePos(x,p));
  if(ni>=0){g.namesLeft.splice(ni,1);g.names.push(d.names[g.names.length]);g.message='找回名字：'+g.names.at(-1)+'。';}
  const ci=g.chalkLeft.findIndex(x=>samePos(x,p));
  if(ci>=0){g.chalkLeft.splice(ci,1);g.chalk++;g.message='拾起粉筆：花一支可引開巡邏，留到戰役可抵消不穩定值。';}
  if(g.doorOpen&&samePos(p,door(d))){g.status='won';g.message='點名完成，契約已生效。';return g;}
 }
 if(!g.mp)patrol(d,g);
 else if(playerSeen(d,g))g.message='你在視線內。先走出斜線區再結束回合。';
 return g;
}
const rank={S:3,A:2,B:1};
export const floorOpen=(i,save)=>i===0||save.clear.includes(i*2-1);
const clean=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const act=(label,a,v='',attr='')=>'<button type="button" data-do="s-'+a+'" data-v="'+v+'" '+attr+'>'+label+'</button>';
let undo=[],throwing=false;
function beginFloor(i,save,persist){save.checkpoint=newGame(LEVELS[i]);undo=[];throwing=false;persist();}
export function steerKey(e,save,persist){
 if(e.target.closest('input, select, textarea, button, a')||!save.checkpoint||save.checkpoint.status!=='playing')return false;
 const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(i<0)return false;
 const p=save.checkpoint.player;stealthAction('move',key({x:p.x+DIRS[i].x,y:p.y+DIRS[i].y}),save,persist);return true;
}
export function stealthAction(a,v,save,persist){
 const i=Number(v),g=save.checkpoint;
 if(a==='open-battle'){
  if(!Number.isInteger(i)||i<0||i>5||!save.seals[Math.floor(i/2)]||(i>0&&!save.clear.includes(i-1)))return;
  return i;
 }
 if(a==='start'&&LEVELS[i]&&floorOpen(i,save)){beginFloor(i,save,persist);return;}
 if(!g)return;
 const d=levelDef(g.levelId);
 if(a==='map'){save.checkpoint=null;throwing=false;undo=[];persist();return;}
 if(a==='reset'){beginFloor(g.levelId-1,save,persist);return;}
 if(a==='undo'&&undo.length&&g.status!=='won'){save.checkpoint=undo.pop();throwing=false;persist();return;}
 if(a==='throw-mode'&&g.chalk&&g.mp){throwing=!throwing;return;}
 const n=step(d,g,a,v);if(!n)return;
 undo.push(g);if(undo.length>20)undo.shift();throwing=false;
 save.checkpoint=n;
 if(n.status==='won'){
  const seal={rank:ratingFor(d,n),chalk:n.chalk,turn:n.turn,names:[...n.names]};
  const old=save.seals[g.levelId-1];
  if(!old||rank[seal.rank]>rank[old.rank]||(seal.rank===old.rank&&seal.chalk>old.chalk))save.seals[g.levelId-1]=seal;
 }
 persist();
}
export function renderStealth(save){
 const g=save.checkpoint;
 if(!g)return `<section class="panel intro"><div class="kicker">找回名字 → 選擇契約 → 打進鐘塔</div><h2>鐘響以前，先把名字帶回來。</h2><p>三區遠征，每區先潛行、再打兩場戰棋。<strong>潛行評級決定該區戰鬥的開場護盾</strong>；沒用完的粉筆會降低開場不穩定值。你也可以先去訓練場試技能。</p><p class="small sub">進度存於目前瀏覽器，不需登入。</p></section><div class="records">${LEVELS.map((d,i)=>{
 const ok=floorOpen(i,save),seal=save.seals[i],n=i*2,complete=save.clear.includes(n+1);
 return `<article class="chapter-card"><div class="row between"><h3>0${i+1}｜${d.title}</h3><span class="badge">${complete?'已完成':seal?seal.rank+' 級契約':ok?'可進入':'未解鎖'}</span></div><p class="sub">${d.subtitle}</p><div class="row">${act(seal?'重試潛行':'進入潛行','start',i,ok?'':'disabled')}${[n,n+1].map((s,k)=>seal?act((save.clear.includes(s)?'✓ ':'')+'戰役 '+(k+1),'open-battle',s,s===0||save.clear.includes(s-1)?'':'disabled'):'').join('')}</div></article>`;
 }).join('')}</div>`;
 const d=levelDef(g.levelId),exit=door(d),reachable=paths(d,g),future=forecast(d,g),living=g.status==='playing';
 const cells=Array.from({length:W*H},(_,i)=>{
  const p={x:i%W,y:Math.floor(i/W)},k=key(p),mark=tileAt(d,p),you=samePos(p,g.player),guard=g.patrols.find(x=>samePos(x.pos,p)),frag=g.namesLeft.some(x=>samePos(x,p)),chalk=g.chalkLeft.some(x=>samePos(x,p)),isDoor=samePos(exit,p);
  const cls=[mark==='#'||mark==='D'?'wall':'',future.vision.has(k)?'sight':'',future.out.has(k)?'route':'',reachable[k]?'reach':'',you?'you':''].join(' ');
  const desc=you?'你':guard?'巡邏 '+dirs[guard.facing]:frag?'名字':chalk?'粉筆':isDoor?g.doorOpen?'出口':'鎖住的門':mark==='L'?'置物櫃':mark==='D'?'桌椅':mark==='#'?'牆':'地板';
  const glyph=you?'你':guard?dirs[guard.facing]:frag?'名':chalk?'筆':isDoor?g.doorOpen?'出':'門':mark==='L'?'櫃':mark==='D'?'桌':'';
  const can=living&&(throwing?(walkable(d,p,false)&&man(p,g.player)<=4&&!you):!!reachable[k]);
  return act(glyph,throwing?'lure':'move',k,`class="${cls}" aria-label="${desc} ${p.y+1} 列 ${p.x+1} 格" ${can?'':'disabled'}`);
 }).join('');
 const idx=(g.levelId-1)*2;
 return `<div class="spread arena"><section class="panel"><div class="row between"><h2>${d.title}｜點名遠征</h2>${act('章節地圖','map')}</div><div class="row hud"><span class="badge">回合 ${g.turn}</span><span class="badge">步數 ${g.mp}</span><span class="badge">警戒 ${g.alert}/${MAX_ALERT}</span><span class="badge">名字 ${g.names.length}/${d.names.length}</span><span class="badge">粉筆 ${g.chalk}</span></div>
 <div class="stealth-board" aria-label="潛行棋盤">${cells}</div><p class="small sub">綠框可走 · 紅斜線是現有與下一回合視線 · 黃框是巡邏預計路徑。</p><p class="notice" role="status">${clean(throwing?'點選 4 格內的空地投粉筆。':g.message)}</p>
 <div class="row">${act('等待／結束回合','wait','',living?'':'disabled')}${act('躲進置物櫃','hide','',living&&tileAt(d,g.player)==='L'&&!g.hidden?'':'disabled')}${act(throwing?'取消投擲':'丟粉筆','throw-mode','',living&&g.chalk&&g.mp?'':'disabled')}${act('點名召喚','summon','',living&&!g.namesLeft.length&&!g.doorOpen&&man(g.player,exit)===1?'':'disabled')}${act('復原一步','undo','',undo.length&&g.status!=='won'?'':'disabled')}${act('從入口重來','reset')}</div>
 </section><section class="panel"><h2>${g.status==='won'?'契約已生效':'點名簿'}</h2><p class="journal">${g.names.length?g.names.map(clean).join('、'):'還沒有找回任何名字。'}</p>
 ${g.status==='won'?`<p>${ratingFor(d,g)} 級 · 剩餘粉筆 ${g.chalk} 支。戰役會使用你在這區的最佳契約。</p><div class="row">${act('帶著契約進入戰役','open-battle',idx,'class="em"')}${save.clear.includes(idx)?act('進入第二場','open-battle',idx+1):''}</div>`:'<p>集齊本區名字，走到門邊點名召喚。警戒滿三格，或和巡邏撞在同一格，就得重試。</p>'}
 </section></div>`;
}
