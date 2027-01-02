export function createUI($,unlock,getEyebrow,blocked=()=>false){
const btn=(label,fn,cls='')=>{let b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=()=>{if(blocked()||b.disabled)return;unlock();fn();};return b;};
function overlay(title,desc,eyebrow=getEyebrow()){$('overlay').hidden=false;$('panel').replaceChildren();let p=$('panel');let eye=document.createElement('div');eye.className='eyebrow';eye.textContent=eyebrow;p.append(eye);let h=document.createElement('h1');h.textContent=title;p.append(h);if(desc){let a=document.createElement('p');a.textContent=desc;p.append(a);}return p;}
function row(p,...buttons){let d=document.createElement('div');d.className='row';d.append(...buttons);p.append(d);}

return {btn,overlay,row};
}
