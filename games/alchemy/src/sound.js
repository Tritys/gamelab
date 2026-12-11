export class Sound {
 constructor(enabled=true){this.enabled=enabled;this.context=null;this.paused=false;this.voices=new Set()}
 setEnabled(v){this.enabled=Boolean(v);if(!this.enabled)this.stop()}
 setPaused(v){this.paused=v;if(v)this.stop()}
 stop(){for(const o of this.voices){try{o.stop()}catch{}}this.voices.clear();try{this.context?.suspend().catch(()=>{})}catch{}}
 play(type='tap'){
  if(!this.enabled||this.paused)return;
  try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;this.context??=new AudioCtx();if(this.context.state==='suspended')void this.context.resume().catch(()=>{});
   const now=this.context.currentTime,osc=this.context.createOscillator(),gain=this.context.createGain();const notes={tap:420,pour:560,undo:330,win:740,error:180};osc.type=type==='win'?'sine':'triangle';osc.frequency.setValueAtTime(notes[type]||420,now);if(type==='win')osc.frequency.exponentialRampToValueAtTime(990,now+.2);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.06,now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+(type==='win'?.35:.13));osc.connect(gain);gain.connect(this.context.destination);this.voices.add(osc);osc.onended=()=>{this.voices.delete(osc);osc.disconnect();gain.disconnect()};osc.start(now);osc.stop(now+.38);
  }catch{}
 }
}
