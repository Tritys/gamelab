(()=>{
'use strict'
const story={"id": "cookie-battle", "title": "Белый флаг из вафли", "hue": "ffb181", "actions": ["Разыгранные карты", "Завершённые ходы"], "targets": [4, 3], "intro": "Над осаждённым замком подняли вафлю без герба. Так просят перемирия пекари. Но на трёх линиях бой продолжается, а в тесте видны следы печати твоего дома.", "routes": [{"label": "Послать глашатая", "text": "Подмастерье с мельницы встречает глашатая у ворот. Он нашёл общую старую форму и поднял знак, чтобы предупредить обе стороны. Из пробитого мешка сыплется мука, а осадные колёса высекают искры.", "ends": [{"label": "Увести обоз вместе с орудиями", "title": "Хлебный коридор", "text": "Бойцы отводят колёса на мокрую дорогу. Пекари грузят уцелевшую муку на обоз. Отныне эту дорогу обе стороны оставляют свободной для подвоза хлеба."}, {"label": "Созвать старейшин", "title": "Две печати", "text": "Старейшины узнают свою форму и разводят караулы на время раздачи запасов. Для будущих переговоров форму распиливают. Целый герб теперь можно испечь только вдвоём."}]}, {"label": "Дождаться повторного сигнала", "text": "При каждой смене караула вафля поворачивается ребром. Знак подаёт подмастерье с мельницы. Он видит, как осыпается мука под осадными колёсами. Искры хватит для пожара.", "ends": [{"label": "Отвести колёса", "title": "Тихий двор", "text": "Бойцы вытаскивают колёса из мучной пыли. Подмастерье отдаёт форму с гербом, найденную в общей старой кладовой. За спасённую мельницу он просит день тишины и получает его."}, {"label": "Остановить жернова", "title": "Мука осела", "text": "Мельники перекрывают воду. Пыль оседает, и на стене видна вторая половина старого общего герба. По нему обе стороны узнают пекарню, где учились их командиры. Там и начинаются переговоры."}]}]}, key='kirls.story.v1.'+story.id, backup=key+'.backup'
const ends=story.routes.flatMap(r=>r.ends)
const fresh=()=>({path:'',score:[0,0],badges:0,hard:false,revision:0})
function needs(s){
  const [a,b]=story.targets, x=s.hard?2:1
  return ({'':[0,0],0:[a,0],1:[0,b],'00':[a*2,0],'01':[a,b],'10':[a,b],'11':[0,b*2]})[s.path].map(v=>v*x)
}
function valid(s){
  if(!s||typeof s.path!=='string'||!/^[01]{0,2}$/.test(s.path)||!Array.isArray(s.score)||s.score.length!==2||
    typeof s.hard!=='boolean'||!Number.isSafeInteger(s.revision)||s.revision<0||!Number.isInteger(s.badges)||s.badges<0||s.badges>255||
    (s.hard&&!(s.badges&15))||((s.badges>>4)&&!(s.badges&15)))return false
  return needs(s).every((n,i)=>Number.isInteger(s.score[i])&&s.score[i]>=0&&s.score[i]<=n)&&(!done(s)||!!(s.badges&bit(s)))
}
const done=s=>s.path.length===2&&ready(s)
const ready=s=>needs(s).every((v,i)=>s.score[i]===v)
const bit=s=>1<<(parseInt(s.path,2)+(s.hard?4:0))
const choice=(s,n)=>s.path.length?story.routes[+s.path[0]].ends[n]:story.routes[n]
const read=raw=>{try{const s=JSON.parse(raw);if(valid(s))return s}catch{}}
let state=fresh(),raw=null,storage=true,recovered=false,locked=false,ephemeral=false
try{
  raw=localStorage.getItem(key)
  if(raw!==null){
    const s=read(raw); recovered=!s
    state=s||read(localStorage.getItem(backup))||fresh()
  }
}catch{storage=false;ephemeral=true}
function commit(next){
  if(locked||!valid(next))return
  next.revision++
  if(!ephemeral)try{
    const other=localStorage.getItem(key)
    if(other!==raw){refresh();return}
    const encoded=JSON.stringify(next)
    if(read(raw))try{localStorage.setItem(backup,raw)}catch{}
    localStorage.setItem(key,encoded);raw=encoded;storage=true
  }catch{storage=false}
  state=next
  draw()
}
function refresh(){
  try{
    const latest=localStorage.getItem(key)
    if(latest===raw)return
    const next=read(latest)
    if(!next||!storage){locked=true;draw();return}
    state=next;raw=latest;view='story';draw()
  }catch{storage=false;draw()}
}
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)refresh()})
window.addEventListener('pageshow',refresh)
let view='story',panel,tab,content
function earn(a=0,b=0){
  if(!state.path||ready(state)||panel?.open||locked)return
  const score=needs(state).map((n,i)=>Math.min(n,state.score[i]+[a,b][i]))
  if(score.every((v,i)=>v===state.score[i]))return
  const s={...state,score}
  if(done(s))s.badges|=bit(s)
  commit(s)
}
window.addEventListener('kirls-progress',e=>{
  if(Array.isArray(e.detail)&&e.detail.length===2&&e.detail.every(v=>Number.isSafeInteger(v)&&v>=0))earn(...e.detail)
})
const head=(n,t)=>'<small>'+n+'</small><h2 id="title">'+t+'</h2>'
const button=(id,label,desc='')=>'<button type="button" data-act="'+id+'">'+label+(desc?'<span>'+desc+'</span>':'')+'</button>'
const task=(s,preview=false)=>needs(s).map((goal,k)=>{
  if(!goal)return ''
  const value=preview?0:s.score[k]
  return '<div class="task"><div>'+story.actions[k]+'<b>'+(preview?'':value+' / ')+goal+'</b></div>'+(preview?'':'<progress value="'+value+'" max="'+goal+'"></progress>')+'</div>'
}).join('')
const count=(mask)=>[1,2,4,8].filter(v=>mask&v).length
function draw(){
 if(!tab)return
 const s=state, goal=needs(s), progress=goal.map((v,i)=>v?s.score[i]+'/'+v:'').filter(Boolean).join(' · ')
 tab.querySelector('span').textContent=locked?'Обновить':!s.path?'Сюжет':done(s)?'Финал':ready(s)?'Выбор':progress
 tab.setAttribute('aria-label','Сюжет · '+tab.querySelector('span').textContent)
 tab.title=story.title+' · '+(s.path&&!ready(s)?story.actions.filter((a,i)=>goal[i]).join(' · '):'Сюжет')
 tab.classList.toggle('lit',!!s.path&&ready(s))
 if(!panel.open)return
 const a=story.routes[Number(s.path[0])], end=s.path.length===2?ends[parseInt(s.path,2)]:null
 const finish=done(s), first=!s.path, select=ready(s)&&!finish
 let html=''
 if(!storage)html+='<p class="warning">Браузер не сохранил историю. Не закрывайте игру до восстановления доступа к хранилищу.</p>'
 if(recovered)html+='<p class="warning">Основная запись повреждена. Загружено последнее доступное состояние истории.</p>'
 if(locked)html+=head('Сохранение изменилось','Обновите игру')+'<p>Чтобы не затереть другую запись, журнал остановлен.</p>'+button('reload','Перезагрузить')
 else if(view==='archive'){
   html+=head('Открытые развязки',story.title)
   ends.forEach((x,i)=>{let open=s.badges&(1<<i|16<<i)
    html+=open?'<details><summary>'+x.title+(s.badges&(16<<i)?' ✦':'')+'</summary><p>'+story.routes[i>>1].label+' → '+x.label+'</p><p>'+x.text+'</p></details>':'<div class="empty">'+story.routes[i>>1].label+' · Финал '+(i+1)+' закрыт</div>'
   })
   html+=button('back','К истории')
 }else if(view==='reset'){
   html+=head('Новый маршрут','Сменить решение?')+'<p>Текущие задания начнутся заново. Сохранение игры и открытые развязки останутся.</p>'+button('reset','Начать заново')+button('back','Сохранить маршрут')
 }else if(view==='info'){
   html+=head('Как играть','Журнал истории')+'<p>Выбери один из двух путей. Выполняй задачи в самой игре. Открой журнал, когда появится «Выбор». Второе решение определит финал.</p><p>Засчитываются новые действия, в том числе в следующих партиях. Расходовать валюту или смотреть рекламу для сюжета не требуется. Задания не меняют баланс основной игры.</p><p>После первого финала открывается испытание с удвоенной целью. Собери четыре звезды за повторные маршруты.</p><p>Журнал хранится отдельно на этом устройстве. Удаление данных сайта удалит его.</p><p>Издатель — Kirls<br>har.work.kirill@gmail.com<br>Дата вступления условий в силу — 5 января 2027 года</p>'+button('back','К истории')
 }else{
   html+=head((s.hard?'Испытание · ':'')+(first?'Пролог':finish?'Развязка '+(parseInt(s.path,2)+1):select?'Второе решение':'Задание '+s.path.length+' из 2'),finish?end.title:story.title)
   if(!first)html+='<details><summary>'+a.label+(end?' → '+end.label:'')+'</summary><p>'+story.intro+'</p>'+(end?'<p>'+a.text+'</p>':'')+'</details>'
   html+='<p>'+(first?story.intro:finish?end.text:select?a.text:s.path.length===1?'Выполни задание в игре, чтобы узнать, к чему привёл твой выбор.':'Заверши выбранное дело, чтобы открыть развязку.')+'</p>'
   if(first&&s.badges)html+=button('mode',s.hard?'✦ Испытание · двойная цель':'Обычный маршрут','Нажми, чтобы сменить сложность сюжета')
   if(select){
     html+='<div class="choices">'
     for(let n=0;n<2;n++){
       const path=s.path+n, opt=choice(s,n),mask=s.hard?s.badges>>4:s.badges
       const used=path.length===1?(mask>>(n*2))&3:mask&(1<<parseInt(path,2))
       html+='<button class="choice" data-act="'+n+'"><small>'+(path.length===1?'Путь '+(n+1)+(used?' · '+count(used)+'/2':''):used?'Пройдено':'Новый финал')+'</small>'+opt.label+task({...s,path},true)+'</button>'
     }
     html+='</div>'
     if(!first)html+=button('ask','Сменить маршрут')
   }else if(finish)html+=button('reset','Пройти другим путём','Основной прогресс и финалы сохранятся')
   else html+=task(s)+button('close','К игре')+button('ask','Сменить маршрут')
   html+='<footer>'+button('archive','Финалы '+count(s.badges|(s.badges>>4))+'/4 · ✦ '+count(s.badges>>4)+'/4')+button('info','Правила')+'</footer>'
 }
 content.innerHTML=html
 panel.scrollTop=0
}
function show(open){
 if(panel.open===open)return;window.kirlsReading=open
 if(open){view='story';panel.showModal();draw()}else panel.close()
 window.dispatchEvent(new CustomEvent('kirls-journal',{detail:open}))
}
function mount(){
 const host=document.createElement('kirls-journal')
 document.documentElement.append(host)
 const root=host.attachShadow({mode:'open'})
 root.innerHTML='<style>:host{all:initial;--paper:#111e30;--ink:#eff5ff;--muted:#b8c9da;color-scheme:dark;font:15px/1.5 system-ui,sans-serif;color:var(--ink);letter-spacing:0} *{box-sizing:border-box} button{-webkit-tap-highlight-color:transparent;font:inherit;color:inherit;cursor:pointer;border:1px solid #415470;background:#21314a;border-radius:12px;padding:11px 14px;line-height:1.35;font-weight:650;text-align:left;touch-action:manipulation} button:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px} button:hover{background:#314666;border-color:var(--accent)} #tab{z-index:2147483600;position:fixed;right:0;top:45%;display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--accent);background:#0c1728f5;box-shadow:0 4px 16px #02061770;border:1px solid var(--accent);border-radius:11px 0 0 11px;min-width:35px;max-width:62px;padding:6px 4px;font-size:11px;user-select:none;touch-action:none} #tab.left{left:0;right:auto;border-radius:0 11px 11px 0} #tab.lit{background:var(--accent);color:#132031} svg{width:20px;height:20px} dialog{position:fixed;inset:0;box-sizing:border-box;width:min(590px,95vw);max-height:93dvh;max-width:none;overflow:auto;background:radial-gradient(ellipse at top right,color-mix(in srgb,var(--accent) 12%,transparent),transparent 58%),var(--paper);color:var(--ink);border:1px solid #475977;border-radius:22px;margin:auto;padding:0;overscroll-behavior:contain;box-shadow:0 24px 76px #0008;text-align:left;user-select:none} dialog::backdrop{background:#030a15c4;backdrop-filter:blur(4px)} header{display:flex;justify-content:space-between;align-items:center;padding:11px 18px 10px 23px;border-bottom:1px solid #ffffff1c;position:sticky;top:0;background:var(--paper);z-index:1} header span,small{font-size:11px;text-transform:uppercase;font-weight:750;letter-spacing:1.6px;color:var(--accent)} header button{font:24px/1 system-ui;padding:6px 10px} section{padding:clamp(15px,4vw,26px)} h2{font:700 clamp(25px,5vw,35px)/1.12 Georgia,serif;letter-spacing:-.5px;margin:6px 0 15px} p{margin:12px 0 18px;line-height:1.55;white-space:normal;color:#e1ebf6} .choices,footer{display:grid;grid-template-columns:1fr 1fr;gap:9px} .choice small{display:block;margin-bottom:7px} .choice{display:flex;flex-direction:column;align-items:stretch;gap:3px} .task{font-size:13px;font-weight:500;margin:8px 0;color:var(--muted)} .task div{display:flex;justify-content:space-between;gap:6px} .task b{color:var(--accent);white-space:nowrap} progress{width:100%;height:9px;accent-color:var(--accent)} footer{margin-top:16px;padding-top:12px;border-top:1px solid #ffffff20} footer button{font-size:13px;text-align:center;padding:9px 3px} section>button{display:block;width:100%;margin-top:8px} button span{display:block;font-size:12px;font-weight:500;margin-top:3px} section>button[data-act=close],section>button[data-act=reset]{background:var(--accent);color:#071322} summary{cursor:pointer;color:var(--accent);font-weight:600} .empty,details{background:#08121f70;border-radius:10px;margin:7px 0;padding:10px 12px;font-size:14px;color:var(--muted)} .warning{color:#ffce84} @media(max-width:490px){.choices{grid-template-columns:1fr}#tab{font-size:10px;max-width:48px;padding:6px 2px}.task{margin:4px 0}.choice small{margin:0}.choice{padding:10px}p{font-size:14px}} </style><button id="tab" type="button" aria-label="Открыть сюжет" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20M6 8l3 1M6 12l3 1M16 4v8l2-2 2 1V4"/></svg><span></span></button><dialog aria-labelledby="title"><header><span>✦　ЖУРНАЛ</span><button data-act="close" aria-label="Закрыть сюжет">×</button></header><section></section></dialog>'
 tab=root.querySelector('#tab');panel=root.querySelector('dialog');content=root.querySelector('section')
 host.style.setProperty('--accent','#'+story.hue)
 let drag=null,moved=false,manual=false,scheduled=0
 // Keep the journal clear of controls, especially on narrow boards.
 function arrange(){
   scheduled=0
   if(manual||panel.open||drag||!tab.isConnected)return
   const {width,height}=tab.getBoundingClientRect()
   const interactive='button,a,input,select,textarea,[role=button],[data-action],[data-act],[data-a],.tile'
   for(const fraction of [.45,.36,.6,.26,.7,.14,.8,.05,.88]){
     for(const left of [false,true]){
       const y=Math.min(innerHeight-height-6,Math.max(4,Math.round(innerHeight*fraction)))
       const x=left?0:innerWidth-width
       let free=true
       for(const dx of [3,width/2,width-3]){
         for(const dy of [3,height/2,height-3]){
           const under=document.elementsFromPoint(x+dx,y+dy).find(el=>el!==host)
           if(under?.closest(interactive)){free=false;break}
         }
         if(!free)break
       }
       if(free){tab.style.top=y+'px';tab.classList.toggle('left',left);return}
     }
   }
 }
 function schedule(){
   if(!manual&&!scheduled)scheduled=setTimeout(arrange,180)
 }
 window.addEventListener('scroll',schedule,true)
 window.addEventListener('resize',schedule)
 window.addEventListener('click',schedule,true)
 new ResizeObserver(schedule).observe(tab)
 schedule()
 setTimeout(schedule,1100)
 
 tab.onpointerdown=e=>{moved=false;drag=[e.clientX,e.clientY,tab.getBoundingClientRect().top];tab.setPointerCapture(e.pointerId)}
 tab.onpointermove=e=>{
   if(!drag)return
   if(Math.hypot(e.clientY-drag[1],e.clientX-drag[0])>6)moved=true
   if(!moved)return
   manual=true
   tab.style.top=Math.max(2,Math.min(innerHeight-tab.offsetHeight,drag[2]+e.clientY-drag[1]))+'px'
   tab.classList.toggle('left',e.clientX<innerWidth/2)
 }
 tab.onlostpointercapture=()=>drag=null
 window.addEventListener('resize',()=>{if(tab.style.top)tab.style.top=Math.min(innerHeight-tab.offsetHeight,parseFloat(tab.style.top))+'px'})
 tab.onclick=e=>{if(!moved||!e.detail)show(true);moved=false}
 panel.oncancel=e=>{e.preventDefault();show(false)}
 panel.onclick=e=>{
  const id=e.target.closest('button')?.dataset.act
  if(id==='close')return show(false)
  if(id==='reload')return location.reload()
  if(id==='0'||id==='1'){
    if(ready(state)&&!done(state)){
      commit({...state,path:state.path+id,score:[0,0]})
      if(!locked)show(false)
    }
    return
  }
  if(id==='reset'){view='story';commit({...state,path:'',score:[0,0]});return}
  if(id==='mode')return commit({...state,hard:!state.hard})
  if(!id)return
  view=id==='back'?'story':id==='ask'?'reset':id
  draw()
 }
 for(const type of ['click','pointerdown','pointerup','touchstart','touchend','keydown','keyup'])root.addEventListener(type,e=>e.stopPropagation())
 window.addEventListener('keydown',e=>{
   if(panel.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();show(false)}
   else if(!panel.open&&e.code==='KeyJ'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('input,textarea,select,[contenteditable]')){
     e.preventDefault();e.stopImmediatePropagation();show(true)
   }
 },true)
 draw()
 if(new URLSearchParams(location.search).get('story')==='1')show(true)
}
window.addEventListener('load',mount,{once:true})
})()
