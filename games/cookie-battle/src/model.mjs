import {cards,byId,starter,defaultDeck,modes,stageInfo,achievements} from './content.mjs';
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const int=(n,a,b,d=a)=>Number.isFinite(n)?clamp(Math.trunc(n),a,b):d;
export const SAVE_VERSION=5, DECK_SIZE=10, MAX_BONUS=1000, MAX_GOLD=100000000;
export const craftCost=id=>typeof id==='string'&&Object.hasOwn(byId,id)?80+byId[id].rarity*70:Infinity;
export const EMBLEMS={classic:0,bronze:250,royal:500,aurora:900};
export function buyEmblem(p,id){if(typeof id!=='string'||!Object.hasOwn(EMBLEMS,id)||p.emblems.includes(id)||p.gold<EMBLEMS[id])return false;p.gold-=EMBLEMS[id];p.emblems.push(id);p.emblem=id;return true;}
export function selectEmblem(p,id){if(!p.emblems.includes(id)||!Object.hasOwn(EMBLEMS,id))return false;p.emblem=id;return true;}
const addGold=(p,n)=>{const actual=Math.min(MAX_GOLD-p.gold,n);p.gold+=actual;return actual};
export const energyCap=round=>Math.min(5,3+Math.floor((round-1)/3));
export const dayKey=(date=new Date())=>`${date.getFullYear().toString().padStart(4,'0')}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export function validDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===value&&value>='1970-01-01'}
export const premiumAvailable=(p,date=dayKey())=>validDate(date)&&(!p.daily||date>p.daily)&&!(p.dailyClaims||[]).includes(date);
export const fresh=()=>({version:SAVE_VERSION,updated:0,revision:0, tutorial:0,gold:100,owned:[...starter],deck:[...defaultDeck],cleared:{},wins:0,losses:0,hardWins:0,dailyWins:0,daily:'',dailyClaims:[],claimed:[],difficulty:'easy',sound:true,battle:null,bonus:null,emblems:['classic'],emblem:'classic',lastResult:null});
export const deckLimit=p=>Math.min(10,5+Math.floor(Object.keys(p.cleared||{}).length/5));
export const HAND_LIMIT=5, SLOTS=6;
export const enemyDeckLimit=stage=>Math.min(DECK_SIZE,5+Math.floor((stage-1)/5));
export const bossStrike=stage=>5+Math.floor(stage/20);
export const castleStats=stage=>({hp:36+Math.floor((stage-1)/10)*10,enemy:Math.round(30+stage*.55+(stageInfo(stage).boss?10:0))});
const oldCastleStats=stage=>({hp:36+Math.floor((stage-1)/10)*5,enemy:Math.round(30+stage*.78+(stageInfo(stage).boss?13:0))});
export function validDeck(deck,owned,limit=10){return Array.isArray(deck)&&Array.isArray(owned)&&deck.length>=5&&deck.length<=limit&&Array.from(deck).every(id=>typeof id==='string'&&owned.includes(id)&&Object.hasOwn(byId,id)&&deck.filter(x=>x===id).length<=2)}
function repairDeck(deck,owned,limit){const out=[];for(const id of [...(Array.isArray(deck)?deck:[]),...defaultDeck]){if(owned.includes(id)&&out.filter(x=>x===id).length<2&&out.length<limit)out.push(id);if(out.length>=5&&(!Array.isArray(deck)||deck.length<5))break}return out}
export function normalize(raw){const p=fresh();if(!raw||typeof raw!=='object'||(raw.version!=null&&(!Number.isInteger(raw.version)||raw.version<1||raw.version>SAVE_VERSION)))return p;
 p.revision=int(raw.revision,0,Number.MAX_SAFE_INTEGER,0);p.tutorial=int(raw.tutorial,0,3,0);
 for(const k of ['gold','wins','losses','hardWins','dailyWins','updated'])p[k]=int(raw[k],0,k==='updated'?Number.MAX_SAFE_INTEGER:100000000,p[k]);
 p.owned=[...new Set([...starter,...(Array.isArray(raw.owned)?raw.owned.filter(id=>typeof id==='string'&&Object.hasOwn(byId,id)):[])])];
 for(let i=1;i<=50;i++){if(!raw.cleared||!Number.isInteger(raw.cleared[i])||raw.cleared[i]<1)break;p.cleared[i]=int(raw.cleared[i],1,3);}
 p.deck=validDeck(raw.deck,p.owned,deckLimit(p))?[...raw.deck]:repairDeck(raw.deck,p.owned,deckLimit(p));
 p.dailyClaims=[...new Set([...(Array.isArray(raw.dailyClaims)?raw.dailyClaims:[]),raw.daily].filter(validDate))].sort().slice(-366);p.daily=p.dailyClaims.at(-1)||'';
 p.claimed=Array.isArray(raw.claimed)?[...new Set(raw.claimed.filter(k=>achievements.some(a=>a[0]===k)))]:[];
 p.difficulty=typeof raw.difficulty==='string'&&Object.hasOwn(modes,raw.difficulty)?raw.difficulty:'easy';p.sound=raw.sound!==false;
 p.emblems=[...new Set(['classic',...(Array.isArray(raw.emblems)?raw.emblems.filter(id=>typeof id==='string'&&Object.hasOwn(EMBLEMS,id)):[])])];p.emblem=p.emblems.includes(raw.emblem)?raw.emblem:'classic';
 const r=raw.lastResult;if(r&&typeof r==='object'&&typeof r.win==='boolean'&&typeof r.daily==='boolean'&&typeof r.expiredDaily==='boolean'&&Number.isInteger(r.stage)&&r.stage>=1&&r.stage<=50&&Number.isInteger(r.round)&&r.round>=1&&r.round<=40&&Number.isInteger(r.stars)&&r.stars>=0&&r.stars<=3&&Number.isInteger(r.reward)&&r.reward>=0&&r.reward<=120&&Number.isInteger(r.maxHp)&&r.maxHp>=36&&r.maxHp<=76&&Number.isInteger(r.hp)&&r.hp>=0&&r.hp<=r.maxHp&&Number.isInteger(r.enemyHp)&&r.enemyHp>=0&&r.enemyHp<=100&&(r.newCard===null||p.owned.includes(r.newCard))&&(r.deckUpgrade===null||[6,7,8,9,10].includes(r.deckUpgrade)))p.lastResult={win:r.win,daily:r.daily,expiredDaily:r.expiredDaily,stage:r.stage,round:r.round,stars:r.stars,reward:r.reward,maxHp:r.maxHp,hp:r.hp,enemyHp:r.enemyHp,newCard:r.newCard,deckUpgrade:r.deckUpgrade};
 if(raw.bonus&&typeof raw.bonus.id==='string'&&/^\d+-\d+-\d+$/.test(raw.bonus.id)&&raw.bonus.id.length<64&&Number.isInteger(raw.bonus.amount)&&raw.bonus.amount>0&&raw.bonus.amount<=MAX_BONUS)p.bonus={id:raw.bonus.id,amount:raw.bonus.amount};
 // Legacy fights: keep castle health, units and round, replace oversized card cycle.
 const battle=raw.battle&&typeof raw.battle==='object'?structuredClone(raw.battle):null;
 // Older versions accepted impossible attributes; clamp legacy values to actual card limits.
 if(battle&&(raw.version??1)<5)for(const k of ['board','foes'])if(Array.isArray(battle[k]))for(const u of battle[k])if(u&&typeof u.id==='string'&&Object.hasOwn(byId,u.id)&&byId[u.id].type!=='spell'){const c=byId[u.id];u.maxHp=c.hp;u.hp=int(u.hp,1,c.hp,c.hp);u.atk=int(u.atk,c.atk,40,c.atk);u.frozen=int(u.frozen,0,1,0);}
 if(battle&&(raw.version??1)<4&&Number.isInteger(battle.round)&&battle.round>=1&&battle.round<=40&&Number.isInteger(battle.stage)&&battle.stage>=1&&battle.stage<=50&&Number.isInteger(battle.seed)&&battle.seed>=0&&battle.seed<=4294967295&&['board','foes'].every(k=>Array.isArray(battle[k])&&battle[k].length===3&&Array.from(battle[k]).every(validUnit))){
  for(const k of ['board','foes'])battle[k]=battle[k].flatMap(u=>[u,null]);battle.cap=energyCap(battle.round);battle.energy=int(battle.energy,0,battle.cap,0);battle.deckSize=p.deck.length;battle.enemyDeckSize=battle.deckSize;
  const remaining=[...p.deck];battle.hand=(Array.isArray(battle.hand)?battle.hand:[]).filter(id=>{const i=remaining.indexOf(id);if(i<0)return false;remaining.splice(i,1);return true}).slice(0,HAND_LIMIT);battle.draw=remaining;battle.discard=[];battle.enemyShield=0;initEnemy(battle);delete battle.intent;draw(battle,Math.max(0,HAND_LIMIT-battle.hand.length));
 }
 if(battle&&(raw.version??1)<5&&Array.isArray(battle.board)&&battle.board.length===SLOTS&&Array.isArray(battle.foes)&&battle.foes.length===SLOTS&&battle.board.every(validUnit)&&battle.foes.every(validUnit)&&validDate(battle.date)&&Number.isInteger(battle.stage)&&battle.stage>=1&&battle.stage<=50&&Number.isInteger(battle.seed)&&battle.seed>=0&&battle.seed<=4294967295&&Number.isInteger(battle.round)&&battle.round>=1&&battle.round<=40){
  // Old saves counted living fighters twice. Keep legal deployed copies and rebuild remaining piles.
  battle.deckSize=p.deck.length;battle.enemyDeckSize=battle.deckSize; const enemyPool=[battle.enemyHand,battle.enemyDraw,battle.enemyDiscard].flatMap(a=>Array.isArray(a)?a:[]);
  const enemyCards=validDeck(enemyPool,cards.filter(c=>c.f===stageInfo(battle.stage).f).map(c=>c.id),battle.deckSize)&&enemyPool.length===battle.deckSize?enemyPool:enemyDeck(battle);
  for(const [units,h,d,discard,deck] of [['board','hand','draw','discard',p.deck],['foes','enemyHand','enemyDraw','enemyDiscard',enemyCards]]){const remain=[...deck];for(let i=0;i<SLOTS;i++){const u=battle[units][i];if(!u)continue;const at=remain.indexOf(u.id);if(at<0)battle[units][i]=null;else remain.splice(at,1)}const hand=[];for(const id of Array.isArray(battle[h])?battle[h]:[]){const at=remain.indexOf(id);if(at>=0&&hand.length<HAND_LIMIT){hand.push(id);remain.splice(at,1)}}battle[h]=hand;battle[d]=remain;battle[discard]=[];}
  battle.cap=energyCap(battle.round);battle.energy=int(battle.energy,0,battle.cap,0);battle.enemyEnergy=int(battle.enemyEnergy,0,battle.cap,battle.cap);draw(battle,HAND_LIMIT);drawEnemy(battle,HAND_LIMIT);
 }
 if(battle&&(raw.version??1)<5&&Number.isInteger(battle.stage)&&battle.stage>=1&&battle.stage<=50){battle.maxHp=36+Math.floor((battle.stage-1)/10)*5;battle.enemyMax=Math.round(30+battle.stage*.78+(stageInfo(battle.stage).boss?13:0));battle.hp=int(battle.hp,0,battle.maxHp,0);battle.enemyHp=int(battle.enemyHp,0,battle.enemyMax,0);}
 if(battle&&battle.enemyDeckSize==null)battle.enemyDeckSize=battle.deckSize;
 if(validBattle(battle)&&battle.deckSize===p.deck.length&&sameCards([...battle.hand,...battle.draw,...battle.discard,...battle.board.filter(Boolean).map(u=>u.id)],p.deck)&&battle.stage<=unlocked(p)&&(!battle.daily||unlocked(p)>=6)){p.battle=battle;p.lastResult=null;}
 return p;
}
const sameCards=(a,b)=>{if(a.length!==b.length)return false;const sorted=[...b].sort();return [...a].sort().every((id,i)=>id===sorted[i])};
export function unlocked(p){return Math.min(50,Object.keys(p.cleared).length+1)}
export const score=p=>Object.values(p.cleared).reduce((a,b)=>a+b,0);
export function rng(b){b.seed=(Math.imul(b.seed,1664525)+1013904223)>>>0;return b.seed/4294967296}
function shuffle(b,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng(b)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function draw(b,n){while(n--&&b.hand.length<HAND_LIMIT){if(!b.draw.length)b.draw=shuffle(b,b.discard.splice(0));if(!b.draw.length)break;b.hand.push(b.draw.pop())}}
function enemyDeck(b){const {f,local}=stageInfo(b.stage);const basic=cards.filter(c=>c.f===f&&c.i<=2);const pool=[...basic,...cards.filter(c=>c.f===f&&c.i===3),...cards.filter(c=>c.f===f&&c.i>=4&&c.i<=Math.min(7,Math.max(3+Math.floor((local-1)/2),Math.ceil(b.enemyDeckSize/2)-1)))];const out=[];for(let i=0;i<b.enemyDeckSize;i++){const available=(pool.some(c=>out.filter(id=>id===c.id).length<2)?pool:cards.filter(c=>c.f===f)).filter(c=>out.filter(id=>id===c.id).length<2);const c=i<3&&basic[i]?basic[i]:available[Math.floor(rng(b)*available.length)];out.push(c.id)}return out}
function initEnemy(b){b.enemyEnergy=b.cap;b.enemyShield=0;b.enemyHand=[];b.enemyDraw=shuffle(b,enemyDeck(b));b.enemyDiscard=[];drawEnemy(b,HAND_LIMIT)}
function drawEnemy(b,n){while(n--&&b.enemyHand.length<HAND_LIMIT){if(!b.enemyDraw.length)b.enemyDraw=shuffle(b,b.enemyDiscard.splice(0));if(!b.enemyDraw.length)break;b.enemyHand.push(b.enemyDraw.pop())}}
export function begin(p,stage,{daily=false,seed=Date.now()>>>0,date=dayKey()}={}){if(typeof daily!=='boolean'||!Number.isInteger(seed)||seed<0||seed>4294967295||!Object.hasOwn(modes,p.difficulty))return null;if(daily){if(unlocked(p)<6)return null;stage=Math.min(dailyStage(date),unlocked(p));}if(!validDate(date)||p.battle||!Number.isInteger(stage)||stage<1||stage>50||(!daily&&stage>unlocked(p))||!validDeck(p.deck,p.owned,deckLimit(p)))return null;
 const s=stageInfo(stage),{hp:maxHp,enemy:eHp}=castleStats(stage);
 const b={id:`${seed}-${stage}-${p.wins+p.losses}`,stage,daily,date,difficulty:p.difficulty,seed:seed>>>0,round:1,hp:maxHp,maxHp,enemyHp:eHp,enemyMax:eHp,shield:0,energy:3,cap:3,board:Array(SLOTS).fill(null),foes:Array(SLOTS).fill(null),hand:[],draw:[],discard:[],log:[],status:'playing',deckSize:p.deck.length,enemyDeckSize:enemyDeckLimit(stage)};
 b.draw=shuffle(b,[...p.deck]);draw(b,HAND_LIMIT);initEnemy(b);if(daily){b.enemyShield=4;}p.lastResult=null;p.battle=b;return b;
}
function validUnit(u){return u===null||(u&&typeof u==='object'&&typeof u.id==='string'&&Object.hasOwn(byId,u.id)&&byId[u.id].type!=='spell'&&['hp','maxHp','atk','frozen'].every(k=>Number.isInteger(u[k])&&u[k]>=0&&u[k]<=999)&&u.hp>0&&u.hp<=u.maxHp&&u.maxHp===byId[u.id].hp&&u.atk>=byId[u.id].atk&&u.atk<=40&&u.frozen<=1)}
export function validBattle(b){if(!b||typeof b!=='object'||typeof b.id!=='string'||!/^\d+-\d+-\d+$/.test(b.id)||b.id.length>=64||!Number.isInteger(b.stage)||b.stage<1||b.stage>50||typeof b.difficulty!=='string'||!Object.hasOwn(modes,b.difficulty)||typeof b.daily!=='boolean'||!validDate(b.date)||b.status!=='playing')return false;
 if(!['seed','round','hp','maxHp','enemyHp','enemyMax','shield','enemyShield','energy','enemyEnergy','cap','deckSize','enemyDeckSize'].every(k=>Number.isInteger(b[k])&&b[k]>=0&&b[k]<=(k==='seed'?4294967295:999)))return false;
 const expected=castleStats(b.stage),legacy=oldCastleStats(b.stage);
 if(!([expected,legacy].some(x=>b.maxHp===x.hp&&b.enemyMax===x.enemy))||b.round<1||b.round>40||b.hp<1||b.hp>b.maxHp||b.enemyHp<1||b.enemyHp>b.enemyMax||b.cap!==energyCap(b.round)||b.energy>b.cap||b.enemyEnergy>b.cap||b.shield>24||b.enemyShield>24||b.deckSize<5||b.deckSize>10||b.enemyDeckSize<5||b.enemyDeckSize>10)return false;
 if(!['board','foes'].every(k=>Array.isArray(b[k])&&b[k].length===SLOTS&&Array.from(b[k]).every(validUnit)))return false;
 for(const keys of [['hand','draw','discard'],['enemyHand','enemyDraw','enemyDiscard']]){if(!keys.every(k=>Array.isArray(b[k])&&b[k].length<=10)||b[keys[0]].length>HAND_LIMIT)return false;const all=[...keys.flatMap(k=>b[k]),...b[keys[0]==='hand'?'board':'foes'].filter(Boolean).map(u=>u.id)];const size=keys[0]==='hand'?b.deckSize:b.enemyDeckSize;if(all.length!==size||!validDeck(all,Object.keys(byId),size))return false;if(keys[0]==='enemyHand'&&!all.every(id=>byId[id].f===stageInfo(b.stage).f))return false;}
 return Array.isArray(b.log)&&b.log.length<=8&&b.log.every(s=>typeof s==='string'&&s.length<200);
}
function unit(c){return {id:c.id,atk:c.atk,hp:c.hp,maxHp:c.hp,frozen:0}}
export const enemyStats=(b,id)=>unit(byId[id]);
export const laneOf=i=>Math.floor(i/2);
export const opposingSlot=(units,i)=>units[i]?i:units[i^1]?i^1:-1;
function damageCastle(b,n,enemy=false){const sk=enemy?'enemyShield':'shield',hk=enemy?'enemyHp':'hp';const used=Math.min(b[sk],n);b[sk]-=used;b[hk]=Math.max(0,b[hk]-(n-used))}
function removeUnit(units,discard,i){if(units[i])discard.push(units[i].id);units[i]=null}
// Damage is conserved: a fighter absorbs at most its current HP. Excess reaches the castle shield first.
function damageFoe(b,i,p){const u=b.foes[i];if(!u)return 0;const overflow=Math.max(0,p-u.hp);u.hp-=p;if(u.hp<=0)removeUnit(b.foes,b.enemyDiscard,i);if(overflow)damageCastle(b,overflow,true);return overflow}
function hit(b,i,p){const t=opposingSlot(b.foes,i);if(t>=0)damageFoe(b,t,p);else damageCastle(b,p,true)}
function effect(b,c,i){const p=c.power;switch(c.effect){case 'hit':hit(b,i,p);break;case 'heal':b.hp=Math.min(b.maxHp,b.hp+p);break;case 'shield':b.shield=Math.min(24,b.shield+p);break;case 'rally':b.board.forEach(u=>{if(u)u.atk=Math.min(40,u.atk+p)});break;case 'splash':b.foes.forEach((u,j)=>{if(u)damageFoe(b,j,p)});break;case 'freeze':{const t=opposingSlot(b.foes,i);if(t>=0)b.foes[t].frozen=1;break}case 'freezeAll':b.foes.forEach(u=>{if(u)u.frozen=1});break;}}
export function playBlock(b,index,lane){
 if(!b||b.status!=='playing')return 'inactive';if(!Number.isInteger(index)||!Number.isInteger(lane)||lane<0||lane>=SLOTS)return 'invalid';const c=byId[b.hand[index]];if(!c)return 'invalid';if(b.energy<c.cost)return 'energy';if(c.type!=='spell')return b.board[lane]?'occupied':null;
 if(c.effect==='rally'&&!b.board.some(Boolean))return 'noAllies';if(c.effect==='rally'&&b.board.every(u=>!u||u.atk>=40))return 'maxAttack';if(c.effect==='freeze'&&opposingSlot(b.foes,lane)>=0&&b.foes[opposingSlot(b.foes,lane)].frozen)return 'alreadyFrozen';if(c.effect==='freezeAll'&&b.foes.some(Boolean)&&b.foes.every(u=>!u||u.frozen))return 'alreadyFrozen';if(c.effect==='freeze'&&opposingSlot(b.foes,lane)<0)return 'noEnemy';if(['freezeAll','splash'].includes(c.effect)&&!b.foes.some(Boolean))return 'noEnemies';if(c.effect==='heal'&&b.hp>=b.maxHp)return 'fullHealth';if(c.effect==='shield'&&b.shield>=24)return 'fullShield';return null;
}
export function canPlay(b,index,lane){return playBlock(b,index,lane)===null}
export function cardBlock(b,index){const reasons=Array.from({length:SLOTS},(_,i)=>playBlock(b,index,i));if(reasons.includes(null))return null;return reasons.every(r=>r==='occupied')?'fullBoard':reasons.every(r=>r==='noEnemy')?'noEnemies':reasons.includes('alreadyFrozen')?'alreadyFrozen':reasons[0]}
export function play(b,index,lane){if(!canPlay(b,index,lane))return false;const c=byId[b.hand[index]];b.energy-=c.cost;b.hand.splice(index,1);if(c.type==='spell')b.discard.push(c.id);else b.board[lane]=unit(c);effect(b,c,lane);if(b.enemyHp<=0)b.status='win';return true}
// Enemy has exactly the same play rules, card stats, energy and draw cycle.
function enemyView(b){return {...b,board:b.foes,foes:b.board,hand:b.enemyHand,draw:b.enemyDraw,discard:b.enemyDiscard,enemyDiscard:b.discard,energy:b.enemyEnergy,hp:b.enemyHp,maxHp:b.enemyMax,enemyHp:b.hp,enemyMax:b.maxHp,shield:b.enemyShield,enemyShield:b.shield}}
export function applyEnemy(b,index,slot){const v=enemyView(b);if(!play(v,index,slot))return false;b.enemyEnergy=v.energy;b.enemyHp=v.hp;b.hp=v.enemyHp;b.enemyShield=v.shield;b.shield=v.enemyShield;if(v.status==='win')b.status='loss';return true}
function moves(b){const out=[];for(let index=0;index<b.hand.length;index++)for(let lane=0;lane<SLOTS;lane++)if(canPlay(b,index,lane))out.push({index,lane});return out}
function heuristic(b,index,lane){const c=byId[b.hand[index]],t=opposingSlot(b.foes,lane),e=b.foes[t];let value=0,reason=c.effect;if(c.type!=='spell'){value=4+c.atk+c.hp*.45-c.cost*.7;reason=e?'defend':'open';if(e)value+=e.atk*.9+(c.atk>=e.hp?3:0)+(c.hp>e.atk?2:0)+Math.max(0,c.atk-e.hp)*1.1;else value+=3;if(c.effect==='heal')value+=Math.min(c.power,b.maxHp-b.hp);if(c.effect==='rally')value+=b.board.filter(Boolean).length*c.power;}else switch(c.effect){case 'hit':{const spill=Math.max(0,c.power-(e?.hp||0));value=c.power+(e&&c.power>=e.hp?5:0)+spill+(spill>=b.enemyHp+b.enemyShield?100:0);}break;case 'heal':value=Math.min(b.maxHp-b.hp,c.power)*(b.hp<b.maxHp*.5?1.7:.6);break;case 'shield':value=Math.min(24-b.shield,c.power)*.9;break;case 'rally':value=b.board.filter(Boolean).length*c.power*2;break;case 'splash':value=b.foes.reduce((sum,u)=>sum+(u?c.power*1.6+Math.max(0,c.power-u.hp):0),0);break;case 'freeze':value=(e?.atk||0)*1.3;break;case 'freezeAll':value=b.foes.reduce((sum,u)=>sum+(u?.atk||0),0)*1.3;break;}return {index,lane,value,reason}}
export function recommendMove(b){if(!b||b.status!=='playing')return null;return moves(b).map(m=>heuristic(b,m.index,m.lane)).sort((a,c)=>c.value-a.value)[0]||null}
// Pure preview of simultaneous attacks. Shared targets absorb their HP only once;
// slot order attributes the overflow for visuals without changing simultaneous resolution.
export function attackPlan(b){const attacks=[];for(const [side,units,other] of [['ally',b.board,b.foes],['foe',b.foes,b.board]]){const remaining=other.map(u=>u?.hp||0);for(let i=0;i<SLOTS;i++){const u=units[i];if(!u)continue;const power=u.frozen?0:u.atk,targetSlot=opposingSlot(other,i);const absorbed=targetSlot>=0?Math.min(power,remaining[targetSlot]):0;if(targetSlot>=0)remaining[targetSlot]-=absorbed;attacks.push({side,lane:i,targetSlot,target:targetSlot>=0?(side==='ally'?'foe':'ally'):(side==='ally'?'enemy':'you'),power,frozen:!!u.frozen,absorbed,piercing:targetSlot>=0?power-absorbed:0,castleDamage:power-absorbed});}}return attacks}
function clash(b){const attacks=attackPlan(b),damageA=Array(SLOTS).fill(0),damageE=Array(SLOTS).fill(0);let castleA=0,castleE=0;
 for(const a of attacks){if(a.targetSlot>=0)(a.side==='ally'?damageE:damageA)[a.targetSlot]+=a.absorbed;if(a.side==='ally')castleE+=a.castleDamage;else castleA+=a.castleDamage;}
 for(const [units,damage,discard] of [[b.board,damageA,b.discard],[b.foes,damageE,b.enemyDiscard]])for(let i=0;i<SLOTS;i++){const u=units[i];if(u){u.hp-=damage[i];u.frozen=Math.max(0,u.frozen-1);if(u.hp<=0)removeUnit(units,discard,i)}}
 damageCastle(b,castleA);damageCastle(b,castleE,true);return attacks;
}
function cloneCombat(b){return {...b,board:b.board.map(u=>u&&({...u})),foes:b.foes.map(u=>u&&({...u})),hand:[...b.hand],discard:[...b.discard],enemyDiscard:[...b.enemyDiscard]}}
function evaluate(b){const x=cloneCombat(b);clash(x);if(x.enemyHp<=0&&x.hp>0)return 10000;if(x.hp<=0)return -10000;const army=units=>units.reduce((s,u)=>s+(u?u.atk*2.6+u.hp*.8:0),0);return (x.hp-x.enemyHp)*1.5+(x.shield-x.enemyShield)*.7+army(x.board)-army(x.foes)}
// Hard: bounded beam search over legal multi-card sequences; evaluate simultaneous combat.
export function hardMove(v){let best=null,bestValue=evaluate(v);let beam=[{state:v,first:null,value:bestValue}];for(let depth=0;depth<3;depth++){const next=[];for(const node of beam){if(node.state.status!=='playing')continue;for(const m of moves(node.state)){const state=cloneCombat(node.state);play(state,m.index,m.lane);const value=state.status==='win'?20000:evaluate(state);const first=node.first||m;if(value>bestValue+.001){bestValue=value;best=first}next.push({state,first,value})}}next.sort((a,b)=>b.value-a.value);beam=next.slice(0,3);if(!beam.length)break;}return best}
export function enemyMove(b){const v=enemyView(b),legal=moves(v);if(!legal.length)return null;
 const ranked=legal.map(m=>heuristic(v,m.index,m.lane)).sort((a,c)=>c.value-a.value);const first=b.enemyEnergy===b.cap;
 const deploy=ranked.filter(m=>byId[v.hand[m.index]].type!=='spell');
 // Easy still plays at least one legal card each turn. Prefer defending, but make imperfect decisions.
 if(b.difficulty==='easy'){if(!first&&rng(b)<.75)return null;const choices=(!v.board.some(Boolean)&&deploy.length?deploy:ranked).slice(0,Math.max(3,Math.ceil(ranked.length*0.8)));return choices[Math.floor(rng(b)*choices.length)]}
 if(b.difficulty==='hard'){const best=hardMove(v);if(best&&rng(b)<.12){const alternatives=ranked.filter(m=>m.index!==best.index||laneOf(m.lane)!==laneOf(best.lane)).slice(0,6);if(alternatives.length)return alternatives[Math.floor(rng(b)*alternatives.length)]}return best||(!v.board.some(Boolean)?deploy[0]:null)||null;}
 if(!first&&rng(b)<.12)return null;return rng(b)<.15?ranked[Math.floor(rng(b)*Math.min(4,ranked.length))]:ranked[0];}
export function endTurn(b,trace=null){if(!b||b.status!=='playing')return false;const {boss,f}=stageInfo(b.stage);const snap=()=>trace?structuredClone(b):null;const emit=(kind,before,extra={})=>{if(trace)trace.push({kind,before,after:snap(),...extra})};
 for(let k=0;k<5&&b.status==='playing';k++){const before=snap(),m=enemyMove(b);if(!m)break;const id=b.enemyHand[m.index];if(!applyEnemy(b,m.index,m.lane))break;emit(byId[id].type==='spell'?'enemySpell':'deploy',before,{lane:m.lane,id})}
 if(b.status==='playing'){let before=snap();const attacks=clash(b);emit('clash',before,{attacks});if(boss&&b.round%3===0&&b.enemyHp>0&&b.hp>0){before=snap();damageCastle(b,bossStrike(b.stage));if(f===0)b.foes.forEach(u=>{if(u){u.hp=Math.min(u.maxHp,u.hp+2);u.atk=Math.min(40,u.atk+1)}});if(f===1)b.foes.forEach(u=>{if(u)u.atk=Math.min(40,u.atk+1)});if(f===2)b.enemyHp=Math.min(b.enemyMax,b.enemyHp+5);if(f===3)b.foes.forEach(u=>{if(u)u.hp=Math.min(u.maxHp,u.hp+3)});if(f===4){const target=b.board.find(Boolean);if(target)target.frozen=1;}emit('boss',before,{f});}}
 if(b.hp<=0)b.status='loss';else if(b.enemyHp<=0)b.status='win';else if(b.round>=40)b.status='loss';else{b.round++;b.cap=energyCap(b.round);b.energy=b.enemyEnergy=b.cap;draw(b,3);drawEnemy(b,3)}return true;
}
export function finish(p,today=dayKey()){const b=p.battle;if(!b||!['win','loss'].includes(b.status))return null;const win=b.status==='win';let reward=0,newCard=null,stars=0;const first=!p.cleared[b.stage],oldLimit=deckLimit(p);if(win){p.wins=Math.min(MAX_GOLD,p.wins+1);if(b.difficulty==='hard')p.hardWins=Math.min(MAX_GOLD,p.hardWins+1);
 if(b.daily){if(b.date===today&&premiumAvailable(p,today)){p.daily=b.date;p.dailyClaims=[...new Set([...p.dailyClaims,b.date])].sort().slice(-366);p.dailyWins=Math.min(MAX_GOLD,p.dailyWins+1);reward=120}else reward=15;}else{stars=b.hp>=b.maxHp*.85&&b.round<=8?3:b.hp>=b.maxHp*.45&&b.round<=15?2:1;p.cleared[b.stage]=Math.max(p.cleared[b.stage]||0,stars);reward=first?45+(b.stage%10===0?65:0):15;if(first){const missing=cards.filter(c=>!p.owned.includes(c.id)).sort((a,c)=>a.rarity-c.rarity||a.f-c.f||a.i-c.i);if(missing.length){newCard=missing[0].id;p.owned.push(newCard)}}}reward=addGold(p,reward);if(reward>0)p.bonus={id:b.id,amount:Math.min(MAX_BONUS,(p.bonus?.amount||0)+reward)};
 }else p.losses=Math.min(MAX_GOLD,p.losses+1);p.battle=null;return p.lastResult={win,reward,newCard,stars,stage:b.stage,daily:b.daily,round:b.round,hp:b.hp,maxHp:b.maxHp,enemyHp:b.enemyHp,expiredDaily:b.daily&&b.date!==today,deckUpgrade:deckLimit(p)>oldLimit?deckLimit(p):null};}
export function claimBonus(p,id){if(!p.bonus||p.bonus.id!==id)return false;addGold(p,p.bonus.amount);p.bonus=null;return true}
export function craft(p,id){if(typeof id!=='string'||!Object.hasOwn(byId,id)||p.owned.includes(id))return false;const cost=craftCost(id);if(p.gold<cost)return false;p.gold-=cost;p.owned.push(id);return true}
export function claimAchievement(p,id){const a=achievements.find(x=>x[0]===id);if(!a||p.claimed.includes(id)||!a[3](p))return false;addGold(p,a[4]);p.claimed.push(id);return true}
export function dailyStage(date=dayKey()){if(!validDate(date))return 1;return 1+([...date].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,0)>>>0)%15}
