export const factions=[
 {name:'Печенье',en:'Biscuit',land:'Песочные долины',landEn:'Biscuit valley',color:'#e4a95c',dark:'#77472f',icon:'✦',boss:'Генерал Крекер',bossEn:'General Cracker'},
 {name:'Шоколад',en:'Chocolate',land:'Какао-крепость',landEn:'Cocoa fortress',color:'#d48d91',dark:'#64363e',icon:'◆',boss:'Какао-титан',bossEn:'Cocoa Titan'},
 {name:'Мармелад',en:'Jelly',land:'Мармеладные джунгли',landEn:'Jelly jungle',color:'#8edca1',dark:'#315d55',icon:'✿',boss:'Король Желе',bossEn:'Jelly King'},
 {name:'Карамель',en:'Caramel',land:'Янтарные пустоши',landEn:'Amber wastes',color:'#f9ba63',dark:'#81513a',icon:'✷',boss:'Янтарная королева',bossEn:'Amber Queen'},
 {name:'Мороженое',en:'Ice cream',land:'Ледяная цитадель',landEn:'Frozen citadel',color:'#9acdfb',dark:'#38558c',icon:'❄',boss:'Император Пломбир',bossEn:'Emperor Gelato'}];
// 8 distinct cards per faction. Numbers: cost, attack, health, effect, power.
const raw=[
 [['Крошка-рыцарь','Crumb Knight',1,2,3],['Вафельный лучник','Wafer Archer',2,4,3],['Песочный бастион','Shortbread Bastion',2,1,7,'wall'],['Масляный удар','Butter Strike',1,0,0,'hit',4],['Печеньковый лекарь','Biscuit Healer',2,2,4,'heal',3],['Пряничный капитан','Ginger Captain',3,5,6,'rally',1],['Королевский щит','Royal Shield',3,0,0,'shield',4],['Лорд Круассан','Lord Croissant',5,9,10,'rally',2]],
 [['Какао-страж','Cocoa Guard',1,3,2],['Трюфельный дуэлянт','Truffle Duelist',2,5,2],['Шоколадная башня','Chocolate Tower',2,2,6,'wall'],['Горькая стрела','Bitter Bolt',2,0,0,'hit',7],['Брауни-берсерк','Brownie Berserker',3,7,4],['Фондан-мастер','Fondant Master',3,4,6,'hit',3],['Какао-ливень','Cocoa Rain',3,0,0,'splash',3],['Чёрный трюфель','Dark Truffle',5,11,7,'hit',4]],
 [['Желейный разведчик','Jelly Scout',1,2,4],['Мятный друид','Mint Druid',2,2,5,'heal',3],['Зелёный купол','Green Dome',2,1,8,'wall'],['Ягодный эликсир','Berry Elixir',1,0,0,'heal',6],['Мармеладный голем','Jelly Golem',3,4,9],['Лесной пудинг','Forest Pudding',3,4,6,'shield',2],['Сладкое возрождение','Sweet Renewal',3,0,0,'heal',12],['Изумрудный мишка','Emerald Bear',5,8,13,'heal',5]],
 [['Ирисовый вор','Toffee Rogue',1,3,2],['Карамельный копейщик','Caramel Lancer',2,4,4],['Янтарная стена','Amber Wall',2,2,6,'wall'],['Сахарная вспышка','Sugar Flash',1,0,0,'rally',2],['Леденцовый маг','Candy Mage',3,4,6,'hit',4],['Карамельный рыцарь','Caramel Knight',3,6,6],['Золотая буря','Golden Storm',4,0,0,'splash',5],['Янтарный дракон','Amber Dragon',5,10,9,'splash',3]],
 [['Снежный шар','Snow Scoop',1,2,4],['Ванильный рыцарь','Vanilla Knight',2,3,5],['Ледяная крепость','Ice Fortress',2,1,9,'wall'],['Морозная игла','Frost Needle',1,0,0,'freeze',1],['Пломбир-страж','Gelato Guard',3,4,8,'shield',2],['Мятная ведьма','Frost Witch',3,5,5,'freeze',1],['Белая метель','White Blizzard',3,0,0,'freezeAll',1],['Северный великан','Northern Giant',5,8,12,'freezeAll',1]]];
export const cards=raw.flatMap((rows,f)=>rows.map((r,i)=>({id:`${f}-${i}`,f,i,name:r[0],en:r[1],cost:r[2],atk:r[3],hp:r[4],effect:r[5]||'none',power:r[6]||0,type:r[4]===0?'spell':r[5]==='wall'?'wall':'unit',rarity:i===7?3:i>=5?2:i>=3?1:0})));
for(const c of cards){if(c.id==='0-3'){c.power=3;c.cost=2}if(c.id==='2-3'){c.power=5;c.cost=2}if(c.id==='4-3')c.cost=2;if(c.id==='3-3'){c.cost=2;c.power=1}if(c.id==='3-6')c.power=4;if(c.id==='3-7')c.power=2}
export const byId=Object.fromEntries(cards.map(c=>[c.id,c]));
export const defaultDeck=['0-0','0-1','1-0','0-3','2-0'];
export const starter=[...defaultDeck];
export const modes={easy:1,normal:1,hard:1};
export const stageInfo=n=>({n,f:Math.floor((n-1)/10),boss:n%10===0,local:(n-1)%10+1});
export const achievements=[['first','Первая победа','First victory',p=>p.wins>=1,50],['ten','Десять побед','Ten wins',p=>p.wins>=10,100],['boss','Первый босс','First boss',p=>Object.keys(p.cleared).some(n=>+n%10===0),150],['collector','Полная коллекция','Full collection',p=>p.owned.length===40,300],['king','Король сладостей','Sweet sovereign',p=>Object.keys(p.cleared).length===50,500],['daily','Ежедневный герой','Daily hero',p=>p.dailyWins>=3,100],['hard','Мастер тактики','Tactical master',p=>p.hardWins>=5,150]];
