export const SAVE_KEY='space-janitor-v1';
export const WIDTH=960, HEIGHT=600, DOCK={x:480,y:300,r:55};
export const ZONES=[
 ['Орбита Земли',0,0x3467b7,1],['Лунная свалка',24,0x8c849f,1.25],['Пояс Марса',65,0xc45c45,1.5],['Поле астероидов',120,0x9a7049,1.8],['Орбита Юпитера',200,0xc99c73,2.1],['Кольца Сатурна',310,0xc3ac77,2.5],['Туманность',460,0x8b55d9,3],['Рубеж пиратов',650,0xd64670,3.5],['Разлом пространства',900,0x30aeb1,4],['Дальний космос',1250,0x4654bd,5],['Затерянный сектор',1800,0x3dd6c0,6]
].map(([name,need,color,mult],i)=>({id:i,name,need,color,mult}));
export const SHIPS=[{name:'Искра',cost:0,speed:190,capacity:16,hp:100,range:75,color:0x5eead4},{name:'Комета',cost:180,speed:220,capacity:24,hp:115,range:86,color:0x60a5fa},{name:'Атлас',cost:480,speed:205,capacity:42,hp:160,range:100,color:0xfbbf24},{name:'Феникс',cost:1050,speed:255,capacity:48,hp:180,range:120,color:0xf472b6},{name:'Орион',cost:2200,speed:285,capacity:64,hp:220,range:140,color:0xc4b5fd}];
export const UPGRADES={magnet:{name:'Магнит',base:45,desc:'Радиус притяжения +18'},engine:{name:'Двигатель',base:50,desc:'Скорость +18'},armor:{name:'Броня',base:55,desc:'Прочность +25'},cargo:{name:'Трюм',base:40,desc:'Вместимость +8'}};
export const MODULES={refinery:{name:'Переработчик',base:90,desc:'Цена лома +15% за уровень'},repair:{name:'Ремонтный отсек',base:75,desc:'Ремонт на станции быстрее (в выживании ограничен)' },scanner:{name:'Сканер',base:110,desc:'Больше ценных обломков'},drone:{name:'Дрон-сборщик',base:160,desc:'Дополнительный радиус захвата +10 за уровень'}};
export const DEBRIS=[{name:'Металл',color:0x94a3b8,value:3,weight:1},{name:'Электроника',color:0x67e8f9,value:7,weight:1},{name:'Сплав',color:0xfbbf24,value:14,weight:2},{name:'Кристалл',color:0xc084fc,value:25,weight:2}];
export const ACHIEVEMENTS=[['first','Первый рейс',s=>s.total>=1,20],['collector','Сотня деталей',s=>s.total>=100,100],['rich','Космический торговец',s=>s.earned>=1000,150],['builder','Инженер станции',s=>Object.values(s.modules).reduce((a,b)=>a+b,0)>=4,120],['explorer','Дальний рубеж',s=>s.total>=1250,500],['survivor','Три минуты в космосе',s=>s.best>=180,150]];
export const MAX_LEVEL=8;
