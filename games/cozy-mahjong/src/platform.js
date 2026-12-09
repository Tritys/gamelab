export class Platform {
  sdk=null; busy=false; playing=false; desired=false; readySent=false;
  async init(onReady=()=>{},timeout=5000){
    let timer;
    try { if(!globalThis.YaGames)return false;
      const pending=Promise.resolve().then(()=>globalThis.YaGames.init()).then(sdk=>{if(sdk&&!this.sdk){this.sdk=sdk;onReady(sdk);}return !!sdk;}).catch(()=>false);
      return await Promise.race([pending,new Promise(resolve=>{timer=setTimeout(()=>resolve(false),timeout);})]);
    } catch {return false;} finally {clearTimeout(timer);}
  }
  ready(){if(!this.sdk||this.readySent)return;try{this.sdk.features?.LoadingAPI?.ready();this.readySent=true;}catch{}}
  gameplay(on){this.desired=!!on;if(!this.sdk||!this.readySent||this.desired===this.playing)return;try{const api=this.sdk.features?.GameplayAPI;this.desired?api?.start():api?.stop();this.playing=this.desired;}catch{}}
  rewarded(pause,timeout=60000){return new Promise(resolve=>{
    if(!this.sdk?.adv?.showRewardedVideo||this.busy){resolve(false);return;}
    this.busy=true;let earned=false,done=false;
    const finish=()=>{if(done)return;done=true;clearTimeout(timer);this.busy=false;try{pause(false);}finally{resolve(earned);}};
    const timer=setTimeout(finish,timeout);
    try{pause(true);this.sdk.adv.showRewardedVideo({callbacks:{onOpen:()=>{},onRewarded:()=>{if(!done)earned=true;},onClose:finish,onError:finish}});}catch{finish();}
  });}
}
