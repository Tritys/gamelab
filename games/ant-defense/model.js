import { ants, enemies, difficulties, levelInfo, research, W, H, routes, commonTypes, bossTypes, isBoss, rooms, abilities, challenges } from './data.js';
const num = (v, min, max, def = 0) => typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : def;
export function normalize(raw) { const s = raw && typeof raw === 'object' ? raw : {}; const stars = {}; for (const [k, v] of Object.entries(s.stars || {}))
    if (/^[0-3]:([1-9]|[1-4][0-9]|50)$/.test(k))
        stars[k] = num(v, 0, 3); return { version: 2, rankRules: 2, rankBest: s.rankRules === 2 ? num(s.rankBest, 0, 1e9) : 0, milestones: Array.isArray(s.milestones) ? [...new Set(s.milestones.filter((x) => [5, 10, 20, 30, 50].includes(x)))] : [], challengeClears: Object.fromEntries(Object.entries(s.challengeClears || {}).filter(([k, v]) => /^[0-2]:[0-3]:([1-9]|[1-4][0-9]|50)$/.test(k) && typeof v === 'number').map(([k, v]) => [k, num(v, 0, 3)])), chitin: num(s.chitin, 0, 1e9), nectar: num(s.nectar, 0, 1e9), rooms: rooms.map((r, i) => num(s.rooms?.[i], 0, 3)), stats: { kills: num(s.stats?.kills, 0, 1e9), bosses: num(s.stats?.bosses, 0, 1e9), losses: num(s.stats?.losses, 0, 1e9), waves: num(s.stats?.waves, 0, 1e9), challengeWins: num(s.stats?.challengeWins, 0, 1e9), placed: num(s.stats?.placed, 0, 1e9), upgraded: num(s.stats?.upgraded, 0, 1e9), perfect: num(s.stats?.perfect, 0, 1e9), noAds: num(s.stats?.noAds, 0, 1e9), diverse: num(s.stats?.diverse, 0, 1e9), hardWins: num(s.stats?.hardWins, 0, 1e9) }, claims: Array.isArray(s.claims) ? [...new Set(s.claims.filter((x) => typeof x === 'string' && /^(a:|stars:|d:|w:)/.test(x) && x.length < 100))].filter(x => x.startsWith('a:') || x.startsWith('stars:') || x.startsWith('d:') || x.startsWith('w:')).slice(-500) : [], daily: typeof s.daily === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.daily) ? s.daily : '', dailyStreak: num(s.dailyStreak, 0, 7), dailyAd: typeof s.dailyAd === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.dailyAd) ? s.dailyAd : '', tutorial: s.tutorial === true || num(s.wins, 0, 1e9) > 0, periods: Object.fromEntries(Object.entries(s.periods || {}).filter(([k, v]) => /^[dw]:[0-9-]+:(wins|kills|waves|bosses|challengeWins|placed|upgraded|perfect|noAds|diverse|hardWins)$/.test(k) && typeof v === 'number' && Number.isFinite(v)).slice(-160).map(([k, v]) => [k, num(v, 0, 1e9)])), music: s.music !== false, amber: num(s.amber, 0, 1e9, 0), unlocked: num(s.unlocked, 1, 50, 1), stars, research: research.map((r, i) => num(s.research?.[i], 0, r.max)), best: num(s.best, 0, 1e9), settings: { sound: s.settings?.sound !== false, speed: s.settings?.speed === 2 ? 2 : 1, volume: num(s.settings?.volume, 0, 100, 80), musicVolume: num(s.settings?.musicVolume, 0, 100, 50), fxVolume: num(s.settings?.fxVolume, 0, 100, 80), quality: num(s.settings?.quality, 0, 2, 1), weather: s.settings?.weather !== false, particles: s.settings?.particles !== false, autowave: s.settings?.autowave === true, confirmSell: s.settings?.confirmSell !== false, touchConfirm: s.settings?.touchConfirm === true }, wins: num(s.wins, 0, 1e9), revision: num(s.revision, 0, Number.MAX_SAFE_INTEGER) }; }
