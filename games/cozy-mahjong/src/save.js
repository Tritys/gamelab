import {geometry,createLevel,isWon,isFree,SYMBOLS,MAX_LEVEL,standardDeck,matchKey,matches} from './mahjong.js';
export const MAX_SECONDS=359999;
export const MAX_HISTORY=20;
export const HINT_LIMIT=3;
export const SHUFFLE_LIMIT=2;
export function validateSession(s,unlocked){
 if(!s||!Number.isInteger(s.level)||s.level<1||s.level>Math.min(MAX_LEVEL,unlocked)||!Array.isArray(s.board))return null;
 if(s.layout!==undefined&&s.layout!==4)return null;
 const layout=4,expected=geometry(createLevel(s.level));
 const original=new Map();for(const sym of standardDeck())original.set(sym,(original.get(sym)||0)+1);
 function valid(b){if(!Array.isArray(b)||b.length!==expected.length)return false;const counts=new Map(),all=new Map();
  for(let i=0;i<b.length;i++){const t=b[i],e=expected[i];if(!t||['id','x','y','z'].some(k=>t[k]!==e[k])||typeof t.removed!=='boolean'||!SYMBOLS.includes(t.symbol))return false;
   all.set(t.symbol,(all.get(t.symbol)||0)+1);
   if(!t.removed)counts.set(matchKey(t.symbol),(counts.get(matchKey(t.symbol))||0)+1);
  }
  return !isWon(b)&&!b.some(t=>t.removed&&b.some(u=>!u.removed&&u.z>t.z&&Math.abs(u.x-t.x)<2&&Math.abs(u.y-t.y)<2))&&[...counts.values()].every(n=>n%2===0)&&[...original].every(([k,n])=>all.get(k)===n);
 }
 if(!valid(s.board))return null;
 const clean=b=>b.map(({id,x,y,z,symbol,removed})=>({id,x,y,z,symbol,removed}));
 // Accept only snapshots connected by a legal removal or by a shuffle.
 const history=[];let current=s.board;
 const snapshots=Array.isArray(s.history)?s.history.slice(-MAX_HISTORY):[];
 for(let i=snapshots.length-1;i>=0;i--){if(!snapshots[i]||!valid(snapshots[i].board))break;const previous=snapshots[i].board;const changed=[];let legal=true,sameSymbols=true;
  for(let j=0;j<current.length;j++){const a=previous[j],b=current[j];if(a.removed&&!b.removed||a.removed&&a.symbol!==b.symbol){legal=false;break;}if(!a.removed&&b.removed)changed.push(j);if(a.symbol!==b.symbol)sameSymbols=false;}
  if(!legal||!(changed.length===0||changed.length===2&&sameSymbols&&matches(previous[changed[0]].symbol,previous[changed[1]].symbol)&&changed.every(j=>isFree(previous,j))))break;
  history.unshift({board:clean(previous),moves:previous.filter(t=>t.removed).length/2});current=previous;
 }
 const count=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0;
 const hintCount=count(s.hintCount,HINT_LIMIT),shuffleCount=count(s.shuffleCount,SHUFFLE_LIMIT);
 return {layout,hintCount,shuffleCount,assisted:!!s.assisted||hintCount>0||shuffleCount>0,level:s.level,board:clean(s.board),seconds:Number.isFinite(s.seconds)?Math.min(MAX_SECONDS,Math.max(0,s.seconds)):0,moves:s.board.filter(t=>t.removed).length/2,history};
}
