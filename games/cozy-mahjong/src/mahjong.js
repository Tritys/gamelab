export const SYMBOLS=["🌸","🍃","🦋","🍄","🌷","⭐","🍀","🪷","🐝","🍑","🌻","🐞","🌙","🍓","🌼","🐸","🪺","🍯"];
export const MAX_LEVEL=100;
export function isFree(b,i){const t=b[i];if(!t||t.removed)return false;let l=false,r=false;for(const u of b){if(u===t||u.removed)continue;const dx=u.x-t.x,dy=Math.abs(u.y-t.y);if(u.z>t.z&&Math.abs(dx)<2&&dy<2)return false;if(u.z===t.z&&dy<2){if(dx===-2)l=true;if(dx===2)r=true;}}return !l||!r;}
export const getFreeIndices=b=>b.map((_,i)=>i).filter(i=>isFree(b,i));
export function findPair(b,smart=false){
 const free=getFreeIndices(b), seen=new Map(), pairs=[];
 for(const i of free){const group=seen.get(b[i].symbol)||[];for(const j of group)pairs.push([j,i]);group.push(i);seen.set(b[i].symbol,group);}
 if(!smart||pairs.length<2)return pairs[0]||null;
 // One-step lookahead: prefer a move that leaves another pair available.
 let best=null,score=-Infinity;
 for(const p of pairs){const copy=b.map((t,i)=>({...t,removed:t.removed||p.includes(i)}));const next=getFreeIndices(copy);const value=next.length-free.length+2+(findPair(copy)||isWon(copy)?100:0)+.1*(b[p[0]].z+b[p[1]].z);if(value>score){best=p;score=value;}}
 return best;
}
export function removePair(b,a,c){if(a===c||!isFree(b,a)||!isFree(b,c)||b[a].symbol!==b[c].symbol)return false;b[a].removed=b[c].removed=true;return true;}
export const isWon=b=>b.every(t=>t.removed);
export function createLevel(n,legacy=false,version=3){if(!Number.isInteger(n)||n<1||n>MAX_LEVEL)throw new RangeError("Invalid level");const w=Math.min(10,4+2*Math.floor((n-1)/12)),h=Math.min(7,3+Math.floor((n-1)/8)),shape=legacy?n%4:n%8;let rows=[];for(let y=0;y<h;y++){let width=w;if(shape===1||shape===3)width=Math.max(2,w-2*Math.floor(Math.abs(y-(h-1)/2)));if(!legacy){if(shape===4)width=Math.max(2,w-2*(h-1-y));if(shape===5)width=y===0||y===h-1?w:Math.max(2,w-4);if(shape===6)width=Math.max(2,w-2*Math.floor(Math.abs(y-(h-1)/2)));if(shape===7)width=y%2===0?w:Math.max(2,w-4);}if(!legacy&&version>=3){if(shape===2)width=Math.max(2,w-2*y);if(shape===3)width=Math.max(2,w-2*Math.floor(Math.min(y,h-1-y)));if(shape===6)width=Math.max(2,w-2*(y%3));}rows.push([width,y,0]);}if(!legacy&&version>=3){if(n>=3)for(let y=1;y<h-1;y++){const width=Math.min(rows[y][0],rows[y+1][0])-2;if(width>=2)rows.push([width,y,1]);}if(n>=20){const y=Math.floor(h/2),a=rows.find(r=>r[2]===1&&r[1]===y-1),b=rows.find(r=>r[2]===1&&r[1]===y);const width=Math.min(a?.[0]||0,b?.[0]||0)-2;if(width>=2)rows.push([width,y,2]);}}else{if(n>=3)for(let y=1;y<h-1;y++)rows.push([Math.max(2,w-2),y,1]);if(n>=20)rows.push([Math.max(2,w-4),Math.floor(h/2),2]);}return {number:n,version:legacy?1:version,seed:7919+n*104729,rows,title:["Лунный пруд","Цветочная поляна","Бамбуковая роща","Сад бабочек","Тихая долина","Звёздная аллея","Чайный домик","Розовая заря","Солнечный холм","Сад фонарей","Лесная тропа","Радужный ручей"][(n-1)%12]};}
function seeded(seed){let state=seed>>>0;return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);}
function geometry(cfg){const b=[];for(const [w,y,z] of cfg.rows)for(let j=0;j<w;j++)b.push({id:b.length,x:2*j-w+z%2,y:2*y+z%2,z,symbol:'',removed:false});return b;}
function constructive(cfg,b,rand){const order=[];
 if((cfg.version||2)<3){for(const [w,y,z] of [...cfg.rows].sort((a,b)=>b[2]-a[2])){const row=b.filter(t=>t.z===z&&t.y===2*y+z%2);for(let j=0;j<w/2;j++)order.push([row[j].id,row[w-1-j].id]);}return order;}
 // Every layer contains an even number of tiles. Among its remaining tiles,
 // at least two are free edges until the layer is empty. Choose random edges
 // across rows rather than always putting identical symbols at opposite ends.
 const copy=b.map(t=>({...t}));for(let z=Math.max(...b.map(t=>t.z));z>=0;z--){while(copy.some(t=>t.z===z&&!t.removed)){const free=getFreeIndices(copy).filter(i=>copy[i].z===z);if(free.length<2)throw new Error('Invalid layer geometry');const a=free.splice(Math.floor(rand()*free.length),1)[0];const c=free[Math.floor(rand()*free.length)];copy[a].removed=copy[c].removed=true;order.push([a,c]);}}
 return order;
}
export function constructiveSolution(cfg,seed=cfg.seed){return constructive(cfg,geometry(cfg),seeded(seed));}
export function makeBoard(cfg,seed=cfg.seed){const rand=seeded(seed),b=geometry(cfg),order=constructive(cfg,b,rand);const syms=order.map((_,i)=>SYMBOLS[i%SYMBOLS.length]);for(let i=syms.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[syms[i],syms[j]]=[syms[j],syms[i]];}order.forEach(([a,c],i)=>{b[a].symbol=b[c].symbol=syms[i];});return b;}
// A bounded constructive search: prefer free edges in the same row, then cross-row pairs.
export function removalPlan(b, budget=1800){
 const copy=b.map(t=>({...t})), path=[], failed=new Set();let visits=0;
 function search(){if(++visits>budget)return false;if(isWon(copy))return true;
  const key=copy.map(t=>t.removed?'1':'0').join('');if(failed.has(key))return false;
  const free=getFreeIndices(copy);if(free.length<2)return false;
  const pairs=[];for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++){
   const a=free[i],c=free[j],u=copy[a],v=copy[c];
   pairs.push([a,c, (u.z+v.z)*100+(u.z===v.z&&u.y===v.y?50:0)+Math.abs(u.x-v.x)*.1]);
  }
  pairs.sort((a,c)=>c[2]-a[2]);
  for(const [a,c] of pairs){if(visits>=budget)break;copy[a].removed=copy[c].removed=true;path.push([a,c]);if(search())return true;path.pop();copy[a].removed=copy[c].removed=false;}
  failed.add(key);return false;
 }
 return search()?path:null;
}
export function shuffleRemaining(b,rng=Math.random){
 const counts=new Map();for(const t of b)if(!t.removed){if(!SYMBOLS.includes(t.symbol))return false;counts.set(t.symbol,(counts.get(t.symbol)||0)+1);}
 const pairs=[];for(const [s,n] of counts){if(n%2)return false;for(let i=0;i<n/2;i++)pairs.push(s);}
 const order=removalPlan(b);if(!order)return false;
 for(let i=pairs.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]];}
 order.forEach(([a,c],i)=>{b[a].symbol=b[c].symbol=pairs[i];});return true;
}