export function researchCost(s, i) { return Math.floor(research[i].base * Math.pow(1.40, s.research[i])); }
export function buyResearch(s, i) { const r = research[i]; if (!r || s.research[i] >= r.max || (r.req >= 0 && s.research[r.req] < 2) || s.amber < researchCost(s, i))
    return false; s.amber -= researchCost(s, i); s.research[i]++; return true; }
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function segmentDistance(p, a, b) { const dx = b.x - a.x, dy = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return distance(p, { x: a.x + t * dx, y: a.y + t * dy }); }
export class Battle {
    level;
    difficulty;
    endless;
    save;
    route;
    routes;
    routeLengths = [];
    routeTotals = [];
    biome;
    totalLength = 0;
    lengths = [];
    maxHp;
    hp;
    food;
    wave = 0;
    wavesCompleted = 0;
    spawnCount = 0;
    ranked = false;
    damageTaken = 0;
    waveLimit;
    phase = 'build';
    towers = [];
    mobs = [];
    shots = [];
    kills = 0;
    score = 0;
    boost = 0;
    supplyUsed = false;
    boostUsed = false;
    reward = 0;
    stars = 0;
    queue = [];
    spawnTimer = 0;
    id = 1;
    time = 0;
    lastError = '';
    settled = false;
    challenge = -1;
    cooldowns = abilities.map(() => 0);
    fury = 0;
    bossKills = 0;
    placed = 0;
    upgraded = 0;
    usedTypes = new Set();
    revived = false;
    earnedChitin = 0;
    earnedNectar = 0;
    weather = 0;
    particles = [];
    pulses = [];
    damageLabels = [];
    constructor(save, level, difficulty, endless = false, challenge = -1, ranked = false) { this.ranked = ranked; if (ranked) {
        save = normalize({ unlocked: 50 });
        level = 25;
        difficulty = 1;
        endless = true;
        challenge = -1;
    } this.challenge = challenge; this.save = save; this.level = level; this.difficulty = difficulty; this.endless = endless; const info = levelInfo(level); this.biome = info.biome; this.route = routes(level).map((p, i, a) => i === a.length - 1 ? { x: 895, y: p.y } : p); this.weather = Math.floor((level - 1) / 2) % 5; this.routes = [this.route]; if (level >= 11) {
        const merge = this.route[2], y = this.route[0].y < 290 ? Math.min(535, this.route[0].y + 130) : Math.max(45, this.route[0].y - 130);
        this.routes.push([{ x: -25, y }, { x: Math.max(60, this.route[1].x - 75), y }, { x: Math.max(60, this.route[1].x - 75), y: merge.y }, ...this.route.slice(2)]);
    } for (const route of this.routes) {
        const lengths = route.slice(1).map((p, i) => distance(p, route[i]));
        this.routeLengths.push(lengths);
        this.routeTotals.push(lengths.reduce((a, b) => a + b, 0));
    } this.waveLimit = endless ? Infinity : info.waves; for (let i = 1; i < this.route.length; i++) {
        this.lengths.push(distance(this.route[i - 1], this.route[i]));
        this.totalLength += this.lengths[i - 1];
    } this.maxHp = 100 + save.research[1] * 20 + save.rooms[0] * 15; this.hp = this.maxHp; this.food = Math.floor((270 + Math.min(220, level * 8) + save.research[2] * 45 + save.rooms[1] * 25) * difficulties[difficulty].food * (challenges[challenge]?.food ?? 1)); }
    pos(progress, routeIndex = 0) { const route = this.routes[routeIndex] || this.route, lengths = this.routeLengths[routeIndex] || this.lengths; let d = Math.max(0, progress); for (let i = 0; i < lengths.length; i++) {
        if (d <= lengths[i]) {
            const a = route[i], b = route[i + 1], t = d / (lengths[i] || 1);
            return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: Math.atan2(b.y - a.y, b.x - a.x) };
        }
        d -= lengths[i];
    } return { ...route[route.length - 1], angle: 0 }; }
    canPlace(x, y) { return Number.isFinite(x) && Number.isFinite(y) && x >= 35 && x <= W - 46 && y >= 35 && y <= H - 35 && distance({ x, y }, this.route.at(-1)) > 88 && this.routes.every(route => route.slice(1).every((p, i) => segmentDistance({ x, y }, route[i], p) > 43)) && this.towers.every(t => distance(t, { x, y }) > 48) && this.towers.length < (challenges[this.challenge]?.cap ?? 70); }
    price(type) { return Math.ceil(ants[type].cost * (1 - this.save.rooms[2] * .04)); }
    place(type, x, y) { const a = ants[type]; if (!a || !['build', 'fight'].includes(this.phase))
        return false; if (a.unlock > this.save.unlocked) {
        this.lastError = 'Муравей ещё закрыт';
        return false;
    } if (this.food < this.price(type)) {
        this.lastError = 'Не хватает пищи';
        return false;
    } if (!this.canPlace(x, y)) {
        this.lastError = 'Выбери свободную землю рядом с тропой';
        return false;
    } this.food -= this.price(type); this.placed++; this.usedTypes.add(type); this.towers.push({ id: this.id++, x, y, type, level: 1, cool: 0, angle: 0, spent: this.price(type), branch: 0, stun: 0, priority: 0, damageDone: 0, attack: 0 }); return true; }
    upgradeCost(t) { return Math.floor(ants[t.type].cost * (.38 + t.level * .28)); }
    upgrade(id, branch = 0) { const t = this.towers.find(t => t.id === id); if (!t || t.level >= 3 || !['build', 'fight'].includes(this.phase) || this.food < this.upgradeCost(t))
        return false; const cost = this.upgradeCost(t); this.food -= cost; t.spent += cost; t.level++; this.upgraded++; if (t.level === 2)
        t.branch = branch === 1 ? 1 : 0; return true; }
    sell(id) { const i = this.towers.findIndex(t => t.id === id); if (i < 0 || !['build', 'fight'].includes(this.phase))
        return false; this.food += Math.floor(this.towers[i].spent * .65); this.towers.splice(i, 1); return true; }
    range(t) { return ants[t.type].range * (1 + (t.level - 1) * .12) * (1 + this.save.research[4] * .08) * (t.level > 1 && t.branch === 0 && t.type === 4 ? 1.18 : 1) * (this.weather === 3 ? .94 : 1); }
    previewWave(w = this.wave + 1) { const available = Math.min(commonTypes.length, 2 + Math.floor((this.level - 1) / 3) + Math.floor(w / 3)); const count = Math.min(65, 5 + w * 2 + Math.floor(this.level / 5) + (this.difficulty === 3 ? Math.floor(w / 2) : 0)); let seed = (this.level * 7919 + w * 104729) >>> 0; const out = []; while (out.length < count) {
        const bag = commonTypes.slice(0, available);
        for (let i = bag.length - 1; i > 0; i--) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const j = seed % (i + 1);
            [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        out.push(...bag);
    } out.length = count; if ((this.level % 5 === 0 && w === this.waveLimit) || (this.endless && w % 5 === 0))
        out.push(bossTypes[this.endless ? Math.floor(w / 5 - 1) % 5 : this.biome]); return out; }
    startWave() { if (this.phase !== 'build')
        return false; this.queue = this.previewWave(); this.wave++; this.phase = 'fight'; this.spawnTimer = .1; return true; }
    damage(t) { return ants[t.type].damage * (1 + (t.level - 1) * .65) * (1 + this.save.research[0] * .12) * (this.boost > 0 ? 1.7 : 1) * (t.level > 1 && ((t.branch === 0 && [0, 3, 7].includes(t.type)) || (t.branch === 1 && [2, 6].includes(t.type))) ? 1.22 : 1); }
    attackInterval(t) { return ants[t.type].rate / (1 + this.save.research[3] * .1) / (this.fury > 0 ? 1.6 : 1) / (t.level > 1 && t.branch === 1 && [0, 4, 7].includes(t.type) ? 1.25 : 1); }
    priority(t, e) { switch (t.priority) {
        case 1: return -(this.routeTotals[e.routeIndex] - e.progress);
        case 2: return -e.hp;
        case 3: return e.hp;
        case 4: return distance(t, e);
        case 5: return (isBoss(e.type) ? -1e9 : 0) + this.routeTotals[e.routeIndex] - e.progress;
        default: return this.routeTotals[e.routeIndex] - e.progress;
    } }
    pulse(x, y, radius, color, life = .65) { if (this.pulses.length < 40)
        this.pulses.push({ x, y, radius, color, life, maxLife: life }); }
    visuals(dt) { for (const p of this.pulses)
        p.life -= dt; this.pulses = this.pulses.filter(p => p.life > 0); for (const n of this.damageLabels)
        n.life -= dt; this.damageLabels = this.damageLabels.filter(n => n.life > 0); for (const p of this.particles)
        p.life -= dt; this.particles = this.particles.filter(p => p.life > 0); for (const s of this.shots)
        s.life -= dt; this.shots = this.shots.filter(s => s.life > 0); for (const t of this.towers)
        t.attack = Math.max(0, t.attack - dt); }
    spawn(type, at = 0, routeOverride = -1, summoned = false) { const e = enemies[type], scale = (1 + (this.level - 1) * .035 + Math.max(0, this.wave - 1) * .11) * (1 + Math.max(0, this.level - 10) / 40 * [.15, .45, .9, 1.5][this.difficulty]) * (this.endless ? 1 + Math.max(0, this.wave - 5) * .075 : 1) * difficulties[this.difficulty].hp; const hp = e.hp * scale; const routeIndex = routeOverride >= 0 ? routeOverride : this.routes.length === 2 && ++this.spawnCount % 3 === 0 ? 1 : 0; const p = this.pos(at, routeIndex); this.mobs.push({ id: this.id++, type, x: p.x, y: p.y, hp, maxHp: hp, progress: at, routeIndex, slow: 0, poison: 0, corrosion: 0, skill: 3, flash: 0, summoned, summons: 0 }); }
    hit(e, damage, ignore = false) { if (e.hp <= 0 || !Number.isFinite(damage) || damage <= 0)
        return 0; const before = e.hp, armor = enemies[e.type].armor * (e.corrosion > 0 ? .35 : 1) * (e.type === 13 && e.skill > 2 ? 1.25 : e.type === 4 && e.skill < 2 ? 1.8 : 1); e.hp -= damage * (1 - armor * (1 - (ignore === true ? 1 : ignore || 0))); e.flash = .12; const actual = Math.min(before, before - e.hp); if (actual >= 10 && this.damageLabels.length < 90)
        this.damageLabels.push({ x: e.x, y: e.y, value: Math.round(actual), life: .55 }); if (e.hp <= 0) {
        this.kills++;
        if (this.particles.length < 150)
            this.particles.push({ x: e.x, y: e.y, color: enemies[e.type].color, life: .45 });
        if (isBoss(e.type))
            this.bossKills++;
        if (!e.summoned)
            this.score = Math.min(1e9, this.score + Math.round(e.maxHp / 4));
        if (!e.summoned)
            this.food += Math.max(6, Math.floor(enemies[e.type].hp / 11));
    } return Math.min(before, before - e.hp); }
    step(dt) {
        if (!Number.isFinite(dt) || dt <= 0)
            return;
        dt = Math.min(.1, dt);
        this.visuals(dt);
        if (this.phase !== 'fight')
            return;
        this.time += dt;
        this.boost = Math.max(0, this.boost - dt);
        this.fury = Math.max(0, this.fury - dt);
        for (let i = 0; i < this.cooldowns.length; i++)
            this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
        this.spawnTimer -= dt;
        if (this.queue.length && this.spawnTimer <= 0) {
            this.spawn(this.queue.shift());
            this.spawnTimer = Math.max(.24, .70 - this.wave * .035) + (this.queue.length % 6 === 0 ? .45 : 0);
        }
        for (const e of [...this.mobs]) {
            if (e.hp <= 0)
                continue;
            e.flash = Math.max(0, e.flash - dt);
            e.slow = Math.max(0, e.slow - dt);
            e.corrosion = Math.max(0, e.corrosion - dt);
            if (e.poison > 0) {
                const active = Math.min(dt, e.poison);
                e.poison = Math.max(0, e.poison - dt);
                this.hit(e, (e.type === 7 ? 4 : 8) * active, true);
                if (e.hp <= 0)
                    continue;
            }
            if (e.type === 3)
                e.hp = Math.min(e.maxHp, e.hp + e.maxHp * .007 * dt);
            e.skill -= dt;
            if (e.skill <= 0) {
                e.skill = 5;
                if (isBoss(e.type))
                    this.pulse(e.x, e.y, e.type === 11 ? 105 : e.type === 12 ? 110 : 85, enemies[e.type].color, .75);
                if ((e.type === 19 || e.type === 14) && e.summons < 4 && this.mobs.length <= 98) {
                    e.summons += 2;
                    for (let j = 0; j < 2; j++)
                        this.spawn(e.type === 19 ? 10 : 17, Math.max(0, e.progress - 25 - j * 24), e.routeIndex, true);
                }
                if ([9, 11, 12, 16, 19].includes(e.type)) {
                    const targets = this.towers.filter(t => distance(t, e) < (e.type === 11 ? 105 : e.type === 12 ? 110 : 85)).sort((a, b) => distance(a, e) - distance(b, e)).slice(0, e.type === 19 ? 3 : [11, 12].includes(e.type) ? 2 : 1);
                    for (const t of targets) {
                        if (e.type === 12) {
                            t.cool = Math.max(t.cool, 0) + .7;
                            t.stun = Math.max(t.stun, .5);
                        }
                        else
                            t.stun = Math.max(t.stun, e.type === 11 ? 1.8 : isBoss(e.type) ? 1.2 : .6);
                    }
                }
            }
            e.progress += enemies[e.type].speed * difficulties[this.difficulty].speed * (e.slow > 0 ? ([10, 14].includes(e.type) ? .8 : .52) : 1) * ([2, 8, 18].includes(e.type) && e.skill < 1 ? 1.55 : e.type === 15 && e.hp < e.maxHp * .35 ? 1.35 : [13, 14].includes(e.type) && e.hp < e.maxHp * .5 ? 1.25 : 1) * (this.challenge === 2 ? 1.25 : 1) * (this.weather === 2 ? .95 : 1) * dt;
            const p = this.pos(e.progress, e.routeIndex);
            e.x = p.x;
            e.y = p.y;
            if (e.progress >= this.routeTotals[e.routeIndex]) {
                e.hp = 0;
                const loss = Math.max(2, (isBoss(e.type) ? 30 : e.type === 1 ? 12 : 9) - this.save.research[5]);
                this.damageTaken += Math.min(this.hp, loss);
                this.hp = Math.max(0, this.hp - loss);
            }
        }
        if (this.hp <= 0) {
            this.mobs = this.mobs.filter(e => e.hp > 0);
            this.phase = 'lost';
            this.reward = 0;
            return;
        }
        for (const t of this.towers) {
            t.stun = Math.max(0, t.stun - dt);
            if (t.stun > 0)
                continue;
            t.cool -= dt;
            if (t.cool > 0)
                continue;
            const a = ants[t.type], r = this.range(t);
            let target;
            for (const e of this.mobs)
                if (e.hp > 0 && distance(t, e) <= r && (!target || this.priority(t, e) < this.priority(t, target)))
                    target = e;
            if (!target)
                continue;
            t.angle = Math.atan2(target.y - t.y, target.x - t.x);
            t.cool = this.attackInterval(t);
            t.attack = .18;
            const dmg = this.damage(t);
            t.damageDone += this.hit(target, dmg * (t.type === 0 && [6, 14, 17].includes(target.type) ? .75 : target.type === 17 && target.skill < 1 ? .6 : 1), t.type === 7 ? (t.level > 1 && t.branch === 0 ? .7 : .55) : false) || 0;
            if (t.type === 1) {
                target.corrosion = Math.max(target.corrosion, t.level > 1 && t.branch === 0 ? 6 : 2);
                if (t.level > 1 && t.branch === 1)
                    target.poison = Math.max(target.poison, 5);
            }
            if (t.type === 5)
                target.poison = Math.max(target.poison, t.level > 1 && t.branch === 0 ? 5 : 2);
            if (t.type === 2 || t.type === 6)
                target.slow = Math.max(target.slow, (t.type === 6 ? 3 : 1.5) * (t.level > 1 && t.branch === 0 ? 1.7 : 1));
            const splash = (t.type === 3 ? 72 : t.type === 5 ? 57 : 0) * (t.level > 1 && t.branch === 1 ? 1.4 : 1);
            if (splash)
                for (const e of this.mobs)
                    if (e.id !== target.id && distance(target, e) < splash)
                        t.damageDone += this.hit(e, dmg * .6) || 0;
            if (this.shots.length < 420)
                this.shots.push({ x: t.x, y: t.y, tx: target.x, ty: target.y, color: a.color, life: .26, splash, type: t.type });
        }
        this.mobs = this.mobs.filter(e => e.hp > 0);
        if (!this.queue.length && !this.mobs.length) {
            this.wavesCompleted++;
            this.food += 25 + Math.min(250, this.wave * 5);
            this.score = Math.min(1e9, this.score + this.wave * 100);
            if (this.wave >= this.waveLimit) {
                this.phase = 'won';
                this.stars = Math.max(this.damageTaken, this.maxHp - this.hp) <= this.maxHp * .15 && !this.revived ? 3 : Math.max(this.damageTaken, this.maxHp - this.hp) <= this.maxHp * .55 && !this.revived ? 2 : 1;
                this.reward = Math.round((45 + this.level * 6 + this.stars * 15) * difficulties[this.difficulty].reward);
            }
            else {
                this.hp = Math.min(this.maxHp, this.hp + this.save.rooms[3] * 4);
                this.phase = 'build';
            }
        }
    }
    ability(i) { if (this.phase !== 'fight' || !abilities[i] || this.cooldowns[i] > 0 || abilities[i].unlock > this.save.unlocked)
        return false; this.cooldowns[i] = abilities[i].cd; const end = this.route.at(-1); this.pulse(end.x - 17, end.y, 90, ['#e7d081', '#ffb74c', '#8cffb6', '#a2e8ff', '#baff68', '#f6a4ff'][i], .85); if (i === 3 || i === 4)
        for (const e of this.mobs.slice(0, 20))
            this.pulse(e.x, e.y, 32, i === 3 ? '#98d9ff' : '#baff68', .55); switch (i) {
        case 0:
            this.food += 70;
            break;
        case 1:
            this.boost = Math.max(this.boost, 12);
            break;
        case 2:
            this.hp = Math.min(this.maxHp, this.hp + Math.ceil(this.maxHp * .25));
            break;
        case 3:
            for (const e of this.mobs)
                e.slow = Math.max(e.slow, 6);
            break;
        case 4:
            for (const e of this.mobs)
                this.hit(e, 55 + this.level * 3, true);
            break;
        case 5:
            this.fury = 12;
            break;
    } return true; }
    revive() { if (this.ranked || this.phase !== 'lost' || this.revived || this.settled)
        return false; this.revived = true; this.hp = Math.ceil(this.maxHp * .5); this.mobs = this.mobs.filter(e => e.hp > 0); this.phase = 'fight'; return true; }
}
export function settle(s, b) { if (b.settled)
    return 0; if (b.phase !== 'won' && b.phase !== 'lost')
    return 0; b.settled = true; if (b.ranked) {
    s.rankBest = Math.max(s.rankBest, b.score);
    return 0;
} s.stats.kills += b.kills; s.stats.bosses += b.bossKills; s.stats.waves += b.wavesCompleted; s.stats.placed += b.placed; s.stats.upgraded += b.upgraded; if (b.phase === 'won') {
    if (!b.damageTaken)
        s.stats.perfect++;
    if (!b.supplyUsed && !b.boostUsed && !b.revived)
        s.stats.noAds++;
    if (b.usedTypes.size >= 4)
        s.stats.diverse++;
    if (b.difficulty === 3)
        s.stats.hardWins++;
} if (b.phase === 'lost')
    s.stats.losses++; recordPeriod(s, b); if (b.endless) {
    if (b.ranked)
        s.rankBest = Math.max(s.rankBest, b.score);
    else {
        s.best = Math.max(s.best, b.score);
        for (const [w, r] of [[5, 25], [10, 50], [20, 100], [30, 150], [50, 250]])
            if (b.wavesCompleted >= w && !s.milestones.includes(w)) {
                s.milestones.push(w);
                s.amber += r;
            }
    }
    return 0;
} if (b.phase !== 'won')
    return 0; const k = `${b.difficulty}:${b.level}`; const prev = b.challenge < 0 ? s.stars[k] || 0 : s.challengeClears[`${b.challenge}:${k}`] || 0; const factor = prev ? .4 : 1; const bonus = prev ? Math.max(0, b.stars - prev) * 15 : 0; b.reward = Math.round(b.reward * factor) + bonus; if (b.challenge < 0)
    s.stars[k] = Math.max(prev, b.stars);
else
    s.challengeClears[`${b.challenge}:${k}`] = Math.max(prev, b.stars); if (b.challenge < 0)
    s.unlocked = Math.max(s.unlocked, Math.min(50, b.level + 1));
else
    s.stats.challengeWins++; s.wins++; s.tutorial = true; s.amber += b.reward; b.earnedChitin = Math.ceil(b.kills / 3 * factor); b.earnedNectar = Math.ceil(b.stars * 12 * factor); s.chitin += b.earnedChitin; s.nectar += b.earnedNectar; return b.reward; }
