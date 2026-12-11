import {pour,isSolved} from './puzzle.js';
import {CAMPAIGN} from './campaign.js';
export const MODES=['Лёгкий','Сложный','Невозможный','Ад'];
export const clone=x=>x.map(t=>[...t]);
export const key=x=>JSON.stringify(x);
export function generate(mode,n,seed=mode*10000+n*1237){
 let r=seed>>>0; const rand=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296};
 const colors=8+mode*2; let t=Array.from({length:colors+2},(_,i)=>i<colors?Array(4).fill(i):[]), path=[]; const seen=new Set([key(t)]);
 for(let k=0;k<32+mode*20+n*2;k++){
  const options=[];
  for(let a=0;a<t.length;a++)for(let b=0;b<t.length;b++)if(a!==b&&t[b].length&&t[a].length<4){
   for(let q=1;q<=Math.min(4-t[a].length,t[b].length);q++){
    const u=clone(t), moved=u[b].splice(-q); if(!moved.every(c=>c===moved[0]))continue; u[a].push(...moved);
    if(key(pour(u,a,b))!==key(t)||seen.has(key(u)))continue;
    const mixed=u[a].length>1&&u[a].some(c=>c!==u[a][0]); options.push({u,a,b,w:mixed?5:1});
   }
  }
  if(!options.length)break; const pool=options.flatMap(o=>Array(o.w).fill(o)); const o=pool[Math.floor(rand()*pool.length)]; t=o.u; seen.add(key(t));path.unshift({from:o.a,to:o.b});
 }
 const order=t.map((_,i)=>i); for(let i=order.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 return {id:`${mode}:${n}`,mode,n,colors,tubes:order.map(i=>t[i]),solution:path.map(m=>({from:order.indexOf(m.from),to:order.indexOf(m.to)})),hidden:mode>=1&&n%4===0};
}
// No generation work at startup; old layouts remain unchanged.
export const LEVELS=CAMPAIGN.map(d=>({...d,sealed:d.mode>=2&&d.n%5===0}));
export function solve(tubes,limit=30000){
 const seen=new Set();let visits=0;function dfs(t){if(isSolved(t))return [];if(++visits>limit)return null;const k=t.map(x=>x.join(',')).sort().join('|');if(seen.has(k))return null;seen.add(k);const opts=[];
 for(let a=0;a<t.length;a++){if(!t[a].length||t[a].length===4&&t[a].every(c=>c===t[a][0]))continue;let empty=false;for(let b=0;b<t.length;b++){if(a===b)continue;if(!t[b].length){if(empty||t[a].every(c=>c===t[a][0]))continue;empty=true;}const u=pour(t,a,b);if(u)opts.push({a,b,u,w:t[b].length?10:0});}}
 opts.sort((a,b)=>b.w-a.w);for(const o of opts){const tail=dfs(o.u);if(tail)return [{from:o.a,to:o.b},...tail];if(visits>limit)break;}return null;}
 try{return dfs(tubes)}catch{return null}
}
