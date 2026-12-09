import { PROJECTS, LEGACY_GOALS } from './Campaign.js';
import { ACHIEVEMENTS, BACKUP_KEY, BUILDINGS, PETS, SAVE_KEY, SAVE_VERSION, UPGRADES } from '../GameConfig.js';
import { createNewGame } from './GameModel.js';
const resources = ['wood', 'stone', 'berries', 'fiber', 'copper', 'iron', 'crystal', 'relic'];
const tools = ['stoneAxe', 'stonePick', 'ironAxe', 'ironPick', 'crystalTools'];
const buildings = BUILDINGS.map(b => b.id);
const upgrades = ['strongHands', 'keenEye', 'machineGears', 'logistics', 'deepMining', 'efficientHarvest', 'automatedAssembly', 'fieldResearch', 'relicLore'];
const zones = ['coast', 'forest', 'highlands', 'marsh', 'ashen'];
const eventIds = ['berryTide', 'copperRush', 'storm'];
const petIds = PETS.map((pet) => pet.id);
function finite(value, fallback = 0, max = Number.MAX_SAFE_INTEGER) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : fallback;
}
function isObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}
export class SaveManager {
    static normalize(input) {
        if (!isObject(input) || !isObject(input.inventory))
            return null;
        const version = Number(input.version);
        if (version !== 1 && version !== 2 && version !== 3 && version !== 4 && version !== 5 && version !== SAVE_VERSION)
            return null;
        const now = Date.now();
        const createdAt = finite(input.createdAt, now, 9e15);
        const base = createNewGame(createdAt);
        for (const id of resources)
            base.inventory[id] = finite(input.inventory[id]);
        if (isObject(input.tools))
            for (const id of tools)
                base.tools[id] = input.tools[id] === true;
        if (isObject(input.buildings))
            for (const id of buildings)
                base.buildings[id] = Math.floor(finite(input.buildings[id], 0, 1000000));
        if (isObject(input.upgrades))
            for (const id of upgrades) {
                const maxLevel = UPGRADES.find((item) => item.id === id)?.maxLevel ?? 0;
                base.upgrades[id] = Math.floor(finite(input.upgrades[id], 0, maxLevel));
            }
        const rawUnlocked = Array.isArray(input.unlockedZones) ? input.unlockedZones : ['coast'];
        const unlocked = [...new Set(rawUnlocked.filter((id) => zones.includes(id)))];
        if (!unlocked.includes('coast'))
            unlocked.unshift('coast');
        base.unlockedZones = unlocked;
        base.activeZone = zones.includes(input.activeZone) && unlocked.includes(input.activeZone) ? input.activeZone : unlocked[0];
        // A profile cannot gain production from buildings in regions it has not unlocked.
        for (const building of BUILDINGS)
            if (!unlocked.includes(building.zone))
                base.buildings[building.id] = 0;
        const statKeys = Object.keys(base.stats);
        if (isObject(input.stats))
            for (const key of statKeys)
                base.stats[key] = finite(input.stats[key], base.stats[key]);
        base.stats.lifetimeGathered = Math.max(base.stats.lifetimeGathered, base.stats.totalGathered);
        base.stats.lifetimeProduced = Math.max(base.stats.lifetimeProduced, base.stats.totalProduced);
        base.stats.buildingsBuilt = buildings.reduce((sum, id) => sum + base.buildings[id], 0);
        base.stats.toolsCrafted = tools.filter((id) => base.tools[id]).length;
        base.stats.zonesUnlocked = unlocked.length;
        base.stats.totalPrestigePoints = Math.max(base.stats.totalPrestigePoints, finite(input.prestigePoints));
        const knownAchievements = new Set(ACHIEVEMENTS.map((item) => item.id));
        base.achievements = Array.isArray(input.achievements)
            ? [...new Set(input.achievements.filter((id) => typeof id === 'string' && knownAchievements.has(id)))].slice(0, ACHIEVEMENTS.length)
            : [];
        base.lighthouseLaunched = input.lighthouseLaunched === true;
        base.lighthouseBuilt = input.lighthouseBuilt === true || base.lighthouseLaunched;
        if (!base.lighthouseLaunched)
            base.buildings.relicReactor = 0;
        base.stats.buildingsBuilt = buildings.reduce((sum, id) => sum + base.buildings[id], 0);
        if (isObject(input.campaign)) {
            base.campaign.chapter = Math.floor(finite(input.campaign.chapter, 0, PROJECTS.length));
            base.campaign.produced = finite(input.campaign.produced, 0, 1e15);
            base.campaign.operations = Math.floor(finite(input.campaign.operations, 0, 1e6));
            base.campaign.rescued = Math.floor(finite(input.campaign.rescued, 0, 1e9));
            base.campaign.nextOperationAt = finite(input.campaign.nextOperationAt, 0, now + 45000);
        }
        if (base.campaign.chapter === PROJECTS.length && isObject(input.legacy)) {
            base.legacy.completed = Math.floor(finite(input.legacy.completed, 0, LEGACY_GOALS.length));
            base.legacy.produced = finite(input.legacy.produced, 0, 1e15);
            base.legacy.operations = Math.floor(finite(input.legacy.operations, 0, 1e9));
            base.legacy.clicks = Math.floor(finite(input.legacy.clicks, 0, 1e12));
            base.legacy.finishedAt = base.legacy.completed === LEGACY_GOALS.length ? finite(input.legacy.finishedAt, now, now) || now : 0;
        }
        base.productionBoostUntil = finite(input.productionBoostUntil, 0, 9e15);
        // Version 1 -> 2 migration: all new progression systems receive safe defaults.
        base.prestigePoints = finite(input.prestigePoints);
        base.totalPrestiges = Math.floor(finite(input.totalPrestiges, 0, 1000000));
        base.pets = Array.isArray(input.pets) ? [...new Set(input.pets.filter((id) => petIds.includes(id)))] : [];
        base.dailyStreak = Math.floor(finite(input.dailyStreak, 0, 7));
        base.lastDailyClaim = finite(input.lastDailyClaim, 0, 9e15);
        base.lastDailyVideoClaim = finite(input.lastDailyVideoClaim, 0, 9e15);
        if (Array.isArray(input.quests)) {
            const questMap = new Map(input.quests.filter(isObject).map((quest) => [String(quest.id), quest]));
            base.quests = base.quests.map((quest) => {
                const raw = questMap.get(quest.id);
                if (!raw)
                    return quest;
                const progress = finite(raw.progress, 0, quest.target);
                return { ...quest, progress, completed: raw.completed === true || progress >= quest.target };
            });
        }
        base.activeEvent = eventIds.includes(input.activeEvent) ? input.activeEvent : null;
        base.eventEndsAt = finite(input.eventEndsAt, 0, 9e15);
        base.nextEventAt = finite(input.nextEventAt, now + 5 * 60000, 9e15);
        // Keep an event that expired during the offline interval so GameModel can credit its elapsed portion.
        if (!base.activeEvent)
            base.eventEndsAt = 0;
        if (!isObject(input.goldenNode) || !resources.includes(input.goldenNode.resource) || finite(input.goldenNode.expiresAt) <= now)
            base.goldenNode = null;
        else
            base.goldenNode = { resource: input.goldenNode.resource, expiresAt: finite(input.goldenNode.expiresAt, 0, 9e15) };
        if (isObject(input.settings)) {
            base.settings = {
                animations: input.settings.animations !== false,
                sound: input.settings.sound !== false,
                vibration: input.settings.vibration !== false,
                volume: finite(input.settings.volume, 0.6, 1),
                quality: input.settings.quality === 'low' ? 'low' : 'high',
                language: input.settings.language === 'en' || input.settings.language === 'ru' ? input.settings.language : 'auto',
                compactNumbers: input.settings.compactNumbers !== false
            };
        }
        base.savedAt = finite(input.savedAt, now, now);
        base.tutorialRewarded = input.tutorialRewarded === true || (version < 3 && base.stats.buildingsBuilt > 0);
        base.tutorialSkipped = input.tutorialSkipped === true || base.totalPrestiges > 0;
        const completedOperations = PROJECTS.slice(0, base.campaign.chapter).reduce((sum, p) => sum + p.operations, 0) + base.campaign.operations + base.legacy.operations;
        base.lifetimeOperations = Math.max(completedOperations, Math.floor(finite(input.lifetimeOperations, 0, 1e9)));
        base.createdAt = createdAt;
        base.version = SAVE_VERSION;
        return base;
    }
    static readLocal() {
        try {
            const current = localStorage.getItem(SAVE_KEY);
            if (current) {
                const parsed = this.normalize(JSON.parse(current));
                if (parsed)
                    return parsed;
            }
        }
        catch (error) {
            console.warn('The primary save is unreadable; trying its backup.', error);
        }
        try {
            const backup = localStorage.getItem(BACKUP_KEY);
            if (backup)
                return this.normalize(JSON.parse(backup));
        }
        catch (error) {
            console.warn('The backup save is unreadable.', error);
        }
        return null;
    }
    static async readBest() {
        const local = this.readLocal();
        let indexed = null;
        try {
            indexed = await this.readIndexedDb();
        }
        catch (error) {
            console.warn('IndexedDB could not be queried; using browser storage.', error);
        }
        if (!indexed)
            return local;
        if (!local || indexed.savedAt > local.savedAt)
            return indexed;
        return local;
    }
    static writeLocal(state, savedAt = Date.now()) {
        state.version = SAVE_VERSION;
        state.savedAt = savedAt;
        const serialized = JSON.stringify(state);
        let localSaved = false;
        try {
            const previousRaw = localStorage.getItem(SAVE_KEY);
            if (previousRaw) {
                let previousValid = false;
                try {
                    previousValid = this.normalize(JSON.parse(previousRaw)) !== null;
                }
                catch (error) {
                    console.warn('Skipping invalid primary save while rotating backup.', error);
                }
                if (previousValid) {
                    try {
                        localStorage.setItem(BACKUP_KEY, previousRaw);
                    }
                    catch (error) {
                        console.warn('Could not rotate the save backup; keeping the current profile.', error);
                    }
                }
            }
            localStorage.setItem(SAVE_KEY, serialized);
            localSaved = true;
        }
        catch (error) {
            console.warn('localStorage save failed; IndexedDB will be attempted.', error);
        }
        // IndexedDB remains a fallback even when localStorage is blocked or full.
        const snapshot = JSON.parse(serialized);
        this.pendingWrite = this.pendingWrite.then(() => this.writeIndexedDb(snapshot)).catch(() => undefined);
        return localSaved;
    }
    static export(state) {
        return JSON.stringify({ app: 'survival-clicker', version: SAVE_VERSION, exportedAt: Date.now(), save: state }, null, 2);
    }
    static import(value) {
        if (!isObject(value))
            return null;
        const envelope = value;
        if (envelope.app !== undefined && envelope.app !== 'survival-clicker')
            return null;
        if (envelope.app === 'survival-clicker' && envelope.version !== undefined && (!isObject(envelope.save) || Number(envelope.version) !== Number(envelope.save.version)))
            return null;
        return this.normalize(envelope.app === 'survival-clicker' ? envelope.save : value);
    }
    static openDb() {
        if (typeof indexedDB === 'undefined')
            return Promise.resolve(null);
        return new Promise((resolve) => {
            try {
                const request = indexedDB.open('survival-clicker-db', 1);
                request.onupgradeneeded = () => {
                    const db = request.result;
                    if (!db.objectStoreNames.contains('saves'))
                        db.createObjectStore('saves');
                };
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => { console.warn('IndexedDB is unavailable; localStorage remains active.', request.error); resolve(null); };
                request.onblocked = () => resolve(null);
            }
            catch (error) {
                console.warn('IndexedDB access was blocked; localStorage remains active.', error);
                resolve(null);
            }
        });
    }
    static async readIndexedDb() {
        const db = await this.openDb();
        if (!db)
            return null;
        return new Promise((resolve) => {
            try {
                const request = db.transaction('saves', 'readonly').objectStore('saves').get('primary');
                request.onsuccess = () => { const result = this.normalize(request.result); db.close(); resolve(result); };
                request.onerror = () => { console.warn('Could not read IndexedDB save.', request.error); db.close(); resolve(null); };
            }
            catch (error) {
                console.warn('IndexedDB read transaction failed.', error);
                db.close();
                resolve(null);
            }
        });
    }
    static async writeIndexedDb(state) {
        try {
            const db = await this.openDb();
            if (!db)
                return;
            await new Promise((resolve) => {
                try {
                    const transaction = db.transaction('saves', 'readwrite');
                    transaction.objectStore('saves').put(state, 'primary');
                    transaction.oncomplete = () => { db.close(); resolve(); };
                    transaction.onerror = () => { console.warn('Could not update IndexedDB save.', transaction.error); db.close(); resolve(); };
                    transaction.onabort = () => { db.close(); resolve(); };
                }
                catch (error) {
                    console.warn('IndexedDB write transaction failed.', error);
                    db.close();
                    resolve();
                }
            });
        }
        catch (error) {
            console.warn('IndexedDB write skipped; localStorage remains active.', error);
        }
    }
}
Object.defineProperty(SaveManager, "pendingWrite", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: Promise.resolve()
});