export function roomCost(s, i) { return Math.round(rooms[i].cost * 1.6 ** s.rooms[i]); }
export function buyRoom(s, i) { const r = rooms[i]; if (!r || s.rooms[i] >= 3)
    return false; const key = r.resource, cost = roomCost(s, i); if (s[key] < cost)
    return false; s[key] -= cost; s.rooms[i]++; return true; }
export const dayKey = (date = new Date()) => date.toISOString().slice(0, 10);
export function weekKey(date = new Date()) { const d = new Date(date); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return dayKey(d); }
export function recordPeriod(s, b) { for (const prefix of ['d:' + dayKey(), 'w:' + weekKey()])
    for (const [k, v] of Object.entries({ wins: b.phase === 'won' ? 1 : 0, kills: b.kills, waves: b.wavesCompleted, bosses: b.bossKills, challengeWins: b.phase === 'won' && b.challenge >= 0 ? 1 : 0, placed: b.placed, upgraded: b.upgraded, perfect: b.phase === 'won' && !b.damageTaken ? 1 : 0, noAds: b.phase === 'won' && !b.supplyUsed && !b.boostUsed && !b.revived ? 1 : 0, diverse: b.phase === 'won' && b.usedTypes.size >= 4 ? 1 : 0, hardWins: b.phase === 'won' && b.difficulty === 3 ? 1 : 0 })) {
        const key = prefix + ':' + k;
        s.periods[key] = (s.periods[key] || 0) + v;
    } s.periods = Object.fromEntries(Object.entries(s.periods).slice(-160)); }
