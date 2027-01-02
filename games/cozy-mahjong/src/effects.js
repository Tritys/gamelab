// A fixed overlay never participates in layout or hit testing. No external textures.
export const motionAllowed=(enabled,reduced)=>!!enabled&&!reduced;
const root=()=>document.getElementById('effects-layer');
export function clearEffects(){root()?.replaceChildren();}
export function pairBurst(elements,enabled){if(!motionAllowed(enabled,matchMedia('(prefers-reduced-motion: reduce)').matches))return;const layer=root();if(!layer)return;layer.replaceChildren();const centers=elements.filter(Boolean).map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,Math.max(14,Math.min(50,r.width))];});if(centers.length===2){const [a,b]=centers,dx=b[0]-a[0],dy=b[1]-a[1];const line=document.createElement('i');line.className='fx-slash';Object.assign(line.style,{left:a[0]+'px',top:a[1]+'px',width:Math.hypot(dx,dy)+'px',transform:`rotate(${Math.atan2(dy,dx)}rad)`});layer.append(line);}
 for(const [x,y,size] of centers){const ring=document.createElement('i');ring.className='fx-ring';Object.assign(ring.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});layer.append(ring);for(let n=0;n<10;n++){const spark=document.createElement('i');spark.className='fx-spark';const a=n*Math.PI/5,dist=size*(.65+(n%3)*.35);Object.assign(spark.style,{left:x+'px',top:y+'px','--dx':Math.cos(a)*dist+'px','--dy':Math.sin(a)*dist+'px','--rot':(n*53)+'deg'});layer.append(spark);}}
 const nodes=[...layer.children];setTimeout(()=>nodes.forEach(n=>n.remove()),550);
}
