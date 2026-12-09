export const PROJECTS = [
    { name: 'Порт спасения', en: 'Rescue harbor', icon: '⚓', story: 'Маяк обнаружил выживших. Постройте порт, чтобы принять первые корабли.', storyEn: 'The beacon has located survivors. Build a harbor to receive their ships.', cost: { wood: 3500, stone: 2200, iron: 450, fiber: 900 }, produced: 8000, operations: 2, buildings: 14 },
    { name: 'Город надежды', en: 'City of hope', icon: '🏙️', story: 'Спасённым нужен дом. Создайте жилые кварталы и промышленность.', storyEn: 'Give survivors a home. Build housing and industry.', cost: { wood: 8500, stone: 6500, berries: 4500, iron: 1000 }, produced: 24000, operations: 3, buildings: 24 },
    { name: 'Энергетическое ядро', en: 'Energy core', icon: '⚡', story: 'Обеспечьте город чистой энергией древних кристаллов.', storyEn: 'Power the city with ancient crystal energy.', cost: { stone: 13000, copper: 5000, iron: 3000, crystal: 900, relic: 100 }, produced: 65000, operations: 4, buildings: 38 },
    { name: 'Орбитальная верфь', en: 'Orbital shipyard', icon: '🛰️', story: 'Соберите флот, который сможет добраться до других островов.', storyEn: 'Build a fleet to reach the other islands.', cost: { wood: 22000, iron: 8000, copper: 9000, crystal: 2500, relic: 220 }, produced: 150000, operations: 5, buildings: 52 },
    { name: 'Ковчег человечества', en: 'Ark of humanity', icon: '🚀', story: 'Последний проект: запустите Ковчег и верните надежду всему миру.', storyEn: 'Launch the Ark and restore hope to the world.', cost: { wood: 45000, stone: 35000, iron: 16000, crystal: 6500, relic: 500 }, produced: 320000, operations: 6, buildings: 70 },
];
export const AUTO_OPERATION_UNLOCK = 10;
export const AUTO_STEP_MS = 1400;
export const OPERATION_STEPS = 3;
export const OPERATION_DURATION = 25000;
export const OPERATION_COOLDOWN = 45000;
export function campaignRequirements(state) {
    const project = PROJECTS[state.campaign.chapter];
    if (!project)
        return null;
    const stock = Object.entries(project.cost).every(([id, n]) => state.inventory[id] >= n);
    return { project, stock, ready: state.lighthouseLaunched && stock && state.campaign.produced >= project.produced && state.campaign.operations >= project.operations && state.stats.buildingsBuilt >= project.buildings };
}
/** Finite post-Ark campaign. Counters are cumulative since Ark launch and survive prestige. */
export const LEGACY_GOALS = [
    { name: 'Гелиос', en: 'Helios', icon: '☀️', story: 'Постройте солнечную электростанцию. Постоянно +20% к производству.', storyEn: 'Build a solar power station. Permanent +20% production.', cost: { wood: 35000, copper: 18000, crystal: 5000, relic: 450 }, produced: 160000, operations: 3, clicks: 0, buildings: 70 },
    { name: 'Эдем', en: 'Eden', icon: '🌿', story: 'Создайте биокупол. Постоянно +15% к ручной добыче.', storyEn: 'Build a biodome. Permanent +15% manual gathering.', cost: { berries: 40000, fiber: 22000, stone: 30000, crystal: 6000 }, produced: 350000, operations: 6, clicks: 0, buildings: 75 },
    { name: 'Звёздные врата', en: 'Stargate', icon: '🌌', story: 'Откройте путь к звёздам. Постоянно +30% к производству.', storyEn: 'Open a path to the stars. Permanent +30% production.', cost: { iron: 30000, copper: 25000, crystal: 10000, relic: 900 }, produced: 650000, operations: 9, clicks: 0, buildings: 80 },
    { name: 'Спасательный флот', en: 'Rescue fleet', icon: '🚁', story: 'Завершите серию спасательных операций и снабдите флот.', storyEn: 'Finish a series of rescue operations and supply the fleet.', cost: { fiber: 18000, iron: 18000, berries: 30000 }, produced: 800000, operations: 15, clicks: 0, buildings: 80 },
    { name: 'Эпоха промышленности', en: 'Industrial age', icon: '🏭', story: 'Докажите, что новая цивилизация может жить самостоятельно.', storyEn: 'Prove that the new civilization can sustain itself.', cost: { wood: 75000, stone: 65000, iron: 35000 }, produced: 1500000, operations: 15, clicks: 0, buildings: 90 },
    { name: 'Хранитель человечества', en: 'Guardian of humanity', icon: '🏆', story: 'Последнее испытание: обеспечьте колонии ресурсами и завершите историю.', storyEn: 'Final challenge: supply the colonies and complete the story.', cost: { wood: 90000, crystal: 18000, relic: 1500 }, produced: 2200000, operations: 21, clicks: 600, buildings: 95 },
];
export function legacyRequirements(s) {
    if (s.campaign.chapter !== PROJECTS.length)
        return null;
    const goal = LEGACY_GOALS[s.legacy.completed];
    if (!goal)
        return null;
    const stock = Object.entries(goal.cost).every(([id, n]) => s.inventory[id] >= n);
    return { goal, stock, ready: s.lighthouseLaunched && stock && s.legacy.produced >= goal.produced && s.legacy.operations >= goal.operations && s.legacy.clicks >= goal.clicks && s.stats.buildingsBuilt >= goal.buildings };
}
export const OPERATIONS = [
    { id: 'rescue', name: 'Спасение выживших', en: 'Survivor rescue', icon: '🚁', target: '✚', steps: 3, duration: 25000, points: [[17, 28], [78, 27], [48, 60]], reward: { wood: 160, iron: 30, crystal: 12, relic: 5 } },
    { id: 'convoy', name: 'Проводка конвоя', en: 'Convoy escort', icon: '🚢', target: '⚓', steps: 4, duration: 30000, points: [[15, 60], [37, 37], [63, 62], [83, 32]], reward: { wood: 210, fiber: 90, berries: 120, relic: 4 } },
    { id: 'relay', name: 'Восстановление связи', en: 'Restore communications', icon: '📡', target: '⚡', steps: 5, duration: 35000, points: [[18, 25], [80, 25], [50, 48], [20, 70], [80, 70]], reward: { stone: 170, copper: 90, crystal: 22, relic: 6 } }
];
export function operationKind(s) { return (s.campaign.chapter + (s.campaign.chapter === PROJECTS.length ? s.legacy.operations : s.campaign.operations)) % OPERATIONS.length; }
