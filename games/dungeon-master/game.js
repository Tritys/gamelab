(()=>{
const VERSION = '1.0.4', REPAIR_COST = 35;
const W = 12, H = 7, T = 64, MAX_LEVEL = 24;
const biomes = [['crypt', 'Забытые катакомбы', 'Forgotten crypts', '#252c39', '#3e4655', '#a5b7cc'], ['mush', 'Грибные пещеры', 'Fungal caves', '#21392f', '#365443', '#a3e697'], ['lava', 'Огненные шахты', 'Ember mines', '#412927', '#654239', '#ffab68'], ['void', 'Цитадель Бездны', 'Abyss citadel', '#30233e', '#493657', '#cf9cff']];
// id, ru, en, kind, cost, damage, range (tiles), interval, unlock, color, description RU/EN
const items = [
    ['goblin', 'Гоблин', 'Goblin', 'monster', 65, 12, 2.1, .65, 1, '#93d16a', 'Быстрые удары по переднему герою (приоритет можно менять)', 'Fast attacks against the leading hero (priority configurable)'],
    ['spikes', 'Шипы', 'Spikes', 'trap', 45, 30, .55, 2.0, 1, '#e5bf84', 'Наносят урон одному герою рядом каждые 2 сек.', 'Damages one nearby hero every 2 seconds'],
    ['mine', 'Казна', 'Treasury', 'room', 65, 0, 0, 3, 1, '#f2ca65', 'Приносит 14 золота за ранг: первое начисление сразу, затем каждые 3 сек. боя', 'Produces 14 gold per rank: first payment immediately, then every 3 combat seconds'],
    ['skeleton', 'Скелет', 'Skeleton', 'monster', 95, 27, 2.7, .95, 2, '#e8e1c4', 'Стреляет из лука по героям', 'Ranged attacks against heroes'],
    ['frost', 'Ледяная руна', 'Frost rune', 'trap', 70, 12, 1.3, 1.3, 3, '#87dfff', 'Замедляет всех героев поблизости на 2 секунды', 'Slows all nearby heroes for 2 seconds'],
    ['altar', 'Алтарь', 'Altar', 'room', 95, 0, 0, 3, 4, '#b59bff', 'Восстанавливает 7 маны за ранг: сразу при первой активации, затем каждые 3 сек. боя', 'Restores 7 mana per rank: immediately on first activation, then every 3 combat seconds'],
    ['orc', 'Орк', 'Orc', 'monster', 130, 47, 1.7, 1.05, 5, '#77c492', 'Сильная атака, оглушает цель', 'Heavy attack briefly stuns'],
    ['fire', 'Огненная руна', 'Fire rune', 'trap', 120, 47, 1.05, 2.2, 6, '#ff875a', 'Урон всем героям поблизости', 'Damages all nearby heroes'],
    ['witch', 'Колдунья', 'Witch', 'monster', 155, 48, 3.2, 1.2, 7, '#c7a2ef', 'Магия обходит физическую броню; маги устойчивы к магии', 'Magic bypasses physical armor; mages resist magic'],
    ['forge', 'Кузница', 'Forge', 'room', 140, 0, 2.6, 0, 9, '#e3a06a', '+13% урона за ранг в радиусе 2,6; общий предел +120%', '+13% damage per rank within 2.6 tiles; total cap +120%'],
    ['golem', 'Голем', 'Golem', 'monster', 185, 80, 2.1, 1.4, 11, '#93bbd4', 'Урон по группе врагов', 'Area damage against enemies'],
    ['venom', 'Ядовитая яма', 'Venom pit', 'trap', 155, 22, .95, 1.1, 13, '#c2df71', 'Периодически отравляет всех героев поблизости', 'Periodically poisons all nearby heroes'],
    ['dragon', 'Дракон', 'Dragon', 'monster', 270, 108, 3.0, 1.5, 17, '#ff986e', 'Мощная огненная атака по площади', 'Powerful area fire attack']
];
const ITEMS = Object.fromEntries(items.map(a => [a[0], { id: a[0], ru: a[1], en: a[2], kind: a[3], cost: a[4], damage: a[5], range: a[6], interval: a[7], unlock: a[8], color: a[9], descRu: a[10], descEn: a[11] }]));
const ENEMIES = { scout: { ru: 'Разведчик', en: 'Scout', hp: 50, speed: 1.55, armor: 0, gold: 13, hit: 8, color: '#d6c6a9' }, knight: { ru: 'Рыцарь', en: 'Knight', hp: 115, speed: .95, armor: .36, gold: 20, hit: 13, color: '#93b5da' }, rogue: { ru: 'Вор', en: 'Rogue', hp: 72, speed: 2.05, armor: 0, gold: 16, hit: 12, color: '#d9a1ca' }, mage: { ru: 'Маг', en: 'Mage', hp: 100, speed: 1.18, armor: .1, gold: 23, hit: 16, color: '#c0a3f6' }, paladin: { ru: 'Паладин', en: 'Paladin', hp: 190, speed: .82, armor: .45, gold: 32, hit: 22, color: '#ffdb87' }, boss: { ru: 'Чемпион', en: 'Champion', hp: 550, speed: .69, armor: .30, gold: 100, hit: 45, color: '#ff7979' } };
const DIFF = { easy: { ru: 'Лёгкая', en: 'Easy', hp: .78, speed: .9, reward: 1 }, normal: { ru: 'Обычная', en: 'Normal', hp: 1, speed: 1, reward: 1 }, hard: { ru: 'Сложная', en: 'Hard', hp: 1.24, speed: 1.08, reward: 1.2 } };
const PERKS = { power: { ru: 'Сила монстров', en: 'Monster power', descRu: '+8% урона за ранг', descEn: '+8% damage per rank' }, wealth: { ru: 'Золотые запасы', en: 'Gold reserves', descRu: '+40 стартового золота за ранг', descEn: '+40 starting gold per rank' }, heart: { ru: 'Крепость сердца', en: 'Heart fortress', descRu: '+20 здоровья за ранг', descEn: '+20 health per rank' }, mana: { ru: 'Тёмная магия', en: 'Dark magic', descRu: '+15 маны за ранг', descEn: '+15 mana per rank' } };
const ACH = { first: { ru: 'Первая победа', en: 'First victory', goal: 1, key: 'wins' }, builder: { ru: 'Архитектор', en: 'Architect', goal: 30, key: 'built' }, hunter: { ru: 'Гроза героев', en: 'Hero hunter', goal: 250, key: 'kills' }, boss: { ru: 'Убийца чемпионов', en: 'Champion slayer', goal: 4, key: 'bosses' }, research: { ru: 'Тёмный учёный', en: 'Dark scholar', goal: 10, key: 'research' }, trial: { ru: 'Десятая волна', en: 'Tenth wave', goal: 10, key: 'trial' }, perfect: { ru: 'Неприкосновенное сердце', en: 'Untouched heart', goal: 1, key: 'perfect' }, master: { ru: 'Хозяин Бездны', en: 'Abyss lord', goal: 24, key: 'completed' } };
// Four distinct routes, mirrored vertically in alternate chapters. All routes have adjacent room sites.
// Each chapter has three geometric variants, each mirrored to make six maps.
function route(level) { const n = level - 1, v = Math.floor(n % 6 / 2), chapter = Math.floor(n / 6) % 4; const routes = [[[0, 1], [8 + v, 1], [8 + v, 3], [2 + v, 3], [2 + v, 5], [11, 5]], [[0, 5], [3 + v, 5], [3 + v, 1], [8 + v, 1], [8 + v, 5], [11, 5]], [[0, 3], [2 + v, 3], [2 + v, 1], [7 + v, 1], [7 + v, 5], [11, 5]], [[0, 1], [4 + v, 1], [4 + v, 5], [8 + v, 5], [8 + v, 2], [11, 2]]]; const r = routes[chapter].map(([x, y]) => [x, n % 2 ? 6 - y : y]); const p = [r[0]]; for (let i = 1; i < r.length; i++) {
    let [x, y] = p.at(-1), [a, b] = r[i];
    while (x !== a || y !== b) {
        x += Math.sign(a - x);
        y += Math.sign(b - y);
        p.push([x, y]);
    }
} return p; }
const totalWaves = (level, endless = false) => endless ? 30 : level >= 18 ? 4 : 3;
function wavePlan(level, wave, endless = false) { const n = Math.min(endless ? 38 : 45, 5 + Math.floor(level * .35) + Math.floor(wave * (endless ? 1.5 : 2))); const list = []; for (let i = 0; i < n; i++) {
    let type = 'scout';
    if (level >= 2 && i % 3 === 1)
        type = 'knight';
    if (level >= 5 && i % 5 === 3)
        type = 'rogue';
    if (level >= 9 && i % 5 === 0)
        type = 'mage';
    if (level >= 15 && i % 7 === 2)
        type = 'paladin';
    list.push(type);
} if ((!endless && level % 6 === 0 && wave === totalWaves(level)) || (endless && wave % 5 === 0))
    list.push('boss'); return list; }


const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const int = (n, a, b, d = a) => Number.isFinite(n) ? clamp(Math.floor(n), a, b) : d;
function fresh() { return { version: 1, updated: 0, revision: 0, trialBest: 0, campaignBest: 0, records: {}, difficultyStats: {}, trialMilestone: 0, trialPaid: 0, gems: 0, levels: {}, perks: { power: 0, wealth: 0, heart: 0, mana: 0 }, stats: { wins: 0, kills: 0, built: 0, bosses: 0, completed: 0, research: 0, trial: 0, perfect: 0, losses: 0, spells: 0, time: 0 }, tutorialDone: false, lastDailyAt: 0, claimed: [], best: 0, settings: { sound: true, music: false, effects: 'auto', lang: 'auto' }, run: null }; }
function normalize(raw) { const p = fresh(); if (!raw || typeof raw !== 'object')
    return p; p.updated = int(raw.updated, 0, Number.MAX_SAFE_INTEGER); p.revision = int(raw.revision, 0, Number.MAX_SAFE_INTEGER); p.trialBest = int(raw.trialBest, 0, 999999999); p.campaignBest = int(raw.campaignBest, 0, 999999999); p.trialMilestone = int(raw.trialMilestone, 0, 30); p.trialPaid = int(raw.trialPaid, 0, 21, Math.round((p.trialMilestone >= 30 ? 15 : p.trialMilestone >= 20 ? 7 : p.trialMilestone >= 10 ? 3 : 0) * 1.15)); for (const d of Object.keys(DIFF)) {
    p.difficultyStats[d] = { wins: int(raw.difficultyStats?.[d]?.wins, 0, 99999999), losses: int(raw.difficultyStats?.[d]?.losses, 0, 99999999) };
    for (let i = 1; i <= MAX_LEVEL; i++) {
        const key = d + ":" + i;
        if (Number.isFinite(raw.records?.[key]))
            p.records[key] = int(raw.records[key], 0, 999999999);
    }
} p.gems = int(raw.gems, 0, 999999); p.best = int(raw.best, 0, 999999999); for (const k of Object.keys(p.perks))
    p.perks[k] = int(raw.perks?.[k], 0, 5); for (const k of Object.keys(p.stats))
    p.stats[k] = int(raw.stats?.[k], 0, 99999999); for (let i = 1; i <= MAX_LEVEL; i++) {
    const s = int(raw.levels?.[i], 0, 3);
    if (s)
        p.levels[i] = s;
} p.stats.completed = Object.keys(p.levels).length; p.stats.research = Object.values(p.perks).reduce((a, b) => a + b, 0); p.tutorialDone = raw.tutorialDone === true; p.lastDailyAt = int(raw.lastDailyAt, 0, Number.MAX_SAFE_INTEGER); p.claimed = Object.keys(ACH).filter(k => Array.isArray(raw.claimed) && raw.claimed.includes(k)); p.settings = { sound: raw.settings?.sound !== false, music: raw.settings?.music === true, effects: ['auto','full','low'].includes(raw.settings?.effects) ? raw.settings.effects : 'auto', lang: ['ru', 'en', 'auto'].includes(raw.settings?.lang) ? raw.settings.lang : 'auto' }; try {
    if (raw.run && ['prep', 'battle'].includes(raw.run.phase))
        p.run = restore(raw.run, p).snapshot();
}
catch { } return p; }
function unlocked(p) { let i = 1; while (i < MAX_LEVEL && p.levels[i])
    i++; return i; }
function perkCost(p, id) { return 3 + 2 * p.perks[id]; }
function buyPerk(p, id) { if (!Object.hasOwn(PERKS, id) || p.run || p.perks[id] >= 5 || p.gems < perkCost(p, id))
    return false; p.gems -= perkCost(p, id); p.perks[id]++; p.stats.research++; return true; }
function claim(p, id) { const a = ACH[id]; if (!Object.hasOwn(ACH, id) || p.claimed.includes(id) || p.stats[a.key] < a.goal)
    return false; p.claimed.push(id); p.gems += 3; return true; }
function dailyAvailable(p, now = Date.now()) { return Number.isFinite(now) && now >= p.lastDailyAt && Math.floor(now / 86400000) > Math.floor(p.lastDailyAt / 86400000); }
function daily(p, now = Date.now()) { if (!dailyAvailable(p, now))
    return false; p.lastDailyAt = now; p.gems += 2; return true; }
class Game {
    constructor(p, level = 1, diff = 'normal', endless = false) { if (!Object.hasOwn(DIFF, diff) || !Number.isInteger(level) || level < 1 || level > MAX_LEVEL)
        throw Error('level'); this.p = p; this.level = level; this.diff = diff; this.endless = endless; this.path = route(level); this.pathSet = new Set(this.path.map(a => a.join(','))); this.wave = 1; this.phase = 'prep'; this.gold = 245 + Math.floor(level * 12) + 40 * p.perks.wealth; this.maxHp = 120 + 20 * p.perks.heart; this.hp = this.maxHp; this.maxMana = 100 + 15 * p.perks.mana; this.mana = this.maxMana; this.buildings = []; this.enemies = []; this.effects = []; this.queue = []; this.spawn = 0; this.nextId = 1; this.kills = 0; this.bosses = 0; this.built = 0; this.score = 0; this.reward = 0; this.stars = 0; this.bonus = false; this.settled = false; this.elapsed = 0; this.escaped = 0; this.waveEscaped = 0; this.selected = 'goblin'; this.waveLimit = totalWaves(level, endless); this.spellCd = 0; this.completedWaves = 0; this.spells = 0; this.undoBuild = null; this.finalScore = 0; this.stepRemainder = 0; this.waveKills = 0; }
    canBuild(id, x, y) { const a = ITEMS[id]; if (!Object.hasOwn(ITEMS, id) || this.phase !== 'prep' || a.unlock > this.level || !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= W || y >= H || this.gold < a.cost || this.buildings.some(b => b.x === x && b.y === y))
        return false; const on = this.pathSet.has(`${x},${y}`); if (a.kind === 'trap')
        return on && !(this.path[0][0] === x && this.path[0][1] === y) && !(this.path.at(-1)[0] === x && this.path.at(-1)[1] === y); return !on; }
    build(id, x, y) { if (!this.canBuild(id, x, y))
        return false; this.gold -= ITEMS[id].cost; this.buildings.push({ id, x, y, rank: 1, cd: 0, spent: ITEMS[id].cost, priority: "first" }); this.undoBuild = this.buildings.at(-1); this.built++; return true; }
    upgradeCost(b) { return Math.ceil(ITEMS[b.id].cost * (b.rank === 1 ? .75 : 1)); }
    upgrade(b) { if (this.phase !== 'prep' || !this.buildings.includes(b) || b.rank >= 3 || this.gold < this.upgradeCost(b))
        return false; let c = this.upgradeCost(b); this.gold -= c; b.spent += c; b.rank++; this.effects.push({ kind: "upgrade", x: b.x, y: b.y, ttl: .5 }); this.undoBuild = null; return true; }
    sell(b) { if (this.phase !== 'prep' || !this.buildings.includes(b))
        return false; this.gold += Math.floor(b.spent * .65); this.buildings.splice(this.buildings.indexOf(b), 1); this.undoBuild = null; return true; }
    undo() { const b = this.undoBuild; if (this.phase !== "prep" || !b || !this.buildings.includes(b) || b.rank !== 1)
        return false; this.gold += b.spent; this.buildings.splice(this.buildings.indexOf(b), 1); this.built = Math.max(0, this.built - 1); this.undoBuild = null; return true; }
    repair() { if (this.phase !== 'prep' || this.gold < REPAIR_COST || this.hp >= this.maxHp)
        return false; this.gold -= REPAIR_COST; this.hp = Math.min(this.maxHp, this.hp + 25); return true; }
    start() { if (this.phase !== 'prep')
        return false; this.undoBuild = null; this.waveKills = 0; this.queue = wavePlan(this.level, this.wave, this.endless); this.spawn = .15; this.phase = 'battle'; return true; }
    pos(e) { const i = Math.min(Math.floor(e.progress), this.path.length - 2), t = clamp(e.progress - i, 0, 1), a = this.path[i], b = this.path[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    spawnEnemy(id) { const a = ENEMIES[id], d = DIFF[this.diff], scale = (1 + (this.level - 1) * .067 + (this.wave - 1) * (this.endless ? .09 : .14)); const hp = Math.round(a.hp * scale * d.hp); this.enemies.push({ uid: this.nextId++, id, hp, maxHp: hp, progress: 0, slow: 0, poison: 0, stun: 0, stunGuard: 0 }); }
    hit(e, dmg, magic = false) { if (e.hp <= 0)
        return; const a = ENEMIES[e.id]; e.hp -= dmg * (magic ? (e.id === "mage" ? .72 : 1) : 1 - a.armor); }
    spell(id) { if (!['meteor', 'heal', 'freeze'].includes(id) || this.phase !== 'battle' || this.spellCd > 0)
        return false; const cost = id === 'meteor' ? 45 : id === 'heal' ? 35 : id === 'freeze' ? 25 : 999; if (this.mana < cost || (id === 'heal' && this.hp === this.maxHp) || (id !== 'heal' && !this.enemies.length))
        return false; this.mana -= cost; this.spellCd = 3; this.spells++; if (id === 'heal')
        this.hp = Math.min(this.maxHp, this.hp + 32);
    else
        for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const [x,y] = this.pos(e);
            if (id === 'meteor') {
                const hp = e.hp; this.hit(e, 65 + this.level * 3, true);
                this.effects.push({kind:'meteor-hit', x,y, damage:Math.ceil(hp-Math.max(0,e.hp)), ttl:.65});
            } else {
                e.slow = Math.max(e.slow, e.id === 'rogue' ? 3 : 5);
                this.effects.push({kind:'freeze-hit',x,y,ttl:.55});
            }
        } this.collectKills(); this.effects.push({ kind: id, ttl: .8 }); this.trimEffects(); return true; }
    tick(dt) { if (this.phase !== 'battle' || !Number.isFinite(dt) || dt <= 0)
        return; this.stepRemainder += Math.min(dt, .25); while (this.stepRemainder + 1e-9 >= 1 / 60 && this.phase === "battle") {
        this.stepRemainder = Math.max(0, this.stepRemainder - 1 / 60);
        this.step(1 / 60);
    } if (this.phase !== "battle")
        this.stepRemainder = 0; }
    step(dt) {
        this.elapsed += dt;
        this.spellCd = Math.max(0, this.spellCd - dt);
        this.mana = Math.min(this.maxMana, this.mana + dt * 1.1);
        this.effects = this.effects.filter(e => (e.ttl -= dt) > 0);
        this.spawn -= dt;
        if (this.queue.length && this.spawn <= 0) {
            this.spawnEnemy(this.queue.shift());
            this.spawn = Math.max(.38, 1.0 - this.level * .016);
        }
        const positions = new Map(this.enemies.map(e => [e, this.pos(e)])), forges = this.buildings.filter(f => f.id === "forge");
        for (const b of this.buildings) {
            const a = ITEMS[b.id];
            if (b.id === 'forge')
                continue;
            b.cd = Math.max(0, b.cd - dt);
            if (b.cd > 0)
                continue;
            if (a.kind === 'room') {
                if (b.id === 'mine')
                    this.gold += 14 * b.rank;
                if (b.id === 'altar')
                    this.mana = Math.min(this.maxMana, this.mana + 7 * b.rank);
                b.cd = 3;
                continue;
            }
            let targets = this.enemies.filter(e => e.hp > 0 && Math.hypot(positions.get(e)[0] - b.x, positions.get(e)[1] - b.y) <= a.range).sort((u, v) => b.priority === "strong" ? v.hp - u.hp : b.priority === "near" ? Math.hypot(...positions.get(u).map((n, i) => n - [b.x, b.y][i])) - Math.hypot(...positions.get(v).map((n, i) => n - [b.x, b.y][i])) : v.progress - u.progress);
            if (!targets.length)
                continue;
            const boost = 1 + forges.filter(f => Math.hypot(f.x - b.x, f.y - b.y) <= 2.6).reduce((s, f) => s + .13 * f.rank, 0);
            const dmg = a.damage * ([1, 1.8, 2.8][b.rank - 1]) * (1 + .08 * this.p.perks.power) * Math.min(boost, 2.2);
            if (!['fire', 'golem', 'dragon', 'venom', 'frost'].includes(b.id))
                targets = targets.slice(0, 1);
            for (const e of targets) {
                const hpBefore=e.hp; this.hit(e, dmg, ['witch', 'fire', 'dragon', 'venom', 'frost'].includes(b.id));
                if (b.id === 'frost')
                    e.slow = Math.max(e.slow, e.id === 'rogue' ? 1.2 : 2);
                if (b.id === 'orc' && e.stunGuard <= 0) {
                    e.stun = e.id === 'boss' ? .15 : .35;
                    e.stunGuard = e.id === 'boss' ? 1.5 : .65;
                }
                if (b.id === 'venom')
                    e.poison = Math.max(e.poison, 3);
                const [x, y] = this.pos(e);
                this.effects.push({ kind: 'shot', id: b.id, uid: e.uid, x: b.x, y: b.y, tx: x, ty: y, color: a.color, damage: Math.ceil(hpBefore-Math.max(0,e.hp)), ttl: .32 });
            }
            b.cd = a.interval;
        }
        for (const e of this.enemies) {
            if (e.hp <= 0)
                continue;
            if (e.poison > 0) {
                const duration = Math.min(dt, e.poison);
                this.hit(e, duration * 11, true);
                e.poison = Math.max(0, e.poison - duration);
            }
            if (e.hp <= 0)
                continue;
            if (e.id === "paladin")
                e.hp = Math.min(e.maxHp, e.hp + dt * e.maxHp * .006);
            e.stunGuard = Math.max(0, (e.stunGuard || 0) - dt);
            const slowed = e.slow > 0 ? (e.id === "rogue" ? .65 : .48) : 1, stunned = e.stun > 0 ? 0 : 1;
            e.slow = Math.max(0, e.slow - dt);
            e.stun = Math.max(0, e.stun - dt);
            e.progress += dt * ENEMIES[e.id].speed * DIFF[this.diff].speed * slowed * stunned * (e.id === "boss" && e.hp < e.maxHp * .3 ? 1.18 : 1);
            if (e.progress >= this.path.length - 1) {
                e.escaped = true;
                this.escaped++;
                this.waveEscaped++;
                this.hp = Math.max(0, this.hp - ENEMIES[e.id].hit);
                this.effects.push({kind:"heart-hit",x:this.path.at(-1)[0],y:this.path.at(-1)[1],damage:ENEMIES[e.id].hit,ttl:.55});
            }
        }
        this.collectKills();
        this.trimEffects();
        if (this.hp <= 0) {
            this.finish(false);
            return;
        }
        if (!this.queue.length && !this.enemies.length) {
            this.completedWaves = this.wave;
            this.score += 100 * this.wave;
            if (this.endless)
                this.p.stats.trial = Math.max(this.p.stats.trial, this.wave);
            if (this.wave >= this.waveLimit) {
                this.finish(true);
                return;
            }
            if (!this.waveEscaped)
                this.hp = Math.min(this.maxHp, this.hp + 15);
            this.waveEscaped = 0;
            this.wave++;
            this.gold += 70 + this.level * 3;
            this.mana = Math.min(this.maxMana, this.mana + 20);
            this.phase = 'prep';
        }
    }
    trimEffects() { if (this.effects.length > 240) this.effects.splice(0, this.effects.length - 240); }
    collectKills() {
        for (const e of this.enemies) {
            if (e.hp <= 0 && !e.escaped) {
                this.gold += Math.round(ENEMIES[e.id].gold * DIFF[this.diff].reward);
                this.kills++;
                this.waveKills++;
                const [x, y] = this.pos(e);
                this.effects.push({ kind: "death", x, y, color: ENEMIES[e.id].color, id:e.id, uid:e.uid, ttl: .48 });
                if (e.id === 'boss')
                    this.bosses++;
                this.score += e.id === 'boss' ? 500 : 50;
            }
        }
        this.enemies = this.enemies.filter(e => e.hp > 0 && !e.escaped);
    }
    finish(win) { if (this.settled)
        return; this.phase = win ? 'won' : 'lost'; this.settled = true; const p = this.p; p.run = null; if (win && this.escaped === 0)
        p.stats.perfect++; p.stats.kills += this.kills; p.stats.built += win ? this.buildings.length : 0; p.stats.spells += this.spells; p.stats.time += Math.floor(this.elapsed); p.difficultyStats[this.diff] ??= { wins: 0, losses: 0 }; p.difficultyStats[this.diff][win ? "wins" : "losses"]++; if (!win)
        p.stats.losses++; p.stats.bosses += this.bosses; const factor = { easy: 1, normal: 1.15, hard: 1.35 }[this.diff]; const milestone = win && this.endless ? 30 : this.completedWaves >= 30 ? 30 : this.completedWaves >= 20 ? 20 : this.completedWaves >= 10 ? 10 : 0; const tier = n => n >= 30 ? 15 : n >= 20 ? 7 : n >= 10 ? 3 : 0; if (this.endless) {
        const target = Math.round(tier(milestone) * factor);
        // Existing milestone payments are credited in absolute gems, not recalculated at a new difficulty.
        this.reward = win && p.trialMilestone >= 30 ? target : Math.max(0, target - p.trialPaid);
        if (!win && milestone <= p.trialMilestone) this.reward = 0;
        if (p.trialMilestone < 30) p.trialPaid += this.reward;
        p.trialMilestone = Math.max(p.trialMilestone, milestone);
    } else this.reward = win ? Math.round((p.levels[this.level] ? 1 : 3 + Math.floor((this.level - 1) / 8)) * factor) : 0; if (win && !this.endless) {
        const stars = this.hp >= this.maxHp * .85 ? 3 : this.hp >= this.maxHp * .5 ? 2 : 1;
        this.stars = stars;
        const old = p.levels[this.level] || 0;
        p.levels[this.level] = Math.max(old, stars);
        this.reward += Math.max(0, stars - old);
        p.stats.completed = Object.keys(p.levels).length;
        p.stats.wins++;
    }
    else if (win)
        p.stats.wins++; p.gems += this.reward; this.finalScore = Math.floor(this.score * (this.diff === 'hard' ? 1.3 : this.diff === 'easy' ? .8 : 1)); if (this.endless && this.level === 9)
        p.trialBest = Math.max(p.trialBest, this.finalScore);
    else if (win && !this.endless) {
        p.campaignBest = Math.max(p.campaignBest, this.finalScore);
        const key = this.diff + ':' + this.level;
        p.records[key] = Math.max(p.records[key] || 0, this.finalScore);
    } p.best = Math.max(p.best, p.campaignBest, p.trialBest); }
    bonusReward() { if (!this.settled || this.phase !== 'won' || this.bonus || this.reward <= 0)
        return false; this.bonus = true; this.p.gems += this.reward; return true; }
    snapshot() { const { p, path, pathSet, effects, undoBuild, ...s } = this; return JSON.parse(JSON.stringify({...s, undoAt: undoBuild ? [undoBuild.x,undoBuild.y] : null})); }
}
function restore(s, p) { if (!s || !Number.isInteger(s.level) || s.level < 1 || s.level > MAX_LEVEL || !Object.hasOwn(DIFF, s.diff) || !['prep', 'battle', 'won', 'lost'].includes(s.phase))
    throw Error('invalid run'); const g = new Game(p, s.level, s.diff, s.endless === true); g.phase = s.phase; g.wave = int(s.wave, 1, g.waveLimit); g.gold = int(s.gold, 0, 999999); g.hp = clamp(Number.isFinite(s.hp) ? s.hp : g.maxHp, 0, g.maxHp); g.mana = clamp(Number.isFinite(s.mana) ? s.mana : g.maxMana, 0, g.maxMana); for (const k of ['kills', 'bosses', 'built', 'score', 'reward', 'stars', 'nextId', 'escaped', 'waveEscaped', 'completedWaves', 'spells', 'waveKills', 'finalScore'])
    g[k] = int(s[k], 0, 99999999, g[k]); for (const k of ['spawn', 'elapsed', 'spellCd'])
    g[k] = Number.isFinite(s[k]) ? clamp(s[k], 0, 999999) : 0; g.completedWaves = int(s.completedWaves, 0, g.waveLimit, Math.max(0, g.wave - 1)); g.stepRemainder = clamp(Number(s.stepRemainder) || 0, 0, 1 / 60); g.selected = Object.hasOwn(ITEMS, s.selected) && ITEMS[s.selected].unlock <= g.level ? s.selected : 'goblin'; g.settled = ['won', 'lost'].includes(g.phase); g.bonus = s.bonus === true; const used = new Set(); for (const b of (Array.isArray(s.buildings) ? s.buildings : []).slice(0, W * H)) {
    if (!b || !Object.hasOwn(ITEMS, b.id) || !Number.isInteger(b.x) || !Number.isInteger(b.y) || b.x < 0 || b.x >= W || b.y < 0 || b.y >= H || used.has(`${b.x},${b.y}`))
        continue;
    const a = ITEMS[b.id], on = g.pathSet.has(`${b.x},${b.y}`);
    if ((a.kind === 'trap') !== on || a.unlock > g.level || on && [g.path[0], g.path.at(-1)].some(([x, y]) => x === b.x && y === b.y))
        continue;
    used.add(`${b.x},${b.y}`);
    const rank = int(b.rank, 1, 3);
    g.buildings.push({ id: b.id, x: b.x, y: b.y, rank, cd: clamp(Number(b.cd) || 0, 0, 10), spent: Math.min(a.cost + Array.from({ length: rank - 1 }, (_, i) => Math.ceil(a.cost * (1 + .35 * i))).reduce((x, y) => x + y, 0), Math.max(a.cost, int(b.spent, a.cost, 100000, a.cost))), priority: ["first", "near", "strong"].includes(b.priority) ? b.priority : "first" });
} if (g.phase === 'prep' && Array.isArray(s.undoAt)) g.undoBuild = g.buildings.find(b=>b.rank===1 && b.x===s.undoAt[0] && b.y===s.undoAt[1]) || null;
if (g.phase === 'battle') {
    g.queue = (Array.isArray(s.queue) ? s.queue : []).filter(k => Object.hasOwn(ENEMIES, k)).slice(0, 46);
    g.enemies = (Array.isArray(s.enemies) ? s.enemies : []).filter(e => e && Object.hasOwn(ENEMIES, e.id) && Number.isFinite(e.hp) && Number.isFinite(e.progress)).slice(0, 100).map(e => ({ uid: int(e.uid, 1, 99999999, 0), id: e.id, hp: Math.min(e.hp, clamp(Number(e.maxHp) || e.hp, 1, 100000)), maxHp: clamp(Number(e.maxHp) || e.hp, 1, 100000), progress: clamp(e.progress, 0, g.path.length - 1), slow: clamp(Number(e.slow) || 0, 0, 5), poison: clamp(Number(e.poison) || 0, 0, 3), stun: clamp(Number(e.stun) || 0, 0, 1), stunGuard: clamp(Number(e.stunGuard) || 0, 0, 2) }));
    const ids = new Set();
    for (const e of g.enemies) {
        if (!e.uid || ids.has(e.uid))
            e.uid = ++g.nextId;
        ids.add(e.uid);
        g.nextId = Math.max(g.nextId, e.uid + 1);
    }
} return g; }


const KEY = 'dungeon-lord-v1';
const timeout = (p, ms = 3500) => new Promise((resolve, reject) => { let done = false; const finish = (fn, value) => { if (done)
    return; done = true; clearTimeout(t); fn(value); }; const t = setTimeout(() => finish(reject, Error('timeout')), ms); Promise.resolve(p).then(v => finish(resolve, v), e => finish(reject, e)); });
// Integrity checksum detects accidental corruption, not malicious tampering.
function checksum(s) { let h = 2166136261; for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16); }
function valid(p) { const obj = x => x && typeof x === 'object' && !Array.isArray(x); return obj(p) && p.version === 1 && Number.isSafeInteger(p.updated) && p.updated >= 0 && Number.isInteger(p.gems) && p.gems >= 0 && obj(p.levels) && obj(p.perks) && obj(p.stats) && obj(p.settings); }
function decode(raw) { const x = typeof raw === 'string' ? JSON.parse(raw) : raw; if (x?.payload) {
    if (checksum(JSON.stringify(x.payload)) !== x.checksum)
        return null;
    return valid(x.payload) ? x.payload : null;
} return valid(x) ? x : null; }
function loadLocal(storage) { let best = fresh(); try {
    storage ??= globalThis.localStorage;
}
catch {
    return best;
} for (const k of [KEY + '-backup', KEY])
    try {
        const raw = decode(storage.getItem(k));
        if (raw && raw.updated >= best.updated)
            best = normalize(raw);
    }
    catch { } return best; }
function saveLocal(p, storage, expectedUpdated = Infinity) { try {
    storage ??= globalThis.localStorage;
    const old = storage.getItem(KEY);
    let prior;
    try {
        prior = decode(old);
    }
    catch { }
    let backup; try { backup = decode(storage.getItem(KEY + "-backup")); } catch {}
    if ([prior,backup].some(x=>x && x.updated > Math.min(p.updated, expectedUpdated))) return false;
    if (prior && (!backup || prior.updated >= backup.updated)) {
        try {
            storage.setItem(KEY + '-backup', old);
        }
        catch { }
    }
    storage.setItem(KEY, JSON.stringify({ payload: p, checksum: checksum(JSON.stringify(p)) }));
    return true;
}
catch {
    return false;
} }
class Platform {
    constructor() { this.sdk = null; this.player = null; this.busy = false; this.active = false; this.readySent = false; this.lastAd = Date.now(); this.adOpened = false; this.lastSubmitted = -1; this.scoreQueue = Promise.resolve(); this.pending = null; this.saving = false; this.onPause = () => { }; this.onResume = () => { }; this.onSaveError = () => { }; this.cloudSeen = 0; this.conflict = false; this.retryTimer = null; this.lastCloud = 0; this.remoteConflict = null; }
    async init() { try {
        if (!globalThis.YaGames)
            return;
        this.sdk = await timeout(globalThis.YaGames.init());
        this.sdk.on?.('game_api_pause', () => this.onPause());
        this.sdk.on?.('game_api_resume', () => this.onResume());
        this.player = await timeout(this.sdk.getPlayer());
    }
    catch { } }
    now() { try {
        const n = this.sdk?.serverTime?.();
        if (Number.isFinite(n))
            return n;
    }
    catch { } return Date.now(); }
    lang() { return this.sdk?.environment?.i18n?.lang || globalThis.navigator?.language || 'ru'; }
    ready() { if (!this.readySent) {
        this.readySent = true;
        try {
            this.sdk?.features?.LoadingAPI?.ready();
        }
        catch { }
    } }
    gameplay(active) { if (active === this.active)
        return; this.active = active; try {
        const api = this.sdk?.features?.GameplayAPI;
        if (active)
            api?.start();
        else
            api?.stop();
    }
    catch { } }
    async load() { let p = loadLocal(); if (this.player)
        try {
            const data = await timeout(this.player.getData(['dungeonLord']));
            const remote = decode(data?.dungeonLord);
            if (remote) {
                this.cloudSeen = remote.updated;
                if (remote.updated > p.updated) {
                    p = normalize(remote);
                    saveLocal(p);
                }
            }
        }
        catch { } return p; }
    cloud(p) { if (!this.player)
        return; const serialized = JSON.stringify(p); if (new TextEncoder().encode(JSON.stringify({ dungeonLord: p })).length > 190000) { this.onSaveError("size"); return false; } this.pending = JSON.parse(serialized); if (!this.saving && !this.retryTimer && !this.conflict) {
        const delay = Math.max(0, 3200 - (Date.now() - this.lastCloud));
        if (delay) {
            this.retryTimer = setTimeout(() => { this.retryTimer = null; this.flush(); }, delay);
            this.retryTimer.unref?.();
        }
        else
            this.flush();
    } return true; }
    async flush() {
        if (this.saving || this.conflict)
            return;
        this.saving = true;
        try {
            while (this.pending) {
                if (this.lastCloud && Date.now() - this.lastCloud < 3200) {
                    this.retryTimer = setTimeout(() => { this.retryTimer = null; this.flush(); }, 3200 - (Date.now() - this.lastCloud));
                    this.retryTimer.unref?.();
                    break;
                }
                const p = this.pending;
                this.pending = null;
                try {
                    if (this.player.getData) {
                        const data = await timeout(this.player.getData(['dungeonLord']), 5000);
                        const remote = decode(data?.dungeonLord);
                        if (remote && remote.updated > this.cloudSeen && remote.updated !== p.updated) {
                            this.pending = this.pending || p;
                            this.remoteConflict = remote;
                            this.conflict = true;
                            this.onSaveError('conflict');
                            break;
                        }
                    } // Do not timeout a write: late writes could overwrite newer progress.
                    const slowWrite = setTimeout(() => this.onSaveError('network'), 10000);
                    slowWrite.unref?.();
                    try {
                        await this.player.setData({ dungeonLord: p }, true);
                    }
                    finally {
                        clearTimeout(slowWrite);
                    }
                    this.cloudSeen = p.updated;
                    this.lastCloud = Date.now();
                }
                catch {
                    this.pending = this.pending || p;
                    this.onSaveError('network');
                    this.retryTimer = setTimeout(() => { this.retryTimer = null; this.flush(); }, 10000);
                    this.retryTimer.unref?.();
                    break;
                }
            }
        }
        finally {
            this.saving = false;
        }
    }
    acceptRemote(storage) { if (!this.remoteConflict)
        return false; try {
        storage ??= globalThis.localStorage;
        const local = storage.getItem(KEY);
        if (local)
            storage.setItem(KEY + '-conflict-local', local);
        const remote = normalize(this.remoteConflict);
        storage.setItem(KEY, JSON.stringify({ payload: remote, checksum: checksum(JSON.stringify(remote)) }));
        storage.setItem(KEY + '-backup', JSON.stringify({ payload: remote, checksum: checksum(JSON.stringify(remote)) }));
        return true;
    }
    catch {
        return false;
    } }
    get ads() { return !!this.sdk?.adv; }
    async ad(rewarded) { this.adOpened = false; if (this.busy || !this.ads || (!rewarded && Date.now() - this.lastAd < 150000))
        return false; this.busy = true; this.adOpened = false; this.gameplay(false); try {
        const attempt = () => new Promise(resolve => { let done = false, reward = false, opened = false; const finish = (retry = false) => { if (done)
            return; done = true; clearTimeout(timer); resolve({ reward, retry: retry && !opened && !reward }); }; const timer = setTimeout(() => finish(), 90000); const callbacks = { onOpen: () => { if (!done) {
                opened = true;
                this.adOpened = true;
            } }, onClose: () => finish(), onError: () => finish(true), onOffline: () => finish(true), onRewarded: () => { if (!done) {
                reward = true;
                this.adOpened = true;
            } } }; try {
            if (rewarded)
                this.sdk.adv.showRewardedVideo({ callbacks });
            else
                this.sdk.adv.showFullscreenAdv({ callbacks });
        }
        catch {
            finish(true);
        } });
        let r = await attempt();
        if (rewarded && r.retry)
            r = await attempt();
        return r.reward;
    }
    finally {
        this.busy = false;
        this.lastAd = Date.now();
    } }
    submit(score) { this.scoreQueue = this.scoreQueue.then(()=>this.submitOne(score)); return this.scoreQueue; }
    async submitOne(score) { if (!Number.isSafeInteger(score) || score <= this.lastSubmitted)
        return; try {
        if (!this.sdk?.leaderboards || this.player?.isAuthorized?.() === false)
            return;
        if (this.sdk.isAvailableMethod && !(await this.sdk.isAvailableMethod('leaderboards.setScore')))
            return;
        await this.sdk.leaderboards.setScore('dungeon_trial_v103', score);
        this.lastSubmitted = Math.max(this.lastSubmitted, score);
    }
    catch { /* Retry on the next completed trial. Keep last confirmed score. */ } }
    async leaders() { try {
        if (this.sdk?.isAvailableMethod && !(await this.sdk.isAvailableMethod('leaderboards.getEntries')))
            return [];
        return (await timeout(this.sdk?.leaderboards?.getEntries('dungeon_trial_v103', { quantityTop: 10, includeUser: true })))?.entries || [];
    }
    catch {
        return [];
    } }
}

class AudioEngine {
    constructor() { this.ctx = null; this.sound = true; this.music = false; this._muted = false; this.master = null; this.index = 0; this.next = 0; }
    get muted() { return this._muted; }
    set muted(value) { if (this._muted === !!value)
        return; this._muted = !!value; if (this.master && this.ctx)
        this.master.gain.setValueAtTime(this._muted ? 0 : 1, this.ctx.currentTime); }
    unlock() { try {
        this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
        if (!this.master) {
            this.master = this.ctx.createGain();
            this.master.gain.value = this._muted ? 0 : 1;
            this.master.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended')
            this.ctx.resume().catch(() => { });
    }
    catch { } }
    tone(f, d = .12, vol = .035, type = 'sine') { if (!this.ctx || this.ctx.state !== 'running' || this.muted)
        return; const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(this.master || this.ctx.destination); o.start(t); o.stop(t + d + .02); }
    fx(name) { if (!this.sound)
        return; const tones = { build: [330, 495], start: [220, 330], win: [392, 523, 659], lost: [196, 130], spell: [440, 660], meteor:[130,82,55], freeze:[660,880,1174], heal:[330,415,523], breach:[110,73], hit:[140], click: [330] }; (tones[name] || tones.click).forEach((f, i) => { if (!i)
        this.tone(f, name==='meteor'?.22:.15, name==='meteor'?.045:.035, ['meteor','breach'].includes(name)?'triangle':'sine');
    else
        setTimeout(() => { if (this.sound)
            this.tone(f, .16, .025, name==='meteor'?'triangle':'sine'); }, i * 85); }); }
    update() { if (!this.music || !this.ctx || this.muted)
        return; const now = this.ctx.currentTime; if (now < this.next)
        return; this.next = now + .65; this.tone([110, 165, 146.83, 130.81, 110, 164.81, 196, 146.83][this.index++ % 8], .6, .017, 'triangle'); }
}


const rnd = (x, y, n = 0) => ((Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453) % 1 + 1) % 1;
function poly(c, points, fill, stroke) { c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.5;
    c.stroke();
} }
function circle(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }
function line(c, a, b, color, w = 2) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.strokeStyle = color; c.lineWidth = w; c.stroke(); }
function rect(c, x, y, w, h, fill, stroke) { c.fillStyle = fill; c.fillRect(x, y, w, h); if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.5;
    c.strokeRect(x, y, w, h);
} }
function round(c, x, y, w, h, r, fill, stroke) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.2;
    c.stroke();
} }
function grad(c, x, y, w, h, a, b) { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function halo(c, x, y, r, color) { let g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, '#00000000'); circle(c, x, y, r, g); }
function ellipse(c, x, y, rx, ry, col) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function crystal(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[0, -20], [14, -3], [8, 14], [0, 20], [-8, 14], [-14, -3]], grad(c, -10, -20, 22, 40, '#f2dcff', col), '#d9b8ff'); poly(c, [[0, -20], [4, -3], [0, 20], [-5, -3]], '#f7e6ff'); poly(c, [[4, -3], [14, -3], [8, 14], [0, 20]], '#533e89'); c.restore(); }
function eyes(c, light = '#f9e6aa') { circle(c, -5, -9, 2, light); circle(c, 5, -9, 2, light); }
function ring(c,x,y,r,color,width=2) { c.beginPath(); c.arc(x,y,Math.max(0,r),0,Math.PI*2); c.lineWidth=width; c.strokeStyle=color; c.stroke(); }
function glyph(c, id, x, y, size, color, enemy = false) {
    c.save();
    c.translate(x, y);
    c.scale(size / 40, size / 40);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const edge = '#0b1020', armor = grad(c, -12, -12, 24, 30, color, '#293548');
    ellipse(c, 0, 15, 17, 5, '#02061177');
    if (enemy) {
        const mage = id === 'mage', rogue = id === 'rogue', heavy = ['knight', 'paladin', 'boss'].includes(id);
        poly(c, [[-10, -4], [-14, 13], [0, 18], [14, 13], [10, -4]], armor, edge);
        if (mage || rogue) {
            poly(c, [[-12, -5], [-11, -16], [0, -23], [11, -16], [12, -5], [0, 1]], armor, edge);
            round(c, -7, -13, 14, 9, 3, '#151c2d');
            eyes(c, mage ? '#e4b7ff' : '#fae3c2');
        }
        else {
            round(c, -10, -15, 20, 19, 5, grad(c, -10, -15, 20, 19, '#e9edf0', color), edge);
            poly(c, [[-11, -9], [0, -14], [11, -9], [9, -4], [-9, -4]], '#283043', edge);
            line(c, [-8, -7], [8, -7], '#9bb2c9', 1);
        }
        // Original armor details, silhouette cues and material highlights.
        if (heavy) {
            poly(c,[[-14,-3],[-7,-1],[-5,5],[-10,9],[-17,6]],grad(c,-16,-4,12,14,'#e1e9ee','#455872'),edge);
            poly(c,[[14,-3],[7,-1],[5,5],[10,9],[17,6]],grad(c,6,-4,12,14,'#c7d7e3','#39465e'),edge);
            line(c,[-6,5],[6,5],'#e8d6a5',1.3); line(c,[0,5],[0,13],'#a0b0c1',1.1);
        } else if (rogue) {
            poly(c,[[-8,2],[-16,18],[-4,13],[4,18],[8,2]],'#462d51',edge);
            line(c,[-12,12],[-20,0],'#ecb3da',3);
        } else if (id==='scout') {
            poly(c,[[-11,-13],[0,-19],[11,-13],[9,-7],[-9,-7]],'#a88659',edge);
            line(c,[-9,7],[8,13],'#d2ad78',2.4);
        }
        if (mage) {
            poly(c,[[-8,1],[-13,14],[-3,12],[0,17],[3,12],[13,14],[8,1]],'#5b3e90',edge);
            line(c,[-7,6],[0,10],'#d4b8ff',1.1);line(c,[7,6],[0,10],'#d4b8ff',1.1);
            line(c, [14, 15], [17, -17], '#9c7dbe', 3);
            halo(c, 17, -18, 10, '#c7a2ef99');
            crystal(c, 17, -18, .32, '#a780e5');
        }
        else {
            line(c, [10, 7], [20, -13], '#a4b8d5', 5);
            line(c, [10, 7], [20, -13], '#f4f4e3', 2);
            line(c, [7, 4], [15, 9], '#bb9061', 2);
        }
        if (heavy) {
            poly(c, [[-18, -2], [-7, -2], [-7, 11], [-12, 17], [-18, 10]], armor, '#e0c58d');
            line(c, [-12, 1], [-12, 12], '#f9dca0', 1.8);
        }
        if (id === 'paladin') {
            poly(c, [[-21, -8], [-15, -14], [-9, -5], [-11, 14], [-20, 18]], '#d9b66d', '#fff3bf');
            line(c, [-16, -6], [-16, 11], '#fff4cb', 2);
            line(c, [-20, 2], [-12, 2], '#fff4cb', 2);
        }
        if (id === 'boss') {
            poly(c, [[-23, 0], [-13, -11], [-8, -5], [-12, 19], [-21, 22]], '#a14258', '#ffc0a0');
            poly(c, [[14, 7], [24, -17], [26, -4], [17, 12]], '#e8c1ab', '#ffd9ab');
            poly(c, [[-11, -15], [-15, -24], [-6, -19], [0, -26], [6, -19], [15, -24], [11, -15]], '#f4bb66', '#fff0ad');
        }
        if (id==='boss') { // recognizable champion: crimson mantle and crown glow
            halo(c,0,-18,18,'#ffb25d35');
            poly(c,[[-13,7],[-19,21],[-7,18],[0,22],[7,18],[17,21],[12,7]],grad(c,-15,6,26,18,'#b44b58','#431d37'),edge);
            line(c,[-7,9],[0,15],'#f4bd78',1.7); line(c,[0,15],[7,9],'#f4bd78',1.7);
        }
        c.restore();
        return;
    }
    if (['mine', 'altar', 'forge'].includes(id)) {
        round(c, -19, -16, 38, 33, 5, '#253146', '#647089');
        poly(c, [[-18, 8], [0, -2], [18, 8], [0, 17]], '#111a2b');
        if (id === 'mine') {
            round(c, -15, -9, 30, 22, 4, '#87512b', '#efc57b');
            round(c, -15, -14, 30, 12, 4, grad(c, -15, -14, 30, 12, '#ffde87', '#956034'), '#ffdb90');
            rect(c, -11, -10, 3, 20, '#efc477');
            rect(c, 8, -10, 3, 20, '#efc477');
            round(c, -3, -5, 6, 9, 1, '#ffde85', edge);
            for(const z of [-11,9])for(const yy of [-10,7])circle(c,z+1,yy,1.3,'#fff0ac');
            line(c,[-13,-3],[13,-3],'#4b3225',1.7);line(c,[-12,-11],[12,-11],'#ffe5ab',1.4);
            ellipse(c,-9,12,4,2,'#d7aa56');ellipse(c,-7,11,4,2,'#ffe19b');
            circle(c, 11, 13, 3, '#ffd680');
        }
        else if (id === 'altar') {
            halo(c, 0, -6, 20, '#ac83ff66');
            round(c, -14, 9, 28, 5, 2, '#645a87', '#a78cd1');
            poly(c, [[-13, -1], [0, -9], [13, -1], [0, 8]], '#403c69', '#c2adf7');
            halo(c, 0, -7, 14, '#a88dff88');
            circle(c, 0, -8, 6, '#d7caff');
            line(c, [-13, -1], [-13, 8], '#b4a1ea', 2);
            line(c, [13, -1], [13, 8], '#b4a1ea', 2);
            for(const z of [-11,11]){poly(c,[[z-4,9],[z-3,-6],[z,-11],[z+3,-6],[z+4,9]],grad(c,z-4,-11,8,20,'#a69ac9','#403a62'),edge);circle(c,z,-7,1.7,'#e1caff');}
            ring(c,0,-8,9,'#dcc6ff88',1);
        }
        else {
            poly(c, [[-16, -5], [16, -5], [8, 3], [6, 9], [13, 13], [-13, 13], [-6, 9], [-8, 3]], grad(c, -15, -5, 30, 18, '#bac5d4', '#354457'), edge);
            halo(c, 0, -10, 12, '#ff6c3970');
            poly(c, [[-7, -5], [-8, -12], [-2, -20], [1, -10], [7, -16], [8, -5]], '#ff9762');
            poly(c, [[-3, -5], [0, -13], [4, -5]], '#ffe0a0');
            line(c,[-13,-4],[12,-4],'#d6e0e5',1.6);line(c,[-9,12],[9,12],'#91a7bb',1.3);
            line(c,[7,15],[16,-6],'#ac784d',3);round(c,10,-10,11,6,1,'#c7c9c4',edge);
        }
    }
    else if (['spikes', 'frost', 'fire', 'venom'].includes(id)) {
        poly(c, [[0, -20], [19, -8], [19, 10], [0, 20], [-19, 10], [-19, -8]], grad(c, -20, -20, 40, 40, '#3b4960', '#171f2d'), '#6a768e');
        if (id === 'spikes') {
            for(const z of [-13,13])for(const yy of [-7,8])circle(c,z,yy,1.5,'#c6af8a');
            for (const z of [-11, 0, 11]) {
                poly(c, [[z - 4, 9], [z, -13], [z + 4, 9]], grad(c, z - 4, -13, 8, 22, '#fff1c6', '#96714b'), edge);
                line(c, [z, -11], [z, 7], '#f5e7be', 1);
            }
        }
        else if (id === 'venom') {
            ellipse(c, 0, 1, 17, 13, '#0c191b');
            ellipse(c, 0, 3, 15, 10, '#1d3e2d');
            for (let i = 0; i < 8; i++) {
                const a = i * Math.PI / 4;
                circle(c, Math.cos(a) * 16, Math.sin(a) * 11, 2.4, '#74846c');
            }
            ellipse(c, 0, 1, 14, 12, '#243b2b');
            ellipse(c, 0, 0, 11, 9, grad(c,-10,-9,20,18,'#b7ed85','#387b49'));
            line(c,[-8,4],[-3,7],'#d7f0a8',1.1);
            for (const z of [-6, 6]) {
                circle(c, z, -4, 4, '#d9f6a0');
                circle(c, z - 1, -5, 1, '#fff8c6');
            }
        }
        else {
            halo(c, 0, 0, 19, id === 'frost' ? '#6acbff66' : '#ff793b66');
            c.strokeStyle = color;
            c.lineWidth = 2;
            c.beginPath();
            c.arc(0, 0, 12, 0, Math.PI * 2);
            c.stroke();
            for(let k=0;k<6;k++){const a=k*Math.PI/3;const x=Math.cos(a)*16,y=Math.sin(a)*16;poly(c,[[x,y-2],[x+2,y],[x,y+2],[x-2,y]],color);}
            if (id === 'frost') {
                for (let a = 0; a < 6; a++) {
                    c.save();
                    c.rotate(a * Math.PI / 3);
                    line(c, [0, 0], [0, -14], '#c7f5ff', 2);
                    line(c, [0, -9], [-4, -12], '#8de6ff', 1.5);
                    line(c, [0, -9], [4, -12], '#8de6ff', 1.5);
                    c.restore();
                }
            }
            else {
                poly(c, [[-7, 9], [-11, 0], [-5, -12], [0, -4], [4, -15], [11, 1], [7, 10]], '#ff9254', '#ffd698');
                poly(c, [[-4, 9], [0, -3], [5, 9]], '#ffe6a5');
            }
        }
    }
    else if (id === 'dragon') {
        // Bat-like articulated wing silhouettes, layered scales, golden horn tips.
        poly(c,[[-5,1],[-13,-12],[-25,-22],[-22,-5],[-26,4],[-15,0],[-13,11]],grad(c,-25,-22,24,32,'#d07261','#57213b'),edge);
        poly(c,[[5,1],[13,-12],[25,-22],[22,-5],[26,4],[15,0],[13,11]],grad(c,5,-22,24,32,'#d07261','#57213b'),edge);
        poly(c, [[-4, 1], [-22, -16], [-20, 2], [-15, 13], [-5, 8]], '#ae514f', '#f3ab7c');
        poly(c, [[4, 1], [22, -16], [20, 2], [15, 13], [5, 8]], '#ae514f', '#f3ab7c');
        line(c, [-18, -8], [-8, 6], '#74354a');
        line(c, [18, -8], [8, 6], '#74354a');
        poly(c, [[2, 10], [13, 16], [22, 10], [20, 18], [10, 22], [-2, 17]], '#ab5147', '#e7a075');
        ellipse(c, 0, 5, 10, 13, armor);
        poly(c, [[-8, 10], [-13, 18], [-5, 17], [0, 11]], '#a85a50', edge);
        poly(c, [[8, 10], [13, 18], [5, 17], [0, 11]], '#a85a50', edge);
        poly(c, [[-11, -8], [-14, -20], [-4, -15], [4, -15], [14, -20], [11, -8], [9, 1], [0, 6], [-9, 1]], armor, edge);
        eyes(c, '#ffe892');
        round(c, -6, -2, 12, 5, 2, '#914845');
        for (let j=0;j<3;j++) {const y=7+j*3;line(c,[-5,y],[5,y],'#ffd29a',1.2);}
        poly(c,[[-14,-20],[-11,-13],[-8,-15]],'#fbe5bb');poly(c,[[14,-20],[11,-13],[8,-15]],'#fbe5bb');
        line(c,[-8,-1],[-3,2],'#ffb88c',1);line(c,[8,-1],[3,2],'#ffb88c',1);
    }
    else if (id === 'skeleton') {
        poly(c, [[-11, 1], [0, -1], [11, 1], [8, 15], [-8, 15]], '#4e5e70', edge);
        for (let y of [2, 6, 10])
            line(c, [-7, y], [7, y], '#e9debd', 2);
        round(c, -11, -18, 22, 18, 6, '#e5dbc6', edge);
        round(c, -8, -12, 6, 6, 2, '#283043');
        round(c, 2, -12, 6, 6, 2, '#283043');
        poly(c, [[-2, -5], [2, -5], [0, -8]], edge);
        line(c, [-5, -1], [5, -1], edge, 1);
        for (const z of [-3,0,3])line(c,[z,-3],[z,0],edge,.7);
        line(c,[-6,13],[-9,18],'#e7d7b6',2.4);line(c,[6,13],[9,18],'#e7d7b6',2.4);
        poly(c,[[-10,1],[-14,0],[-13,11],[-8,6]],'#75869b',edge);
        c.beginPath();
        c.arc(12, 2, 9, -Math.PI / 2, Math.PI / 2);
        c.strokeStyle = '#cfa571';
        c.lineWidth = 2;
        c.stroke();
        line(c, [12, -7], [12, 11], '#e9d8b8', 1);
        line(c, [7, 2], [23, 2], '#e4d3ad', 1.8);
        poly(c, [[23, 2], [19, -1], [19, 5]], '#f7e6bf');
    }
    else if (id === 'witch') {
        poly(c, [[-9, -2], [-16, 15], [16, 15], [9, -2]], grad(c, -12, -2, 24, 18, '#a58bdb', '#4d386b'), edge);
        circle(c, 0, -7, 8, '#d9c3cf');
        poly(c, [[-17, -10], [-7, -13], [-2, -25], [7, -22], [11, -13], [17, -10], [8, -7], [-8, -7]], grad(c, -15, -25, 30, 20, '#af83d7', '#52416f'), edge);
        eyes(c, '#392b55');
        line(c, [16, 14], [16, -16], '#a98ac6', 2);
        halo(c, 16, -16, 9, '#c49aff99');
        circle(c, 16, -16, 3, '#f5d6ff');
        line(c,[-7,2],[-10,12],'#d1a6e2',1.4);line(c,[7,2],[10,12],'#d1a6e2',1.4);
        poly(c,[[-10,-10],[0,-8],[10,-10],[5,-7],[-5,-7]],'#d5ac71');circle(c,0,-9,1.8,'#edc9ff');
        ring(c,16,-16,5,'#d4b8ff88',1);
    }
    else if (id === 'golem') {
        poly(c, [[-15, -2], [-20, 5], [-16, 16], [-7, 12], [-5, 17], [5, 17], [7, 12], [16, 16], [20, 5], [15, -2]], armor, edge);
        poly(c, [[-12, -15], [-4, -20], [10, -16], [14, -5], [6, 3], [-10, 1]], grad(c, -12, -20, 26, 23, '#b8d5dd', '#4c7489'), edge);
        line(c, [-11, -13], [-1, -6], '#dcf7ff', 1);
        eyes(c, '#bdf5ff');
        crystal(c, 0, 8, .28, '#86cff5');
        for(const z of [-1,1]){poly(c,[[z*13,-2],[z*22,2],[z*20,13],[z*13,15],[z*9,8]],grad(c,z*11,-2,z*10,17,'#90b8d0','#395065'),edge);line(c,[z*18,2],[z*15,6],'#b3edff',1.4);}
        line(c,[-10,-10],[-5,-4],'#8fe6fb',1);line(c,[8,-12],[4,-7],'#8fe6fb',1);
    }
    else {
        const orc = id === 'orc';
        if (orc) {
            poly(c, [[-24, 4], [-20, -7], [-13, -9], [-8, 12], [-16, 18], [-24, 14]], '#788c93', '#d6d4bb');
            poly(c, [[13, -7], [23, -11], [25, -3], [17, 4]], '#788c93', '#d6d4bb');
        }
        else
            c.scale(.83, 1);
        poly(c, [[-12, 0], [-16, 13], [-6, 17], [6, 17], [16, 13], [12, 0]], armor, edge);
        poly(c, [[-9, -9], [-21, -15], [-15, 1], [-9, 1]], armor, edge);
        poly(c, [[9, -9], [21, -15], [15, 1], [9, 1]], armor, edge);
        round(c, -12, -17, 24, 22, 7, grad(c, -12, -17, 24, 22, color, '#426744'), edge);
        poly(c, [[-9, -12], [-2, -10], [2, -10], [9, -12], [7, -7], [-7, -7]], '#284535');
        eyes(c, '#f9e6aa');
        round(c, -5, -1, 10, 3, 1, '#203c31');
        if (orc) {
            poly(c, [[-8, 4], [-9, -4], [-4, 3]], '#f4e3c1');
            poly(c, [[8, 4], [9, -4], [4, 3]], '#f4e3c1');
            round(c, -17, 3, 7, 11, 2, '#6c8291', edge);
            round(c, 10, 3, 7, 11, 2, '#6c8291', edge);
            // Broad axe; goblin remains a light dagger unit.
            line(c,[13,15],[22,-15],'#a67854',3.3);
            poly(c,[[17,-17],[25,-21],[27,-10],[21,-5],[17,-10]],grad(c,16,-20,12,15,'#e8e8d8','#647c85'),edge);
            line(c,[24,-19],[26,-11],'#fff4d6',1.2);
        }
        else {
            line(c, [13, 12], [18, -6], '#e2cb87', 3);
            poly(c,[[15,3],[21,-12],[22,-4],[18,4]],'#bfe3d2',edge);
            poly(c,[[-9,3],[-4,6],[-4,13],[-10,16],[-16,12],[-15,6]],'#5a6740','#c3be7d');
            circle(c,-10,9,2,'#d7c797');
        }
    }
    c.restore();
}
// @renderer-start
function flashText(c,x,y,n,color,alpha) { if(!n)return; c.save(); c.globalAlpha=Math.max(0,Math.min(1,alpha)); c.font='700 14px system-ui, sans-serif'; c.textAlign='center'; c.lineWidth=3; c.strokeStyle='#101321'; c.strokeText(String(n),x,y); c.fillStyle=color; c.fillText(String(n),x,y); c.restore(); }
class Renderer {
    constructor(canvas) { this.canvas = canvas; this.c = canvas.getContext('2d'); this.dpr = Math.max(1, Math.min(3, globalThis.devicePixelRatio || 1)); this.reduced = !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches; this.effectLimit = this.reduced ? 48 : (globalThis.navigator?.hardwareConcurrency || 4) <= 4 ? 80 : 160; canvas.width = Math.round(W * T * this.dpr); canvas.height = Math.round(H * T * this.dpr); this.background = document.createElement('canvas'); this.background.width = canvas.width; this.background.height = canvas.height; this.cache = ''; this.sprites = new Map(); }
    quality(value='auto') {
        const reduced=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        this.reduced=reduced || value==='low';
        this.effectLimit=this.reduced?24:value==='full'?160:(globalThis.navigator?.hardwareConcurrency||4)<=4?64:112;
    }
    sprite(c, id, x, y, size, color, enemy = false) { const key = id + ':' + enemy; let img = this.sprites.get(key); if (!img) {
        img = document.createElement('canvas');
        img.width = img.height = Math.ceil(128 * this.dpr);
        const ctx = img.getContext('2d');
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        glyph(ctx, id, 64, 64, 80, color, enemy);
        this.sprites.set(key, img);
    } const d = size * 1.6; c.drawImage(img, x - d / 2, y - d / 2, d, d); }
    map(g) {
        const key = g.level;
        if (this.cache === key)
            return;
        this.cache = key;
        const c = this.background.getContext('2d'), b = biomes[Math.floor((g.level - 1) / 6)], theme = Math.floor((g.level - 1) / 6), pal = [['#152235', '#26384b', '#35495b', '#55677a'], ['#102c29', '#214037', '#345649', '#648f75'], ['#2d1d24', '#49302f', '#68463a', '#a46c4c'], ['#201a34', '#352644', '#4f3d63', '#806a9d']][theme];
        c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        rect(c, 0, 0, W * T, H * T, pal[0]);
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
                let X = x * T, Y = y * T, on = g.pathSet.has(`${x},${y}`);
                if (on) {
                    rect(c, X, Y, T, T, pal[2]);
                    for (let j = 0; j < 3; j++) {
                        const h = 21, dy = Y + j * h;
                        for (let k = -1; k < 3; k++) {
                            const a = X + k * 32 + (j % 2) * 16;
                            const left = Math.max(X, a), right = Math.min(X + T, a + 31);
                            if (right > left)
                                rect(c, left + 1, dy + 1, Math.max(0, right - left - 1), h - 2, grad(c, left, dy, 30, h, pal[2], pal[1]));
                        }
                    }
                }
                else {
                    round(c, X + 2, Y + 2, T - 4, T - 4, 4, grad(c, X, Y, T, T, pal[1], pal[0]), '#080d17');
                    line(c, [X + 6, Y + 7], [X + T - 7, Y + 7], pal[3], 1);
                    line(c, [X + 6, Y + 7], [X + 6, Y + T - 7], '#ffffff0d', 1);
                    round(c, X + 9, Y + 9, T - 18, T - 18, 3, '#00000000', '#ffffff10');
                    for (let j = 0; j < 4; j++) {
                        const a = rnd(x, y, j), v = rnd(y, x, j + 10);
                        circle(c, X + 12 + a * 40, Y + 12 + v * 40, 1 + rnd(j, x, y) * 1.6, '#00000033');
                    }
                    if (rnd(x, y) > .72) {
                        let a = X + 12 + rnd(y, x) * 10, dy = Y + 48;
                        if (theme === 1) {
                            line(c, [a, dy], [a, dy - 8], '#88a38d', 2);
                            ellipse(c, a, dy - 9, 6, 3, '#7dbb8b');
                            circle(c, a - 1, dy - 10, 1, '#d8f8c3');
                        }
                        else {
                            poly(c, [[a - 5, dy], [a, dy - 12], [a + 5, dy]], pal[3]);
                            line(c, [a, dy - 11], [a, dy - 2], b[5], 1);
                        }
                    }
                }
            }
        // Distinct themed details, always outside the path.
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
                if (g.pathSet.has(`${x},${y}`) || rnd(x, y, theme) < .77)
                    continue;
                const X = x * T + 14, Y = y * T + 16;
                if (theme === 0) {
                    line(c, [X - 5, Y + 6], [X + 8, Y - 6], '#b7b2a1', 3);
                    circle(c, X - 5, Y + 6, 3, '#c7c1af');
                    circle(c, X + 8, Y - 6, 3, '#c7c1af');
                }
                else if (theme === 1) {
                    halo(c, X, Y, 12, '#7efab855');
                    ellipse(c, X, Y, 7, 4, '#74c5a2');
                    line(c, [X, Y + 2], [X, Y + 9], '#9fb6a4');
                }
                else if (theme === 2) {
                    line(c, [X - 8, Y - 6], [X, Y + 1], '#ff8c56', 2);
                    line(c, [X, Y + 1], [X + 9, Y + 7], '#f4a368', 2);
                    halo(c, X, Y, 13, '#ff784544');
                }
                else {
                    poly(c, [[X, Y - 8], [X + 7, Y], [X, Y + 8], [X - 7, Y]], '#6b568e', '#b89ae3');
                    circle(c, X, Y, 2, '#e1baff');
                }
            }
        // Carved rune/corner fixtures and light pools create distinct environments without altering walkability.
        for(let y=0;y<H;y++) for(let x=0;x<W;x++){
            if(g.pathSet.has(`${x},${y}`)||rnd(x,y,29)<.80)continue;
            const X=x*T+32,Y=y*T+32, col=b[5];
            halo(c,X,Y,25,col+'27');
            if(theme===0){round(c,X-11,Y-13,22,22,3,'#283646','#8290a0');line(c,[X-8,Y-9],[X+8,Y-9],'#c1c6b5',1);halo(c,X,Y-9,13,'#ffb55855');circle(c,X,Y-9,3,'#ffd895');}
            if(theme===1){for(let j=0;j<3;j++){const dx=(j-1)*7,dy=j%2*5;line(c,[X+dx,Y+7],[X+dx,Y-4+dy],'#96c09a',2);ellipse(c,X+dx,Y-5+dy,5,3,'#a5e8b3');}}
            if(theme===2){for(let j=0;j<3;j++){const dy=j*5-6;line(c,[X-14,Y+dy],[X-5,Y+dy+4],'#fb8b4e',1.4);line(c,[X-5,Y+dy+4],[X+7,Y+dy-2],'#ffc08b',1.3);}}
            if(theme===3){ring(c,X,Y,12,'#b89ce188',1);poly(c,[[X,Y-10],[X+8,Y],[X,Y+10],[X-8,Y]],'#ad83e329','#c5a1ff');}
        }
        // Outline only corridor edges, leaving all connected cells visually continuous.
        for (const [x, y] of g.path) {
            const X = x * T, Y = y * T;
            for (const [dx, dy, a, z] of [[0, -1, [X, Y + 1], [X + T, Y + 1]], [0, 1, [X, Y + T - 1], [X + T, Y + T - 1]], [-1, 0, [X + 1, Y], [X + 1, Y + T]], [1, 0, [X + T - 1, Y], [X + T - 1, Y + T]]])
                if (!g.pathSet.has(`${x + dx},${y + dy}`)) {
                    line(c, a, z, '#090d17', 4);
                    line(c, a, z, pal[3], 1);
                }
        }
        for (let i = 1; i < g.path.length - 1; i += 3) {
            const [x, y] = g.path[i], [nx, ny] = g.path[i + 1];
            c.save();
            c.translate(x * T + 32, y * T + 32);
            c.rotate(Math.atan2(ny - y, nx - x));
            poly(c, [[-7, -7], [2, 0], [-7, 7], [-3, 7], [7, 0], [-3, -7]], '#e4edff29');
            c.restore();
        }
        const [sx, sy] = g.path[0], sx0 = sx * T + 32, sy0 = sy * T + 32;
        halo(c, sx0, sy0, 41, '#f1bc6950');
        round(c, sx0 - 23, sy0 - 24, 46, 48, 5, '#111a29', '#b7a177');
        c.beginPath();
        c.arc(sx0, sy0 - 4, 17, Math.PI, 0);
        c.lineTo(sx0 + 17, sy0 + 21);
        c.lineTo(sx0 - 17, sy0 + 21);
        c.closePath();
        c.fillStyle = '#050910';
        c.fill();
        c.strokeStyle = '#8c826d';
        c.stroke();
        for (const z of [-21, 21]) {
            halo(c, sx0 + z, sy0 - 7, 14, '#ffc97566');
            circle(c, sx0 + z, sy0 - 7, 3, '#ffe4a0');
        }
        const [hx, hy] = g.path.at(-1), cx = hx * T + 32, cy = hy * T + 32;
        halo(c, cx, cy, 45, '#cb7ffb60');
        ellipse(c, cx, cy + 17, 25, 11, '#21152f');
        ellipse(c, cx, cy + 15, 21, 8, '#55416d');
        c.beginPath();
        c.ellipse(cx, cy + 15, 21, 8, 0, 0, Math.PI * 2);
        c.strokeStyle = '#a88acf';
        c.stroke();
        crystal(c, cx, cy - 5, 1.05, '#ca78dd');
        // Low contrast vignette baked into cached map, keeping grid and route readable.
        let v = c.createRadialGradient(W * T / 2, H * T / 2, H * T * .24, W * T / 2, H * T / 2, W * T * .65);
        v.addColorStop(0, '#00000000');
        v.addColorStop(1, '#04071345');
        rect(c, 0, 0, W * T, H * T, v);
    }
    draw(g, selected, hover, time = 0, chosen = null) {
        this.map(g);
        const c = this.c;
        c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        c.drawImage(this.background, 0, 0, W * T, H * T);
        if(!this.reduced && g.phase==='battle') {
            const theme=Math.floor((g.level-1)/6), col=biomes[theme][5];
            // A small fixed set of floating motes; deterministic and paused with simulation.
            for(let k=0;k<14;k++){const x=(rnd(k,theme,10)*W*T+time*(4+k%3))%(W*T),y=(rnd(k,theme,11)*H*T+Math.sin(time*.6+k)*12+H*T)%(H*T);circle(c,x,y,1+rnd(k,theme,12),col+'65');}
        }
        if (hover && g.phase === 'prep') {
            const [x, y] = hover, ok = g.canBuild(selected, x, y);
            round(c, x * T + 2, y * T + 2, T - 4, T - 4, 5, ok ? '#69e7bb25' : '#ff777725', ok ? '#7ce4bc' : '#ff8798');
            if (ok && ITEMS[selected]?.range) {
                c.beginPath();
                c.arc(x * T + 32, y * T + 32, ITEMS[selected].range * T, 0, Math.PI * 2);
                c.fillStyle = '#83d0b509';
                c.fill();
                c.strokeStyle = '#a7e4c990';
                c.setLineDash([5, 5]);
                c.stroke();
                c.setLineDash([]);
            }
        }
        for (const b of g.buildings) {
            const a = ITEMS[b.id], x = b.x * T + 32, y = b.y * T + 32;
            halo(c, x, y, 29, a.color + '32');
            if (a.kind !== 'trap') {
                poly(c, [[x, y - 25], [x + 25, y - 12], [x + 25, y + 18], [x, y + 27], [x - 25, y + 18], [x - 25, y - 12]], '#101a29aa', a.color + '66');
            }
            const boosted = a.damage && g.buildings.some(f => f.id === 'forge' && Math.hypot(f.x - b.x, f.y - b.y) <= 2.6);
            if (boosted)
                halo(c, x, y, 34, '#ffb45155'); if(a.damage&&chosen?.id==='forge'&&Math.hypot(chosen.x-b.x,chosen.y-b.y)<=2.6){round(c,x-27,y-27,54,54,5,'#ffbf4522','#ffd47b');}
            const attacking = g.effects.some(e => e.kind === 'shot' && e.x === b.x && e.y === b.y);
            const bob = !this.reduced && a.kind === 'monster' ? Math.sin(time * 3 + b.x + b.y) * 1.5 : 0;
            this.sprite(c, b.id, x, y + bob, attacking && !this.reduced ? 47 : 43, a.color);
            if (!this.reduced && a.kind==='monster' && attacking) ring(c,x,y+12,21+3*Math.sin(time*16),a.color+'99',1.4);
            if (b.id==='altar' && !this.reduced) ring(c,x,y,18+3*Math.sin(time*2+b.x),'#c4a0fa88',1);
            if (attacking && b.id === 'spikes')
                for (let k = -1; k <= 1; k++)
                    poly(c, [[x + k * 10 - 3, y + 3], [x + k * 10, y - 21], [x + k * 10 + 3, y + 3]], '#fff0d0');
            if (b.id === 'mine' && g.phase === 'battle' && b.cd > 2.7) {
                circle(c, x + 10, y - 16, 4, '#ffd56b');
                circle(c, x - 4, y - 22, 3, '#ffe9a8');
            }
            for (let i = 0; i < b.rank; i++) {
                const dx = x + (i - (b.rank - 1) / 2) * 8;
                poly(c, [[dx, y + 21], [dx + 3, y + 25], [dx, y + 29], [dx - 3, y + 25]], '#ffe1a0');
            }
        }
        if (chosen && ['prep', 'battle'].includes(g.phase)) {
            const a = ITEMS[chosen.id], x = chosen.x * T + 32, y = chosen.y * T + 32;
            round(c, x - 30, y - 30, 60, 60, 5, '#ffffff00', '#ffdc9b');
            if (a.range) {
                c.beginPath();
                c.arc(x, y, a.range * T, 0, Math.PI * 2);
                c.strokeStyle = '#f8dc91aa';
                c.lineWidth = 2;
                c.setLineDash([6, 4]);
                c.stroke();
                c.setLineDash([]);
            }
        }
        for (const e of g.enemies) {
            const [x, y] = g.pos(e), X = x * T + 32, Y = y * T + 32 + (!this.reduced && !e.stun ? Math.sin(time * 8 + e.uid) * 2 : 0);
            if (e.slow > 0) {
                halo(c, X, Y, 23, '#91e0ff77');
                for (let k = 0; k < 3; k++)
                    poly(c, [[X - 12 + k * 12, Y + 11], [X - 9 + k * 12, Y + 2], [X - 6 + k * 12, Y + 11]], '#b6eeff');
            }
            if (e.poison > 0) {
                for (let k = 0; k < 3; k++)
                    circle(c, X + Math.sin(time * 4 + k * 2) * 16, Y - 8 - k * 5, 2, '#9bdf74');
            }
            if (e.stun > 0) {
                for (let k = 0; k < 3; k++)
                    circle(c, X - 9 + k * 9, Y - 32 + Math.sin(time * 10 + k) * 3, 2, '#ffe28a');
            }
            if (e.hp < e.maxHp * .25)
                halo(c, X, Y, 24, '#ff4c5566');
            if(e.id==='boss') {ring(c,X,Y+13,24,'#f3a268a0',2);if(e.hp<e.maxHp*.3) halo(c,X,Y,32,'#ff805644');}
            this.sprite(c, e.id, X, Y, e.id === 'boss' ? 48 : 33, ENEMIES[e.id].color, true); if(g.effects.some(f=>f.kind==='shot'&&f.uid===e.uid&&f.ttl>.25))halo(c,X,Y,20,'#fff3cb66');
            round(c, X - 17, Y - 26, 34, 5, 2, '#080d17', '#43516a');
            const hp = Math.max(0, e.hp / e.maxHp);
            if (hp > 0)
                round(c, X - 16, Y - 25, 32 * hp, 3, 1, e.slow > 0 ? '#84ddff' : '#ff987e');
        }
        const [hx, hy] = g.path.at(-1);
        halo(c, hx * T + 32, hy * T + 27, 35 + (this.reduced?0:5 * Math.sin(time * 3)), '#d28aff44');
        if(!this.reduced){const X=hx*T+32,Y=hy*T+32;ring(c,X,Y,26+3*Math.sin(time*2),'#c994f180',1.4);for(let i=0;i<5;i++){const a=time*.8+i*Math.PI*2/5;circle(c,X+Math.cos(a)*25,Y+Math.sin(a)*19,2,'#e7c2ff');}}
        if (g.hp < g.maxHp * .25)
            halo(c, hx * T + 32, hy * T + 32, 34, '#ff495777');
        // A bounded visual budget, separate from combat rules. Reduced motion keeps only local feedback.
        for (const e of g.effects.slice(-this.effectLimit)) {
            const x=e.x*T+32,y=e.y*T+32;
            if(e.kind==='death') {
                const f=1-Math.max(0,e.ttl)/.48;
                if(!this.reduced){ ring(c,x,y,8+32*f,e.color+'99',1.4); for(let k=0;k<8;k++){const a=k*Math.PI/4+(e.uid||0)*.17,dist=6+35*f; c.save();c.globalAlpha=1-f;poly(c,[[x+Math.cos(a)*dist,y+Math.sin(a)*dist-3],[x+Math.cos(a)*dist+3,y+Math.sin(a)*dist],[x+Math.cos(a)*dist,y+Math.sin(a)*dist+3]],e.color);c.restore();}}
                else ring(c,x,y,16,e.color+'77',1);
            } else if(e.kind==='upgrade') {
                const f=1-e.ttl/.5;halo(c,x,y,34,'#ffe4a855');ring(c,x,y,15+24*f,'#ffe0a6',2);
            } else if(e.kind==='meteor-hit') {
                const f=1-e.ttl/.65;
                halo(c,x,y,30+20*f,'#ff784655');
                if(!this.reduced){const start=[x-36*(1-f),y-90*(1-f)];line(c,start,[x,y],'#ff743e77',11);line(c,start,[x,y],'#ffdb98',3);ring(c,x,y,10+32*f,'#ffb45fa0',2.4);for(let k=0;k<5;k++){const a=k*1.256+f;circle(c,x+Math.cos(a)*f*35,y+Math.sin(a)*f*35,2,'#ffe0a1');}flashText(c,x,y-18-f*20,e.damage,'#ffdfaa',1-f);}
                else ring(c,x,y,18,'#ffbf8499',2);
            } else if(e.kind==='freeze-hit') {
                const f=1-e.ttl/.55;ring(c,x,y,this.reduced?19:12+25*f,'#a1eaffaa',2);if(!this.reduced)for(let k=0;k<4;k++){const a=k*Math.PI/2+f;const dx=x+Math.cos(a)*(14+13*f),dy=y+Math.sin(a)*(14+13*f);poly(c,[[dx,dy-5],[dx+3,dy],[dx,dy+5],[dx-3,dy]],'#b9efff');}
            } else if(e.kind==='heart-hit') {
                const f=1-e.ttl/.55;halo(c,x,y,32,'#fa5d6e66');ring(c,x,y,15+20*f,'#ff9b9baa',2);flashText(c,x,y-16-f*15,'−'+e.damage,'#ffb0ac',1-f);
            } else if(e.kind==='shot') {
                const a=[x,y], b=[e.tx*T+32,e.ty*T+32], f=Math.max(0,Math.min(1,1-e.ttl/.32)), travel=Math.min(1,f*2.2), px=x+(b[0]-x)*travel,py=y+(b[1]-y)*travel;
                if(this.reduced){ring(c,b[0],b[1],9,e.color+'99',1);continue;}
                if(e.id==='dragon'){
                    const dx=b[0]-x,dy=b[1]-y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
                    poly(c,[[x,y],[b[0]+nx*14,b[1]+ny*14],[b[0]-nx*14,b[1]-ny*14]],'#ff6c393a');
                    for(let k=0;k<5;k++){const q=(travel+k*.12)%1;halo(c,x+dx*q+nx*Math.sin(k+f*8)*5,y+dy*q+ny*Math.sin(k+f*8)*5,6+q*8,'#ff8b5066');}
                    line(c,a,b,'#ffd192aa',3);
                }else if(e.id==='skeleton'){
                    line(c,[px-(b[0]-x)*.15,py-(b[1]-y)*.15],[px,py],'#ffe6b4',2.2);
                    halo(c,px,py,7,'#ffd59d55');
                }else if(['goblin','orc','golem','spikes'].includes(e.id)){
                    const angle=Math.atan2(b[1]-y,b[0]-x);c.beginPath();c.arc(b[0],b[1],10+12*f,angle-1.1,angle+1.1);c.lineWidth=e.id==='golem'?5:3;c.strokeStyle=e.color;c.stroke();
                    if(e.id==='golem'||e.id==='orc')ring(c,b[0],b[1],9+17*f,e.color+'77',2);
                }else {
                    line(c,a,[px,py],e.color+'44',4);halo(c,px,py,11,e.color+'88');circle(c,px,py,3,'#f6e8ff');
                    if(['fire','frost','venom'].includes(e.id))ring(c,x,y,12+19*f,e.color+'88',1.5);
                }
                if(f>.35){halo(c,b[0],b[1],14,e.color+'66');if(this.effectLimit>=64)flashText(c,b[0],b[1]-22-f*9,e.damage,'#ffedcd',1-f);}
            } else if(e.kind==='heal') {
                const X=hx*T+32,Y=hy*T+32,f=1-e.ttl/.8;ring(c,X,Y,14+28*f,'#8ff5bfaa',2);halo(c,X,Y,35,'#84efac55');
            }
        }
    }
}

