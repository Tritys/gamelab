import {factions} from './content.mjs';
export function createUI(tr){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=c=>tr(c.name,c.en), fName=f=>tr(f.name,f.en),land=f=>tr(f.land,f.landEn);
const title=()=>tr('Сахарные легионы','Sugar Legions');
const rank=c=>tr(['Обычная','Редкая','Эпическая','Легендарная'][c.rarity],['Common','Rare','Epic','Legendary'][c.rarity]);
const kind=c=>tr({unit:'Существо',wall:'Защита',spell:'Заклинание'}[c.type],{unit:'Unit',wall:'Wall',spell:'Spell'}[c.type]);
function desc(c){const n=c.power;const effect=({none:tr('Атакует каждый раунд','Attacks every round'),wall:tr('Прочная защита и атака каждый раунд','Durable defender; attacks every round'),hit:tr(`Урон ${n} на линии, избыток в замок`,`Deal ${n} in lane; excess hits castle`),heal:tr(`Лечение замка +${n}`,`Heal castle ${n}`),shield:tr(`Щит замка +${n}`,`Castle shield +${n}`),rally:tr(`Всем союзникам, включая себя: атака +${n} (макс. 40)`,`All allies, including self: attack +${n} (max 40)`),splash:tr(`Урон ${n} всем врагам, избыток в замок`,`Deal ${n} to all foes; excess hits castle`),freeze:tr('Заморозка врага на ход','Freeze foe for one turn'),freezeAll:tr('Заморозка всех врагов','Freeze all foes')})[c.effect];return c.type!=='spell'&&!['none','wall'].includes(c.effect)?tr('При выставлении: ','On deploy: ')+effect:effect}
const btn=(a,t,cl='',attrs='')=>`<button data-a="${a}" class="${cl}" ${attrs}>${t}</button>`;
const disabled=x=>x?'disabled':'';
const art=(c,alt='')=>`<img src="./assets/card-${c.id}.svg" alt="${esc(alt)}" draggable="false">`;
const bar=(n,max)=>`<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.max(0,Math.min(max,n))}"><i style="width:${max>0?Math.max(0,Math.min(100,n/max*100)):0}%"></i></div>`;
const stat=(c)=>c.type==='spell'?`<span>${kind(c)}</span>`:`<span>⚔ ${c.atk}</span><span>♥ ${c.hp}</span>`;
function card(c,{action='',selected=false,locked=false,extra='',asButton=false,attrs=''}={}){const inner=`<span class="cost">${c.cost}</span>${art(c)}<span class="rarity">${rank(c)} · ${kind(c)}</span><strong>${esc(label(c))}</strong><span class="desc">${desc(c)}</span><span class="stats">${stat(c)}</span>${extra}`;const cl=`card ${selected?'selected':''} ${locked?'locked':''}`;return asButton?`<button class="${cl}" style="--f:${factions[c.f].color}" data-a="${action}" ${attrs}>${inner}</button>`:`<article class="${cl}" style="--f:${factions[c.f].color}">${inner}${btn('details:'+c.id,tr('Подробнее','Details'),'detail-btn')}</article>`}

return {esc,label,fName,land,title,rank,kind,desc,btn,disabled,art,bar,stat,card};
}
