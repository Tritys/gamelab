import { AUTO_OPERATION_UNLOCK, AUTO_STEP_MS, PROJECTS, OPERATION_COOLDOWN, campaignRequirements, LEGACY_GOALS, legacyRequirements, OPERATIONS, operationKind } from './Campaign.js';
import { ACHIEVEMENTS, AUTOMATED_ASSEMBLY_BONUS_PER_LEVEL, BUILDINGS, BUILDING_COST_GROWTH, CRITICAL_CHANCE, CRITICAL_MULTIPLIER, DEEP_MINING_BONUS, EFFICIENT_HARVEST_BONUS_PER_LEVEL, EVENTS, EVENT_DURATION_MS, EVENT_INTERVAL_MS, FIELD_RESEARCH_BONUS_PER_LEVEL, FOX_CRITICAL_BONUS, GOLDEN_NODE_CHANCE_PER_SECOND, GOLDEN_NODE_LIFETIME_MS, GOLDEN_NODE_MULTIPLIER, KEEN_EYE_BONUS_PER_LEVEL, LIGHTHOUSE_COST, LIGHTHOUSE_RELIC_COST, MACHINE_GEAR_BONUS, OFFLINE_CAP_SECONDS, PETS, PRESTIGE_BONUS_PER_POINT, PRESTIGE_GATHER_DIVISOR, PRESTIGE_PRODUCTION_DIVISOR, RELIC_LORE_BONUS_PER_LEVEL, RESOURCES, TOOLS, UPGRADE_COST_GROWTH, UPGRADES, ZONES } from '../GameConfig.js';
const resourceIds = RESOURCES.map((item) => item.id);
const toolIds = TOOLS.map((item) => item.id);
const buildingIds = BUILDINGS.map((item) => item.id);
const upgradeIds = UPGRADES.map((item) => item.id);
const DAY_MS = 86400000;
function emptyInventory() {
    return { wood: 0, stone: 0, berries: 0, fiber: 0, copper: 0, iron: 0, crystal: 0, relic: 0 };
}
function clamp(n, min, max) {
    const value = Number(n);
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}
function createQuests() {
    return [
        { id: 'gather_100', kind: 'gather', title: 'Сборщик', description: 'Соберите 100 ресурсов вручную.', target: 100, progress: 0, reward: { wood: 60, berries: 30 }, completed: false },
        { id: 'produce_500', kind: 'produce', title: 'Автоматизация', description: 'Произведите 500 ресурсов автоматически, в том числе офлайн.', target: 500, progress: 0, reward: { wood: 80, stone: 40 }, completed: false },
        { id: 'build_3', kind: 'build', title: 'Развитие лагеря', description: 'Постройте 3 производственных здания.', target: 3, progress: 0, reward: { stone: 50, fiber: 25 }, completed: false },
        { id: 'unlock_2', kind: 'unlock', title: 'Картограф', description: 'Откройте ещё 2 территории.', target: 2, progress: 0, reward: { copper: 8, relic: 1 }, completed: false }
    ];
}
export function createNewGame(now = Date.now()) {
    return {
        version: 6, legacy: { completed: 0, produced: 0, operations: 0, clicks: 0, finishedAt: 0 }, campaign: { chapter: 0, produced: 0, operations: 0, rescued: 0, nextOperationAt: 0 }, tutorialRewarded: false, tutorialSkipped: false, lifetimeOperations: 0,
        inventory: emptyInventory(),
        tools: { stoneAxe: false, stonePick: false, ironAxe: false, ironPick: false, crystalTools: false },
        buildings: { berryFarm: 0, lumberCamp: 0, fiberHut: 0, quarry: 0, copperMine: 0, ironMine: 0, crystalDrill: 0, relicReactor: 0 },
        upgrades: { strongHands: 0, keenEye: 0, machineGears: 0, logistics: 0, deepMining: 0, efficientHarvest: 0, automatedAssembly: 0, fieldResearch: 0, relicLore: 0 },
        unlockedZones: ['coast'], activeZone: 'coast', achievements: [],
        stats: { totalClicks: 0, totalGathered: 0, totalProduced: 0, lifetimeGathered: 0, lifetimeProduced: 0, buildingsBuilt: 0, zonesUnlocked: 1, toolsCrafted: 0, playSeconds: 0, offlineSeconds: 0, sessionActiveSeconds: 0, criticalHits: 0, goldenNodesFound: 0, totalPrestigePoints: 0, sessionStartedAt: now },
        lighthouseBuilt: false, lighthouseLaunched: false, productionBoostUntil: 0,
        prestigePoints: 0, totalPrestiges: 0, pets: [], dailyStreak: 0, lastDailyClaim: 0, lastDailyVideoClaim: 0,
        quests: createQuests(), activeEvent: null, eventEndsAt: 0, nextEventAt: now + EVENT_INTERVAL_MS,
        goldenNode: null, settings: { animations: true, sound: true, vibration: true, volume: 0.6, quality: 'high', language: 'auto', compactNumbers: true },
        savedAt: now, createdAt: now
    };
}
export class GameModel {
    constructor(state, random = Math.random) {
        Object.defineProperty(this, "state", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "random", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "achievementAccumulator", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "eventAccumulator", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "operation", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "lastGatherKind", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'normal'
        });
        this.state = state ?? createNewGame();
        this.random = random;
    }
    canAfford(cost) {
        return Object.entries(cost).every(([key, value]) => resourceIds.includes(key) && Number.isFinite(value) && (value ?? 0) >= 0 && this.state.inventory[key] >= (value ?? 0));
    }
    spend(cost) {
        if (!this.canAfford(cost))
            return false;
        for (const [key, value] of Object.entries(cost))
            this.state.inventory[key] = Math.max(0, this.state.inventory[key] - (value ?? 0));
        return true;
    }
    grant(resource, amount, produced = false) {
        const safeAmount = Math.min(Math.max(0, Number.isFinite(amount) ? amount : 0), Math.max(0, Number.MAX_SAFE_INTEGER - this.state.inventory[resource]));
        this.state.inventory[resource] += safeAmount;
        if (produced) {
            this.state.stats.totalProduced += safeAmount;
            this.state.stats.lifetimeProduced += safeAmount;
            if (this.state.lighthouseLaunched && this.state.campaign.chapter < PROJECTS.length)
                this.state.campaign.produced += safeAmount;
            if (this.state.campaign.chapter === PROJECTS.length && !this.state.legacy.finishedAt)
                this.state.legacy.produced += safeAmount;
        }
        else {
            this.state.stats.totalGathered += safeAmount;
            this.state.stats.lifetimeGathered += safeAmount;
        }
        return safeAmount;
    }
    eventMultiplier(resource, now = Date.now()) {
        if (this.state.eventEndsAt <= now)
            return 1;
        const event = EVENTS.find((item) => item.id === this.state.activeEvent);
        return event?.resource === resource ? event.multiplier : 1;
    }
    getPrestigeMultiplier() {
        return 1 + Math.min(20, this.state.stats.totalPrestigePoints) * PRESTIGE_BONUS_PER_POINT + Math.sqrt(Math.max(0, this.state.stats.totalPrestigePoints - 20)) * 0.10;
    }
    gather(resource, golden = false, now = Date.now()) {
        const zone = ZONES.find((item) => item.id === this.state.activeZone);
        if (!Number.isFinite(now) || !zone || !zone.resources.includes(resource))
            return 0;
        this.lastGatherKind = 'normal';
        let amount = 1 + this.state.upgrades.strongHands;
        for (const tool of TOOLS)
            if (tool.id !== 'crystalTools' && this.state.tools[tool.id])
                amount += tool.bonus[resource] ?? 0;
        amount *= 1 + this.state.upgrades.keenEye * KEEN_EYE_BONUS_PER_LEVEL;
        amount *= 1 + this.state.upgrades.efficientHarvest * EFFICIENT_HARVEST_BONUS_PER_LEVEL;
        if (this.state.tools.crystalTools)
            amount *= 1.5;
        if (this.state.pets.includes('woodling') && resource === 'wood')
            amount *= 1.15;
        if (this.state.pets.includes('stonebeetle') && ['stone', 'copper', 'iron'].includes(resource))
            amount *= 1.15;
        amount *= this.getPrestigeMultiplier() * (this.state.legacy.completed >= 2 ? 1.15 : 1);
        const criticalChance = Math.min(0.5, CRITICAL_CHANCE + (this.state.pets.includes('fox') ? FOX_CRITICAL_BONUS : 0));
        if (this.random() < criticalChance) {
            this.lastGatherKind = 'critical';
            amount *= CRITICAL_MULTIPLIER;
            this.state.stats.criticalHits += 1;
        }
        if (golden && this.state.goldenNode?.resource === resource && this.state.goldenNode.expiresAt > now) {
            this.lastGatherKind = 'golden';
            amount *= GOLDEN_NODE_MULTIPLIER;
            this.state.stats.goldenNodesFound += 1;
            this.state.goldenNode = null;
        }
        amount *= this.eventMultiplier(resource, now);
        amount = Math.max(1, Math.round(amount * 10) / 10);
        if (!Number.isFinite(amount))
            return 0;
        this.state.stats.totalClicks += 1;
        if (this.state.campaign.chapter === PROJECTS.length && !this.state.legacy.finishedAt)
            this.state.legacy.clicks++;
        this.grant(resource, amount);
        this.afterStateChange();
        return amount;
    }
    getBuildingCost(id) {
        const definition = BUILDINGS.find((item) => item.id === id);
        if (!definition)
            return {};
        const multiplier = Math.pow(BUILDING_COST_GROWTH, this.state.buildings[id]);
        const cost = {};
        for (const [key, value] of Object.entries(definition.cost))
            cost[key] = Math.ceil((value ?? 0) * multiplier);
        return cost;
    }
    getUpgradeCost(id) {
        const definition = UPGRADES.find((item) => item.id === id);
        if (!definition)
            return {};
        const multiplier = Math.pow(UPGRADE_COST_GROWTH, this.state.upgrades[id]);
        const cost = {};
        for (const [key, value] of Object.entries(definition.baseCost))
            cost[key] = Math.ceil((value ?? 0) * multiplier);
        return cost;
    }
    buyBuilding(id) {
        const definition = BUILDINGS.find((item) => item.id === id);
        if (!definition)
            return { ok: false, reason: 'Неизвестная постройка.' };
        if (id === 'relicReactor' && !this.state.lighthouseLaunched)
            return { ok: false, reason: 'Сначала зажгите маяк.' };
        if (!this.state.unlockedZones.includes(definition.zone))
            return { ok: false, reason: 'Сначала откройте нужную территорию.' };
        if (!this.spend(this.getBuildingCost(id)))
            return { ok: false, reason: 'Недостаточно ресурсов.' };
        this.state.buildings[id] += 1;
        this.state.stats.buildingsBuilt = buildingIds.reduce((sum, key) => sum + this.state.buildings[key], 0);
        this.afterStateChange();
        return { ok: true };
    }
    buyTool(id) {
        const definition = TOOLS.find((item) => item.id === id);
        if (!definition)
            return { ok: false, reason: 'Неизвестный инструмент.' };
        if (this.state.tools[id])
            return { ok: false, reason: 'Инструмент уже создан.' };
        if (!this.spend(definition.cost))
            return { ok: false, reason: 'Недостаточно ресурсов.' };
        this.state.tools[id] = true;
        this.state.stats.toolsCrafted = toolIds.filter((key) => this.state.tools[key]).length;
        this.afterStateChange();
        return { ok: true };
    }
    buyUpgrade(id) {
        const definition = UPGRADES.find((item) => item.id === id);
        if (!definition)
            return { ok: false, reason: 'Неизвестное исследование.' };
        if (this.state.upgrades[id] >= definition.maxLevel)
            return { ok: false, reason: 'Достигнут максимальный уровень.' };
        if (definition.prerequisites?.some((required) => this.state.upgrades[required] <= 0))
            return { ok: false, reason: 'Сначала изучите предыдущий узел этой ветви.' };
        if (!this.spend(this.getUpgradeCost(id)))
            return { ok: false, reason: 'Недостаточно ресурсов.' };
        this.state.upgrades[id] += 1;
        this.afterStateChange();
        return { ok: true };
    }
    unlockZone(id) {
        const definition = ZONES.find((item) => item.id === id);
        if (!definition)
            return { ok: false, reason: 'Неизвестная территория.' };
        if (this.state.unlockedZones.includes(id)) {
            this.state.activeZone = id;
            return { ok: true };
        }
        if (!definition.unlockCost || !this.spend(definition.unlockCost))
            return { ok: false, reason: 'Недостаточно ресурсов для экспедиции.' };
        this.state.unlockedZones.push(id);
        this.state.activeZone = id;
        this.state.stats.zonesUnlocked = this.state.unlockedZones.length;
        this.syncQuest('unlock', this.state.unlockedZones.length - 1);
        this.checkAchievements();
        return { ok: true };
    }
    setActiveZone(id) {
        if (!this.state.unlockedZones.includes(id))
            return false;
        this.state.activeZone = id;
        return true;
    }
    baseProductionRates() {
        const rates = emptyInventory();
        const gearMultiplier = 1 + this.state.upgrades.machineGears * MACHINE_GEAR_BONUS;
        const assemblyMultiplier = 1 + this.state.upgrades.automatedAssembly * AUTOMATED_ASSEMBLY_BONUS_PER_LEVEL;
        const petMultiplier = this.state.pets.includes('mote') ? 1.1 : 1;
        const prestigeMultiplier = this.getPrestigeMultiplier() * (1 + (this.state.legacy.completed >= 1 ? .20 : 0) + (this.state.legacy.completed >= 3 ? .30 : 0));
        for (const building of BUILDINGS) {
            if (!this.state.unlockedZones.includes(building.zone) || (building.id === 'relicReactor' && !this.state.lighthouseLaunched))
                continue;
            const count = this.state.buildings[building.id];
            if (count <= 0)
                continue;
            let rate = count * building.baseRate * gearMultiplier * assemblyMultiplier * petMultiplier * prestigeMultiplier;
            if (['copper', 'iron', 'crystal'].includes(building.output))
                rate *= 1 + this.state.upgrades.deepMining * DEEP_MINING_BONUS;
            if (['crystal', 'relic'].includes(building.output))
                rate *= 1 + this.state.upgrades.fieldResearch * FIELD_RESEARCH_BONUS_PER_LEVEL;
            if (building.output === 'relic')
                rate *= 1 + this.state.upgrades.relicLore * RELIC_LORE_BONUS_PER_LEVEL;
            rates[building.output] += rate;
        }
        return rates;
    }
    productionRates(now = Date.now(), includeBoost = true) {
        const rates = this.baseProductionRates();
        const boost = includeBoost && this.state.productionBoostUntil > now ? 2 : 1;
        const active = this.state.eventEndsAt > now ? this.state.activeEvent : null;
        const event = EVENTS.find((item) => item.id === active);
        for (const resource of resourceIds) {
            rates[resource] *= boost * (event?.productionMultiplier ?? 1);
            if (event?.resource === resource)
                rates[resource] *= event.multiplier;
        }
        return rates;
    }
    getBuildingRate(id, now = Date.now()) {
        const definition = BUILDINGS.find((item) => item.id === id);
        if (!definition || !this.state.unlockedZones.includes(definition.zone))
            return 0;
        const all = this.productionRates(now);
        const count = this.state.buildings[id];
        return count > 0 ? all[definition.output] * (definition.baseRate * count) / this.getBaseRateForResource(definition.output) : 0;
    }
    getBaseRateForResource(resource) {
        return BUILDINGS.filter((item) => item.output === resource && this.state.unlockedZones.includes(item.zone))
            .reduce((sum, item) => sum + this.state.buildings[item.id] * item.baseRate, 0) || 1;
    }
    getTotalRate(now = Date.now()) { const rates = this.productionRates(now); return resourceIds.reduce((sum, id) => sum + rates[id], 0); }
    tick(deltaSeconds, now = Date.now()) {
        if (!Number.isFinite(deltaSeconds) || !Number.isFinite(now) || deltaSeconds <= 0)
            return emptyInventory();
        const delta = clamp(deltaSeconds, 0, 60);
        this.updateTimedSystems(delta, now);
        if (this.operation && this.operation.endsAt <= now)
            this.operation = null;
        const rates = this.productionRates(now);
        for (const resource of resourceIds) {
            const amount = rates[resource] * delta;
            if (amount > 0)
                this.grant(resource, amount, true);
        }
        this.state.stats.playSeconds += delta;
        this.state.stats.sessionActiveSeconds += delta;
        this.syncQuest('produce', this.state.stats.totalProduced);
        this.achievementAccumulator += delta;
        if (this.achievementAccumulator >= 2) {
            this.achievementAccumulator %= 2;
            this.checkAchievements();
        }
        return rates;
    }
    updateTimedSystems(delta, now) {
        if (this.state.activeEvent && this.state.eventEndsAt <= now) {
            this.state.activeEvent = null;
            this.state.eventEndsAt = 0;
            this.state.nextEventAt = now + EVENT_INTERVAL_MS;
        }
        if (!this.state.activeEvent && now >= this.state.nextEventAt) {
            const candidates = EVENTS.filter((event) => event.id !== this.state.activeEvent);
            const selected = candidates[Math.floor(this.random() * candidates.length)] ?? EVENTS[0];
            this.state.activeEvent = selected.id;
            this.state.eventEndsAt = now + EVENT_DURATION_MS;
        }
        if (this.state.goldenNode && this.state.goldenNode.expiresAt <= now)
            this.state.goldenNode = null;
        this.eventAccumulator += delta;
        if (this.state.goldenNode)
            this.eventAccumulator = 0;
        while (!this.state.goldenNode && this.eventAccumulator >= 1) {
            this.eventAccumulator -= 1;
            if (this.random() < GOLDEN_NODE_CHANCE_PER_SECOND) {
                const zone = ZONES.find((item) => item.id === this.state.activeZone) ?? ZONES[0];
                const resource = zone.resources[Math.floor(this.random() * zone.resources.length)] ?? 'wood';
                this.state.goldenNode = { resource, expiresAt: now + GOLDEN_NODE_LIFETIME_MS };
                this.eventAccumulator = 0;
            }
        }
    }
    applyOfflineProgress(seconds, now = Date.now(), fromTime) {
        if (!Number.isFinite(seconds) || !Number.isFinite(now) || (fromTime !== undefined && !Number.isFinite(fromTime)) || seconds <= 0)
            return { seconds: 0, gained: emptyInventory() };
        const logisticsCap = OFFLINE_CAP_SECONDS + this.state.upgrades.logistics * 60 * 60;
        const capped = clamp(seconds, 0, logisticsCap);
        const requestedStart = fromTime !== undefined ? fromTime : now - seconds * 1000;
        // When the absence exceeds the cap, credit the most recent capped interval.
        const startAt = Math.min(now, Math.max(0, requestedStart, now - capped * 1000));
        const intervalEnd = Math.max(startAt, now);
        const baseRates = this.baseProductionRates();
        const event = this.state.eventEndsAt > startAt
            ? EVENTS.find((item) => item.id === this.state.activeEvent)
            : undefined;
        const boundaries = [startAt, intervalEnd];
        if (this.state.productionBoostUntil > startAt && this.state.productionBoostUntil < intervalEnd)
            boundaries.push(this.state.productionBoostUntil);
        if (event && this.state.eventEndsAt > startAt && this.state.eventEndsAt < intervalEnd)
            boundaries.push(this.state.eventEndsAt);
        boundaries.sort((a, b) => a - b);
        const gained = emptyInventory();
        for (let index = 0; index < boundaries.length - 1; index += 1) {
            const segmentStart = boundaries[index];
            const segmentEnd = boundaries[index + 1];
            const segmentSeconds = Math.max(0, segmentEnd - segmentStart) / 1000;
            if (segmentSeconds <= 0)
                continue;
            const boosted = this.state.productionBoostUntil > segmentStart ? 2 : 1;
            const eventActive = !!event && this.state.eventEndsAt > segmentStart;
            const eventProduction = eventActive ? event?.productionMultiplier ?? 1 : 1;
            for (const resource of resourceIds) {
                const eventResource = eventActive && event?.resource === resource ? event.multiplier : 1;
                gained[resource] += baseRates[resource] * segmentSeconds * boosted * eventProduction * eventResource;
            }
        }
        for (const resource of resourceIds)
            if (gained[resource] > 0)
                this.grant(resource, gained[resource], true);
        // Offline time is separate from active play time; manual quests never receive passive production.
        this.state.stats.offlineSeconds += Math.max(0, intervalEnd - startAt) / 1000;
        this.afterStateChange();
        this.updateTimedSystems(0, now);
        return { seconds: Math.max(0, intervalEnd - startAt) / 1000, gained };
    }
    activateProductionBoost(now = Date.now(), durationMs = 5 * 60000) {
        if (!Number.isFinite(now) || !Number.isFinite(durationMs) || durationMs <= 0)
            return;
        this.state.productionBoostUntil = Math.min(Number.MAX_SAFE_INTEGER, Math.max(now, this.state.productionBoostUntil) + durationMs);
    }
    skipTutorial() { this.state.tutorialSkipped = true; }
    afterStateChange() {
        this.syncQuest('gather', this.state.stats.totalGathered);
        this.syncQuest('build', this.state.stats.buildingsBuilt);
        this.syncQuest('unlock', this.state.unlockedZones.length - 1);
        this.syncQuest('produce', this.state.stats.totalProduced);
        if (!this.state.tutorialRewarded && this.state.stats.totalClicks >= 3 && this.state.stats.buildingsBuilt > 0) {
            this.state.tutorialRewarded = true;
            this.state.inventory.wood += 50;
        }
        this.checkAchievements();
    }
    replaceState(state) { this.operation = null; this.state = state; this.eventAccumulator = 0; this.achievementAccumulator = 0; }
    canDailyVideo(now = Date.now()) { return Number.isFinite(now) && Math.floor(now / DAY_MS) > Math.floor(this.state.lastDailyVideoClaim / DAY_MS); }
    syncQuest(kind, progress) {
        const completed = [];
        for (const quest of this.state.quests) {
            if (quest.kind !== kind || quest.completed)
                continue;
            quest.progress = Math.min(quest.target, Math.max(quest.progress, progress));
            if (quest.progress >= quest.target) {
                quest.completed = true;
                completed.push(quest.title);
                for (const [resource, amount] of Object.entries(quest.reward))
                    this.state.inventory[resource] += amount ?? 0;
            }
        }
        return completed;
    }
    claimDailyReward(now = Date.now()) {
        if (!Number.isFinite(now))
            return { ok: false, reason: 'Некорректное время.' };
        const today = Math.floor(now / DAY_MS);
        const lastDay = Math.floor(this.state.lastDailyClaim / DAY_MS);
        if (today <= lastDay)
            return { ok: false, reason: 'Ежедневная награда уже получена. Возвращайтесь завтра.' };
        this.state.dailyStreak = lastDay === today - 1 ? Math.min(7, this.state.dailyStreak + 1) : 1;
        const rewards = [
            { wood: 80, berries: 40 }, { stone: 80, fiber: 30 }, { copper: 12 },
            { crystal: 3 }, { wood: 300, stone: 200 }, { iron: 18 }, { relic: 1, crystal: 5 }
        ];
        const reward = rewards[(this.state.dailyStreak - 1) % rewards.length];
        for (const [resource, amount] of Object.entries(reward))
            this.state.inventory[resource] += amount ?? 0;
        if (this.state.dailyStreak === 7)
            this.activateProductionBoost(now, 60 * 60000);
        this.state.lastDailyClaim = now;
        return { ok: true, reward, streak: this.state.dailyStreak };
    }
    claimDailyVideoReward(now = Date.now()) {
        if (!Number.isFinite(now))
            return { ok: false, reason: 'Некорректное время.' };
        const today = Math.floor(now / DAY_MS);
        if (!this.canDailyVideo(now))
            return { ok: false, reason: 'Бонус за видео уже получен сегодня.' };
        const reward = { wood: 150, stone: 75, berries: 60 };
        for (const [resource, amount] of Object.entries(reward))
            this.state.inventory[resource] += amount ?? 0;
        this.state.lastDailyVideoClaim = now;
        return { ok: true, reward };
    }
    buyPet(id) {
        const pet = PETS.find((item) => item.id === id);
        if (!pet)
            return { ok: false, reason: 'Неизвестный помощник.' };
        if (this.state.pets.includes(id))
            return { ok: false, reason: 'Этот помощник уже с вами.' };
        if (this.state.prestigePoints < pet.cost)
            return { ok: false, reason: 'Недостаточно очков престижа.' };
        this.state.prestigePoints -= pet.cost;
        this.state.pets.push(id);
        this.checkAchievements();
        return { ok: true };
    }
    prestigeReward() {
        if (!this.state.lighthouseLaunched)
            return 0;
        return Math.max(1, Math.floor(this.state.stats.totalGathered / PRESTIGE_GATHER_DIVISOR) + Math.floor(this.state.stats.totalProduced / PRESTIGE_PRODUCTION_DIVISOR) + Math.max(0, this.state.unlockedZones.length - 1));
    }
    prestige(now = Date.now()) {
        if (!Number.isFinite(now) || !this.state.lighthouseLaunched)
            return { ok: false, reason: 'Сначала завершите экспедицию и зажгите маяк.' };
        const earned = this.prestigeReward();
        const previous = this.state;
        const fresh = createNewGame(now);
        fresh.campaign = { ...previous.campaign };
        fresh.legacy = { ...previous.legacy };
        fresh.prestigePoints = previous.prestigePoints + earned;
        fresh.totalPrestiges = previous.totalPrestiges + 1;
        fresh.pets = [...previous.pets];
        fresh.dailyStreak = previous.dailyStreak;
        fresh.lastDailyClaim = previous.lastDailyClaim;
        fresh.lastDailyVideoClaim = previous.lastDailyVideoClaim;
        fresh.settings = { ...previous.settings };
        fresh.achievements = [...new Set([...previous.achievements, 'prestige'])];
        fresh.stats.totalPrestigePoints = previous.stats.totalPrestigePoints + earned;
        fresh.stats.playSeconds = previous.stats.playSeconds;
        fresh.stats.offlineSeconds = previous.stats.offlineSeconds;
        fresh.stats.lifetimeGathered = previous.stats.lifetimeGathered;
        fresh.stats.lifetimeProduced = previous.stats.lifetimeProduced;
        fresh.lifetimeOperations = previous.lifetimeOperations;
        fresh.tutorialSkipped = true;
        fresh.tutorialRewarded = previous.tutorialRewarded;
        this.replaceState(fresh);
        this.checkAchievements();
        this.achievementAccumulator = 0;
        return { ok: true, points: earned };
    }
    lighthouseCost() { return { ...LIGHTHOUSE_COST }; }
    buildLighthouse() {
        if (this.state.lighthouseBuilt)
            return { ok: false, reason: 'Маяк уже построен.' };
        if (this.state.unlockedZones.length < ZONES.length)
            return { ok: false, reason: 'Нужно исследовать все территории.' };
        if (!this.spend(this.lighthouseCost()))
            return { ok: false, reason: 'Не хватает ресурсов для строительства маяка.' };
        this.state.lighthouseBuilt = true;
        this.checkAchievements();
        return { ok: true };
    }
    launchLighthouse() {
        if (!this.state.lighthouseBuilt)
            return { ok: false, reason: 'Сначала постройте маяк.' };
        if (this.state.lighthouseLaunched)
            return { ok: false, reason: 'Маяк уже запущен.' };
        if (this.state.inventory.relic < LIGHTHOUSE_RELIC_COST)
            return { ok: false, reason: `Нужно ${LIGHTHOUSE_RELIC_COST} древних реликвий.` };
        this.state.inventory.relic -= LIGHTHOUSE_RELIC_COST;
        this.state.lighthouseLaunched = true;
        this.checkAchievements();
        return { ok: true };
    }
    startOperation(now = Date.now(), automatic = false) {
        if (!Number.isFinite(now))
            return { ok: false, reason: 'Некорректное время.' };
        if (automatic && this.state.lifetimeOperations < AUTO_OPERATION_UNLOCK)
            return { ok: false, reason: 'Автоспасение пока закрыто.' };
        if (this.state.legacy.finishedAt)
            return { ok: false, reason: 'Кампания уже завершена.' };
        if (!this.state.lighthouseLaunched)
            return { ok: false, reason: 'Сначала активируйте маяк.' };
        if (this.operation && this.operation.endsAt > now)
            return { ok: false, reason: 'Операция уже идёт.' };
        if (now < this.state.campaign.nextOperationAt)
            return { ok: false, reason: 'Следующий сигнал ещё не получен.' };
        const kind = operationKind(this.state), def = OPERATIONS[kind];
        this.operation = { step: 0, endsAt: now + def.duration, kind, total: def.steps, duration: def.duration, auto: automatic, nextStepAt: now + AUTO_STEP_MS };
        return { ok: true };
    }
    hitOperation(step, now = Date.now()) {
        if (!Number.isFinite(now) || !Number.isInteger(step) || !this.operation || now >= this.operation.endsAt || step !== this.operation.step)
            return { ok: false, reason: 'Сигнал потерян.' };
        const operation = this.operation;
        if (operation.auto && now < (operation.nextStepAt ?? now))
            return { ok: false, reason: 'Дождитесь следующего сигнала.' };
        operation.nextStepAt = now + AUTO_STEP_MS;
        if (++operation.step < operation.total)
            return { ok: true };
        this.operation = null;
        const c = this.state.campaign;
        if (c.chapter === PROJECTS.length)
            this.state.legacy.operations++;
        else
            c.operations++;
        this.state.lifetimeOperations++;
        const rescued = 5 + c.chapter * 5;
        c.rescued += rescued;
        c.nextOperationAt = now + OPERATION_COOLDOWN;
        const scale = c.chapter + 1, reward = {};
        for (const [id, n] of Object.entries(OPERATIONS[operation.kind].reward)) {
            this.state.inventory[id] += n * scale;
            reward[id] = n * scale;
        }
        return { ok: true, complete: true, kind: operation.kind, reward, rescued };
    }
    completeProject() {
        const r = campaignRequirements(this.state);
        if (!r || !r.ready || !this.spend(r.project.cost))
            return { ok: false, reason: 'Выполните все условия проекта.' };
        this.state.campaign.chapter++;
        this.state.campaign.produced = 0;
        this.state.campaign.operations = 0;
        this.operation = null;
        this.state.prestigePoints += 2;
        this.state.stats.totalPrestigePoints += 2;
        this.checkAchievements();
        return { ok: true, name: r.project.name };
    }
    completeLegacy(now = Date.now()) {
        if (!Number.isFinite(now))
            return { ok: false, reason: 'Некорректное время.' };
        const r = legacyRequirements(this.state);
        if (!r?.ready || !this.spend(r.goal.cost))
            return { ok: false, reason: 'Выполните все условия проекта.' };
        this.state.legacy.completed++;
        this.operation = null;
        this.state.prestigePoints += 3;
        this.state.stats.totalPrestigePoints += 3;
        const final = this.state.legacy.completed === LEGACY_GOALS.length;
        if (final)
            this.state.legacy.finishedAt = now;
        this.checkAchievements();
        return { ok: true, name: r.goal.name, icon: r.goal.icon, final };
    }
    checkAchievements() {
        const s = this.state;
        s.stats.buildingsBuilt = buildingIds.reduce((sum, id) => sum + s.buildings[id], 0);
        const checks = {
            first_click: s.stats.totalClicks > 0,
            hundred: s.stats.totalGathered >= 100,
            first_building: s.stats.buildingsBuilt >= 1,
            five_buildings: s.stats.buildingsBuilt >= 5,
            forest: s.unlockedZones.includes('forest'),
            three_zones: s.unlockedZones.length >= 3,
            first_metal: s.inventory.copper > 0 || s.inventory.iron > 0,
            crystal: s.inventory.crystal > 0,
            lighthouse: s.lighthouseLaunched,
            critical_10: s.stats.criticalHits >= 10,
            pet_friend: s.pets.length > 0,
            prestige: s.totalPrestiges > 0
        };
        for (const achievement of ACHIEVEMENTS)
            if (checks[achievement.id] && !s.achievements.includes(achievement.id))
                s.achievements.push(achievement.id);
        if (ACHIEVEMENTS.every(a => a.id === 'island_legend' || s.achievements.includes(a.id)) && !s.achievements.includes('island_legend'))
            s.achievements.push('island_legend');
    }
    getAchievementDefinitions() { return ACHIEVEMENTS; }
}