// Generated from root legal documents by tools/legal.mjs.
const LEGAL = {
  "license": "ПРОПРИЕТАРНАЯ ЛИЦЕНЗИЯ / PROPRIETARY LICENSE\n«Оплот Бездны» / Abyss Bastion, версия 1.0.4\n\nCopyright © 2026 [ФИО или официальное наименование правообладателя].\nAll rights reserved / Все права защищены.\nКонтакт правообладателя: [адрес электронной почты].\n\n1. Объект лицензии. Условия распространяются на исходный и исполняемый код игры, созданные для неё графику, звуки, тексты, карты, дизайн, документацию и промоматериалы, в той мере, в которой правообладателю принадлежат права на эти материалы. Сторонние компоненты регулируются их собственными условиями (см. THIRD_PARTY_NOTICES.md).\n2. Сохранение прав. Предоставление экземпляра игры или исходного кода, включая доступ через репозиторий, не является отчуждением исключительных прав и не означает предоставления открытой лицензии. Все права, прямо не предоставленные настоящим документом, сохраняются за правообладателем в пределах применимого законодательства.\n3. Разрешённое использование. Пользователю разрешается пользоваться официально предоставленной копией игры в личных некоммерческих целях на условиях EULA.txt и применимых условий площадки. Дополнительные права на разработку, распространение, публикацию или коммерческое использование предоставляются только отдельным письменным соглашением с правообладателем.\n4. Ограничения. Без соответствующего разрешения запрещено воспроизводить и распространять игру или её существенные части за пределами разрешённого использования, публиковать неофициальные сборки, продавать или сублицензировать код и материалы, создавать и распространять производные продукты на их основе, удалять уведомления об авторских правах. Эти ограничения не затрагивают действия, разрешённые императивными нормами закона, а также права на сторонние компоненты по их собственным лицензиям.\n5. Площадки. Отдельные договоры с уполномоченными площадками могут предоставлять им и их пользователям права в объёме таких договоров. Настоящее уведомление их не отменяет и не ограничивает.\n6. Ответственность. Игра предоставляется в доступном состоянии. В пределах, допускаемых законом, правообладатель не обещает бесперебойную работу, отсутствие ошибок или сохранность прогресса. Настоящее положение не исключает обязательные гарантии, права потребителей или ответственность, которую нельзя ограничить по закону.\n7. Запросы разрешений: по указанному выше контакту.\n\nENGLISH VERSION\n1. This license covers the game's source and executable code, artwork, audio, text, levels, design, documentation and promotional materials only to the extent that the rights holder owns the relevant rights. Third-party components remain subject to their own terms (see THIRD_PARTY_NOTICES.md).\n2. Providing a copy of the game or access to its repository does not transfer ownership or grant an open-source license. All rights not expressly granted are reserved to the extent permitted by law.\n3. Users may play an authorized copy for personal, non-commercial purposes under EULA.txt and applicable platform terms. Additional development, publication, distribution or commercial use requires separate written permission.\n4. Unauthorized reproduction, distribution, reuploading, sale, sublicensing, removal of copyright notices, or creation and distribution of derivative products is prohibited, except where mandatory law or applicable third-party licenses permit such activities.\n5. Separate agreements with authorized platforms may grant additional rights to those platforms and their users. This notice does not override them.\n6. The game is provided as available. To the extent allowed by law, uninterrupted operation, absence of errors and preservation of progress are not guaranteed. Mandatory consumer rights and non-excludable liability remain unaffected.\n7. Permission requests: contact the rights holder above.\n",
  "eula": "ПОЛЬЗОВАТЕЛЬСКОЕ ЛИЦЕНЗИОННОЕ СОГЛАШЕНИЕ / EULA\n«Оплот Бездны» / Abyss Bastion, версия 1.0.4\nРедакция: 2026-12-12\nПравообладатель: [ФИО или официальное наименование правообладателя].\nКонтакт: [адрес электронной почты].\n\n1. Право пользования. При предоставлении игры правообладателем или уполномоченной площадкой пользователь получает безвозмездное неисключительное право запускать и использовать игру в личных некоммерческих целях во всех странах, где такое предоставление законно, в течение срока законной охраны соответствующих прав. При доступе через площадку действуют также условия предоставления доступа и сублицензии этой площадки. Право пользоваться игрой не гарантирует бессрочную доступность серверов, рекламы или иных сетевых функций.\n2. Разрешено запускать игру в браузере и осуществлять необходимое для этого техническое копирование. Разрешено делать скриншоты и публиковать обычные записи игрового процесса, включая обзоры с монетизацией, если они не заменяют распространение самой игры, не вводят в заблуждение относительно связи с правообладателем и не нарушают права третьих лиц.\n3. Без отдельного разрешения запрещены перепубликация игры на других сайтах, продажа её копий, распространение извлечённых ресурсов или исходного кода, коммерческое переиспользование кода и ресурсов, выдача игры за свою, вмешательство в работу рейтингов, получение рекламных наград обманным способом. Ограничения применяются только в пределах закона; законные исключения, включая необходимые для совместимости действия, сохраняются.\n4. Игровые золото и кристаллы — условные игровые единицы, не имеющие денежной стоимости, не подлежащие обмену на деньги и не являющиеся платёжными средствами. Рекламные функции предоставляются площадкой. Награды за рекламу зависят от успешного завершения предусмотренного механикой просмотра.\n5. Прогресс может храниться на устройстве и синхронизироваться с сервисами площадки. Удаление данных браузера, ошибки сети и прекращение работы сервисов могут повлиять на сохранность прогресса. Информация об обработке данных должна предоставляться отдельно в актуальной политике конфиденциальности. Условия площадки и её политика применяются к её собственным сервисам.\n6. Игра может обновляться. Функции могут изменяться по техническим, правовым и эксплуатационным причинам при соблюдении обязательных требований законодательства. Прекращение поддержки не отменяет уже возникших обязательных прав пользователя.\n7. При существенном нарушении соглашения правообладатель может прекратить предоставленные им права в установленном законом порядке. Пользователь вправе прекратить использование игры в любое время.\n8. Игра предоставляется в доступном состоянии. В пределах, допускаемых законом, бесперебойная работа и отсутствие ошибок не гарантируются. Ничто в соглашении не ограничивает обязательные права потребителей и ответственность, которую нельзя исключить по закону.\n9. Права на сторонние компоненты регулируются отдельно. Соглашение не ограничивает права, предоставленные пользователю непосредственно уполномоченной платформой или законодательством. Споры разрешаются в соответствии с применимым правом и обязательными правилами подсудности.\n10. Вопросы и запросы разрешений направляются правообладателю по указанному контакту.\n\nENGLISH VERSION\n1. The rights holder or an authorized platform grants the user a royalty-free, non-exclusive right to play the game for personal, non-commercial purposes in territories where it may lawfully be offered, for the period of legal protection of the relevant rights. Platform access and sublicense terms also apply. This grant does not guarantee permanent availability of online services.\n2. Browser execution and necessary technical copies are permitted. Ordinary gameplay screenshots, videos and reviews, including monetized reviews, are permitted provided they do not substitute for distribution of the game, misrepresent affiliation or violate third-party rights.\n3. Unauthorized rehosting, sale of game copies, distribution of extracted assets or source code, commercial reuse of code or assets, misrepresentation of ownership, leaderboard manipulation and fraudulent ad rewards are prohibited to the extent permitted by law. Mandatory exceptions remain unaffected.\n4. In-game gold and crystals have no monetary value and cannot be redeemed for money. Advertising services are provided by the platform; ad rewards depend on successful completion of the applicable game mechanic.\n5. Progress may be stored locally and synchronized with platform services. Browser data deletion, network errors or service discontinuation may affect saves. Data processing must be described in a separate, current privacy notice. The platform's own terms and privacy policy apply to its services.\n6. The game may be updated and features may change for technical, legal or operational reasons, subject to mandatory law. Ending support does not cancel accrued statutory rights.\n7. Material breaches may result in termination of rights granted by the rights holder as permitted by law. Users may stop playing at any time.\n8. The game is provided as available. Uninterrupted operation and error-free performance are not guaranteed to the extent allowed by law. Mandatory consumer rights and non-excludable liability remain unaffected.\n9. Third-party terms apply separately. This EULA does not restrict rights granted directly by authorized platforms or mandatory law. Disputes are governed by applicable law and mandatory jurisdiction rules.\n10. Contact the rights holder above for questions and permissions.\n",
  "privacy": "# Политика конфиденциальности / Privacy notice — Оплот Бездны / Abyss Bastion\nРедакция / Version: 2026-12-12 · 1.0.4\n\n**Черновик для заполнения до публикации.** Правообладатель и ответственное лицо: [ФИО / официальное наименование]. Контакт для обращений: [электронная почта]. Укажите применимое законодательство, основания обработки, сроки и реквизиты до размещения на выбранной площадке. Если игра размещается на собственном сайте, отдельно укажите условия хостинга и обработку серверных журналов. Этот текст описывает поставляемую версию, не заменяет политику площадки и не подтверждает юридическое соответствие.\n\n## Русский\n\n1. Игра не требует отдельной регистрации и не запрашивает у игрока имя, телефон, электронную почту, точное местоположение, файлы, микрофон или камеру. Код не содержит встроенной внешней аналитики, сторонних рекламных сетей и собственного сервера разработчика. Вне Яндекс Игр игра работает без SDK; при размещении на сайте браузер обращается к хосту за файлами игры.\n2. Локально в браузере (localStorage) сохраняются прогресс: уровень, игровые ресурсы, улучшения, статистика, настройки звука, языка и эффектов, активный бой, время последнего ежедневного бонуса, ревизия и резервные копии. Дополнительно до 300 последних технических игровых событий (например, начало уровня, победа, применение магии, рекламное вознаграждение) с отметками времени хранятся только в локальном браузере. В PWA браузер может кешировать файлы игры. Эти данные предназначены для восстановления прогресса, настроек и локальной диагностики. Они сохраняются до сброса/перезаписи или удаления данных сайта; конфликтная копия может оставаться до очистки данных сайта. Сброс прогресса внутри игры создаёт новое состояние, но не удаляет все резервные записи или кеш браузера.\n3. При запуске через Яндекс Игры встроенный SDK по правилам платформы получает данные игрока, сохраняет прогресс в облако, использует время платформы и отправляет очки испытания в лидерборд. Игра получает публичное отображаемое имя и очки участников лидерборда только для показа списка; эти имена не записываются в собственные сохранения игры. Рекламные запросы и показ рекламы выполняются SDK Яндекса. Обработка платформой идентификаторов, рекламных данных, аккаунта, сетевых и технических данных регулируется её документами: https://yandex.ru/legal/confidential/ и https://yandex.ru/legal/games_termsofuse/ . Игра не определяет сроки хранения данных на стороне платформы. Для запросов относительно аккаунта и платформенных данных используйте средства управления аккаунтом и поддержки Яндекса. Не заявляется, что платформа не обрабатывает персональные данные.\n4. Цель обработки игровых данных — предоставить игру, сохранить прогресс, показать рейтинг, обеспечить рекламные награды и техническую диагностику. Для автономной сборки сетевых отправок игрового прогресса разработчику не предусмотрено. Если владелец сайта добавит аналитику, иные сервисы или сбор данных, он обязан обновить политику и выполнить применимые требования до включения этих функций.\n5. Вы можете изменить настройки, сбросить игровой прогресс или удалить данные сайта через настройки браузера. Сброс при активном SDK синхронизирует новое игровое состояние по возможности; он не является запросом на полное удаление данных из систем платформы. Для реализации прав на доступ, исправление, удаление и иных применимых прав обращайтесь по контакту правообладателя и/или к платформе по соответствующим данным. Права по обязательному законодательству сохраняются.\n6. Политика может уточняться при изменении функций и правил площадки. Обновлённая редакция должна быть доступна до соответствующего изменения обработки.\n\n## English\n\n**Draft: complete the controller's identity, contact, applicable legal basis, jurisdiction-specific disclosures and hosting information before publication.** This notice describes the supplied game, not the platform's independent processing.\n\nThe game does not require separate registration or request the player's name, email, phone, precise location, files, microphone or camera. No developer analytics endpoint, independent ad network or developer server is included. When hosted, the browser requests game files from the host.\n\nLocal browser storage keeps progress, resources, upgrades, statistics, language/audio/effects settings, active run, daily bonus timestamp, revision and backups. Up to 300 timestamped game events remain locally for diagnostic use. The standalone PWA may cache its own files. Local data persists until overwritten or site data is cleared; the in-game reset does not clear all backup copies, browser cache or diagnostic history. A conflict archive may persist until site data is cleared.\n\nOn Yandex Games the platform SDK retrieves/saves game progress, provides time, submits trial scores and displays the public names and scores provided by the leaderboard. Leaderboard names are not persisted by the game. Advertising is handled by the platform SDK. Platform account, identifiers, network/technical data and advertising processing are governed by https://yandex.ru/legal/confidential/ and https://yandex.ru/legal/games_termsofuse/ . Platform retention is controlled by the platform. This game does not transmit progress to a separate developer endpoint.\n\nData is used to provide gameplay, restore progress and preferences, display rankings, provide ad rewards and enable local diagnostics. Users can reset progress and clear site storage, and contact the rights holder or platform as applicable about their statutory rights. Resetting progress does not request deletion of all platform data. If a host introduces analytics or other data processing, the operator must update this notice and fulfill applicable obligations before enabling it. This notice does not limit mandatory statutory rights.\n",
  "notices": "# Уведомления о сторонних компонентах / Third-party notices\n\nОбласть проверки: исходный ZIP и Yandex ZIP Abyss Bastion 1.0.4, 12.12.2026.\n\n## Компоненты, используемые при запуске\n\n- Yandex Games SDK — предоставляется платформой по `/sdk.js`. Сам файл SDK не включён в архив. Использование по условиям платформы и официальной документации; права на SDK не передаются лицензией игры. https://yandex.ru/legal/licensegames/ru/ ; https://yandex.ru/dev/games/doc/ru/sdk/sdk-about\n- Web APIs (Canvas 2D, Web Audio, Storage, DOM, Service Worker) — функции среды выполнения браузера. Реализация браузера не распространяется с игрой.\n- System UI и sans-serif, стандартные Unicode-символы, (ромбы, звёзды и другие текстовые знаки): визуализация шрифтами, установленными в устройстве. Файлы шрифтов в поставке отсутствуют; права на сами шрифты остаются у их правообладателей. Скриншоты интерфейса могут содержать отрисованные системные глифы. Не извлекать эти глифы и не продавать как собственный набор иконок.\n\n## Инструменты сборки и тестирования (не включены в игру)\n\n- esbuild — MIT; необязательный динамический импорт в `tools/build.mjs`; в проверенной сборке отсутствует минификация. https://github.com/evanw/esbuild/blob/main/LICENSE.md\n- Pillow — HPND, внешний инструмент обработки собственных иконок, не поставляется с игрой: https://github.com/python-pillow/Pillow/blob/main/LICENSE\n- Playwright — Apache-2.0; импортируется Python-скриптами тестов и генерации обложки, код пакета не включён. https://github.com/microsoft/playwright/blob/main/LICENSE\n- Chromium — браузер с собственными и сторонними лицензиями; используется внешним инструментом, не поставляется с игрой. https://www.chromium.org/\n- Node.js и Python — внешние среды разработки, их дистрибутивы не входят в ZIP.\n\nПри включении копий стороннего кода, библиотек, шрифтов или иных материалов обновить этот реестр, записать точную версию, источник, правообладателя, лицензию и выполнить все применимые условия, включая сохранение обязательных уведомлений. Не распространять настоящий текст как лицензию на чужие компоненты.\n\n## Материалы, созданные для проекта\n\nГрафика формируется в `src/render.js`, звук — в `src/audio.js`, уровни и параметры — в `src/content.js`. Иконка и обложка заново созданы генератором `tools/store-art.py` в версии 1.0.4 из собственных процедурных глифов. Производные иконки создаются Pillow, см. `tools/icons.py`. Сторонние растровые ресурсы, шрифты или аудиозаписи не включены. Исходный генератор промоматериалов находится в `tools/store-art.py`. Встроенные сторонние наборы спрайтов, звуков и шрифтов не обнаружены. История общения указывает на разработку с помощью ИИ; отдельная документальная проверка авторства и совпадений с чужими работами не проведена. Это уведомление не является сертификатом исключительных прав.\n"
};







