import {locations,recipes,workers,pets,upgrades,achievements,guests} from './data.mjs';
export const VERSION=2, MAX=1e12, DAY=86400000;
const clamp=(n,min,max,def=min)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):def;
const int=(n,min,max,def=min)=>Math.floor(clamp(n,min,max,def));
const arr=(v,n,fn)=>Array.from({length:n},(_,i)=>fn(Array.isArray(v)?v[i]:undefined,i));
export function fresh(now=Date.now(),prestige=0){return {version:VERSION,runStarted:now,progressAt:now,coins:40,earned:0,lifetime:0,location:0,known:recipes.map(r=>r.id===0),stock:recipes.map(()=>0),qualityStock:recipes.map(()=>[0,0,0]),made:recipes.map(()=>0),manualServed:0,autoServed:0,finalServed:false,offlineSeconds:0,workers:workers.map(()=>0),upgrades:[0,0,0],selected:0,pet:0,served:0,baked:0,hired:0,orders:[],serial:0,job:null,autoProgress:0,manualBonus:0,playSeconds:0,tutorialSeen:false,heat:65,achievements:[],prestige,won:0,daily:-1,eventDay:-1,eventCount:0,eventClaim:false,boost:0,lastAd:0,offline:0,last:now,rev:0,sound:true,music:false,lang:'auto'};}
export function restore(raw,now=Date.now()){
 if(!raw||typeof raw!=='object'||![1,VERSION].includes(raw.version))return fresh(now);
 const s=fresh(now); for(const k of ['coins','earned','lifetime','offline'])s[k]=clamp(raw[k],0,MAX,s[k]);
 for(const k of ['served','baked','hired','serial','rev'])s[k]=int(raw[k],0,MAX); s.location=int(raw.location,0,4);s.prestige=int(raw.prestige,0,3);s.won=int(raw.won,0,1);s.heat=clamp(raw.heat,0,100,65);s.boost=clamp(raw.boost,0,60);s.lastAd=clamp(raw.lastAd,0,Number.MAX_SAFE_INTEGER);s.last=clamp(raw.last,0,Number.MAX_SAFE_INTEGER,now);
 s.runStarted=clamp(raw.runStarted,0,Number.MAX_SAFE_INTEGER,0);s.progressAt=clamp(raw.progressAt,0,Number.MAX_SAFE_INTEGER,raw.last||0);s.manualServed=int(raw.manualServed,0,s.served);s.autoServed=s.served-s.manualServed;s.finalServed=raw.finalServed===true||s.won===1;s.offlineSeconds=clamp(raw.offlineSeconds,0,28800,raw.offline>0?28800:0);s.known=arr(raw.known,recipes.length,(v,i)=>recipes[i].tier<=s.location&&(v===true||recipes[i].slot===0));s.stock=arr(raw.stock,recipes.length,(v,i)=>s.known[i]?int(v,0,999):0);s.workers=arr(raw.workers,workers.length,(v,i)=>workers[i].tier<=s.location?int(v,0,10):0);s.upgrades=arr(raw.upgrades,3,v=>int(v,0,15));s.selected=int(raw.selected,0,recipes.length-1);if(!s.known[s.selected])s.selected=s.location*6;s.pet=int(raw.pet,0,4);if(s.served<pets[s.pet][2])s.pet=0;
 s.qualityStock=arr(raw.qualityStock,recipes.length,(v,i)=>{const a=arr(v,3,x=>int(x,0,999));if(a.reduce((x,y)=>x+y,0)!==s.stock[i])return [0,s.stock[i],0];return a;});s.made=arr(raw.made,recipes.length,(v,i)=>s.known[i]?int(v,0,MAX,raw.version===1?s.stock[i]:0):0);s.achievements=Array.isArray(raw.achievements)?[...new Set(raw.achievements.filter(i=>Number.isInteger(i)&&i>=0&&i<achievements.length))]:[];s.daily=int(raw.daily,-1,MAX);s.eventDay=int(raw.eventDay,-1,MAX);s.eventCount=int(raw.eventCount,0,1000);s.eventClaim=raw.eventClaim===true;s.autoProgress=clamp(raw.autoProgress,0,120);s.manualBonus=int(raw.manualBonus,0,10);s.playSeconds=clamp(raw.playSeconds,0,MAX);s.tutorialSeen=typeof raw.tutorialSeen==='boolean'?raw.tutorialSeen:(s.baked>0||s.hired>0||s.served>0);s.sound=raw.sound!==false;s.music=raw.music===true;s.lang=['ru','en','auto'].includes(raw.lang)?raw.lang:'auto';
 s.orders=Array.isArray(raw.orders)?raw.orders.slice(0,3).filter(o=>o&&Number.isInteger(o.recipe)&&s.known[o.recipe]&&Number.isInteger(o.id)&&o.id>0).map(o=>({id:o.id,recipe:o.recipe,qty:int(o.qty,1,4),guest:int(o.guest,0,guests.length-1)})):[];s.serial=Math.max(s.serial,...s.orders.map(o=>o.id),0);s.orders=s.orders.filter((o,i,a)=>a.findIndex(x=>x.id===o.id)===i);
 if(raw.job&&s.known[raw.job.recipe]&&Number.isInteger(raw.job.recipe)&&s.stock[raw.job.recipe]<999){const total=clamp(raw.job.total,.7,40,duration(s,raw.job.recipe));const remaining=Math.min(999-s.stock[raw.job.recipe],int(raw.job.remaining,1,5,1));s.job={recipe:raw.job.recipe,left:clamp(raw.job.left,0,total,total),total,remaining,count:int(raw.job.count,remaining,5,remaining)};}
 return s;
}
export const day=n=>Math.floor(n/DAY);
export const multiplier=s=>(1+s.prestige*.15);
export const sellPrice=(s,id)=>Math.round(recipes[id].price*(1+s.upgrades[1]*.13)*multiplier(s)*(s.pet===2?1.18:s.pet===4?1.08:1)*(1+s.workers[3]*.025));
export const duration=(s,id)=>Math.max(.7,recipes[id].seconds/((1+s.upgrades[0]*.15+s.workers[2]*.04+s.workers[9]*.05)*(s.pet===1?1.25:1)));
export const passive=s=>s.workers.reduce((sum,n,i)=>sum+n*workers[i].rate,0)*(1+s.upgrades[2]*.15+s.workers[5]*.025)*multiplier(s)*(s.pet===3?1.20:s.pet===4?1.08:1);
export const workerCost=(s,i)=>Math.ceil(workers[i].cost*1.65**s.workers[i]);
export const upgradeCost=(s,i)=>Math.ceil(upgrades[i][3]*1.75**s.upgrades[i]);
export function earn(s,n){n=clamp(n,0,MAX);s.coins=Math.min(MAX,s.coins+n);s.earned=Math.min(MAX,s.earned+n);s.lifetime=Math.min(MAX,s.lifetime+n);}
export function fillOrders(s){const ids=recipes.filter(r=>s.known[r.id]&&r.tier===s.location).map(r=>r.id);while(s.orders.length<3){const id=++s.serial;s.orders.push({id,recipe:ids[(id-1)%ids.length],qty:1+(id%Math.min(3,1+s.location)),guest:(id-1)%guests.length});}}
export function rollDay(s,now){const d=day(now);if(s.eventDay<d){s.eventDay=d;s.eventCount=0;s.eventClaim=false;}fillOrders(s);}
export const autoInterval=s=>Math.max(20,65-s.workers.reduce((a,b)=>a+b,0)*2-s.upgrades[0]*1.5-s.workers[4]-s.workers[8]*1.5)*(s.pet===4?.8:1);
export const campaignGoal=s=>s.location<locations.length-1?locations[s.location+1][2]:100000;
export const dailyReward=s=>Math.min(Math.max(40,Math.floor(campaignGoal(s)*.08)),Math.max(40*3**s.location,Math.floor(passive(s)*90)));
export const eventReward=s=>Math.min(Math.max(100,Math.floor(campaignGoal(s)*.15)),Math.max(100*3**s.location,Math.floor(passive(s)*180)));
export const ingredientCost=(s,id)=>Math.max(1,Math.ceil(recipes[id].cost*(1-Math.min(.3,s.workers[0]*.03))));
export const recovery=s=>s.coins<ingredientCost(s,0)&&passive(s)===0&&totalStock(s)===0&&!s.job;
export const canBake=(s,n=1)=>Number.isInteger(n)&&n>=1&&n<=5&&s.known[s.selected]&&!s.job&&s.heat>20&&s.stock[s.selected]+n<=999&&(s.coins>=ingredientCost(s,s.selected)*n||(n===1&&s.selected===0&&recovery(s)));
export const totalStock=s=>s.stock.reduce((a,b)=>a+b,0);
export const uniqueMade=s=>s.made.filter(n=>n>0).length;
export const requirements=[[0,0,0],[5,3,3],[12,6,7],[22,10,12],[35,15,20],[50,20,recipes.length]];
export const canMove=s=>{const req=requirements[s.location+1];return !s.job&&s.location<locations.length-1&&s.coins>=campaignGoal(s)&&s.served>=req[0]&&s.manualServed>=req[1]&&uniqueMade(s)>=req[2];};
export const canFinish=s=>!s.job&&!s.won&&s.location===locations.length-1&&s.served>=50&&s.manualServed>=20&&uniqueMade(s)===recipes.length&&s.known.every(Boolean)&&s.finalServed&&s.coins>=100000;
export const qualityFactors=[.65,1,1.5];
export const qualityPrice=(s,id,q)=>Math.max(1,Math.round(sellPrice(s,id)*qualityFactors[q]));
function reconcile(s,id){const a=s.qualityStock[id];if(a.reduce((x,y)=>x+y,0)!==s.stock[id])s.qualityStock[id]=[0,s.stock[id],0];return s.qualityStock[id];}
export function stockValue(s,id,n=s.stock[id]){const a=reconcile(s,id);let value=0;for(let q=0;q<3;q++){const k=Math.min(n,a[q]);value+=k*qualityPrice(s,id,q);n-=k;}return value;}
function take(s,id,n){const value=stockValue(s,id,n),a=s.qualityStock[id];s.stock[id]-=n;for(let q=0;q<3;q++){const k=Math.min(n,a[q]);a[q]-=k;n-=k;}return value;}
export const reserved=(s,id)=>Math.min(s.stock[id],(s.location===4&&id===recipes.length-1&&!s.finalServed?1:0)+s.orders.filter(o=>o.recipe===id).reduce((a,o)=>a+o.qty,0));
export const batchDuration=(s,id)=>duration(s,id)*(s.heat<40?1.4:1);
export function tick(s,dt,now=Date.now()){dt=clamp(dt,0,28800);rollDay(s,now);s.playSeconds=Math.min(MAX,s.playSeconds+dt);const boosted=Math.min(dt,s.boost);earn(s,passive(s)*(dt+boosted));s.boost=Math.max(0,s.boost-dt);let changed=false;
 if(s.workers.reduce((a,b)=>a+b,0)>=2){s.autoProgress+=dt;const interval=autoInterval(s),n=Math.floor(s.autoProgress/interval);if(n){s.autoProgress-=n*interval;const served=Math.min(n,MAX-s.served);s.served+=served;s.autoServed+=served;earn(s,n*Math.round(recipes[s.location*6].price*.8));changed=true;}}
 const cool=.35/(1+s.workers[1]*.2);let left=dt;
 while(left>1e-8){if(!s.job||s.heat<=20+1e-8){s.heat=Math.max(0,s.heat-left*cool);break;}const j=s.job,part=Math.min(left,j.left,(s.heat-20)/cool);s.heat=Math.max(0,s.heat-part*cool);j.left-=part;left-=part;if(j.left>1e-8){s.heat=Math.max(0,s.heat-left*cool);break;}const q=s.heat>=Math.max(45,50-s.workers[6])&&s.heat<=85?2:s.heat>=95||s.heat<20?0:1;reconcile(s,j.recipe)[q]++;s.stock[j.recipe]++;s.made[j.recipe]++;s.baked++;s.manualBonus=Math.min(10,s.manualBonus+1);s.heat=Math.max(0,s.heat-3);changed=true;if(--j.remaining>0){j.total=batchDuration(s,j.recipe);j.left=j.total;}else s.job=null;}
 if(changed)s.progressAt=Math.max(s.progressAt,now);return changed;}
