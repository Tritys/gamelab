export class Platform {
 sdk=null; busy=false; playing=false; desired=false; readySent=false; pending=null; adQuarantined=false; adGeneration=0;
 async init(onReady=()=>{},timeout=5000){
  if(this.sdk)return true;if(!globalThis.YaGames)return false;let timer;
  if(!this.pending){this.pending=Promise.resolve().then(()=>globalThis.YaGames.init()).then(sdk=>{if(!sdk)return false;this.sdk=sdk;try{onReady(sdk);}catch{}return true;}).catch(()=>false).finally(()=>{this.pending=null;});}
  try{return await Promise.race([this.pending,new Promise(resolve=>{timer=setTimeout(()=>resolve(false),timeout);})]);}finally{clearTimeout(timer);}
 }
 ready(){if(!this.sdk||this.readySent)return;try{this.sdk.features?.LoadingAPI?.ready();this.readySent=true;}catch{}}
 gameplay(on){this.desired=!!on;if(!this.sdk||!this.readySent||this.desired===this.playing)return;try{const api=this.sdk.features?.GameplayAPI;this.desired?api?.start():api?.stop();this.playing=this.desired;}catch{}}
 rewarded(pause,timeout=60000,onEarn=()=>{}){return new Promise(resolve=>{
  if(!this.sdk?.adv?.showRewardedVideo||this.busy||this.adQuarantined){resolve(false);return;}
  this.busy=true;const generation=++this.adGeneration;let earned=false,done=false;
  const finish=(timedOut=false)=>{if(done){if(!timedOut&&this.adGeneration===generation)this.adQuarantined=false;return;}done=true;clearTimeout(timer);this.busy=false;this.adQuarantined=timedOut;try{pause(false);}catch{}resolve(earned);};
  const timer=setTimeout(()=>finish(true),timeout);
  try{pause(true);this.sdk.adv.showRewardedVideo({callbacks:{onOpen:()=>{},onRewarded:()=>{if(!done&&!earned){earned=true;try{onEarn();}catch{}}},onClose:()=>finish(),onError:()=>finish()}});}catch{finish();}
 });}
}
