export class Platform{
 sdk=null; playing=false; paused=false; ad=false; onChange=()=>{};
 async init(){if(['localhost','127.0.0.1',''].includes(location.hostname)&&!window.YaGames)return;try{if(!window.YaGames){await new Promise((ok,fail)=>{let s=document.createElement('script'),timer=setTimeout(()=>fail(Error('SDK timeout')),6000);s.src='/sdk.js';s.onload=()=>{clearTimeout(timer);ok();};s.onerror=()=>{clearTimeout(timer);fail(Error('SDK unavailable'));};document.head.append(s);});}let timer;try{this.sdk=await Promise.race([window.YaGames.init(),new Promise((_,no)=>timer=setTimeout(()=>no(Error('init timeout')),6000))]);}finally{clearTimeout(timer);}this.sdk.on?.('game_api_pause',()=>{this.paused=true;this.onChange();});this.sdk.on?.('game_api_resume',()=>{this.paused=false;this.onChange();});}catch(e){console.info('Local mode',e.message);}}
 ready(){try{this.sdk?.features?.LoadingAPI?.ready?.();}catch{}}
 gameplay(value){if(value===this.playing)return;this.playing=value;try{const api=this.sdk?.features?.GameplayAPI;value?api?.start?.():api?.stop?.();}catch{}}
 get rewardAvailable(){return !!this.sdk?.adv?.showRewardedVideo;}
 showReward(){return this.show(true);}
 showInterstitial(){return this.show(false);}
 show(rewarded){const fn=rewarded?'showRewardedVideo':'showFullscreenAdv';if(this.ad||!this.sdk?.adv?.[fn])return Promise.resolve(false);this.ad=true;this.onChange();return new Promise(resolve=>{let done=false,reward=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);this.ad=false;this.onChange();resolve(reward);};let timer=setTimeout(finish,120000);try{this.sdk.adv[fn]({callbacks:{onOpen:()=>{},onRewarded:()=>{if(!done)reward=true;},onClose:finish,onError:finish,onOffline:finish}});}catch{finish();}});}
}
