import {SAVE_KEY,ZONES,SHIPS,UPGRADES,MODULES,ACHIEVEMENTS,MAX_LEVEL} from '../config.js';
export const LIMIT=1_000_000_000;
const n=(x,max=LIMIT)=>typeof x==='number'&&Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0;
export const dayKey=(now=new Date())=>now.toISOString().slice(0,10);
export function weekKey(now=new Date()){const d=new Date(now);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return dayKey(d);}
export function fresh(){return {version:1,coins:0,total:0,lifetimeTotal:0,prestige:0,earned:0,best:0,trips:0,ship:0,owned:[0],zone:0,upgrades:{magnet:0,engine:0,armor:0,cargo:0},modules:{refinery:0,repair:0,scanner:0,drone:0},achievements:[],sound:true,effects:true,revision:0,updatedAt:0,daily:{day:'',count:0,claimed:false},weekly:{day:'',count:0,claimed:false}}}
export function normalize(raw){const s=fresh();if(!raw||typeof raw!=='object'||raw.version!==1)return s;for(const k of ['coins','total','lifetimeTotal','earned','best','trips','revision'])s[k]=n(raw[k]);s.lifetimeTotal=Math.max(s.total,s.lifetimeTotal);s.prestige=n(raw.prestige,5);s.updatedAt=n(raw.updatedAt,Date.now()+60000);for(const group of ['upgrades','modules'])for(const k of Object.keys(s[group]))s[group][k]=n(raw[group]?.[k],MAX_LEVEL);s.owned=[...new Set([0,...(Array.isArray(raw.owned)?raw.owned.filter(i=>Number.isInteger(i)&&i>=0&&i<SHIPS.length):[])])];s.ship=s.owned.includes(raw.ship)?raw.ship:0;s.zone=Math.min(n(raw.zone,ZONES.length-1),unlocked(s));s.sound=raw.sound!==false;s.effects=raw.effects!==false;s.achievements=Array.isArray(raw.achievements)?[...new Set(raw.achievements.filter(k=>ACHIEVEMENTS.some(a=>a[0]===k)))]:[];for(const k of ['daily','weekly'])if(typeof raw[k]?.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw[k].day))s[k]={day:raw[k].day,count:n(raw[k].count),claimed:raw[k].claimed===true};return s;}
export const unlocked=s=>ZONES.reduce((v,z)=>s.total>=z.need?z.id:v,0);
export const stats=s=>{const h=SHIPS[s.ship],u=s.upgrades;return {speed:h.speed+18*u.engine,capacity:h.capacity+8*u.cargo,hp:h.hp+25*u.armor,range:h.range+18*u.magnet,color:h.color};};
export function cost(s,group,key){const cfg=group==='upgrades'?UPGRADES:group==='modules'?MODULES:null;return cfg&&Object.hasOwn(cfg,key)?Math.round(cfg[key].base*1.65**s[group][key]):Infinity;}
export function buy(s,group,key){if(!['upgrades','modules'].includes(group)||!Object.hasOwn(s[group],key)||s[group][key]>=MAX_LEVEL)return false;const c=cost(s,group,key);if(s.coins<c)return false;s.coins-=c;s[group][key]++;return true;}
export function ship(s,id){if(!Number.isInteger(id)||!SHIPS[id])return false;if(!s.owned.includes(id)){if(s.coins<SHIPS[id].cost)return false;s.coins-=SHIPS[id].cost;s.owned.push(id);}s.ship=id;return true;}
export function day(s,now=new Date()){for(const [k,key] of [['daily',dayKey(now)],['weekly',weekKey(now)]])if(!s[k].day||s[k].day<key)s[k]={day:key,count:0,claimed:false};}
export function credit(s,value){const amount=Math.min(LIMIT-s.coins,n(value));s.coins+=amount;return amount;}
export function bank(s,count,value,zone=s.zone,mult=1){count=n(count);value=n(value);if(!count||!value||!ZONES[zone]||![1,1.15].includes(mult))return 0;day(s);const coins=credit(s,Math.round(value*ZONES[zone].mult*(1+.15*s.modules.refinery)*(1+.1*s.prestige)*mult));s.earned=n(s.earned+coins);s.total=n(s.total+count);s.lifetimeTotal=n(s.lifetimeTotal+count);s.daily.count=n(s.daily.count+count);s.weekly.count=n(s.weekly.count+count);s.trips=n(s.trips+1);return coins;}
export function claimDaily(s){day(s);if(s.daily.claimed||s.daily.count<30)return false;s.daily.claimed=true;credit(s,120);return true;}
export function claimWeekly(s){day(s);if(s.weekly.claimed||s.weekly.count<250)return false;s.weekly.claimed=true;credit(s,900);return true;}
export function award(s){const found=[];for(const [id,name,condition,reward] of ACHIEVEMENTS)if(!s.achievements.includes(id)&&condition(s)){s.achievements.push(id);credit(s,reward);found.push(name);}return found;}
const browserStorage=()=>{try{return globalThis.localStorage;}catch{return null;}};
const parse=x=>{try{const r=JSON.parse(x);return r?.version===1&&typeof r.coins==='number'&&Number.isFinite(r.coins)?r:null;}catch{return null;}};
const read=(storage,key)=>{try{return parse(storage.getItem(key));}catch{return null;}};
const time=x=>n(x.updatedAt,Date.now()+60000);
const compare=(a,b)=>time(b)-time(a)||n(b.revision)-n(a.revision);
export function latest(arr){return normalize(arr.filter(v=>v?.version===1&&typeof v.coins==='number'&&Number.isFinite(v.coins)).sort(compare)[0]);}
export function load(storage=browserStorage()){return latest([read(storage,SAVE_KEY),read(storage,SAVE_KEY+'.backup')]);}
export function persist(s,storage=browserStorage()){const prior=[read(storage,SAVE_KEY),read(storage,SAVE_KEY+'.backup')].filter(Boolean).sort(compare)[0];s.revision=n(Math.max(s.revision,prior?.revision||0)+1);s.updatedAt=Math.max(Date.now(),Math.min(prior?.updatedAt||0,Date.now()+60000));const raw=JSON.stringify(s);try{if(prior)storage.setItem(SAVE_KEY+'.backup',JSON.stringify(prior));}catch{}try{storage.setItem(SAVE_KEY,raw);return true;}catch{return false;}}

export const canPrestige=s=>s.total>=1800&&s.owned.includes(SHIPS.length-1)&&s.prestige<5;
export function promote(s){if(!canPrestige(s))return false;s.prestige++;s.coins=0;s.total=0;s.zone=0;s.ship=0;s.owned=[0];s.upgrades=fresh().upgrades;s.modules=fresh().modules;return true;}
