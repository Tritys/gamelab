export const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const week=(date=new Date())=>{const d=new Date(date);d.setDate(d.getDate()-(d.getDay()+6)%7);return day(d);};
export function isDateKey(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+'T12:00:00');return !Number.isNaN(d.getTime())&&day(d)===v;}
const integer=(v,max=1e9)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
export const TASKS=[['daily','pairs',72,'Собери 72 пары в завершённых партиях',10],['daily','wins',2,'Пройди 2 разных уровня',15],['daily','clean',1,'Пройди уровень без помощи',15],['weekly','newLevels',5,'Впервые пройди 5 уровней',50],['weekly','clean',3,'Пройди 3 уровня без помощи',40],['weekly','pairs',360,'Собери 360 пар в завершённых партиях',40],['weekly','visits',3,'Войди в игру в 3 разных дня',30]];
const blank=key=>({key,pairs:0,wins:0,clean:0,newLevels:0,visits:[],claimed:[],winLevels:[],cleanLevels:[]});
export function normalizeProgress(s,now=new Date()){
 const p={stars:{},pairs:0,time:0,streak:0,lastVisit:'',petDay:'',adDay:'',adCount:0,adLast:0,tutorial:false,music:true,volume:0.45,animations:true,vibration:true,daily:blank(day(now)),weeklyTasks:blank(week(now))};
 for(const k of ['pairs','time','streak'])p[k]=integer(s?.[k]);for(const k of ['lastVisit','petDay','adDay'])if(isDateKey(s?.[k]))p[k]=s[k];p.adCount=integer(s?.adCount,3);p.adLast=integer(s?.adLast,Number.MAX_SAFE_INTEGER);for(const k of ['tutorial','music','animations','vibration'])if(typeof s?.[k]==='boolean')p[k]=s[k];if(Number.isFinite(s?.volume))p.volume=Math.max(0,Math.min(1,s.volume));
 for(const [k,v] of Object.entries(s?.stars||{}))if(Number.isInteger(+k)&&+k>=1&&+k<=100&&Number.isInteger(v)&&v>=1&&v<=3)p.stars[k]=v;
 for(const period of ['daily','weeklyTasks']){const a=s?.[period],b=p[period];if(!isDateKey(a?.key)||a.key<b.key)continue;b.key=a.key;for(const k of ['pairs','wins','clean','newLevels'])b[k]=integer(a[k]);b.visits=Array.isArray(a.visits)?[...new Set(a.visits.filter(x=>isDateKey(x)&&(period==='daily'?x===b.key:week(new Date(x+'T12:00:00'))===b.key)))].slice(0,7):[];for(const k of ['winLevels','cleanLevels'])b[k]=Array.isArray(a[k])?[...new Set(a[k].filter(n=>Number.isInteger(n)&&n>=1&&n<=100))]:[];b.wins=b.winLevels.length;b.cleanLevels=b.cleanLevels.filter(n=>b.winLevels.includes(n));b.clean=b.cleanLevels.length;b.newLevels=Math.min(b.newLevels,b.wins);const allowed=TASKS.filter(t=>t[0]===(period==='daily'?'daily':'weekly')).map(t=>t[1]);b.claimed=Array.isArray(a.claimed)?[...new Set(a.claimed.filter(x=>allowed.includes(x)))]:[];}
 return p;
}
export function refresh(p,now=new Date()){
 const today=day(now),yesterday=new Date(now);yesterday.setDate(yesterday.getDate()-1);
 if(p.daily.key<today)p.daily=blank(today);if(p.weeklyTasks.key<week(now))p.weeklyTasks=blank(week(now));if(p.adDay<today){p.adDay=today;p.adCount=0;}
 if(p.lastVisit<today){p.streak=p.lastVisit===day(yesterday)?p.streak+1:1;p.lastVisit=today;}
 if(week(now)===p.weeklyTasks.key&&today>=p.lastVisit&&!p.weeklyTasks.visits.includes(today))p.weeklyTasks.visits.push(today);
}
export function record(p,event,now=new Date()){refresh(p,now);if(event.type==='pair'){p.pairs++;if(p.daily.key===day(now)&&p.lastVisit===day(now))p.daily.pairs++;if(p.weeklyTasks.key===week(now)&&p.lastVisit===day(now))p.weeklyTasks.pairs++;}else if(event.type==='win'){p.time+=Math.floor(event.seconds);p.pairs+=integer(event.pairs);p.stars[event.level]=Math.max(p.stars[event.level]||0,event.stars);for(const q of [p.daily,p.weeklyTasks]){if(p.lastVisit!==day(now)||q.key!==(q===p.daily?day(now):week(now)))continue;if(!q.winLevels.includes(event.level)){q.winLevels.push(event.level);q.wins++;}if(event.clean&&!q.cleanLevels.includes(event.level)){q.cleanLevels.push(event.level);q.clean++;}if(event.first)q.newLevels++;q.pairs+=integer(event.pairs);}}}
export function taskStatus(p,t){const [period,key,target]=t,q=period==='daily'?p.daily:p.weeklyTasks;return {q,key,progress:key==='visits'?q.visits.length:q[key],target,claimed:q.claimed.includes(key)};}
export function claim(p,t,now=new Date()){refresh(p,now);const a=taskStatus(p,t);if(p.lastVisit!==day(now)||a.q.key!==(t[0]==='daily'?day(now):week(now)))return 0;if(a.claimed||a.progress<a.target)return 0;a.q.claimed.push(a.key);return t[4];}
export function starsFor(seconds,pairs,assisted){return assisted?1:seconds<=pairs*12?3:2;}