function track(event, detail = null) { try {
    const key = 'dungeon-lord-events', arr = JSON.parse(localStorage.getItem(key) || '[]');
    arr.push({ event, detail, level: g?.level ?? null, at: Date.now() });
    localStorage.setItem(key, JSON.stringify(arr.slice(-300)));
}
catch { } }
const $ = s => document.querySelector(s), app = $('#app'), platform = new Platform(), audio = new AudioEngine();
let p, lang = 'ru', g = null, renderer = null, screen = 'campaign', difficulty = 'normal', selected = 'goblin', chosen = null, hover = null, speed = 1, paused = false, hidden = document.hidden, platformPaused = false, modal = false, toastTimer, saveAt = 0, last = 0, saveNotice = 0, resultCount = 0, reported = false, frameAt = 0, dirty = true, adLock = false, blurred = false, conflict = false, focusBefore = null, dialogClosable = true, hudAt = 0, shopTab = "monster", shopOpen = false;
const L = (ru, en) => lang === 'ru' ? ru : en, name = o => o[lang], desc = o => o[lang === 'ru' ? 'descRu' : 'descEn'];
const btn = (text, action, cls = '', disabled = false, extra = '') => `<button data-action="${action}" class="${cls}" ${disabled ? 'disabled' : ''} ${extra}>${text}</button>`;
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
function setLang() { lang = p.settings.lang === 'auto' ? (platform.lang().startsWith('ru') ? 'ru' : 'en') : p.settings.lang; document.documentElement.lang = lang; document.title = L('Оплот Бездны', 'Abyss Bastion'); }
function settingsAudio() { audio.sound = p.settings.sound; audio.music = p.settings.music; }
function save(cloud = false) { if (g) {
    g.selected = selected;
    p.run = ['prep', 'battle'].includes(g.phase) ? g.snapshot() : null;
} if (conflict)
    return; const previous = p.updated; p.updated = Math.max(platform.now(), p.updated + 1); p.revision++; const ok = saveLocal(p, undefined, previous); if (ok) {
    saveNotice = Date.now();
    const el = $('#save-status');
    if (el)
        el.textContent = L('✓ Сохранено', '✓ Saved');
} if (!ok) {
    const remote = loadLocal();
    if (remote.updated > previous) {
        conflict = true;
        platform.conflict = true;
        status();
        dialog(L('Открыта другая вкладка', 'Another tab is active'), `<p>${L('Перезагрузи игру для защиты прогресса.', 'Reload to protect progress.')}</p><button onclick="location.reload()">${L('Перезагрузить', 'Reload')}</button>`, false);
        return;
    }
    if (cloud)
        toast(L('Локальное сохранение недоступно', 'Local save unavailable'));
} if (cloud)
    platform.cloud(p); }
