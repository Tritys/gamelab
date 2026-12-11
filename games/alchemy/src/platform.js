// All platform operations are optional outside the Yandex Games host.
export const timeout=(promise,ms=8000)=>new Promise((resolve,reject)=>{
 const t=setTimeout(()=>reject(new Error('SDK timeout')),ms);
 Promise.resolve(promise).then(v=>{clearTimeout(t);resolve(v)},e=>{clearTimeout(t);reject(e)});
});
export class Platform {
 sdk=null; player=null; busy=false; playing=false; paused=false; readySent=false; cloudReady=false; lang='ru'; queue=Promise.resolve();
 async init(onPause=()=>{}) {
  try {
   if(!window.YaGames){
    // The upload build uses the platform-relative SDK URL. Local runs never fake ads.
    if(!document.querySelector('meta[name="yandex-build"]')||['localhost','127.0.0.1','::1'].includes(location.hostname))return;
    await timeout(new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/sdk.js';script.onload=resolve;script.onerror=reject;document.head.append(script)}),6000);
   }
   this.sdk=await timeout(window.YaGames.init());
   const detected=this.sdk.environment?.i18n?.lang; this.lang=detected==='ru'?detected:'ru';
   this.sdk.on?.('game_api_pause',()=>{this.paused=true;onPause(true)});
   this.sdk.on?.('game_api_resume',()=>{this.paused=false;onPause(false)});
   try{this.player=await timeout(this.sdk.getPlayer())}catch{}
  }catch(e){console.warn('SDK initialization unavailable',e)}
 }
 ready(){if(!this.readySent&&this.sdk){this.sdk.features?.LoadingAPI?.ready();this.readySent=true}}
 gameplay(active){active=Boolean(active&&this.sdk&&!this.paused&&!this.busy);if(active===this.playing)return;try{this.sdk?.features?.GameplayAPI?.[active?'start':'stop']();this.playing=active}catch{}}
 time(){try{const t=this.sdk?.serverTime?.();if(Number.isFinite(t)&&t>0)return t}catch{}return Date.now()}
 authorized(){try{return this.player?.isAuthorized()===true}catch{return false}}
 async load(){if(!this.player)return null;try{const data=await timeout(this.player.getData(['alienSave']));this.cloudReady=true;return data?.alienSave??null}catch{this.cloudReady=false;return null}}
 async save(data,flush=false){if(!this.player||!this.cloudReady)return false;const player=this.player;const snapshot=JSON.parse(JSON.stringify(data));if(new TextEncoder().encode(JSON.stringify(snapshot)).length>190000)return false;
  const task=this.queue.catch(()=>{}).then(async()=>{if(player!==this.player||!this.cloudReady)return false;try{await timeout(player.setData({alienSave:snapshot},flush),12000);return true}catch{return false}});this.queue=task;return task;
 }
 async auth(){if(!this.sdk)throw Error('SDK unavailable');await this.queue;await this.sdk.auth.openAuthDialog();this.player=await timeout(this.sdk.getPlayer());this.cloudReady=false;if(!this.authorized())throw Error('not authorized')}
 async ad(reward=true){if(this.busy||!this.sdk?.adv)return false;this.busy=true;this.gameplay(false);try{return await new Promise(resolve=>{let earned=false,done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);resolve(v)};const timer=setTimeout(()=>finish(false),180000);const callbacks={onRewarded:()=>{if(!done)earned=true},onClose:wasShown=>finish(reward?earned:wasShown===true),onError:()=>finish(reward&&earned),onOffline:()=>finish(reward&&earned)};try{this.sdk.adv[reward?'showRewardedVideo':'showFullscreenAdv']({callbacks})}catch{finish(false)}})}finally{this.busy=false}}
 async score(n){try{if(this.authorized())await timeout(this.sdk.leaderboards.setScore('alien_score',n))}catch{}}
 async ranking(){if(!this.sdk)throw Error('SDK unavailable');return timeout(this.sdk.leaderboards.getEntries('alien_score',{quantityTop:10,includeUser:false}))}
 async payments(){if(!this.sdk||!this.authorized())return null;return timeout(this.sdk.getPayments({signed:false}))}
}
