export const GAME_VERSION='1.0.6';
const DIAG_KEY='cookie-battle-diagnostics';
let events=[];
try{const data=JSON.parse(localStorage.getItem(DIAG_KEY)||'[]');if(Array.isArray(data))events=data.slice(-200)}catch{}
export function track(event,details={}){try{const entry={event,at:Date.now(),version:GAME_VERSION,details};events.push(entry);events=events.slice(-200);try{localStorage.setItem(DIAG_KEY,JSON.stringify(events))}catch{}if(typeof globalThis.cookieAnalytics==='function')globalThis.cookieAnalytics(event,details)}catch(e){console.warn('diagnostics',e)}}
export function report(error){const message=String(error?.message||error||'unknown').slice(0,200);console.warn('[Cookie Battle]',message);track('error',{message})}
export function exportDiagnostics(){const url=URL.createObjectURL(new Blob([JSON.stringify(events,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='cookie-battle-diagnostics.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
