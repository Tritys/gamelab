export const GAME_NAME = 'Survival Clicker';
export const GAME_VERSION = '1.5.1';
export const SAVE_VERSION = 6;
export const BUILDING_COST_GROWTH = 1.22;
export const UPGRADE_COST_GROWTH = 1.72;
export const MACHINE_GEAR_BONUS = 0.18;
export const DEEP_MINING_BONUS = 0.25;
export const KEEN_EYE_BONUS_PER_LEVEL = 0.12;
export const EFFICIENT_HARVEST_BONUS_PER_LEVEL = 0.10;
export const AUTOMATED_ASSEMBLY_BONUS_PER_LEVEL = 0.12;
export const FIELD_RESEARCH_BONUS_PER_LEVEL = 0.15;
export const RELIC_LORE_BONUS_PER_LEVEL = 0.10;
export const FOX_CRITICAL_BONUS = 0.05;
export const GOLDEN_NODE_CHANCE_PER_SECOND = 0.012;
export const PRESTIGE_GATHER_DIVISOR = 5000;
export const PRESTIGE_PRODUCTION_DIVISOR = 15000;
export const PRESTIGE_BONUS_PER_POINT = 0.05;
export const LIGHTHOUSE_RELIC_COST = 12;
export const CRITICAL_CHANCE = 0.05;
export const CRITICAL_MULTIPLIER = 5;
export const GOLDEN_NODE_MULTIPLIER = 20;
export const GOLDEN_NODE_LIFETIME_MS = 6000;
export const EVENT_INTERVAL_MS = 5 * 60000;
export const EVENT_DURATION_MS = 90000;
export const PETS = [
    { id: 'woodling', name: 'Древесный дух', icon: '🌱', description: '+15% к ручной добыче древесины.', cost: 2 },
    { id: 'stonebeetle', name: 'Каменный жук', icon: '🪲', description: '+15% к ручной добыче камня и руды.', cost: 2 },
    { id: 'mote', name: 'Искра', icon: '✨', description: '+10% к автоматическому производству.', cost: 3 },
    { id: 'fox', name: 'Лис-искатель', icon: '🦊', description: '+5% к шансу критической добычи.', cost: 3 }
];
export const EVENTS = [
    { id: 'berryTide', title: 'Ягодный прилив', description: '+50% к добыче ягод на 90 секунд.', icon: '🫐', resource: 'berries', multiplier: 1.5 },
    { id: 'copperRush', title: 'Медная жила', description: '+100% к добыче меди на 90 секунд.', icon: '🟠', resource: 'copper', multiplier: 2 },
    { id: 'storm', title: 'Древний шторм', description: '−10% к автоматике, но реликвии добываются на 50% быстрее.', icon: '🌩️', resource: 'relic', multiplier: 1.5, productionMultiplier: 0.9 }
];
// Stable storage key: historical v1 name, schema is determined by the version field.
export const SAVE_KEY = 'survival-clicker-save-v1';
export const BACKUP_KEY = 'survival-clicker-save-v1-backup';
export const OFFLINE_CAP_SECONDS = 8 * 60 * 60;
export const SAVE_INTERVAL_MS = 5000;
export const RESOURCES = [
    { id: 'wood', name: 'Древесина', icon: '🪵', color: 0x9d6842, description: 'Основа построек и инструментов.' },
    { id: 'stone', name: 'Камень', icon: '🪨', color: 0x929da5, description: 'Материал для прочных конструкций.' },
    { id: 'berries', name: 'Ягоды', icon: '🫐', color: 0xd46c91, description: 'Пища и природные реагенты.' },
    { id: 'fiber', name: 'Волокно', icon: '🌿', color: 0x78a85e, description: 'Гибкий материал для снаряжения.' },
    { id: 'copper', name: 'Медь', icon: '🟠', color: 0xc98355, description: 'Металл для продвинутых механизмов.' },
    { id: 'iron', name: 'Железо', icon: '⚙️', color: 0x9eaab5, description: 'Основа мощных инструментов.' },
    { id: 'crystal', name: 'Кристалл', icon: '💎', color: 0x78cbd0, description: 'Редкий источник энергии.' },
    { id: 'relic', name: 'Древняя реликвия', icon: '🔹', color: 0xb69ce8, description: 'Фрагмент утраченной технологии.' }
];
export const ZONES = [
    { id: 'coast', name: 'Побережье', subtitle: 'Тихая бухта', icon: '🏝️', description: 'Тёплый песок, первые ягоды и выброшенные на берег ветви. Здесь начинается экспедиция.', resources: ['wood', 'stone', 'berries', 'fiber'], unlockCost: null, palette: { sky: 0x81cbd2, ground: 0xd9bf83, accent: 0x4b9b94 } },
    { id: 'forest', name: 'Изумрудный лес', subtitle: 'Густая чаща', icon: '🌲', description: 'Лесные тропы полны древесины и волокна. Идеальное место для первого производства.', resources: ['wood', 'berries', 'fiber', 'stone'], unlockCost: { wood: 90, stone: 35, berries: 15 }, palette: { sky: 0x8bc3a0, ground: 0x547e51, accent: 0x2f633f } },
    { id: 'highlands', name: 'Каменные высоты', subtitle: 'Серые пики', icon: '⛰️', description: 'Суровые скалы хранят залежи меди и железа. Без хорошей кирки здесь нечего делать.', resources: ['stone', 'copper', 'iron'], unlockCost: { wood: 260, stone: 220, fiber: 90 }, palette: { sky: 0x9db6c3, ground: 0x78838b, accent: 0x4c626c } },
    { id: 'marsh', name: 'Туманные топи', subtitle: 'Зелёная мгла', icon: '🐸', description: 'Редкие травы и древние минералы спрятаны под водой и густым туманом.', resources: ['berries', 'fiber', 'copper', 'crystal'], unlockCost: { wood: 420, stone: 260, fiber: 180, copper: 65 }, palette: { sky: 0x9bb8a5, ground: 0x637f67, accent: 0x47766c } },
    { id: 'ashen', name: 'Пепельные земли', subtitle: 'Край древних машин', icon: '🌋', description: 'Последний рубеж экспедиции. Здесь можно добыть кристаллы и восстановить древний маяк.', resources: ['stone', 'iron', 'crystal', 'relic'], unlockCost: { wood: 700, stone: 520, copper: 180, iron: 80 }, palette: { sky: 0x9e8e99, ground: 0x756a70, accent: 0xc07865 } }
];
export const BUILDINGS = [
    { id: 'berryFarm', name: 'Ягодная ферма', icon: '🫐', description: 'Выращивает ягоды для обмена и исследований.', output: 'berries', baseRate: 0.42, cost: { wood: 20, fiber: 8 }, zone: 'coast' },
    { id: 'lumberCamp', name: 'Лесопилка', icon: '🪓', description: 'Автоматически заготавливает древесину.', output: 'wood', baseRate: 0.72, cost: { wood: 35, stone: 12 }, zone: 'forest' },
    { id: 'fiberHut', name: 'Мастерская волокна', icon: '🧵', description: 'Перерабатывает растения в прочное волокно.', output: 'fiber', baseRate: 0.58, cost: { wood: 45, berries: 12 }, zone: 'forest' },
    { id: 'quarry', name: 'Каменоломня', icon: '⛏️', description: 'Добывает камень без участия игрока.', output: 'stone', baseRate: 0.62, cost: { wood: 55, stone: 35 }, zone: 'highlands' },
    { id: 'copperMine', name: 'Медный рудник', icon: '🟠', description: 'Поднимает медную руду из глубоких жил.', output: 'copper', baseRate: 0.24, cost: { wood: 90, stone: 70, fiber: 35 }, zone: 'highlands' },
    { id: 'ironMine', name: 'Железный рудник', icon: '⚙️', description: 'Медленно добывает ценное железо.', output: 'iron', baseRate: 0.14, cost: { wood: 150, stone: 120, copper: 30 }, zone: 'highlands' },
    { id: 'crystalDrill', name: 'Кристальный бур', icon: '💎', description: 'Извлекает кристаллы из древних пластов.', output: 'crystal', baseRate: 0.075, cost: { wood: 260, stone: 180, copper: 80, iron: 35 }, zone: 'marsh' },
    { id: 'relicReactor', name: 'Археостанция', icon: '🔷', description: 'Автоматически извлекает реликвии после запуска маяка.', output: 'relic', baseRate: 0.12, cost: { wood: 400, stone: 300, iron: 110, crystal: 45 }, zone: 'ashen' }
];
export const TOOLS = [
    { id: 'stoneAxe', name: 'Каменный топор', icon: '🪓', description: '+2 древесины за нажатие.', cost: { wood: 30, stone: 12 }, bonus: { wood: 2 } },
    { id: 'stonePick', name: 'Каменная кирка', icon: '⛏️', description: '+2 камня и +1 меди за нажатие.', cost: { wood: 25, stone: 28 }, bonus: { stone: 2, copper: 1 } },
    { id: 'ironAxe', name: 'Железный топор', icon: '🪓', description: '+4 древесины за нажатие.', cost: { wood: 100, stone: 65, iron: 12 }, bonus: { wood: 4 } },
    { id: 'ironPick', name: 'Железная кирка', icon: '⛏️', description: '+4 камня, +2 меди и +1 железа за нажатие.', cost: { wood: 90, stone: 110, copper: 28, iron: 16 }, bonus: { stone: 4, copper: 2, iron: 1 } },
    { id: 'crystalTools', name: 'Кристальный набор', icon: '✨', description: 'Увеличивает всю ручную добычу на 50%.', cost: { wood: 240, stone: 200, copper: 90, iron: 55, crystal: 20 }, bonus: {} }
];
export const UPGRADES = [
    { id: 'strongHands', name: 'Крепкая хватка', icon: '💪', description: '+1 к базовой добыче каждого ресурса за уровень.', maxLevel: 10, baseCost: { wood: 20, stone: 8 }, branch: 'click' },
    { id: 'keenEye', name: 'Глаз старателя', icon: '🎯', description: '+12% к ручной добыче за уровень.', maxLevel: 8, baseCost: { berries: 25, fiber: 15 }, branch: 'click', prerequisites: ['strongHands'] },
    { id: 'efficientHarvest', name: 'Техника собирателя', icon: '🧤', description: '+10% к ручной добыче за уровень.', maxLevel: 5, baseCost: { wood: 80, fiber: 35 }, branch: 'click', prerequisites: ['keenEye'] },
    { id: 'machineGears', name: 'Точные шестерни', icon: '⚙️', description: '+18% к производству всех построек за уровень.', maxLevel: 10, baseCost: { wood: 45, stone: 30, copper: 5 }, branch: 'production' },
    { id: 'logistics', name: 'Логистика экспедиции', icon: '📦', description: '+1 час к пределу офлайн-добычи за уровень (максимум 16 часов).', maxLevel: 8, baseCost: { wood: 65, fiber: 35, berries: 30 }, branch: 'production', prerequisites: ['machineGears'] },
    { id: 'automatedAssembly', name: 'Конвейерная сборка', icon: '🏭', description: '+12% к автоматическому производству за уровень.', maxLevel: 5, baseCost: { stone: 130, copper: 35 }, branch: 'production', prerequisites: ['logistics'] },
    { id: 'deepMining', name: 'Глубокое бурение', icon: '🔩', description: '+25% к добыче металлов и кристаллов постройками за уровень.', maxLevel: 6, baseCost: { stone: 90, copper: 20, iron: 8 }, branch: 'exploration' },
    { id: 'fieldResearch', name: 'Полевые лаборатории', icon: '🔬', description: '+15% к добыче редких ресурсов за уровень.', maxLevel: 4, baseCost: { berries: 120, copper: 55, crystal: 8 }, branch: 'exploration', prerequisites: ['deepMining'] },
    { id: 'relicLore', name: 'Язык реликвий', icon: '📜', description: '+10% к реликвиям за уровень.', maxLevel: 5, baseCost: { iron: 80, crystal: 25 }, branch: 'exploration', prerequisites: ['fieldResearch'] }
];
export const ACHIEVEMENTS = [
    { id: 'island_legend', title: 'Легенда острова', description: 'Получите все остальные достижения.', reward: 'Полная коллекция достижений.' },
    { id: 'first_click', title: 'Первый шаг', description: 'Соберите первый ресурс.', reward: 'Открывает путь к развитию.' },
    { id: 'hundred', title: 'Руки не для скуки', description: 'Соберите 100 ресурсов вручную.', reward: 'Вы настоящий добытчик.' },
    { id: 'first_building', title: 'Маленькая фабрика', description: 'Постройте первое производство.', reward: 'Машины начинают работать.' },
    { id: 'five_buildings', title: 'Промышленник', description: 'Постройте 5 производственных зданий.', reward: 'Остров оживает.' },
    { id: 'forest', title: 'Лесной следопыт', description: 'Откройте Изумрудный лес.', reward: 'Новый биом доступен.' },
    { id: 'three_zones', title: 'Картограф', description: 'Откройте 3 территории.', reward: 'Экспедиция набирает обороты.' },
    { id: 'first_metal', title: 'Эпоха металла', description: 'Добудьте первую медь.', reward: 'Начало механизации.' },
    { id: 'crystal', title: 'Свет в глубине', description: 'Добудьте первый кристалл.', reward: 'Древняя энергия найдена.' },
    { id: 'lighthouse', title: 'Маяк надежды', description: 'Постройте и запустите маяк.', reward: 'Открыта кампания восстановления мира!' },
    { id: 'critical_10', title: 'Меткий удар', description: 'Совершите 10 критических сборов.', reward: 'Руки помнят каждый удар.' },
    { id: 'pet_friend', title: 'Верный спутник', description: 'Наймите первого питомца.', reward: 'Экспедиция стала дружнее.' },
    { id: 'prestige', title: 'Новая эпоха', description: 'Переродитесь после запуска маяка.', reward: 'Постоянный бонус к развитию.' }
];
export const LIGHTHOUSE_COST = { wood: 1200, stone: 900, copper: 320, iron: 180, crystal: 100 };
export function resourceIcon(id) { return RESOURCES.find(r => r.id === id)?.icon ?? ""; }
export function eventInfo(id) { return EVENTS.find(e => e.id === id); }
