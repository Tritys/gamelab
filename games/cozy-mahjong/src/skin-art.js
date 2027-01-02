import {SYMBOLS} from './mahjong.js';
import {spriteMarkup} from './sprites.js';
// Original vector illustrations. All state values go through the fixed symbol/theme catalogue.
// Each theme has 7 distinct pictograms. Numerals identify ranks within a family.
const palettes={
 cute:['#4b3459','#f6a9c5','#a5d9d4','#ffe091','#fff8ef'],
 haunted:['#312039','#dfbaff','#a0e8bc','#f7a4aa','#fff0e2'],
 space:['#17254b','#7ee8f5','#beabff','#ffc978','#ecf8ff'],
 enchanted:['#274838','#f7ac88','#9cdb92','#ffdc78','#fff3c7'],
 neon:['#102c43','#ff8bef','#87f7ec','#ffe277','#e9faff']
};
const path=(d,f='none',s='',w=2)=>`<path d="${d}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const circle=(x,y,r,f,s='none',w=1.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const ellipse=(x,y,rx,ry,f,s='none',w=1.6)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,r,f,s='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="1.8"/>`;
const star=(f,s)=>path('M32 6 39 22 57 24 44 36 48 53 32 44 16 53 20 36 7 24 25 22Z',f,s);
const face=(ink,blush)=>circle(23,33,2.7,ink)+circle(41,33,2.7,ink)+ellipse(17,39,4,2.4,blush)+ellipse(47,39,4,2.4,blush)+path('M28 39 Q32 44 36 39','none',ink,2);
const art={
 cute:([i,a,b,c,d])=>[
  path('M10 28 8 8 26 19Q32 17 38 19L56 8 54 28Q62 53 32 55 2 53 10 28Z',a,i)+path('M13 14 23 22 14 25ZM51 14 41 22 50 25Z',d)+face(i,c),
  ellipse(22,16,8,15,d,i)+ellipse(42,16,8,15,d,i)+ellipse(22,15,3.8,10,a)+ellipse(42,15,3.8,10,a)+ellipse(32,38,25,18,b,i)+face(i,a),
  circle(13,17,10,c,i)+circle(51,17,10,c,i)+ellipse(32,33,25,23,c,i)+ellipse(32,40,13,10,d)+face(i,a),
  path('M8 35Q8 12 32 13Q56 12 56 35Q55 56 32 56 9 56 8 35Z',b,i)+path('M22 14 29 4 34 14 40 7 42 17',c,i)+ellipse(32,42,14,12,d)+circle(22,30,3,i)+circle(42,30,3,i)+path('M27 35H37L32 41Z',c,i),
  path('M8 29 3 14 19 21 24 6 32 18 42 6 46 21 61 14 56 29Q62 51 32 56 2 51 8 29Z',b,i)+path('M12 25 7 19 21 25M52 25 57 19 43 25',c,i)+face(i,a),
  ...[0].map(()=>Array.from({length:5},(_,k)=>`<g transform="rotate(${k*72} 32 31)">${ellipse(32,14,10,14,a,i)}</g>`).join('')+circle(32,31,11,c,i)+circle(28,30,1.8,i)+circle(36,30,1.8,i)+path('M28 35Q32 38 36 35','none',i)),
  path('M42 6Q16 4 9 28Q1 56 31 57Q48 57 57 41Q31 46 28 24Q27 12 42 6Z',c,i)+circle(21,35,2.4,i)+path('M23 41Q28 44 31 40','none',i)+circle(49,16,4,a)+circle(55,28,2,b)
 ],
 haunted:([i,a,b,c,d])=>[
  path('M9 29Q9 5 32 5Q55 5 55 29L49 39 45 39V54H19V39H15Z',d,i)+ellipse(22,28,7,9,i)+ellipse(42,28,7,9,i)+path('M32 34 28 41 36 41Z',i)+path('M26 44V54M38 44V54','none',i,3),
  path('M9 55V27Q9 5 32 5Q55 5 55 27V55L43 47 32 57 21 47Z',a,i)+ellipse(23,29,5,8,i)+ellipse(41,29,5,8,i)+ellipse(32,43,5,6,i),
  path('M3 13Q17 15 24 29L24 15 32 22 40 15 40 29Q47 15 61 13L55 52 43 43 32 55 21 43 9 52Z',c,i)+path('M12 24 23 37M52 24 41 37','none',i,2)+circle(28,32,2,d)+circle(36,32,2,d),
  path('M3 31Q32 4 61 31Q32 58 3 31Z',b,i)+circle(32,31,14,c,i)+ellipse(32,31,4,11,i)+circle(37,23,3,d),
  path('M12 23 5 4Q17 4 25 17H39Q47 4 59 4L52 23V39L32 57 12 39Z',c,i)+path('M17 28 28 33 17 36ZM47 28 36 33 47 36Z',i)+path('M24 43 32 48 40 43','none',i,3),
  rect(23,4,18,8,2,c,i)+path('M25 12V24Q7 34 12 48Q16 58 32 58Q48 58 52 48Q57 34 39 24V12Z',d,i)+path('M12 39Q24 31 34 39T52 39Q55 56 32 56Q9 56 12 39Z',b,i)+circle(25,46,3,d)+circle(39,44,2,d),
  path('M45 3Q13 3 8 30Q4 57 33 58Q50 56 57 40Q35 45 27 26 22 12 45 3Z',a,i)+path('M17 27 23 30M19 38 26 36M28 48 32 43','none',i,2)+path('M48 13 51 22 60 25 51 28 48 37 45 28 36 25 45 22Z',c,i)
 ],
 space:([i,a,b,c,d])=>[
  circle(32,30,22,b,i)+path('M13 20Q25 23 41 14M13 40Q33 40 48 30','none',a,4)+`<ellipse cx="32" cy="33" rx="31" ry="9" transform="rotate(-25 32 33)" fill="none" stroke="${c}" stroke-width="5"/>`,
  path('M22 39Q18 19 32 3Q46 19 42 39L32 45Z',d,i)+path('M22 28 12 42 21 49 26 39M42 28 52 42 43 49 38 39',b,i)+circle(32,23,7,a,i)+path('M27 46 32 61 37 46Z',c,i),
  star(c,i)+path('M32 6 32 34 7 24M32 34 48 53','none',d,2),
  rect(22,21,20,20,3,d,i)+rect(2,20,17,24,1,b,i)+rect(45,20,17,24,1,b,i)+path('M7 22V42M14 22V42M50 22V42M57 22V42M2 32H19M45 32H62','none',i,1.4)+path('M32 21V10L40 5M32 41V53','none',a,3)+circle(42,5,3,c),
  path('M18 29Q18 8 32 8Q46 8 46 29Z',a,i)+ellipse(32,34,29,14,b,i)+ellipse(32,33,28,7,d,i)+circle(15,35,3,c)+circle(32,37,3,c)+circle(49,35,3,c)+path('M22 49 15 59M42 49 49 59','none',a,3),
  path('M8 54 27 16 53 6 47 33Z',c,i)+path('M10 51 31 29 26 42Z',d)+circle(39,23,14,a,i)+circle(43,18,3,d),
  circle(32,31,25,d,i)+circle(21,19,7,b,i)+circle(42,40,9,b,i)+circle(23,45,4,b,i)+circle(42,18,3,b,i)
 ],
 enchanted:([i,a,b,c,d])=>[
  path('M32 3 54 18 50 43 32 59 14 43 10 18Z',a,i)+path('M32 3 23 20 32 59 41 20ZM10 18 23 20 14 43M54 18 41 20 50 43',c,i,1.8)+path('M32 3 41 20 23 20Z',d),
  path('M25 25H39L42 54Q32 61 22 54Z',d,i)+path('M3 29Q6 6 32 6Q58 6 61 29Q55 39 32 36Q9 39 3 29Z',a,i)+circle(17,24,5,d)+circle(34,14,5,d)+circle(47,26,4,d),
  path('M7 52Q2 4 56 5Q60 57 7 52Z',b,i)+path('M9 53 52 9M24 38 20 20M34 28 49 28','none',i,3),
  rect(24,5,16,9,2,c,i)+path('M25 14V27Q7 31 11 47Q15 57 32 57Q49 57 53 47Q57 31 39 27V14Z',d,i)+path('M12 40Q22 34 32 40T52 40Q54 55 32 55Q10 55 12 40Z',a,i)+circle(26,43,3,d)+circle(39,48,3,d),
  path('M8 25 4 10 21 18 27 5 35 15 48 7 48 23 58 34 48 49 32 58 12 48Z',b,i)+path('M22 23 28 28 21 31M42 23 36 28 43 31','none',i,3)+path('M20 40 32 50 44 40Z',c,i),
  Array.from({length:6},(_,k)=>`<g transform="rotate(${k*60} 32 31)">${ellipse(32,15,9,14,a,i)}</g>`).join('')+circle(32,31,10,c,i),
  Array.from({length:8},(_,k)=>`<g transform="rotate(${k*45} 32 31)">${path('M32 0 38 14 26 14Z',c,i)}</g>`).join('')+circle(32,31,18,c,i)+circle(32,31,10,d,i)
 ],
 neon:([i,a,b,c,d])=>[
  path('M14 8V2M24 8V2M40 8V2M50 8V2M14 56V62M24 56V62M40 56V62M50 56V62M8 14H2M8 24H2M8 40H2M8 50H2M56 14H62M56 24H62M56 40H62M56 50H62','none',b,3)+rect(8,8,48,48,6,i,b)+rect(18,18,28,28,3,a,d)+path('M25 32H39M32 25V39','none',i,3),
  path('M36 3 8 36H28L23 61 56 24H35Z',c,i)+path('M36 3 18 33H32L28 50','none',d,2),
  circle(32,32,25,i,b,4)+circle(32,32,15,'none',a,4)+circle(32,32,5,c)+path('M32 7V17M57 32H47M32 57V47M7 32H17','none',d,3),
  path('M32 9 17 57H47Z',i,b,3)+circle(32,9,5,a)+path('M21 45H43M25 32H39M10 22Q1 9 10 1M54 22Q63 9 54 1M18 18Q12 10 18 5M46 18Q52 10 46 5','none',a,3),
  rect(10,16,44,39,8,i,b)+path('M32 16V7','none',b,3)+circle(32,5,4,c)+rect(16,25,13,9,2,a)+rect(35,25,13,9,2,a)+path('M22 43H42','none',d,3)+rect(3,27,6,16,2,b)+rect(55,27,6,16,2,b),
  path('M32 4 55 17V45L32 58 9 45V17Z',i,a,3)+path('M32 15 45 23V39L32 47 19 39V23Z',b,i)+path('M32 4V15M55 17 45 23M55 45 45 39M32 58V47M9 45 19 39M9 17 19 23','none',d,2),
  path('M13 6H51M13 58H51M17 6V16Q17 25 32 32Q47 39 47 48V58M47 6V16Q47 25 32 32Q17 39 17 48V58','none',b,4)+path('M20 14H44L32 26ZM20 50 32 38 44 50Z',a,i)+circle(32,32,3,c)
 ]
};
const digits=['M3 2H13V20H3Z','M5 6 9 2V20M4 20H14','M3 5Q3 1 9 2Q15 2 14 7L3 20H14','M3 2H13L8 10Q16 9 14 16Q12 22 3 19','M12 20V2L2 14H16','M14 2H3V10Q16 6 14 16Q12 22 3 19','M14 3Q3 -1 3 12V17Q3 23 12 20Q18 16 12 11Q8 8 3 12','M3 2H15L7 20','M9 2Q0 2 3 8Q5 11 9 11Q17 11 15 5Q13 0 9 2ZM9 11Q0 11 3 17Q5 23 12 20Q19 17 14 13Q12 11 9 11','M3 20Q15 23 15 9Q15 0 8 2Q0 3 3 9Q7 15 15 9'];
const group=s=>{
 const m=/^(wan|bamboo|dot|flower|season)([1-9])$/.exec(s);
 if(m)return [{wan:0,bamboo:1,dot:2,flower:5,season:6}[m[1]],+m[2]];
 const winds=['east','south','west','north'], dragons=['red','green','white'];
 return winds.includes(s)?[3,winds.indexOf(s)+1]:[4,dragons.indexOf(s)+1];
};
const sets=new Map();
for(const [id,p] of Object.entries(palettes)){
 const icons=art[id](p),m=new Map();for(const s of SYMBOLS){
  const [family,n]=group(s);
  // A consistent badge is the high-contrast rank; no font files or emoji.
  const dark=['haunted','space','neon'].includes(id),badge=dark?p[4]:p[0],number=dark?p[0]:p[4];
  m.set(s,`<svg viewBox="0 0 64 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g transform="translate(2 1) scale(.94)">${icons[family]}</g><rect x="18" y="58" width="28" height="21" rx="8" fill="${badge}"/><path d="${digits[n]}" transform="translate(24.5 59) scale(.88)" stroke="${number}" stroke-width="2.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
 }
 sets.set(id,m);
}
export const themedSprite=(s,id='classic')=>sets.get(id)?.get(s)??spriteMarkup(s);
