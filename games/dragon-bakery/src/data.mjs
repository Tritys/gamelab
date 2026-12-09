// Content is deliberately data-driven: new recipes need no UI changes.
export const locations = [
 ['Лесная опушка','Woodland nook',0,0,'#78976d'],['Речной рынок','River market',650,5,'#739ba3'],['Горный тракт','Mountain pass',3400,12,'#8a859e'],['Королевский квартал','Royal quarter',16000,22,'#b68b65'],['Облачный дворец','Cloud palace',65000,35,'#a69ac6']
];
const names = [
 ['Медовая булочка','Honey bun'],['Хлеб с травами','Herb loaf'],['Яблочная слойка','Apple turnover'],['Лесной кекс','Forest muffin'],['Ореховый рогалик','Nut croissant'],['Лунное печенье','Moon cookie'],
 ['Речной крендель','River pretzel'],['Грушевый пирог','Pear pie'],['Мятный рулет','Mint roll'],['Сливочный тарт','Cream tart'],['Сахарная ракушка','Sugar shell'],['Ягодная корзинка','Berry basket'],
 ['Горный хлеб','Mountain loaf'],['Карамельная коса','Caramel braid'],['Имбирный пряник','Gingerbread'],['Огненный пончик','Fire doughnut'],['Пирог с ежевикой','Blackberry pie'],['Кристальный кекс','Crystal cupcake'],
 ['Королевский бриошь','Royal brioche'],['Розовый макарон','Rose macaron'],['Шоколадный торт','Chocolate cake'],['Золотая вафля','Golden waffle'],['Ванильное суфле','Vanilla soufflé'],['Рыцарский тарт','Knight tart'],
 ['Облачная булочка','Cloud bun'],['Звёздный эклер','Star éclair'],['Солнечный пирог','Sun pie'],['Небесная меренга','Sky meringue'],['Драконий торт','Dragon cake'],['Легендарный каравай','Legendary loaf']
];
export const recipes=names.map(([ru,en],i)=>{const tier=Math.floor(i/6), slot=i%6; return {id:i,ru,en,tier,slot,price:Math.round(9*3.1**tier*(1+slot*.23)),cost:Math.round(3*3.1**tier*(1+slot*.19)),seconds:3+slot*.65+tier*.7,unlock:slot?Math.round(35*3.2**tier*slot):0,shape:i};});
export const workers=[['Мышонок Тиль','Til the mouse'],['Лесная фея','Woodland fairy'],['Гном Бром','Brom the dwarf'],['Эльф Лис','Lis the elf'],['Гоблин Пип','Pip the goblin'],['Каменный голем','Stone golem'],['Маг Мирт','Myrt the mage'],['Рыцарь Рон','Ron the knight'],['Грифон Айр','Air the griffin'],['Дракон Флинт','Flint the dragon']].map(([ru,en],i)=>({ru,en,tier:Math.floor(i/2),cost:Math.round(85*2.35**i),rate:Math.round(0.9*2.1**i*100)/100}));
export const pets=[['Искра','Ember',0,'#e88b57'],['Мята','Mint',5,'#78ae83'],['Лазурь','Azure',12,'#78a8c9'],['Зефир','Marshmallow',20,'#c89ac3'],['Солнышко','Sunny',30,'#e8be62']];
export const upgrades=[['Каменная печь','Stone oven','speed',90],['Зачарованное тесто','Enchanted dough','profit',120],['Торговый прилавок','Market counter','auto',150]];
export const achievements=[['Первая выпечка','First bake','baked',1,20],['Дюжина','A dozen','baked',12,60],['Первый помощник','First helper','hired',1,40],['Любимец гостей','Guest favorite','served',10,150],['Мастер заказов','Order master','served',25,500],['Сотня изделий','A hundred pastries','baked',100,300],['Сеть пекарен','Bakery chain','location',4,2500],['Легенда','Legend','won',1,5000]];
export const guests=[['Рыцарь','Knight'],['Маг','Mage'],['Лесная фея','Woodland fairy'],['Купец','Merchant'],['Дракон-путник','Traveling dragon'],['Королева','Queen']];