function toast(s) { document.querySelector('.toast')?.remove(); const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = s; document.body.append(el); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 2600); }
function status() { const active = !!g && screen === 'game' && ['prep', 'battle'].includes(g.phase) && !paused && !hidden && !blurred && !conflict && !platformPaused && !modal && !adLock; platform.gameplay(active); audio.muted = hidden || blurred || conflict || platformPaused || adLock || paused || modal; return active; }
function header() { return `<header class="header"><div class="brand"><div class="crest">◆</div><div><div class="eyebrow">Abyss Bastion · ${VERSION}</div><h1>${L('Оплот Бездны', 'Abyss Bastion')}</h1></div></div><div class="row"><span class="eyebrow">◆ ${p.gems}</span><small id="save-status" role="status">${Date.now() - saveNotice < 1800 ? L('✓ Сохранено', '✓ Saved') : ''}</small>${btn(p.settings.sound || p.settings.music ? '◖))' : '◖×', 'mute', '', '', `aria-label="${L('Звук', 'Sound')}"`)}${btn(L('Настройки', 'Settings'), 'settings')}${screen === 'game' ? btn(L('Карта', 'Map'), 'home') : ''}</div></header>`; }
function footer() { return `<div class="footer"><span>${L('Одиночная стратегия · сохранение прогресса автоматически', 'Single-player strategy · progress saved automatically')} · v${VERSION}</span> ${btn(L('Об игре и правах','About & legal'),'about','legal-link')}</div>`; }
function renderHome() {
    renderer = null;
    document.body.classList.remove('playing');
    screen = screen === 'game' ? 'campaign' : screen;
    let html = header() + `<section class="hero"><div><div class="eyebrow">${L('Защити свою цитадель', 'Defend your citadel')}</div><h2>${L('Герои идут за твоим сокровищем', 'Heroes are coming for your treasure')}</h2><p>${L('Нанимай монстров, строй комнаты и расставляй ловушки. Переживи 3–4 волны на каждом уровне и стань хозяином Бездны.', 'Recruit monsters, build rooms and place traps. Survive 3–4 waves per level and become lord of the Abyss.')}</p><div class="row">${btn(p.run ? L('Продолжить битву', 'Resume battle') : L('В бой', 'Play'), 'resume', 'primary')}${btn(L('Правила', 'How to play'), 'help')}${btn(L('Ежедневно: +2 ◆', 'Daily: +2 ◆'), 'daily', '', !dailyAvailable(p, platform.now()))}</div><p class="muted">${L('Личный рекорд', 'Personal best')}: ${p.best} · ${L('Побед', 'Wins')}: ${p.stats.wins}</p></div><svg class="hero-art" viewBox="0 0 460 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="aura"><stop stop-color="#b367ff" stop-opacity=".5"/><stop offset="1" stop-color="#4f307e" stop-opacity="0"/></radialGradient><linearGradient id="crystal" x2="1" y2="1"><stop stop-color="#eec4ff"/><stop offset=".48" stop-color="#a56aff"/><stop offset="1" stop-color="#582f9e"/></linearGradient><linearGradient id="stone" x2="0" y2="1"><stop stop-color="#4d456b"/><stop offset="1" stop-color="#191d33"/></linearGradient></defs><rect width="460" height="260" fill="url(#aura)"/><path d="M0 260V90L75 42 100 0H330L366 47 460 100V260Z" fill="#16182a" opacity=".55"/><path d="M22 260V125L95 62 141 24H325L367 70 440 123V260" fill="none" stroke="#8271b0" stroke-opacity=".22" stroke-width="12"/><g fill="none" stroke="#d5b5ff" stroke-opacity=".22"><ellipse cx="264" cy="122" rx="103" ry="102"/><ellipse cx="264" cy="122" rx="91" ry="91" stroke-dasharray="3 9"/><path d="M264 15v214M157 122h214" stroke-dasharray="3 10"/></g><g fill="url(#stone)" stroke="#777398" stroke-width="1"><path d="M90 260l39-103 41 21 5 82zM344 260l12-82 38-27 36 109z"/><path d="M174 260l25-56h130l28 56z"/><path d="M204 205l25-15h70l27 15-22 16h-77z"/></g><g stroke="#e9c2ff" stroke-width="1.5"><path d="M264 30l55 70-18 60-37 34-39-34-17-60z" fill="url(#crystal)"/><path d="M264 30l16 72-16 92-20-92z" fill="#e2b9ff"/><path d="M208 100l36 2 20 92-39-34z" fill="#8451cd"/><path d="M280 102l39-2-18 60-37 34z" fill="#6842b6"/><path d="M264 30l55 70-39 2z" fill="#b18bff"/></g><g fill="#d5b4ff"><circle cx="193" cy="60" r="2"/><circle cx="335" cy="84" r="3"/><circle cx="170" cy="142" r="2"/><circle cx="359" cy="134" r="2"/><circle cx="230" cy="21" r="2"/><circle cx="315" cy="33" r="1.5"/></g></svg><div class="hero-progress"><strong>${Object.keys(p.levels).length} / ${MAX_LEVEL}</strong><small>${L('Уровней пройдено', 'Levels completed')}</small><div class="progress"><span style="width:${100 * Object.keys(p.levels).length / MAX_LEVEL}%"></span></div></div></section><nav class="nav">${[['campaign', L('Кампания', 'Campaign')], ['perks', L('Исследования', 'Research')], ['ach', L('Достижения', 'Achievements')], ['stats', L('Статистика', 'Stats')], ['leaders', L('Рейтинг', 'Ranking')]].map(([id, t]) => btn(t, 'tab:' + id, screen === id ? 'active' : '')).join('')}</nav>`;
    if (screen === 'campaign') {
        html += `<div class="row spread campaign-toolbar" style="margin-bottom:10px"><div class="row"><small>${L('Сложность', 'Difficulty')}</small><select id="difficulty" aria-label="${L('Сложность', 'Difficulty')}">${Object.keys(DIFF).map(k => `<option value="${k}" ${k === difficulty ? 'selected' : ''}>${name(DIFF[k])}</option>`).join('')}</select></div>${btn(L('Испытание: 30 волн', 'Trial: 30 waves'), 'endless', '', unlocked(p) < 9 || !!p.run)}<small>${L('Испытание открывается после 8 уровней', 'Trial unlocks after level 8')}</small></div><div class="chapters">${biomes.map((b, i) => `<section class="panel chapter" style="--accent:${b[5]}"><div class="eyebrow">${L('Глава', 'Chapter')} ${i + 1}</div><h2>${b[lang === 'ru' ? 1 : 2]}</h2><svg class="chapter-mark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="var(--accent)" stroke-opacity=".22"/><circle cx="32" cy="32" r="23" fill="none" stroke="var(--accent)" stroke-dasharray="2 5" stroke-opacity=".6"/><path d="${['M18 45V28l14-15 14 15v17H36V32h-8v13Z', 'M12 32Q32 5 52 32H37v14H27V32Z', 'M32 10l10 19-4 5 7-5 5 12-10 13H24L14 41l10-17 1 10Z', 'M32 8l17 20-6 17-11 11-11-11-6-17Z'][i]}" fill="var(--accent)" fill-opacity=".25" stroke="var(--accent)" stroke-width="1.7"/></svg><div class="levels">${Array.from({ length: 6 }, (_, j) => { const n = i * 6 + j + 1, s = p.levels[n] || 0; return btn(`<b>${n}</b><span class="stars">${s ? '★'.repeat(s) + '☆'.repeat(3 - s) : n % 6 === 0 ? '◆' : '···'}</span>`, 'level:' + n, 'level' + (s ? ' completed' : n === unlocked(p) ? ' current' : ''), n > unlocked(p) || !!p.run, `aria-label="${L('Уровень', 'Level')} ${n}" title="${L('Рекорд на выбранной сложности', 'Best on selected difficulty')}: ${p.records[difficulty + ':' + n] || 0}"`); }).join('')}</div><div class="progress"><span style="width:${100 * Array.from({ length: 6 }, (_, j) => p.levels[i * 6 + j + 1]).filter(Boolean).length / 6}%"></span></div></section>`).join('')}</div>`;
    }
    if (screen === 'perks')
        html += `<div class="statsgrid">${Object.entries(PERKS).map(([id, a]) => `<div class="statbox"><h3>${name(a)} · ${p.perks[id]}/5</h3><small>${desc(a)}</small>${btn(p.perks[id] === 5 ? L('Максимум', 'Max rank') : `◆ ${perkCost(p, id)}`, 'perk:' + id, '', p.perks[id] >= 5 || p.gems < perkCost(p, id) || !!p.run)}</div>`).join('')}</div><p class="muted compact">${L('Исследования доступны между сражениями.', 'Research is available between battles.')}</p>`;
    if (screen === 'ach')
        html += `<div class="statsgrid">${Object.entries(ACH).map(([id, a]) => `<div class="statbox"><h3>${name(a)}</h3><strong>${Math.min(p.stats[a.key], a.goal)} / ${a.goal}</strong>${id === 'builder' ? `<small>${L('Постройки, сохранившиеся к победе', 'Buildings remaining at victory')}</small>` : ''}${btn(p.claimed.includes(id) ? L('Получено', 'Claimed') : L('Забрать 3 кристалла', 'Claim 3 gems'), 'claim:' + id, '', p.claimed.includes(id) || p.stats[a.key] < a.goal)}</div>`).join('')}</div>`;
    if (screen === 'stats')
        html += `<div class="statsgrid">${[[L('Победы', 'Wins'), p.stats.wins], [L('Герои побеждены', 'Heroes defeated'), p.stats.kills], [L('Построено', 'Buildings placed'), p.stats.built], [L('Чемпионы', 'Champions defeated'), p.stats.bosses], [L('Уровни', 'Levels'), p.stats.completed], [L('Рекорд кампании', 'Campaign best'), p.campaignBest], [L('Рекорд испытания', 'Trial best'), p.trialBest], [L('Поражения', 'Losses'), p.stats.losses], [L('Заклинания', 'Spells'), p.stats.spells], [L('Время боя, с', 'Combat time, s'), p.stats.time]].map(([k, v]) => `<div class="statbox"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`;
    if (screen === 'stats')
        html += `<section class="panel"><h3>${L('По сложностям', 'By difficulty')}</h3>${Object.entries(DIFF).map(([id, a]) => `<p>${name(a)}: ${p.difficultyStats[id]?.wins || 0} ${L('побед', 'wins')} · ${p.difficultyStats[id]?.losses || 0} ${L('поражений', 'losses')}</p>`).join('')}</section>`;
    if (screen === 'leaders')
        html += `<section class="panel"><h2>${L('Лучший счёт', 'Best score')}: ${p.trialBest} · ${L('Испытание', 'Trial')}</h2><p class="muted" id="leaderstatus">${L('Локальный рекорд.', 'Local record.')}</p><div id="leaderlist"></div>${btn(L('Обновить', 'Refresh'), 'refresh')}</section>`;
    app.innerHTML = html + footer();
    window.scrollTo(0, 0);
    if (screen === 'leaders')
        loadLeaders();
    status();
}
async function loadLeaders() { const target = $('#leaderlist'); if (!target)
    return; const entries = await platform.leaders(); if (target !== $('#leaderlist'))
    return; for (const e of entries) {
    const d = document.createElement('div');
    d.className = 'leaderline';
    const left = document.createElement('span'), right = document.createElement('b');
    left.textContent = `${e.rank}. ${e.player?.publicName || L('Игрок', 'Player')}`;
    right.textContent = String(e.score);
    d.append(left, right);
    target.append(d);
} if (entries.length)
    $('#leaderstatus').textContent = L('Глобальная таблица', 'Global ranking'); }
function renderGame() { screen = 'game'; document.body.classList.add('playing'); const b = biomes[Math.floor((g.level - 1) / 6)]; app.innerHTML = header() + `<div class="gamegrid"><section class="panel battlepanel"><div class="row spread"><div><div class="eyebrow">${g.endless ? L('Испытание', 'Trial') : L('Уровень', 'Level') + ' ' + g.level} · ${name(DIFF[g.diff])}</div><h2>${b[lang === 'ru' ? 1 : 2]}</h2></div><div class="row">${btn('Ⅱ', 'pause', '', '', `aria-label="${L('Пауза', 'Pause')}" id="pause"`)}${btn('1×', 'speed', '', '', `id="speed"`)}</div></div><div class="hud"><div><small>${L('Золото', 'Gold')}</small><b class="gold" id="gold"></b><small id="income"></small></div><div><small>${L('Сердце', 'Heart')}</small><b class="hp" id="hp"></b><div class="meter" style="--meter:#f38ca5"><i id="hp-meter"></i></div></div><div><small>${L('Мана', 'Mana')}</small><b class="mana" id="mana"></b><div class="meter"><i id="mana-meter"></i></div></div><div><small>${L('Волна', 'Wave')}</small><b id="wave"></b><div class="meter" style="--meter:#75cbbb"><i id="wave-meter"></i></div></div></div><div class="canvaswrap"><div id="pause-overlay" class="pause-overlay" hidden>${L('Пауза', 'Paused')}</div><canvas id="board" aria-label="${L('Карта подземелья', 'Dungeon map')}" tabindex="0"></canvas></div><div class="legend"><span>${L('Вход', 'Entrance')}</span><span>${L('Сердце', 'Heart')}</span><span>${L('Камеры — монстры и комнаты', 'Cells — monsters and rooms')}</span></div><div class="hint" id="hint"></div><div class="selected-summary" id="selected-summary"></div><div class="wave-preview" id="wave-preview"></div><div class="controls">${btn(L('Начать волну', 'Start wave'), 'start', 'primary', false, 'id="start"')}${btn(L('Починка · ', 'Repair · ') + REPAIR_COST, 'repair', '', false, 'id="repair"')}${btn(L('Улучшить', 'Upgrade'), 'upgrade', '', false, 'id="upgrade"')}${btn(L('Продать', 'Sell'), 'sell', '', false, 'id="sell"')}${btn(L('Отмена', 'Undo'), 'undo', '', false, 'id="undo"')}${btn(L('Цель', 'Target'), 'priority', '', false, 'id="priority"')}</div><div class="battle-spells"><h3>${L('Заклинания', 'Spells')}</h3><div class="spellbar">${btn(L('Метеор · 45', 'Meteor · 45'), 'spell:meteor', '', false, `id="meteor" title="${L('Магический урон всем живым героям: 65 + 3 за уровень','Magic damage to all living heroes: 65 + 3 per level')}"`)}${btn(L('Лёд · 25', 'Freeze · 25'), 'spell:freeze', '', false, `id="freeze" title="${L('Замедление на 5 с, вор сопротивляется','Slow for 5 s; rogues resist')}"`)}${btn(L('Лечение · 35', 'Heal · 35'), 'spell:heal', '', false, `id="heal" title="${L('Восстановить до 32 HP сердца','Restore up to 32 heart HP')}"`)}</div></div></section><button class="mobile-arsenal" data-action="shop-toggle">${L('Арсенал', 'Arsenal')} ▴</button><aside class="panel shop ${shopOpen ? 'open' : ''}"><div class="shop-tabs">${[['monster', L('Монстры', 'Monsters')], ['trap', L('Ловушки', 'Traps')], ['room', L('Комнаты', 'Rooms')]].map(([k, t]) => btn(t, 'shop-tab:' + k, k === shopTab ? 'active' : '')).join('')}</div><h3 class="shop-title">${L('Арсенал подземелья', 'Dungeon arsenal')}</h3>${[['monster', L('Монстры', 'Monsters')], ['trap', L('Ловушки', 'Traps')], ['room', L('Комнаты', 'Rooms')]].map(([kind, label]) => `<div class="shop-section" data-kind="${kind}"><h3>${label}</h3><div class="shopgrid">${Object.values(ITEMS).filter(a => a.kind === kind).map(a => btn(`<canvas width="64" height="64" data-glyph="${a.id}"></canvas><span class="itemname">${name(a)}<br><small>${a.unlock > g.level ? L('Ур. ', 'Lv. ') + a.unlock : '● ' + a.cost}</small></span>`, 'item:' + a.id, 'item', false, `data-item="${a.id}"`)).join('')}</div></div>`).join('')}<div class="iteminfo" id="iteminfo"></div><small>${L('Постройки доступны между волнами. Магия — во время боя.', 'Build between waves. Cast spells during battle.')}</small></aside></div>` + footer(); window.scrollTo(0, 0); renderer = new Renderer($('#board')); applyShop(); for (const c of document.querySelectorAll('[data-glyph]')) {
    const a = ITEMS[c.dataset.glyph];
    glyph(c.getContext('2d'), a.id, 32, 32, 49, a.color);
} const board = $('#board'); function cell(e) { const r = board.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * W), Math.floor((e.clientY - r.top) / r.height * H)]; } board.addEventListener('contextmenu', e => e.preventDefault()); board.addEventListener('pointermove', e => { hover = cell(e); const b = g.buildings.find(b => b.x === hover[0] && b.y === hover[1]); board.title = b ? `${name(ITEMS[b.id])} · ${L('Ранг', 'Rank')} ${b.rank} · ${ITEMS[b.id].damage ? Math.round(ITEMS[b.id].damage * [1, 1.8, 2.8][b.rank - 1]) + ' / ' + ITEMS[b.id].interval + 's' : desc(ITEMS[b.id])}` : ''; }); board.addEventListener('pointerleave', () => hover = null); board.addEventListener('pointerup', e => { if (e.button !== 0 || paused || modal || adLock || platformPaused || hidden)
    return; const [x, y] = cell(e); place(x, y); }); let cursor = [0, 0]; board.addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) {
    e.preventDefault();
    if (e.key === 'Enter') {
        place(...cursor);
        return;
    }
    cursor = [Math.max(0, Math.min(W - 1, cursor[0] + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0))), Math.max(0, Math.min(H - 1, cursor[1] + (e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0)))];
    hover = cursor;
} }); updateHUD(); status(); if (['won', 'lost'].includes(g.phase))
    showResult(); }
function applyShop() { const el = $('.shop'); if (!el)
    return; el.classList.toggle('open', shopOpen); el.dataset.tab = shopTab; for (const b of el.querySelectorAll('.shop-tabs button'))
    b.classList.toggle('active', b.dataset.action === 'shop-tab:' + shopTab); }
function place(x, y) { if (paused || modal || adLock || platformPaused || hidden || blurred || conflict)
    return; chosen = g.buildings.find(b => b.x === x && b.y === y) || null; if (chosen) {
    updateHUD();
    return;
} if (g.phase !== 'prep')
    return; if (g.build(selected, x, y)) {
    audio.fx('build');
    save();
}
else {
    hover = [x, y];
    const a = ITEMS[selected], on = g.pathSet.has(`${x},${y}`);
    toast(g.gold < a.cost ? L('Недостаточно золота', 'Not enough gold') : a.unlock > g.level ? L('Постройка ещё закрыта', 'Building locked') : (a.kind === 'trap') !== on ? L('Ловушки — в коридоре, остальные — вне его', 'Traps on corridors, other buildings off them') : L('Клетка недоступна', 'Tile unavailable'));
} updateHUD(); }
function updateHUD() { if (!g || screen !== 'game')
    return; const text = (id, v) => { const e = $('#' + id); if (e && e.textContent !== String(v))
    e.textContent = v; }; text('gold', g.gold); text('income', '+' + (g.buildings.filter(b => b.id === 'mine').reduce((n, b) => n + 14 * b.rank, 0) / 3).toFixed(1) + ' /s'); text('hp', Math.ceil(g.hp) + '/' + g.maxHp); text('mana', Math.floor(g.mana)); text('wave', g.wave + '/' + (g.waveLimit)); for (const [id, value] of [['hp-meter', g.hp / g.maxHp], ['mana-meter', g.mana / g.maxMana], ['wave-meter', g.wave / (g.waveLimit)]]) {
    const e = $('#' + id);
    const w = Math.max(0, Math.min(100, (Number.isFinite(value) ? value : 0) * 100)) + '%';
    if (e && e.style.width !== w)
        e.style.width = w;
} text('speed', speed + '×'); text('pause', paused ? '▶' : 'Ⅱ'); $('#pause-overlay').hidden = !paused; text('start', g.phase === 'battle' ? L('В бою', 'Battle in progress') : L('Начать волну', 'Start wave')); const prep = g.phase === 'prep' && !paused && !adLock && !platformPaused && !hidden && !blurred && !modal && !conflict; $('#start').disabled = !prep; $('#repair').disabled = !prep || g.gold < REPAIR_COST || g.hp === g.maxHp; $('#upgrade').disabled = !prep || !chosen || chosen.rank >= 3 || g.gold < g.upgradeCost(chosen); $('#sell').disabled = !prep || !chosen; $('#undo').disabled = !prep || !g.undoBuild; $('#priority').disabled = !prep || !chosen || !ITEMS[chosen.id].damage; text('priority', chosen ? ({ first: L('Передний', 'First'), near: L('Ближайший', 'Nearest'), strong: L('Сильный', 'Strongest') }[chosen.priority || 'first']) : L('Цель', 'Target')); text('upgrade', chosen && chosen.rank < 3 ? L('Улучшить · ', 'Upgrade · ') + g.upgradeCost(chosen) : L('Улучшить', 'Upgrade')); text('sell', chosen ? L('Продать · ', 'Sell · ') + Math.floor(chosen.spent * .65) : L('Продать', 'Sell')); for (const el of document.querySelectorAll('[data-item]')) {
    const a = ITEMS[el.dataset.item];
    el.disabled = !prep || g.level < a.unlock;
    el.classList.toggle('active', !chosen && selected === a.id);
    el.classList.toggle('unaffordable', g.gold < a.cost && a.unlock <= g.level);
} for (const [id, cost] of [['meteor', 45], ['freeze', 25], ['heal', 35]])
    $('#' + id).disabled = g.phase !== 'battle' || paused || adLock || platformPaused || hidden || blurred || modal || conflict || g.spellCd > 0 || g.mana < cost || (id === 'heal' ? g.hp === g.maxHp : !g.enemies.length); for (const [id, cost, ru, en] of [['meteor', 45, 'Метеор', 'Meteor'], ['freeze', 25, 'Лёд', 'Freeze'], ['heal', 35, 'Лечение', 'Heal']])
    text(id, L(ru, en) + ' · ' + cost + (g.spellCd > 0 ? ' · ' + g.spellCd.toFixed(1) + L(' с', ' s') : '')); const counts = {}; if (g.phase === 'prep')
    for (const id of wavePlan(g.level, g.wave, g.endless))
        counts[id] = (counts[id] || 0) + 1; const preview = $('#wave-preview'), previewKey = g.phase === 'prep' ? lang + ':' + JSON.stringify(counts) : ''; if (preview && preview.dataset.key !== previewKey) {
    preview.dataset.key = previewKey;
    preview.innerHTML = previewKey ? `<span>${L('Следующая волна:', 'Next wave:')}</span>` + Object.entries(counts).map(([id, n]) => `<span class="wave-enemy"><canvas width="64" height="64" data-enemy="${id}" aria-hidden="true"></canvas>${name(ENEMIES[id])} ×${n}<small title="${L('HP / броня / скорость с учётом сложности', 'HP / armor / difficulty-adjusted speed')}"> ${Math.round(ENEMIES[id].hp * (1 + (g.level - 1) * .067 + (g.wave - 1) * (g.endless ? .09 : .14)) * DIFF[g.diff].hp)}HP · ${Math.round(ENEMIES[id].armor * 100)}% · ${(ENEMIES[id].speed * DIFF[g.diff].speed).toFixed(2)}</small></span>`).join('') : '';
    for (const c of preview.querySelectorAll('canvas'))
        glyph(c.getContext('2d'), c.dataset.enemy, 32, 32, 43, ENEMIES[c.dataset.enemy].color, true);
} const a = ITEMS[chosen?.id || selected]; const rank = chosen?.rank || 1, boost = chosen ? Math.min(2.2, 1 + g.buildings.filter(f => f.id === 'forge' && Math.hypot(f.x - chosen.x, f.y - chosen.y) <= 2.6).reduce((n, f) => n + .13 * f.rank, 0)) : 1, dmg = a.damage * [1, 1.8, 2.8][rank - 1] * (1 + .08 * p.perks.power) * boost; text('iteminfo', `${name(a)}${chosen ? ' · ' + L('Ранг', 'Rank') + ' ' + rank + '/3' : ''} — ${desc(a)}${a.damage ? ' · ' + L('Урон', 'Damage') + ' ' + dmg.toFixed(1) + ' · DPS ' + (dmg / a.interval).toFixed(1) + ' · ' + L('Радиус', 'Range') + ' ' + a.range + ' · ' + L('Интервал', 'Interval') + ' ' + a.interval + 's' + (rank < 3 ? ' → ' + (a.damage * [1, 1.8, 2.8][rank] * (1 + .08 * p.perks.power) * boost).toFixed(1) : '') + ' · ' + L('Кузница', 'Forge') + ' +' + Math.round((boost - 1) * 100) + '%' : a.id === 'mine' ? ' · ' + (14 * rank / 3).toFixed(1) + ' /s' : ''}`); const future = Object.values(ITEMS).find(a => a.unlock > g.level); text('selected-summary', name(a) + ' · ' + (chosen ? L('Ранг', 'Rank') + ' ' + rank : '● ' + a.cost) + (a.damage ? ' · DPS ' + (dmg / a.interval).toFixed(1) : '') + (future ? ' · ' + L('Далее', 'Next') + ': ' + name(future) + ' (' + future.unlock + ')' : '')); text('hint', paused ? L('Пауза', 'Paused') : g.phase === 'prep' ? chosen ? L('Выбрана постройка. Улучши или продай её.', 'Building selected. Upgrade or sell it.') : ITEMS[selected].kind === 'trap' ? L('Нажми на свободную клетку коридора.', 'Tap an empty corridor tile.') : L('Нажми на свободную клетку вне коридора.', 'Tap an empty tile off the corridor.') : L('Защити сердце! Используй заклинания. Врагов: ', 'Defend the heart! Cast spells. Enemies: ') + (g.queue.length + g.enemies.length) + ' · ' + L('Убито за волну', 'Wave kills') + ': ' + g.waveKills + (chosen && g.phase === 'battle' ? ' · ' + name(ITEMS[chosen.id]) + ' ' + chosen.rank : '')); }
function dialog(title, html, closable = true) { closeDialog(false); focusBefore = document.activeElement; modal = true; dialogClosable = closable; app.inert = true; const el = document.createElement('div'); el.className = 'dialogback'; el.innerHTML = `<section class="dialog" role="dialog" aria-modal="true"><h2>${title}</h2>${html}${closable ? `<div class="row">${btn(L('Закрыть', 'Close'), 'close')}</div>` : ''}</section>`; document.body.append(el); el.querySelector('button')?.focus(); status(); }
function closeDialog(resume = true) { document.querySelector('.dialogback')?.remove(); modal = false; app.inert = false; if (resume) {
    focusBefore?.focus?.();
    status();
} }
function showResult() { if (conflict)
    return; save(true); if (conflict)
    return; const win = g.phase === 'won', stars = g.endless ? '' : g.stars; dialog(win ? L('Сокровище спасено!', 'Treasure saved!') : L('Сердце разрушено', 'Heart destroyed'), `<div class="result"><p class="stars" style="font-size:25px">${win ? (g.endless ? '◆' : '★'.repeat(stars)) : '◇'}</p><p>${L('Счёт', 'Score')}: ${g.finalScore} (${L('базовый', 'base')} ${g.score}) · ${L('Побеждено', 'Defeated')}: ${g.kills}</p><p>${L('Время боя', 'Combat time')}: ${Math.floor(g.elapsed / 60)}:${String(Math.floor(g.elapsed % 60)).padStart(2, '0')} · ${L('Прорвались', 'Escaped')}: ${g.escaped}</p><p>◆ +${g.reward} ${L('кристаллов', 'gems')}</p><div class="row" style="justify-content:center">${win && !g.bonus && platform.ads ? btn(L('×2 за рекламу', '×2 with ad'), 'bonus') : ''}${win && !g.endless && g.level < MAX_LEVEL ? btn(L('Следующий уровень', 'Next level'), 'next', 'primary') : ''}${btn(L('Повторить', 'Retry'), 'retry', win ? '' : 'primary')}${btn(L('Карта', 'Map'), 'result-home')}${btn(L('Настройки', 'Settings'), 'settings')}${btn(L('Статистика', 'Stats'), 'result-stats')}</div>${win && g.level === MAX_LEVEL && !g.endless ? `<p>${L('Кампания завершена. Ты — хозяин Бездны!', 'Campaign complete. You are the lord of the Abyss!')}</p>` : ''}</div>`, false); }
function startLevel(n, endless = false, diff = difficulty) { closeDialog(false); shopOpen = false; shopTab = "monster"; g = new Game(p, n, diff, endless); reported = false; track('level_start'); chosen = null; selected = 'goblin'; hover = null; paused = false; speed = 1; save(true); renderGame(); }
function exitRun() { g = null; p.run = null; chosen = null; closeDialog(false); screen = 'campaign'; save(true); renderHome(); }
function resume() { if (p.run) {
    try {
        g = restore(p.run, p);
        selected = g.selected;
        reported = false;
        chosen = null;
        hover = null;
        paused = false;
        speed = 1;
        renderGame();
    }
    catch {
        p.run = null;
        startLevel(unlocked(p));
    }
}
else
    startLevel(unlocked(p)); }
function about() { dialog(L('Об игре и правах','About & legal'), `<p><b>${L('Оплот Бездны','Abyss Bastion')} · ${VERSION}</b></p><p>© 2026 ${L('Все права на принадлежащие правообладателю материалы защищены.','All rights in rights-holder-owned materials reserved.')}</p><p>${L('Процедурная графика и синтез звука созданы для проекта. Код и ресурсы не распространяются по открытой лицензии. Условия сторонних компонентов и площадки действуют отдельно.','Procedural art and synthesized audio were created for this project. The code and assets are not open source. Third-party and platform terms apply separately.')}</p><p>${L('Прогресс, настройки и последние 300 игровых событий хранятся в браузере. На Яндекс Играх прогресс и очки испытания передаются через SDK. Реклама обслуживается площадкой. Игра не запрашивает имя, почту или геолокацию у игрока; рейтинг показывает публичные имена, предоставленные площадкой.','Progress, settings and the latest 300 game events are stored in the browser. On Yandex Games progress and trial scores are sent through the SDK. Ads are served by the platform. The game does not request your name, email or location; ranking displays platform-provided public names.')}</p><p>${L('Полные условия и политика включены в проект: LICENSE.txt, EULA.txt, PRIVACY_POLICY.md, THIRD_PARTY_NOTICES.md.','Full terms and policy are included in the project: LICENSE.txt, EULA.txt, PRIVACY_POLICY.md, THIRD_PARTY_NOTICES.md.')}</p><div class="row legal-actions">${btn(L('Лицензия','License'),'legal:license')}${btn('EULA','legal:eula')}${btn(L('Конфиденциальность','Privacy'),'legal:privacy')}${btn(L('Сторонние компоненты','Third-party notices'),'legal:notices')}</div>`); }
function settings() { dialog(L('Настройки', 'Settings'), `<div class="settings"><label>${L('Звуки', 'Sound')}<input type="checkbox" id="sound" ${p.settings.sound ? 'checked' : ''}></label><label>${L('Музыка', 'Music')}<input type="checkbox" id="music" ${p.settings.music ? 'checked' : ''}></label><label>${L('Язык', 'Language')}<select id="lang"><option value="auto" ${p.settings.lang === 'auto' ? 'selected' : ''}>Auto</option><option value="ru" ${p.settings.lang === 'ru' ? 'selected' : ''}>Русский</option><option value="en" ${p.settings.lang === 'en' ? 'selected' : ''}>English</option></select></label><label>${L('Боевые эффекты','Battle effects')}<select id="effects"><option value="auto" ${p.settings.effects==='auto'?'selected':''}>${L('Авто','Auto')}</option><option value="full" ${p.settings.effects==='full'?'selected':''}>${L('Максимум','Full')}</option><option value="low" ${p.settings.effects==='low'?'selected':''}>${L('Минимум','Low')}</option></select></label></div><div class="row">${g && !g.settled ? btn(L('Отказаться от битвы', 'Abandon battle'), 'abandon') : ''}${btn(L('Сброс прогресса', 'Reset progress'), 'reset')}</div>`); }
function help() { dialog(L('Как играть', 'How to play'), `<div class="rules-diagram" aria-hidden="true"><span><span class="rule-icon rule-gate"></span> → <span class="rule-icon rule-trap"></span> → <span class="rule-icon rule-heart"></span></span><span><span class="rule-icon rule-guard"></span>　<span class="rule-icon rule-guard"></span></span></div><p>${L('1. Выбери монстра или комнату справа и нажми на клетку вне коридора. Ловушки ставятся на самом пути.', '1. Pick a monster or room and tap a cell off the corridor. Place traps on the path.')}</p><p>${L('2. Гоблины хороши на поворотах. Казна приносит золото в бою. Выбери постройку на карте для улучшения или продажи.', '2. Goblins excel at corners. Treasuries earn gold during battle. Select a building on the map to upgrade or sell it.')}</p><p>${L('3. Начни волну. Герои движутся от входа к сердцу. Используй метеор, заморозку и лечение. После 3–4 волн — победа.', '3. Start the wave. Heroes march from the entrance to the heart. Use meteor, freeze and heal. Win after 3–4 waves.')}</p><p>${L('Рыцари и паладины устойчивы к физическому урону; маги — к магии, воры — к замедлению. Паладины восстанавливают здоровье, чемпион ускоряется при низком HP и устойчив к оглушению.', 'Knights and paladins resist physical attacks; mages resist magic and rogues resist slowing. Paladins regenerate; champions enrage at low HP and resist stuns.')}</p><p>${L('4. Кристаллы трать на исследования между уровнями. На ПК: стрелки + Enter на карте, пробел — пауза.', '4. Spend gems on research between levels. Desktop: arrows + Enter on the map, Space to pause.')}</p>`); }
async function doAd(rewarded) { if (adLock)
    return false; adLock = true; status(); updateHUD(); try {
    const r = await platform.ad(rewarded);
    if (platform.adOpened)
        track('ad_shown');
    if (r)
        track('ad_reward');
    return r;
}
finally {
    adLock = false;
    status();
    updateHUD();
} }
async function action(a) { if (a === 'accept-remote' && conflict) {
    if (platform.acceptRemote())
        location.reload();
    else
        toast(L('Не удалось сохранить резервную копию', 'Could not archive local copy'));
    return;
} if (adLock || conflict)
    return; audio.unlock(); let [id, v] = a.split(':'); if (id === 'about') return about(); if (id === 'legal' && Object.hasOwn(LEGAL,v)) return dialog(L('Правовые документы','Legal documents'), `<pre class="legal-text">${esc(LEGAL[v])}</pre><div class="row">${btn(L('Назад','Back'),'about')}</div>`); if (id === 'settings')
    return settings(); if (id === 'help')
    return help(); if (id === 'close') {
    if (g?.settled)
        return showResult();
    return closeDialog();
} if (id === 'tutorial-done') {
    p.tutorialDone = true;
    save(true);
    closeDialog();
    return renderHome();
} if (id === 'daily') {
    if (daily(p, platform.now())) {
        save(true);
        renderHome();
        toast(L('+2 кристалла', '+2 gems'));
    }
    return;
} if (id === 'mute') {
    const on = p.settings.sound || p.settings.music;
    p.settings.sound = !on;
    p.settings.music = false;
    settingsAudio();
    save(true);
    if (g && !g.settled) {
        const el = document.querySelector('[data-action="mute"]');
        if (el)
            el.textContent = p.settings.sound || p.settings.music ? '◖))' : '◖×';
    }
    else if (g?.settled)
        showResult();
    else
        renderHome();
    return;
} if (id === 'result-stats')
    return dialog(L('Статистика', 'Stats'), `<p>${L('Победы', 'Wins')}: ${p.stats.wins} · ${L('Убийства', 'Kills')}: ${p.stats.kills} · ${L('Рекорд', 'Best')}: ${p.best}</p>`); if (id === 'tab') {
    screen = v;
    return renderHome();
} if (id === 'refresh') {
    return renderHome();
} if (id === 'resume')
    return resume(); if (id === 'level' && !p.run && +v <= unlocked(p))
    return startLevel(+v); if (id === 'endless' && !p.run && unlocked(p) >= 9)
    return startLevel(9, true); if (id === 'perk') {
    if (buyPerk(p, v)) {
        track('perk_bought', v);
        save(true);
        audio.fx('build');
        renderHome();
    }
    return;
} if (id === 'claim') {
    if (claim(p, v)) {
        save(true);
        renderHome();
    }
    return;
} if (id === 'reset')
    return dialog(L('Сбросить весь прогресс?', 'Reset all progress?'), `<p>${L('Это действие нельзя отменить.', 'This cannot be undone.')}</p>${btn(L('Да, сбросить', 'Yes, reset'), 'reset-confirm')}`); if (id === 'reset-confirm') {
    const u = p.updated, rev = p.revision;
    p = fresh();
    p.updated = u;
    p.revision = rev;
    setLang();
    settingsAudio();
    return exitRun();
} if (id === 'abandon')
    return dialog(L('Покинуть битву?', 'Abandon battle?'), `<p>${L('Текущий уровень не будет засчитан.', 'Current level will not count.')}</p>${btn(L('Покинуть', 'Abandon'), 'abandon-confirm')}`); if (id === 'abandon-confirm')
    return exitRun(); if (!g)
    return; if (id === 'shop-toggle') {
    shopOpen = !shopOpen;
    applyShop();
    return;
} if (id === 'shop-tab') {
    shopTab = v;
    applyShop();
    return;
} if (id === 'home') {
    save(true);
    g = null;
    chosen = null;
    paused = false;
    screen = 'campaign';
    return renderHome();
} if (id === 'result-home' || id === 'next' || id === 'retry') {
    const n = id === 'next' ? g.level + 1 : g.level, d = g.diff, e = g.endless;
    closeDialog(false);
    if (id !== 'retry' && ++resultCount % 3 === 0 && platform.ads && Date.now() - platform.lastAd >= 150000) {
        dialog(L('Перерыв', 'Break'), `<p>${L('Короткая рекламная пауза перед продолжением.', 'A short ad break before continuing.')}</p>${btn(L('Продолжить', 'Continue'), 'interstitial:' + id, 'primary')}${btn(L('Без рекламы', 'Skip ad'), 'skip-interstitial:' + id)}`, false);
        return;
    }
    if (id === 'result-home')
        return exitRun();
    return startLevel(n, id === 'retry' && e, d);
} if (id === 'interstitial' || id === 'skip-interstitial') {
    if (id === 'interstitial')
        await doAd(false);
    if (v === 'result-home')
        return exitRun();
    return startLevel(g.level + 1, false, g.diff);
} if (id === 'bonus') {
    if (g.bonus)
        return;
    const current = g;
    if (await doAd(true) && g === current && g.bonusReward()) {
        save(true);
        audio.fx('win');
    }
    return showResult();
} if (id === 'pause') {
    paused = !paused;
    status();
} if (['start', 'repair', 'upgrade', 'sell', 'undo', 'priority', 'spell', 'item'].includes(id) && (modal || paused || hidden || blurred || platformPaused))
    return; if (id === 'undo' && g.undo()) {
    chosen = null;
    save();
} if (id === 'priority' && g.phase === 'prep' && chosen && ITEMS[chosen.id].damage) {
    chosen.priority = ['first', 'near', 'strong'][(['first', 'near', 'strong'].indexOf(chosen.priority || 'first') + 1) % 3];
    save();
} if (id === 'speed')
    speed = speed === 3 ? 1 : speed + 1; if (id === 'item' && Object.hasOwn(ITEMS, v) && ITEMS[v].unlock <= g.level) {
    selected = v;
    chosen = null;
    shopOpen = false;
    applyShop();
    save();
} if (id === 'start' && !paused && !platformPaused && !hidden && g.start()) {
    audio.fx('start');
    save(true);
} if (id === 'repair' && g.repair()) {
    audio.fx('build');
    save();
} if (id === 'upgrade' && g.upgrade(chosen)) {
    const current = g, effect = g.effects.at(-1);
    setTimeout(() => { current.effects = current.effects.filter(e => e !== effect); }, 500);
    audio.fx('build');
    save();
} if (id === 'sell' && g.sell(chosen)) {
    chosen = null;
    save();
} if (id === 'spell' && !paused && !platformPaused && !hidden && g.spell(v)) {
    track('spell_cast', v);
    audio.fx(v);
    save();
} updateHUD(); }
document.addEventListener('click', e => { const el = e.target.closest('[data-action]'); if (el && !el.disabled && (!modal || el.closest('.dialogback')))
    action(el.dataset.action).catch(err => { if (globalThis.DL_DEV)
        console.error(err); toast(L('Действие недоступно', 'Action unavailable')); }); });
document.addEventListener('change', e => { const id = e.target.id; if (id === 'difficulty') {
    difficulty = e.target.value;
    renderHome();
}
else if (id === 'sound' || id === 'music') {
    p.settings[id] = e.target.checked;
    audio.unlock();
    settingsAudio();
    save(true);
}
else if (id === 'lang') {
    p.settings.lang = e.target.value;
    setLang();
    save(true);
    closeDialog(false);
    if (g) renderGame();
    else renderHome();
} else if (id === 'effects') {
    p.settings.effects = ['auto','full','low'].includes(e.target.value) ? e.target.value : 'auto';
    save(true);
} });
document.addEventListener('keydown', e => { if (e.key === 'Tab' && modal) {
    const nodes = [...document.querySelectorAll('.dialogback button:not(:disabled),.dialogback input,.dialogback select')];
    if (nodes.length && (e.shiftKey && document.activeElement === nodes[0] || !e.shiftKey && document.activeElement === nodes.at(-1))) {
        e.preventDefault();
        (e.shiftKey ? nodes.at(-1) : nodes[0]).focus();
    }
} if (e.code === 'Space' && screen === 'game' && !modal && !e.target.matches('button,input,select,canvas')) {
    e.preventDefault();
    action('pause');
} if (e.key === 'Escape' && modal && dialogClosable) {
    if (g?.settled)
        showResult();
    else
        closeDialog();
} });
document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (hidden && p)
    save(true); status(); });
window.addEventListener('blur', () => { blurred = true; if (p)
    save(true); status(); });
window.addEventListener('focus', () => { blurred = false; last = 0; status(); });
window.addEventListener('storage', e => { if (e.key === 'dungeon-lord-v1' && p) {
    const remote = loadLocal();
    if (remote.updated > p.updated) {
        conflict = true;
        platform.conflict = true;
        status();
        dialog(L('Открыта другая вкладка', 'Another tab is active'), `<p>${L('Чтобы не потерять прогресс, перезагрузи страницу.', 'Reload to avoid losing progress.')}</p><button onclick="location.reload()">${L('Перезагрузить', 'Reload')}</button>`, false);
    }
} });
platform.onSaveError = reason => { if (reason === 'conflict') {
    conflict = true;
    status();
    dialog(L('Конфликт сохранения', 'Save conflict'), `<p>${L('Облако изменилось на другом устройстве. Загрузи облачную копию; локальная будет сохранена отдельно.', 'Cloud progress changed on another device. Load cloud copy; the local copy will be archived.')}</p>${btn(L('Загрузить облачную копию', 'Load cloud copy'), 'accept-remote', 'primary')}`, false);
}
else if (reason === 'size') toast(L('Сохранение слишком велико для облака; локальная копия сохранена при наличии хранилища', 'Save too large for cloud; local copy kept if storage available'));
else
    toast(L('Облако недоступно, повторяем сохранение', 'Cloud unavailable; retrying save')); };
window.addEventListener('pagehide', () => { if (p)
    save(true); });
platform.onPause = () => { platformPaused = true; status(); };
platform.onResume = () => { platformPaused = false; status(); };
function loop(t) { const dt = last ? Math.max(0, Math.min(.25, (t - last) / 1000 || 0)) : 0; last = t; if (g && screen === 'game' && renderer) {
    if (status() && g.phase === 'battle') {
        const before = g.phase, escapedBefore=g.escaped;
        for (let i = 0; i < speed; i++)
            g.tick(dt);
        if(g.escaped>escapedBefore) audio.fx("breach");
        if (g.phase !== before) {
            chosen = null;
            save(true);
            if (g.phase === 'won' || g.phase === 'lost') {
                if (!reported) {
                    reported = true;
                    track(g.phase === 'won' ? 'level_win' : 'level_lose');
                    if (g.endless && g.level === 9)
                        platform.submit(p.trialBest);
                }
                audio.fx(g.phase === 'won' ? 'win' : 'lost');
                showResult();
            }
            updateHUD();
        }
        if (t - saveAt > 3500) {
            saveAt = t;
            save();
        }
    }
    if (g.phase === 'prep' && status()) g.effects = g.effects.filter(e=>(e.ttl-=dt)>0);
    if (t - frameAt > 33) {
        frameAt = t;
        renderer.quality(p.settings.effects);
        renderer.draw(g, selected, hover, g.elapsed, chosen);
        if (t - hudAt >= 100) {
            hudAt = t;
            updateHUD();
        }
    }
} if (Date.now() - saveNotice > 1800) {
    const el = $('#save-status');
    if (el && el.textContent)
        el.textContent = '';
} audio.update(); requestAnimationFrame(loop); }
(async () => { await platform.init(); p = await platform.load(); setLang(); settingsAudio(); renderHome(); platform.ready(); if (platform.player && p.updated > platform.cloudSeen)
    platform.cloud(p); if (!p.tutorialDone)
    dialog(L('Добро пожаловать!', 'Welcome!'), `<div class="rules-diagram"><span class="rule-icon rule-gate"></span> → <span class="rule-icon rule-trap"></span> → <span class="rule-icon rule-heart"></span></div><p>${L('1. Выбери монстра. 2. Поставь его вне коридора. 3. Начни волну и защищай сердце.', '1. Select a monster. 2. Place it off the corridor. 3. Start the wave and defend the heart.')}</p>${btn(L('Понятно, играть!', 'Got it, play!'), 'tutorial-done', 'primary')}`, false); requestAnimationFrame(loop); })();

})();