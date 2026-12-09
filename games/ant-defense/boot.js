// Initialize the SDK once, choose the supported interface language before rendering.
const yandex = !!document.querySelector('meta[name="yandex-build"]');
const deadline=(p,ms)=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(new Error('SDK timeout')),ms);Promise.resolve(p).then(v=>{clearTimeout(t);resolve(v)},e=>{clearTimeout(t);reject(e)})});
async function startSDK(){if(!window.YaGames)await deadline(new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/sdk.js';s.onload=resolve;s.onerror=reject;document.head.append(s)}),5000);return deadline(window.YaGames.init(),5000);}
let sdk=null;if(yandex){window.antSDKPromise=startSDK().catch(()=>null);sdk=await window.antSDKPromise;}
const lang=yandex?sdk?.environment?.i18n?.lang:new URLSearchParams(location.search).get('lang');
if(lang==='en'){
 const original=document.body.innerHTML,title=document.title;try{
 const doc=await fetch('./index-en.html').then(r=>{if(!r.ok)throw Error('English template unavailable');return r.text()});
 const parsed=new DOMParser().parseFromString(doc,'text/html');document.title=parsed.title;document.documentElement.lang='en';document.body.innerHTML=parsed.body.innerHTML;await import('./app-en.js');
 }catch{document.body.innerHTML=original;document.title=title;document.documentElement.lang='ru';await import('./app.js');}
}else await import('./app.js');
