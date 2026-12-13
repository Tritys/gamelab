export const TILE=48;
export const MODES=[
 {id:'easy',n:15,floors:3,monsters:1,speed:68,fuel:0.25,light:190,hp:4,bonus:1},
 {id:'normal',n:19,floors:4,monsters:2,speed:85,fuel:0.38,light:170,hp:3,bonus:1.4},
 {id:'hard',n:23,floors:5,monsters:3,speed:100,fuel:0.50,light:150,hp:3,bonus:1.9},
 {id:'hell',n:27,floors:6,monsters:4,speed:115,fuel:0.65,light:132,hp:2,bonus:2.6},
 {id:'endless',n:21,floors:Infinity,monsters:3,speed:94,fuel:.45,light:155,hp:3,bonus:1.6},
 {id:'daily',n:19,floors:3,monsters:2,speed:85,fuel:.38,light:170,hp:3,bonus:1.4},
 {id:'speed',n:17,floors:3,monsters:2,speed:85,fuel:.38,light:175,hp:3,bonus:1.4}];
export const DIR=[[1,0],[-1,0],[0,1],[0,-1]];
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
export function shuffle(a,r){for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function distances(grid,x,y){const n=grid.length,d=new Int16Array(n*n).fill(-1),q=[y*n+x];if(grid[y]?.[x]!==0)return d;d[q[0]]=0;for(let i=0;i<q.length;i++){let p=q[i],a=p%n,b=p/n|0;for(const [dx,dy] of DIR){let u=a+dx,v=b+dy,k=v*n+u;if(grid[v]?.[u]===0&&d[k]<0){d[k]=d[p]+1;q.push(k);}}}return d;}
export function generate(mode,floor,seed){const r=rng(seed),base=Math.min(35,mode.n+2*Math.floor((floor-1)/2)),n=base,grid=Array.from({length:n},()=>Array(n).fill(1));grid[1][1]=0;let stack=[[1,1]];while(stack.length){let [x,y]=stack.at(-1),opts=shuffle(DIR.slice(),r).filter(([dx,dy])=>x+dx*2>0&&y+dy*2>0&&x+dx*2<n-1&&y+dy*2<n-1&&grid[y+dy*2][x+dx*2]===1);if(!opts.length){stack.pop();continue;}let [dx,dy]=opts[0];grid[y+dy][x+dx]=grid[y+dy*2][x+dx*2]=0;stack.push([x+dx*2,y+dy*2]);}
 let walls=[];for(let y=2;y<n-2;y++)for(let x=2;x<n-2;x++)if(grid[y][x]===1&&((grid[y][x-1]===0&&grid[y][x+1]===0)||(grid[y-1][x]===0&&grid[y+1][x]===0)))walls.push({x,y});for(const {x,y} of shuffle(walls,r).slice(0,Math.floor(n*n/36)))grid[y][x]=0;
 // Reserve a sealed 3x3 chamber in an expanded eastern wing. The only entry is a cracked wall.
 const size0=n+4;for(const row of grid)while(row.length<size0)row.push(1);while(grid.length<size0)grid.push(Array(size0).fill(1));
 let entrances=[];for(let y=2;y<n-3;y++)if(grid[y][n-2]===0)entrances.push(y);
 let sy=entrances.length?entrances[Math.floor(r()*entrances.length)]:1;
 let top=Math.max(1,Math.min(sy-1,size0-5));let room=[];
 for(let y=top;y<top+3;y++)for(let x=n;x<n+3;x++){grid[y][x]=3;room.push({x,y});}
 grid[sy][n-1]=2;let secrets=[{x:n-1,y:sy,rx:n+1,ry:top+1,room,open:false}];
 const size=grid.length,start={x:1,y:1};const d=distances(grid,start.x,start.y),cells=[];for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++)if(d[y*size+x]>0&&!(x===n-2&&y===sy))cells.push({x,y,d:d[y*size+x]});cells.sort((a,b)=>b.d-a.d);let exit=cells[0],key= cells[Math.floor(cells.length*.40)];let pool=shuffle(cells.filter(c=>c.d>4&&c!==exit&&c!==key),r),chests=pool.splice(0,Math.floor(size/4)+1).map((c,i)=>({...c,kind:['fuel','coin','heal','potion','map','mimic','fuel'][i%7],opened:false}));// Give each floor a recoverable oil supply before the far objective.
 const early=chests.reduce((a,b)=>a.d<b.d?a:b);const oil=chests.find(c=>c.kind==='fuel');[early.kind,oil.kind]=[oil.kind,early.kind];
 // A fuel chest on the mandatory route, before half the initial tank is consumed.
 const path=shortestPath(grid,start,key);const fuelCell=path.slice(2,Math.max(3,Math.floor(path.length/2))).find(c=>!chests.some(z=>z.x===c.x&&z.y===c.y)&&!(c.x===n-2&&c.y===sy));if(fuelCell){early.x=fuelCell.x;early.y=fuelCell.y;early.d=d[fuelCell.y*size+fuelCell.x];pool=pool.filter(c=>c.x!==early.x||c.y!==early.y);}
 let enemies=pool.filter(c=>c.d>Math.min(14,Math.floor(size/2))).slice(0,Math.min(14,mode.monsters+Math.floor((floor-1)/2))).map((c,i)=>({...c,type:(i+floor-1)%9}));if(floor===mode.floors||floor%5===0){const c=pool.find(c=>c.d>12&&!enemies.some(e=>e.x===c.x&&e.y===c.y));if(c)enemies.push({...c,type:7,boss:true});}
 for(const e of enemies)if(e.type===5){const loc=pool.filter(c=>c.d>5&&!enemies.some(z=>z!==e&&z.x===c.x&&z.y===c.y)).sort((a,b)=>Math.hypot(a.x-key.x,a.y-key.y)-Math.hypot(b.x-key.x,b.y-key.y))[0];if(loc){e.x=loc.x;e.y=loc.y;}}
 const used=new Set([key,exit,...chests,...enemies].map(c=>`${c.x},${c.y}`));
 // The shortest start→key→exit route must not contain unavoidable traps.
 const route=new Set([...shortestPath(grid,start,key),...shortestPath(grid,key,exit)].map(c=>`${c.x},${c.y}`));
 const traps=pool.filter(c=>c.d>5&&!used.has(`${c.x},${c.y}`)&&!route.has(`${c.x},${c.y}`)).slice(0,Math.min(7,Math.floor(floor/2)+2)).map((c,i)=>({...c,kind:['spikes','rocks','ice','false'][i%4],cool:0}));return {grid,start,exit,key,chests,secrets,enemies,traps,theme:(floor-1)%4,seed};}
