// Half-tile coordinates: a face occupies [x,x+2) × [y,y+2). z is physical height.
export const MAX_LEVEL=100;
const suits=['wan','bamboo','dot'];
export const SYMBOLS=[...suits.flatMap(s=>Array.from({length:9},(_,i)=>`${s}${i+1}`)), 'east','south','west','north','red','green','white', ...Array.from({length:4},(_,i)=>`flower${i+1}`),...Array.from({length:4},(_,i)=>`season${i+1}`)];
export const matchKey=s=>typeof s==='string'?(s.startsWith('flower')?'flower':s.startsWith('season')?'season':s):null;
export const matches=(a,b)=>SYMBOLS.includes(a)&&SYMBOLS.includes(b)&&matchKey(a)===matchKey(b);
export const standardDeck=()=>SYMBOLS.flatMap(s=>Array(s.startsWith('flower')||s.startsWith('season')?1:4).fill(s));
export function isFree(b,i){const t=b[i];if(!t||t.removed)return false;let l=false,r=false;for(const u of b){if(u===t||u.removed)continue;const dx=u.x-t.x,dy=Math.abs(u.y-t.y);if(u.z>t.z&&Math.abs(dx)<2&&dy<2)return false;if(u.z===t.z&&dy<2){if(dx===-2)l=true;if(dx===2)r=true;}}return !l||!r;}
export const getFreeIndices=b=>b.map((_,i)=>i).filter(i=>isFree(b,i));
export const isWon=b=>b.every(t=>t.removed);
export function removePair(b,a,c){if(a===c||!isFree(b,a)||!isFree(b,c)||!matches(b[a].symbol,b[c].symbol))return false;b[a].removed=b[c].removed=true;return true;}
function seeded(seed){let state=seed>>>0;return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);}
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const names=['Черепаха','Бастион','Крепость','Цитадель','Обсидиановый храм'];
export function createLevel(n){if(!Number.isInteger(n)||n<1||n>MAX_LEVEL)throw new RangeError('Invalid level');return {number:n,version:4,shape:(n-1)%5,seed:7919+n*104729,title:names[(n-1)%5]};}
export function geometry(cfg){const b=[];const add=(x,y,z)=>b.push({id:b.length,x,y,z,symbol:'',removed:false});
 const rect=(w,h,z)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)add(2*i-w+1,2*j-h+1,z);};
 const rows=widths=>widths.forEach((w,j)=>{for(let i=0;i<w;i++)add(2*i-w+1,2*j-widths.length+1,0);});
 if(cfg.shape===0){rows([12,8,10,12,12,10,8,12]);add(-13,0,0);add(13,0,0);add(15,0,0);rect(6,6,1);rect(4,4,2);rect(2,2,3);rect(1,1,4);}
 else if(cfg.shape===1){rows([8,10,12,14,14,12,10,8]);rect(8,4,1);rect(4,4,2);rect(3,2,3);rect(2,1,4);}
 else if(cfg.shape===2){rows([10,10,12,12,12,12,10,10]);rect(8,4,1);rect(4,4,2);rect(3,2,3);rect(2,1,4);}
 else if(cfg.shape===3){rows([14,12,10,8,8,10,12,14]);rect(8,4,1);rect(4,4,2);rect(3,2,3);rect(2,1,4);}
 else {rect(12,8,0);rect(7,4,1);rect(4,3,2);rect(3,2,3);rect(2,1,4);}
 if(b.length!==144)throw new Error('Bad layout');return b;
}
// Static blocking graph, shared by bounded geometry and matching searches.
function graph(b){return b.map(t=>{const above=[],left=[],right=[];for(const u of b){const dx=u.x-t.x,dy=Math.abs(u.y-t.y);if(dy>=2)continue;if(u.z>t.z&&Math.abs(dx)<2)above.push(u.id);if(u.z===t.z&&dx===-2)left.push(u.id);if(u.z===t.z&&dx===2)right.push(u.id);}return {above,left,right};});}
function searchPlan(b,{budget=2500,rng=seeded(91213),matching=false}={}){if(!b.length)return []; // IDs are not necessarily present in synthetic tests.
 const tiles=b.map((t,id)=>({...t,id})),g=graph(tiles),live=tiles.map(t=>!t.removed),path=[],failed=new Set();let visits=0;
 function free(i){const a=g[i];return live[i]&&!a.above.some(j=>live[j])&&(!a.left.some(j=>live[j])||!a.right.some(j=>live[j]));}
 function search(left){if(!left)return true;if(++visits>budget)return false;const key=live.map(x=>+x).join('');if(failed.has(key))return false;
 const f=[];for(let i=0;i<live.length;i++)if(free(i))f.push(i);if(f.length<2)return false;
 // A little preference for higher tiles, but choose across rows AND layers.
 const rank=new Map(f.map(i=>[i,rng()*8+tiles[i].z*1.1]));f.sort((a,c)=>rank.get(c)-rank.get(a));
 for(let k=0;k<f.length-1;k++)for(let j=k+1;j<f.length;j++){if(visits>=budget)return false;const a=f[k],c=f[j];if(matching&&!matches(tiles[a].symbol,tiles[c].symbol))continue;live[a]=live[c]=false;path.push([a,c]);if(search(left-2))return true;path.pop();live[a]=live[c]=true;}
 failed.add(key);return false;
 }const remaining=live.filter(Boolean).length;return remaining%2===0&&search(remaining)?path:null;
}
export function removalPlan(b,budget=2500){return searchPlan(b,{budget});}
export function constructiveSolution(cfg,seed=cfg.seed){const b=geometry(cfg);for(let i=0;i<16;i++){const p=searchPlan(b,{rng:seeded(seed+i*31337),budget:3500});if(p)return p;}throw new Error('Layout generation failed');}
function assign(b,order,symbols,rng){const groups=new Map();for(const s of symbols){const k=matchKey(s);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(s);}const pairs=[];for(const a of groups.values()){if(a.length%2)return false;shuffle(a,rng);for(let j=0;j<a.length;j+=2)pairs.push([a[j],a[j+1]]);}if(pairs.length!==order.length)return false;shuffle(pairs,rng);order.forEach(([a,c],i)=>{b[a].symbol=pairs[i][0];b[c].symbol=pairs[i][1];});return true;}
export function makeBoard(cfg,seed=cfg.seed){const b=geometry(cfg);const order=constructiveSolution(cfg,seed);if(!assign(b,order,standardDeck(),seeded(seed^0x9e3779b9)))throw new Error('Invalid deck');return b;}
export function findPair(b,smart=false){const free=getFreeIndices(b),pairs=[];for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++)if(matches(b[free[i]].symbol,b[free[j]].symbol))pairs.push([free[i],free[j]]);if(!smart||pairs.length<2)return pairs[0]||null;
 // Bounded full matching solver when possible; fall back to a legal move, not a promise of victory.
 const plan=searchPlan(b,{matching:true,budget:1500});if(plan?.length)return plan[0];return pairs.sort((a,c)=>(b[c[0]].z+b[c[1]].z)-(b[a[0]].z+b[a[1]].z))[0];}
export function matchingPlan(b,budget=5000){return searchPlan(b,{matching:true,budget});}
export function shuffleRemaining(b,rng=Math.random){const symbols=b.filter(t=>!t.removed).map(t=>t.symbol);if(symbols.some(s=>!SYMBOLS.includes(s)))return false;const p=removalPlan(b);if(!p)return false;return assign(b,p,symbols,rng);}
