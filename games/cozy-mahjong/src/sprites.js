import {SYMBOLS} from './mahjong.js';
import {GLYPHS} from './glyphs.js';
const ink='#201d1a',red='#a32025',green='#245b49',gold='#8c581c';
const nums='一二三四五六七八九';
const glyph=(c,x,y,w,h,fill=ink)=>{const [d,[x0,y0,x1,y1]]=GLYPHS[c];const s=Math.min(w/(x1-x0),h/(y1-y0));return `<path fill="${fill}" transform="translate(${x+(w-(x1-x0)*s)/2} ${y+(h-(y1-y0)*s)/2}) scale(${s} ${-s}) translate(${-x0} ${-y1})" d="${d}"/>`;};
const locations={1:[[32,32]],2:[[32,16],[32,48]],3:[[17,13],[32,32],[47,51]],4:[[17,16],[47,16],[17,48],[47,48]],5:[[15,14],[49,14],[32,32],[15,50],[49,50]],6:[[18,12],[46,12],[18,32],[46,32],[18,52],[46,52]],7:[[12,12],[26,12],[40,12],[17,33],[47,33],[17,52],[47,52]],8:[[18,9],[46,9],[18,24],[46,24],[18,40],[46,40],[18,55],[46,55]],9:Array.from({length:9},(_,i)=>[14+i%3*18,14+Math.floor(i/3)*18])};
const honors={east:['東','Восток',ink],south:['南','Юг',ink],west:['西','Запад',ink],north:['北','Север',ink],red:['中','Красный дракон',red],green:['發','Зелёный дракон',green],white:['白','Белый дракон','#354862']};
const names={wan:'Иероглифы',bamboo:'Бамбук',dot:'Круги'};
export function spriteName(s){if(!SYMBOLS.includes(s))return 'Плитка';if(honors[s])return honors[s][1];const m=/^(wan|bamboo|dot|flower|season)([1-9])$/.exec(s);if(!m)return 'Плитка';return m[1]==='flower'?`Цветы ${m[2]}`:m[1]==='season'?`Сезон ${m[2]}`:`${names[m[1]]} ${m[2]}`;}
export function spriteMarkup(s){if(!SYMBOLS.includes(s))return '';let art='';const m=/^(wan|bamboo|dot|flower|season)([1-9])$/.exec(s);if(honors[s]){const [c,_,col]=honors[s];art=s==='white'?'<rect x="13" y="7" width="38" height="50" rx="3" stroke="#354862" stroke-width="4" fill="none"/><rect x="20" y="14" width="24" height="36" stroke="#354862" stroke-width="1.5" fill="none"/>':glyph(c,5,5,54,54,col);}
else{const [,suit,d]=m,n=+d;if(suit==='wan')art=glyph(nums[n-1],8,1,48,29)+glyph('萬',8,32,48,31,red);
else if(suit==='dot')art=locations[n].map(([x,y],i)=>{const c=n===1?red:n===3||n===5?i===Math.floor(n/2)?red:green:i%3===0?red:i%3===1?ink:green;const r=n===1?24:n>6?7:n>3?9:11;return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r*.45}" fill="${c}"/>`;}).join('');
else if(suit==='bamboo'){art=n===1?`<path d="M9 49Q18 32 28 34L22 22 35 25 43 12 53 17 47 24 57 29 44 31Q43 48 27 49L16 57Z" fill="${green}"/><path d="M26 40L38 30M29 43L41 34" stroke="#e8d9b7" stroke-width="2"/><circle cx="45" cy="19" r="2" fill="${red}"/>`:locations[n].map(([x,y],i)=>{const c=n===5&&i===2?red:n===7&&i<3?red:green;return `<g stroke="${c}" stroke-width="3.5" stroke-linecap="round"><path d="M${x} ${y-7}v14 M${x-4} ${y-3}h8 M${x-4} ${y+3}h8"/></g>`;}).join('');}
else {const c=(suit==='flower'?'梅蘭菊竹':'春夏秋冬')[n-1];art=glyph(c,8,7,48,44,suit==='flower'?red:green)+`<path d="M10 55H54" stroke="${gold}" stroke-width="2"/>${Array.from({length:n},(_,i)=>`<rect x="${32-(n*6)/2+i*6}" y="58" width="4" height="4" rx="1" fill="${suit==='flower'?red:green}"/>`).join('')}`;}}
return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${art}</svg>`;}

const arsenalArt=[
 '<path d="M32 5 54 13v20Q54 50 32 59 10 50 10 33V13Z" fill="#9a4143"/><path d="M32 12v38M18 22h28" stroke="#efc47e" stroke-width="4"/>',
 '<path d="m49 5 7 3-4 9-27 28-7-7L45 8Z" fill="#d5d8d8"/><path d="m13 34 17 17M21 43 9 55" stroke="#d5a35e" stroke-width="6" stroke-linecap="round"/>',
 '<rect x="10" y="10" width="44" height="44" rx="6" fill="#a1383c"/><path d="M19 19h26v26H19zM32 20v24M20 32h24" stroke="#f2cc89" stroke-width="3" fill="none"/>',
 '<path d="M13 52 16 24 7 13 23 16 32 6 42 17 57 13 48 26 52 52 32 59Z" fill="#a84e3c"/><path d="m18 27 9 6m19-6-9 6M24 43l8 6 8-6" stroke="#ffd790" stroke-width="4" fill="none"/>',
 '<path d="m7 18 12 11 13-21 13 21 12-11-7 32H14Z" fill="#c49a51"/><path d="M14 54h36M20 42h24" stroke="#ffdf99" stroke-width="4"/><circle cx="32" cy="32" r="5" fill="#9b262f"/>'
];
export function arsenalMarkup(i){return Number.isInteger(i)&&i>=0&&i<arsenalArt.length?`<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${arsenalArt[i]}</svg>`:'';}
export function medalMarkup(i){if(!Number.isInteger(i)||i<0||i>4)return '';const colors=['#a67a5f','#b7b9ba','#d1a353','#cb5654','#f0cc84'];const c=colors[i];return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M16 7h12l4 15L36 7h12L40 30H24Z" fill="#9c363d"/><circle cx="32" cy="39" r="19" fill="${c}" stroke="#ffe0a6" stroke-width="2"/><path d="m32 26 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#412629"/></svg>`;}
