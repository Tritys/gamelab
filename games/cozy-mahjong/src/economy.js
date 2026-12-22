// Progression economy: one-time level rewards and one-time star upgrade rewards.
export const DECOR=[{name:'Стальной щит',price:25,level:1},{name:'Клинок',price:100,level:10},{name:'Печать',price:250,level:25},{name:'Драконий тотем',price:500,level:50},{name:'Трон победителя',price:890,level:80}];
export const PET_LEVELS=[3,10,25,50,80];
export const AD_REWARD=10;
export const AD_LIMIT=3;
export const AD_COOLDOWN=60000;
export const MAX_BALANCE=1000000000;
export function addBalance(balance,amount){return Math.min(MAX_BALANCE,Math.max(0,balance+amount));}
export function levelReward(level,first,previousStars,stars){const upgrades=Math.max(0,stars-(first?1:Math.max(1,previousStars)));return {xp:(first?60:0)+upgrades*10,coins:(first?15+2*Math.floor((level-1)/10):0)+upgrades*3};}
export function canBuy(save,i){const d=DECOR[i];return !!d&&!save.garden.includes(i)&&save.completed.length>=d.level&&save.coins>=d.price;}
export function canAdvertise(p,now=Date.now()){return p.adCount<AD_LIMIT&&now>=p.adLast+AD_COOLDOWN;}