export function offline(s,now){const sec=clamp((now-s.last)/1000,0,28800);s.last=Math.max(s.last,now);const credited=Math.min(sec,28800-s.offlineSeconds),reward=passive(s)*credited*.5;if(reward>0&&(sec>=30||s.offline>0)){s.offline=Math.min(MAX,s.offline+reward);s.offlineSeconds+=credited;}else earn(s,reward);rollDay(s,now);return sec;}
export const orderReward=(s,o)=>Math.ceil((s.stock[o.recipe]>=o.qty?stockValue(s,o.recipe,o.qty):sellPrice(s,o.recipe)*o.qty)*(1.65+(s.manualBonus>0?.35:0)+s.workers[7]*.025))+Math.ceil((s.location+1)*5);
export function maxPurchase(s,type,id){const a=type==='worker'?workers:upgrades,levels=type==='worker'?s.workers:s.upgrades,limit=type==='worker'?10:15;if(!a[id]||(type==='worker'&&a[id].tier>s.location))return {count:0,cost:0};let cost=0,count=0;for(let i=levels[id];i<limit;i++){const c=Math.ceil((type==='worker'?a[id].cost:a[id][3])*(type==='worker'?1.65:1.75)**i);if(cost+c>s.coins)break;cost+=c;count++;}return {count,cost};}
export function act(s,type,id=0,now=Date.now()){
 rollDay(s,now);const r=recipes[id];const pay=n=>{if(s.coins+1e-8<n)return false;s.coins=Math.max(0,s.coins-n);return true;};let ok=false;
 switch(type){
 case 'select':if(r&&s.known[id]){s.selected=id;ok=true;}break;
 case 'heat':s.heat=Math.min(100,s.heat+18);ok=true;break;
 case 'cool':s.heat=Math.max(0,s.heat-12);ok=true;break;
 case 'bake':case 'bake5':{const r=recipes[s.selected],n=type==='bake5'?5:1;if(canBake(s,n)&&(recovery(s)&&r.id===0&&n===1||pay(ingredientCost(s,r.id)*n))){const total=batchDuration(s,r.id);s.job={recipe:r.id,left:total,total,remaining:n,count:n};ok=true;}break;}
 case 'sell':if(r&&s.stock[id]>0){earn(s,take(s,id,1));ok=true;}break;
 case 'sellAll':case 'sellSurplus':for(const r of recipes){const n=s.stock[r.id]-(type==='sellSurplus'?reserved(s,r.id):0);if(n>0){earn(s,take(s,r.id,n));ok=true;}}break;
 case 'order':{const o=s.orders.find(o=>o.id===id);if(o&&s.stock[o.recipe]>=o.qty){const reward=orderReward(s,o);take(s,o.recipe,o.qty);earn(s,reward);s.manualBonus=Math.max(0,s.manualBonus-1);s.served++;s.manualServed++;s.eventCount++;s.orders=s.orders.filter(x=>x.id!==id);fillOrders(s);ok=true;}break;}
 case 'recipe':if(r&&r.tier<=s.location&&!s.known[id]&&pay(r.unlock)){s.known[id]=true;s.selected=id;ok=true;}break;
 case 'worker':if(workers[id]&&workers[id].tier<=s.location&&s.workers[id]<10&&pay(workerCost(s,id))){s.workers[id]++;s.hired++;ok=true;}break;
 case 'workerMax':while(act(s,'worker',id,now))ok=true;break;
 case 'upgradeMax':while(act(s,'upgrade',id,now))ok=true;break;
 case 'upgrade':if(upgrades[id]&&s.upgrades[id]<15&&pay(upgradeCost(s,id))){s.upgrades[id]++;ok=true;}break;
 case 'move':if(canMove(s)){s.location++;pay(locations[s.location][2]);s.known[s.location*6]=true;s.selected=s.location*6;s.orders=[];fillOrders(s);ok=true;}break;
 case 'pet':if(pets[id]&&s.served>=pets[id][2]){s.pet=id;ok=true;}break;
 case 'achievement':if(achievements[id]&&!s.achievements.includes(id)&&s[achievements[id][2]]>=achievements[id][3]){s.achievements.push(id);earn(s,achievements[id][4]);ok=true;}break;
 case 'daily':if(s.daily<day(now)){s.daily=day(now);earn(s,dailyReward(s));ok=true;}break;
 case 'event':if(!s.eventClaim&&s.eventCount>=5){s.eventClaim=true;earn(s,eventReward(s));ok=true;}break;
 case 'offline':if(s.offline>0){earn(s,s.offline);s.offline=0;s.offlineSeconds=0;ok=true;}break;
 case 'finalOrder':if(s.location===4&&!s.finalServed&&s.made.at(-1)>0&&s.stock.at(-1)>0){earn(s,take(s,recipes.length-1,1)*2);s.finalServed=true;s.served++;s.manualServed++;s.eventCount++;ok=true;}break;
 case 'finish':if(canFinish(s)){s.won=1;earn(s,10000);ok=true;}break;
 }
 if(ok)s.progressAt=Math.max(s.progressAt,now);return ok;
}
export function resetPrestige(s,now){if(!s.won||s.prestige>=3)return null;const n=fresh(now,s.prestige+1);n.sound=s.sound;n.music=s.music;n.lang=s.lang;n.lifetime=s.lifetime;n.tutorialSeen=true;n.daily=s.daily;n.eventDay=s.eventDay;n.eventClaim=s.eventClaim;n.rev=s.rev+1;return n;}
export function grantAd(s,kind,now){if(kind==='offline'&&s.offline>0){earn(s,s.offline*2);s.offline=0;s.offlineSeconds=0;s.progressAt=Math.max(s.progressAt,now);return true;}if(kind==='boost'&&s.boost<=0&&now-s.lastAd>=120000){s.boost=60;s.lastAd=now;s.progressAt=Math.max(s.progressAt,now);return true;}return false;}
// A stable checksum detects accidental corruption, not deliberate editing.
function canonical(x){return x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().filter(k=>k!=='checksum').map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';}
export function checksum(x){let h=2166136261;for(const c of canonical(x)){h=Math.imul(h^c.charCodeAt(0),16777619);}return (h>>>0).toString(16).padStart(8,'0');}
export function validSave(x){if(!x||![1,VERSION].includes(x.version)||!['coins','last','rev','location','baked','served','earned','lifetime','prestige','serial'].every(k=>Number.isFinite(x[k])&&x[k]>=0)||!Number.isInteger(x.rev))return false;if(![['known',recipes.length],['stock',recipes.length],['workers',workers.length],['upgrades',upgrades.length]].every(([k,n])=>Array.isArray(x[k])&&x[k].length===n)||!Array.isArray(x.orders)||!x.known.every(v=>typeof v==='boolean')||x.known[0]!==true||!x.stock.every(v=>Number.isInteger(v)&&v>=0&&v<=999)||!x.workers.every(v=>Number.isInteger(v)&&v>=0&&v<=10)||!x.upgrades.every(v=>Number.isInteger(v)&&v>=0&&v<=15))return false;if(x.version===2&&(!Array.isArray(x.made)||x.made.length!==recipes.length||!Array.isArray(x.qualityStock)||x.qualityStock.length!==recipes.length||!x.qualityStock.every((a,i)=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isInteger(n)&&n>=0)&&a.reduce((x,y)=>x+y,0)===x.stock[i])||!['runStarted','progressAt','manualServed','autoServed','offlineSeconds'].every(k=>Number.isFinite(x[k])&&x[k]>=0)))return false;return x.version===1||typeof x.checksum==='string'&&x.checksum===checksum(x);}
export function snapshot(s,now){s.last=Math.max(s.last,now);s.rev=Math.min(MAX,s.rev+1);const data={...s};data.checksum=checksum(data);return JSON.stringify(data);}
export function compareSave(a,b){if(!validSave(a))return validSave(b)?-1:0;if(!validSave(b))return 1;const resetA=a.runStarted??0,resetB=b.runStarted??0;if(resetA!==resetB)return Math.sign(resetA-resetB);const score=x=>[x.won||0,x.location,x.manualServed||0,x.made?.filter(n=>n>0).length||0,x.baked,x.earned];const aa=score(a),bb=score(b);for(let i=0;i<aa.length;i++)if(aa[i]!==bb[i])return Math.sign(aa[i]-bb[i]);return Math.sign((a.progressAt??a.last)-(b.progressAt??b.last))||Math.sign(a.last-b.last)||Math.sign(a.rev-b.rev);}
export function chooseSave(local,cloud,now){return restore(compareSave(local,cloud)>=0?(validSave(local)?local:null):cloud,now);}
