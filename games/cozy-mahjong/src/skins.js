// Original cosmetic catalogue. Pure state transitions; never alter board symbols.
const entries=[
 ['classic','Классика','Традиционные иероглифы, круги и бамбук.',0,0],
 ['cute','Милые зверята','Котики, зайчики и мягкие пастельные цвета.',45,2],
 ['haunted','Ночной кошмар','Привидения, летучие мыши и магические маски.',70,3],
 ['space','Космос','Планеты, ракеты и звёздные корабли.',95,4],
 ['enchanted','Зачарованный лес','Грибы, самоцветы и лесные создания.',125,5],
 ['neon','Киберпанк','Микросхемы, роботы и светящиеся знаки.',160,6]
];
export const SKINS=Object.freeze(entries.map(([id,name,desc,price,ads])=>Object.freeze({id,name,desc,price,ads})));
export const getSkin=id=>SKINS.find(s=>s.id===id);
export function normalizeSkins(raw){
 const owned=['classic'],adProgress={};
 for(const s of SKINS.slice(1)){
  if(Array.isArray(raw?.owned)&&raw.owned.includes(s.id))owned.push(s.id);
  else if(Number.isSafeInteger(raw?.adProgress?.[s.id])&&raw.adProgress[s.id]>0)adProgress[s.id]=Math.min(s.ads-1,raw.adProgress[s.id]);
 }
 return {owned,active:owned.includes(raw?.active)?raw.active:'classic',adProgress};
}
export function skinPrice(state,id){
 const s=getSkin(id);if(!s||state.owned.includes(id))return 0;
 return Math.ceil(s.price*(s.ads-(state.adProgress[id]||0))/s.ads);
}
export function selectSkin(state,id){if(!getSkin(id)||!state.owned.includes(id))return false;state.active=id;return true;}
function unlock(state,id){state.owned.push(id);delete state.adProgress[id];state.active=id;}
export function buySkin(save,id){
 const s=getSkin(id),state=save.skins;if(!s||state.owned.includes(id)||!Number.isSafeInteger(save.coins)||save.coins<0)return false;
 const price=skinPrice(state,id);if(save.coins<price)return false;
 save.coins-=price;unlock(state,id);return true;
}
// Call only upon the trusted SDK reward event, at most once per ad request.
export function creditSkinAd(state,id){
 const s=getSkin(id);if(!s||state.owned.includes(id))return null;
 const n=(state.adProgress[id]||0)+1;
 if(n>=s.ads){unlock(state,id);return {count:s.ads,total:s.ads,unlocked:true};}
 state.adProgress[id]=n;return {count:n,total:s.ads,unlocked:false};
}
