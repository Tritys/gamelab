(()=>{
 'use strict'
 const config={"key": "", "version": "1.0.7", "languages": ["ru", "en"]}
 // Only a configured release includes the vendor SDK. No requests or IDs in the default build.
 let counters=null, initialization
 if(config.key&&window.TrackGame){
  try{
   TrackGame.init({key:config.key,gameVersion:config.version,endpoint:'https://ingest.trackgame.dev/ingest'})
   counters=TrackGame
  }catch{}
 }
 const track=(event,params={})=>{try{counters?.track(event,params)}catch{}}
 const contexts=new Set(), stopped=new Set()
 let blurred=false, paused=false
 let advertising=false
 // Wrap only calls made by the game. Keep the platform object and its receiver intact.
 function ads(native){
  if(!native)return null
  const api={}
  for(const name of ['showRewardedVideo','showFullscreenAdv']){
   if(typeof native[name]!=='function')continue
   api[name]=(options={})=>{
    const cb=options.callbacks||{}
    function failure(error){
     if(cb.onError)cb.onError(error)
     else cb.onClose?.(false)
    }
    if(advertising)return failure(new Error('Ad already active'))
    let ended=false,earned=false,opened=false,timer
    advertising=true
    sync()
    function finish(fn,...args){
     if(ended)return
     ended=true
     clearTimeout(timer)
     advertising=false
     try{fn?.(...args)}finally{sync()}
    }
    const fail=error=>finish(earned&&cb.onClose?cb.onClose:failure,error)
    function watch(ms){
     clearTimeout(timer)
     timer=setTimeout(()=>fail(new Error('Ad timed out')),ms)
    }
    watch(15000)
    const callbacks={...cb,
     onOpen(...args){
      if(ended||opened)return
      opened=true
      watch(180000)
      cb.onOpen?.(...args)
     },
     onRewarded(...args){
      if(ended||earned||name!=='showRewardedVideo')return
      earned=true
      cb.onRewarded?.(...args)
     },
     onClose:(...args)=>finish(cb.onClose,...args),
     onError:fail,
     onOffline:()=>cb.onOffline?finish(cb.onOffline):fail(new Error('Ad offline'))
    }
    try{
     const result=native[name]({...options,callbacks})
     if(result?.then)return Promise.resolve(result).catch(fail)
     return result
    }catch(e){fail(e)}
   }
  }
  return api
 }
 function inactive(){return advertising||paused||blurred||document.hidden}
 function audioState(c){
  if(c.state==='closed'){contexts.delete(c);stopped.delete(c);return}
  if(inactive()&&c.state==='running'){
   stopped.add(c);c.suspend().catch(()=>{})
  }else if(!inactive()&&stopped.delete(c))c.resume().catch(()=>{})
 }
 function audio(c){
  contexts.add(c)
  c.addEventListener('statechange',()=>audioState(c))
  audioState(c)
  return c
 }
 function sync(){contexts.forEach(audioState);window.dispatchEvent(new Event('kirls-lifecycle'))}
 window.addEventListener('blur',()=>{blurred=true;sync()})
 window.addEventListener('focus',()=>{blurred=false;sync()})
 document.addEventListener('visibilitychange',sync)
 function init(){
  if(!initialization)initialization=YaGames.init().then(ysdk=>{
   const language=ysdk.environment?.i18n?.lang||'ru'
   // The journal and releases with only one translation use Russian as fallback.
   const locale=config.languages.includes(language)?language:'ru'
   document.documentElement.lang=locale
   const journal=document.querySelector('kirls-journal')
   if(journal)journal.lang='ru'
   else window.addEventListener('load',()=>{const book=document.querySelector('kirls-journal');if(book)book.lang='ru'},{once:true})
   try{counters?.yandex(ysdk)}catch{}
   ysdk.on?.('game_api_pause',()=>{paused=true;sync()})
   ysdk.on?.('game_api_resume',()=>{paused=false;sync()})
   return ysdk
  }).catch(err=>{initialization=null;throw err})
  return initialization
 }
 const editing=e=>e.composedPath().some(n=>n.matches?.('input,textarea,[contenteditable=true]'))
 for(const type of ['contextmenu','selectstart','dragstart']){
  window.addEventListener(type,e=>{if(!editing(e)&&!(type==='dragstart'&&e.target.closest?.('[draggable=true]')))e.preventDefault()},true)
 }
 for(const type of ['keydown','pointerdown','click','touchstart'])window.addEventListener(type,e=>{
  if(paused||advertising){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
 },{capture:true,passive:false})
 let started=false
 window.addEventListener('kirls-progress',e=>{
  if(!started&&e.detail?.some(n=>n>0)){started=true;track('first_action')}
 })
 window.addEventListener('kirls-journal',e=>{if(e.detail)track('story_open')})
 window.KirlsPlatform=Object.freeze({init,ads,audio,inactive,track})
})()