export function passable(grid,x,y,r=11){for(const [dx,dy] of [[-r,-r],[r,-r],[-r,r],[r,r]])if(grid[Math.floor((y+dy)/TILE)]?.[Math.floor((x+dx)/TILE)]!==0)return false;return true;}
export function move(grid,actor,dx,dy,r=11){if(!Number.isFinite(dx)||!Number.isFinite(dy))return;const steps=Math.min(128,Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/8)));if(Math.max(Math.abs(dx),Math.abs(dy))/steps>8)return;for(let i=0;i<steps;i++){if(passable(grid,actor.x+dx/steps,actor.y,r))actor.x+=dx/steps;if(passable(grid,actor.x,actor.y+dy/steps,r))actor.y+=dy/steps;}}
export function center(c){return {x:(c.x+.5)*TILE,y:(c.y+.5)*TILE};}
export function tile(actor){return {x:Math.floor(actor.x/TILE),y:Math.floor(actor.y/TILE)};}
// Exact grid traversal: no corner peeking through diagonally touching walls.
export function los(grid,a,b){let x=Math.floor(a.x/TILE),y=Math.floor(a.y/TILE),ex=Math.floor(b.x/TILE),ey=Math.floor(b.y/TILE);const dx=b.x-a.x,dy=b.y-a.y,sx=Math.sign(dx),sy=Math.sign(dy),clear=(u,v)=>grid[v]?.[u]===0;if(!clear(x,y)||!clear(ex,ey))return false;let tx=dx?((sx>0?(x+1)*TILE:x*TILE)-a.x)/dx:Infinity,ty=dy?((sy>0?(y+1)*TILE:y*TILE)-a.y)/dy:Infinity;while(x!==ex||y!==ey){if(x===ex)tx=Infinity;if(y===ey)ty=Infinity;if(Math.abs(tx-ty)<1e-10){if(!clear(x+sx,y)||!clear(x,y+sy))return false;x+=sx;y+=sy;tx+=TILE/Math.abs(dx);ty+=TILE/Math.abs(dy);}else if(tx<ty){x+=sx;tx+=TILE/Math.abs(dx);}else{y+=sy;ty+=TILE/Math.abs(dy);}if(!clear(x,y))return false;}return true;}
export function openSecret(level,s){if(s.open)return false;s.open=true;level.grid[s.y][s.x]=0;for(const c of s.room||[{x:s.rx,y:s.ry}])level.grid[c.y][c.x]=0;level.chests.push({x:s.rx,y:s.ry,kind:'rare',opened:false});level.merchant={x:s.rx+1,y:s.ry};return true;}
export const DEFAULT_SAVE={coins:0,wins:0,runs:0,secrets:0,best:{},upgrades:{},achievements:[],skin:'default',skins:['default'],daily:{},settings:{sfx:.7,ambient:.4,invert:false,vibration:true},speedBest:0,updated:0,tutorial:false,reviewed:false};
export const UPGRADES={hp:{cost:80,max:3},fuel:{cost:65,max:3},light:{cost:75,max:3},revive:{cost:180,max:1}};
export const SKINS={default:0,ember:100,forest:120,royal:180};
export function normalizeSave(s){let out=structuredClone(DEFAULT_SAVE);const integer=(v,max=1e9)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;for(const k of ['coins','wins','runs','secrets','speedBest','updated'])out[k]=integer(s?.[k],k==='updated'?Number.MAX_SAFE_INTEGER:1e9);for(const m of MODES)if(Number.isFinite(s?.best?.[m.id])&&s.best[m.id]>0)out.best[m.id]=integer(s.best[m.id],Math.min(1e9,m.floors));for(const [k,v] of Object.entries(UPGRADES))out.upgrades[k]=integer(s?.upgrades?.[k],v.max);out.achievements=Array.isArray(s?.achievements)?[...new Set(s.achievements.filter(x=>['first','secrets','hell','onehp','daily'].includes(x)))]:[];out.skins=['default',...Object.keys(SKINS).filter(k=>k!=='default'&&Array.isArray(s?.skins)&&s.skins.includes(k))];out.skin=out.skins.includes(s?.skin)?s.skin:'default';for(const k of ['sfx','ambient'])if(Number.isFinite(s?.settings?.[k]))out.settings[k]=Math.max(0,Math.min(1,s.settings[k]));for(const k of ['invert','vibration'])if(typeof s?.settings?.[k]==='boolean')out.settings[k]=s.settings[k];for(const k of ['played','reward','ad','upgrade','speedReward'])if(typeof s?.daily?.[k]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s.daily[k]))out.daily[k]=s.daily[k];if(s?.rankVersion!==2)out.speedBest=0;out.rankVersion=2;out.tutorial=s?.tutorial===true;out.reviewed=s?.reviewed===true;return out;}
export function dayKey(now=new Date()){return now.toISOString().slice(0,10)}
export function dailySeed(day=dayKey()){let n=2166136261;for(const c of day)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function buyUpgrade(save,k){let u=UPGRADES[k],lv=save.upgrades[k]||0;if(!Object.hasOwn(UPGRADES,k)||!u||!Number.isInteger(lv)||lv<0||lv>=u.max||save.coins<u.cost*(lv+1))return false;save.coins-=u.cost*(lv+1);save.upgrades[k]=lv+1;return true;}
export function recordFloor(save,s){if(!Number.isSafeInteger(s.floor)||s.floor<1||s.floor>s.mode.floors||s.countedWin||(s.countedFloor||0)>=s.floor)return false;s.countedFloor=s.floor;save.best[s.mode.id]=Math.max(save.best[s.mode.id]||0,s.floor);if(s.floor>=s.mode.floors&&!s.countedWin){s.countedWin=true;save.wins=Math.min(1e9,save.wins+1);}return true;}

export const competitive=m=>m.id==='daily'||m.id==='speed';
export const canClaim=(last,day)=>!last||last<day;
export function credit(save,n){if(!Number.isSafeInteger(n)||n<=0)return 0;const actual=Math.min(n,Math.max(0,1e9-save.coins));save.coins+=actual;return actual;}
export function dailyPayout(save,s){const field=s.mode.id==='daily'?'played':'speedReward';if(!competitive(s.mode)||!s.countedWin||!canClaim(save.daily[field],s.day))return 0;save.daily[field]=s.day;return credit(save,s.coins+(s.mode.id==='daily'?50:0));}
export function lightRadius(s,save){return 65+(s.mode.light-65+(competitive(s.mode)?0:(save.upgrades.light||0)*15))*Math.sqrt(Math.max(0,Math.min(100,s.fuel))/100);}

const EPOCH=Date.UTC(2020,0,1);
export function dailyRank(day,seconds){let index=Math.floor((Date.parse(day+'T00:00:00Z')-EPOCH)/86400000);return index*100000+99999-Math.min(99998,Math.max(1,Math.ceil(seconds)));}
export function decodeDailyRank(score){if(!Number.isSafeInteger(score)||score<100000||score>2147483647||score%100000===0||score%100000===99999)return null;return {day:dayKey(new Date(EPOCH+Math.floor(score/100000)*86400000)),seconds:99999-score%100000};}

export function shortestPath(grid,start,end){const n=grid.length,d=distances(grid,start.x,start.y);let p={x:end.x,y:end.y};if(d[p.y*n+p.x]<0)return [];const path=[p];while(p.x!==start.x||p.y!==start.y){const prev=DIR.map(([dx,dy])=>({x:p.x+dx,y:p.y+dy})).find(q=>grid[q.y]?.[q.x]===0&&d[q.y*n+q.x]===d[p.y*n+p.x]-1);if(!prev)return [];path.push(prev);p=prev;}return path.reverse();}

// Difficulty-dependent damage grace, shared by traps and enemies.
export const hitGrace=mode=>({easy:2.5,normal:2,hard:1.7,hell:1.5})[mode.id]||2;
export function runCredit(save,s,n){if(!Number.isSafeInteger(n)||n<=0)return 0;const amount=Math.min(n,Math.max(0,1e9-s.coins));const actual=competitive(s.mode)?amount:credit(save,amount);s.coins+=actual;return actual;}