const achievementGroups = [['Победы', 'wins', [1, 5, 10, 20, 30, 50, 75, 100]], ['Враги', 'kills', [25, 100, 250, 500, 1000, 2500, 5000, 10000]], ['Боссы', 'bosses', [1, 3, 5, 10, 15, 25, 40, 60]], ['Волны', 'waves', [5, 15, 30, 60, 100, 200, 350, 500]], ['Защитники', 'placed', [5, 15, 30, 60, 100, 200, 350, 500]]];
export const achievementList = (s) => [...achievementGroups.flatMap(([label, k, goals]) => goals.map((goal, i) => ({ id: `a:${k}:${goal}`, name: `${label} · ${goal}`, goal, value: k === 'wins' ? s.wins : s.stats[k], reward: 30 + i * 20 }))), ...[['a:perfect:1', 'Идеальная защита', 1, s.stats.perfect], ['a:perfect:10', 'Безупречный рубеж', 10, s.stats.perfect], ['a:noAds:5', 'Самостоятельная оборона', 5, s.stats.noAds], ['a:diverse:3', 'Мастер тактики', 3, s.stats.diverse], ['a:hardWins:1', 'Неприступная крепость', 1, s.stats.hardWins], ['a:campaign:1', 'Последний рубеж', 1, Object.keys(s.stars).some(k => k.endsWith(':50')) ? 1 : 0], ['a:rooms:12', 'Великая колония', 12, s.rooms.reduce((a, b) => a + b, 0)], ['a:research:40', 'Учёный', 40, s.research.reduce((a, b) => a + b, 0)], ['a:allstars:600', 'Легендарный защитник', 600, Object.values(s.stars).reduce((a, b) => a + b, 0)], ['a:upgraded:25', 'Эволюция армии', 25, s.stats.upgraded]].map(([id, name, goal, value]) => ({ id, name, goal, value, reward: 150 }))];
export function questList(s) { const pool = [['wins', 'Победы', 2], ['kills', 'Враги', 80], ['waves', 'Волны', 10], ['bosses', 'Боссы', 1], ['challengeWins', 'Испытания', 1], ['placed', 'Строительство', 12], ['upgraded', 'Улучшения', 8], ['perfect', 'Идеальная защита', 1], ['noAds', 'Самостоятельная оборона', 2], ['diverse', 'Мастер тактики', 1]]; return ['d', 'w'].flatMap(period => { const date = period === 'd' ? dayKey() : weekKey(), seed = Math.floor(Date.parse(date) / 86400000), offset = (seed % pool.length + pool.length) % pool.length; const selected = Array.from({ length: period === 'd' ? 3 : 5 }, (_, i) => pool[(offset + i * 3) % pool.length]); return selected.map(([k, name, g]) => ({ id: `${period}:${date}:${k}`, name, goal: g * (period === 'd' ? 1 : 5), value: s.periods[`${period}:${date}:${k}`] || 0, reward: period === 'd' ? 60 : 200 })); }); }
export function claim(s, id) { const a = [...achievementList(s), ...questList(s), ...starList(s)].find(a => a.id === id); if (!a || s.claims.includes(id) || a.value < a.goal)
    return false; s.claims = s.claims.filter(x => x.startsWith('a:') || x.startsWith('stars:') || x.slice(2, 12) >= dayKey(new Date(Date.now() - 90 * 86400000))); s.claims.push(id); s.amber += a.reward; return true; }
export function dailyReward(s) { const today = dayKey(); if (s.daily >= today)
    return false; const yesterday = dayKey(new Date(Date.now() - 86400000)); s.dailyStreak = s.daily === yesterday ? s.dailyStreak % 7 + 1 : 1; s.daily = today; s.amber += 40 + s.dailyStreak * 20; s.chitin += 10 + s.dailyStreak * 5; s.nectar += 5 + s.dailyStreak * 5; return true; }
export function dailyAdReward(s) { const today = dayKey(); if (s.daily !== today || s.dailyAd >= today)
    return false; s.dailyAd = today; s.amber += 80; s.chitin += 20; s.nectar += 15; return true; }
export function starList(s) { const value = Object.values(s.stars).reduce((a, b) => a + b, 0); return [15, 30, 60, 90, 120, 150, 225, 300, 450, 600].map((goal, i) => ({ id: 'stars:' + goal, name: 'Звёзды · ' + goal, goal, value, reward: 75 + i * 50 })); }
