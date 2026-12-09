import {makeBoard,createLevel,isWon,isFree,SYMBOLS,MAX_LEVEL} from './mahjong.js';
export const MAX_SECONDS=359999;
export const MAX_HISTORY=20;
export function validateSession(s,unlocked){
 if(!s||!Number.isInteger(s.level)||s.level<1||s.level>Math.min(MAX_LEVEL,unlocked)||!Array.isArray(s.board))return null;
 const versions=s.layout===undefined?[3,2,1]:[s.layout];
 let layout,expected;
 for(const v of versions){if(![1,2,3].includes(v))continue;const candidate=makeBoard(createLevel(s.level,v===1,v));if(s.board.length===candidate.length&&s.board.every((t,i)=>t&&['id','x','y','z'].every(k=>t[k]===candidate[i][k]))){layout=v;expected=candidate;break;}}
 if(!expected)return null;
 function valid(b){if(!Array.isArray(b)||b.length!==expected.length)return false;const counts=new Map(),all=new Map(),original=new Map();
  for(let i=0;i<b.length;i++){const t=b[i],e=expected[i];if(!t||['id','x','y','z'].some(k=>t[k]!==e[k])||typeof t.removed!=='boolean'||!SYMBOLS.includes(t.symbol))return false;
   all.set(t.symbol,(all.get(t.symbol)||0)+1);original.set(e.symbol,(original.get(e.symbol)||0)+1);
   if(!t.removed)counts.set(t.symbol,(counts.get(t.symbol)||0)+1);
  }
  return !isWon(b)&&[...counts.values()].every(n=>n%2===0)&&[...original].every(([k,n])=>all.get(k)===n);
 }
 if(!valid(s.board))return null;
 const clean=b=>b.map(({id,x,y,z,symbol,removed})=>({id,x,y,z,symbol,removed}));
 // Accept only snapshots connected by a legal removal or by a shuffle.
 const history=[];let current=s.board;
 const snapshots=Array.isArray(s.history)?s.history.slice(-MAX_HISTORY).filter(h=>h&&valid(h.board)):[];
 for(let i=snapshots.length-1;i>=0;i--){const previous=snapshots[i].board;const changed=[];let legal=true,sameSymbols=true;
  for(let j=0;j<current.length;j++){const a=previous[j],b=current[j];if(a.removed&&!b.removed||a.removed&&a.symbol!==b.symbol){legal=false;break;}if(!a.removed&&b.removed)changed.push(j);if(a.symbol!==b.symbol)sameSymbols=false;}
  if(!legal||!(changed.length===0||changed.length===2&&sameSymbols&&previous[changed[0]].symbol===previous[changed[1]].symbol&&changed.every(j=>isFree(previous,j))))break;
  history.unshift({board:clean(previous),moves:previous.filter(t=>t.removed).length/2});current=previous;
 }
 return {layout,assisted:!!s.assisted,level:s.level,board:clean(s.board),seconds:Number.isFinite(s.seconds)?Math.min(MAX_SECONDS,Math.max(0,s.seconds)):0,moves:s.board.filter(t=>t.removed).length/2,history};
}
