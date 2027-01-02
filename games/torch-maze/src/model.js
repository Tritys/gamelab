export const TILE=48;
export const MODES=[
 {id:'easy',n:15,floors:3,monsters:1,speed:68,fuel:0.25,light:190,hp:4,bonus:1},
 {id:'normal',n:19,floors:4,monsters:2,speed:85,fuel:0.38,light:170,hp:3,bonus:1.4},
 {id:'hard',n:23,floors:5,monsters:3,speed:100,fuel:0.50,light:150,hp:3,bonus:1.9},
 {id:'hell',n:27,floors:6,monsters:4,speed:115,fuel:0.65,light:132,hp:2,bonus:2.6}];
export const DIR=[[1,0],[-1,0],[0,1],[0,-1]];
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
export function shuffle(a,r){for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function distances(grid,x,y){const n=grid.length,d=new Int16Array(n*n).fill(-1),q=[y*n+x];if(grid[y]?.[x]!==0)return d;d[q[0]]=0;for(let i=0;i<q.length;i++){let p=q[i],a=p%n,b=p/n|0;for(const [dx,dy] of DIR){let u=a+dx,v=b+dy,k=v*n+u;if(grid[v]?.[u]===0&&d[k]<0){d[k]=d[p]+1;q.push(k);}}}return d;}
export function generate(mode,floor,seed){const r=rng(seed),n=Math.min(35,mode.n+2*Math.floor((floor-1)/2)),grid=Array.from({length:n},()=>Array(n).fill(1));grid[1][1]=0;let stack=[[1,1]];while(stack.length){let [x,y]=stack.at(-1),opts=shuffle(DIR.slice(),r).filter(([dx,dy])=>x+dx*2>0&&y+dy*2>0&&x+dx*2<n-1&&y+dy*2<n-1&&grid[y+dy*2][x+dx*2]===1);if(!opts.length){stack.pop();continue;}let [dx,dy]=opts[0];grid[y+dy][x+dx]=grid[y+dy*2][x+dx*2]=0;stack.push([x+dx*2,y+dy*2]);}
 let walls=[];for(let y=2;y<n-2;y++)for(let x=2;x<n-2;x++)if(grid[y][x]===1&&((grid[y][x-1]===0&&grid[y][x+1]===0)||(grid[y-1][x]===0&&grid[y+1][x]===0)))walls.push({x,y});for(const {x,y} of shuffle(walls,r).slice(0,Math.floor(n*n/36)))grid[y][x]=0;
 // A secret is a sealed two-cell alcove, with exactly one connection to the public maze.
 let secrets=[];for(let k=0;k<Math.max(1,Math.floor(n/10));k++){let candidates=[];for(let y=2;y<n-2;y++)for(let x=2;x<n-2;x++){if(grid[y][x]!==1)continue;let open=DIR.filter(([dx,dy])=>grid[y+dy][x+dx]===0);if(open.length!==1)continue;let [dx,dy]=open[0],rx=x-dx,ry=y-dy;if(rx<=0||ry<=0||rx>=n-1||ry>=n-1||grid[ry][rx]!==1)continue;if(DIR.every(([a,b])=>grid[ry+b][rx+a]===1))candidates.push({x,y,rx,ry});}if(!candidates.length)break;let s=candidates[Math.floor(r()*candidates.length)];grid[s.y][s.x]=2;grid[s.ry][s.rx]=3;secrets.push({...s,open:false});}
 // If the perfect maze has no two-cell solid pocket, use a sealed one-cell alcove.
 if(!secrets.length){let c=[];for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++)if(grid[y][x]===1&&DIR.filter(([dx,dy])=>grid[y+dy][x+dx]===0).length===1)c.push({x,y,rx:x,ry:y});if(c.length){let s=c[Math.floor(r()*c.length)];grid[s.y][s.x]=2;secrets.push({...s,open:false});}}
 // Fallback: carve a pocket into an expanded solid perimeter without breaking the outer wall.
 if(!secrets.length){for(let x=1;x<n-1;x++)if(grid[1][x]===0){grid.unshift(Array(n).fill(1));grid.unshift(Array(n).fill(1));for(const row of grid){row.push(1,1);}grid[1][x]=3;grid[2][x]=2;secrets.push({x,y:2,rx:x,ry:1,open:false});break;}}
 const size=grid.length,start=secrets.some(s=>s.y===2&&s.ry===1&&size!==n)?{x:1,y:3}:{x:1,y:1};const d=distances(grid,start.x,start.y),cells=[];for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++)if(d[y*size+x]>0)cells.push({x,y,d:d[y*size+x]});cells.sort((a,b)=>b.d-a.d);let exit=cells[0],key= cells[Math.floor(cells.length*.25)];let pool=shuffle(cells.filter(c=>c.d>4&&c!==exit&&c!==key),r),chests=pool.splice(0,Math.floor(size/4)+1).map((c,i)=>({...c,kind:['fuel','coin','heal','fuel','coin'][i%5],opened:false}));let enemies=pool.filter(c=>c.d>Math.min(14,Math.floor(size/2))).slice(0,mode.monsters+Math.floor((floor-1)/2)).map((c,i)=>({...c,type:i%3}));return {grid,start,exit,key,chests,secrets,enemies,seed};}
export function passable(grid,x,y,r=11){for(const [dx,dy] of [[-r,-r],[r,-r],[-r,r],[r,r]])if(grid[Math.floor((y+dy)/TILE)]?.[Math.floor((x+dx)/TILE)]!==0)return false;return true;}
export function move(grid,actor,dx,dy,r=11){if(passable(grid,actor.x+dx,actor.y,r))actor.x+=dx;if(passable(grid,actor.x,actor.y+dy,r))actor.y+=dy;}
export function center(c){return {x:(c.x+.5)*TILE,y:(c.y+.5)*TILE};}
export function tile(actor){return {x:Math.floor(actor.x/TILE),y:Math.floor(actor.y/TILE)};}
export function los(grid,a,b){let dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),steps=Math.ceil(len/9);for(let i=1;i<steps;i++)if(grid[Math.floor((a.y+dy*i/steps)/TILE)]?.[Math.floor((a.x+dx*i/steps)/TILE)]!==0)return false;return true;}
export function openSecret(level,s){if(s.open)return false;s.open=true;level.grid[s.y][s.x]=0;level.grid[s.ry][s.rx]=0;level.chests.push({x:s.rx,y:s.ry,kind:'rare',opened:false});return true;}
export const DEFAULT_SAVE={coins:0,wins:0,runs:0,secrets:0,best:{}};
export function normalizeSave(s){let out={...DEFAULT_SAVE,best:{}};for(const k of ['coins','wins','runs','secrets'])if(Number.isFinite(s?.[k]))out[k]=Math.max(0,Math.min(1e9,Math.floor(s[k])));for(const m of MODES)if(Number.isFinite(s?.best?.[m.id])&&s.best[m.id]>0)out.best[m.id]=Math.min(m.floors,s.best[m.id]);return out;}
