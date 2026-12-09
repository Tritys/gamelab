import { SAVE_KEY } from '../GameConfig.js';
export class YandexPlatform {
    constructor() {
        Object.defineProperty(this, "sdk", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "player", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "storage", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "adBusy", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "playing", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "cloudQueue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: Promise.resolve()
        });
        Object.defineProperty(this, "lastCloud", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "cloudReadOk", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "lifecycleCleanup", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "initPromise", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "available", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
    }
    get advertising() { return this.adBusy; }
    get language() { return this.sdk?.environment?.i18n?.lang; }
    get guest() { return this.player?.isAuthorized?.() === false || this.player?.getMode?.() === 'lite'; }
    gameplay(active) {
        if (!this.available || this.playing === active)
            return;
        try {
            if (active)
                this.sdk?.features?.GameplayAPI?.start();
            else
                this.sdk?.features?.GameplayAPI?.stop();
            this.playing = active;
        }
        catch { /* optional */ }
    }
    bindLifecycle(pause, resume) {
        this.sdk?.on?.('game_api_pause', pause);
        this.sdk?.on?.('game_api_resume', resume);
        this.lifecycleCleanup = () => { this.sdk?.off?.('game_api_pause', pause); this.sdk?.off?.('game_api_resume', resume); };
    }
    destroy() { this.gameplay(false); this.lifecycleCleanup?.(); }
    async readCloud(timeoutMs = 4500) {
        const candidates = [];
        if (!this.available)
            return candidates;
        let expired = false;
        let timer = 0;
        const read = async () => {
            await Promise.all([
                (async () => { try {
                    const storage = await this.sdk?.getStorage?.() ?? null;
                    if (expired)
                        return;
                    this.storage = storage;
                    const raw = storage?.getItem(SAVE_KEY);
                    if (raw) {
                        try {
                            candidates.push(JSON.parse(raw));
                        }
                        catch {
                            console.warn('Ignoring malformed platform storage save.');
                        }
                    }
                }
                catch { /* optional */ } })(),
                (async () => { try {
                    const player = await this.sdk?.getPlayer?.() ?? null;
                    if (expired)
                        return;
                    this.player = player;
                    if (player?.getData) {
                        const data = await player.getData(['survivalClicker']);
                        if (expired)
                            return;
                        candidates.push(data.survivalClicker);
                        this.cloudReadOk = true;
                    }
                }
                catch { /* do not overwrite unread cloud */ } })()
            ]);
        };
        try {
            await Promise.race([read(), new Promise(resolve => { timer = window.setTimeout(() => { expired = true; resolve(); }, timeoutMs); })]);
        }
        finally {
            window.clearTimeout(timer);
        }
        return candidates;
    }
    saveCloud(state, force = false) {
        if (!this.available)
            return;
        const now = Date.now();
        if (!force && now - this.lastCloud < 30000)
            return;
        this.lastCloud = now;
        const raw = JSON.stringify(state);
        try {
            this.storage?.setItem(SAVE_KEY, raw);
        }
        catch { /* optional */ }
        if (!this.cloudReadOk || !this.player?.setData || raw.length > 190000)
            return;
        const snapshot = JSON.parse(raw);
        this.cloudQueue = this.cloudQueue.then(async () => { await this.player?.setData?.({ survivalClicker: snapshot }, force); }).catch(() => undefined);
    }
    get rewardedAvailable() { return typeof this.sdk?.adv?.showRewardedVideo === 'function'; }
    get interstitialAvailable() { return typeof this.sdk?.adv?.showFullscreenAdv === 'function'; }
    init() {
        if (this.initPromise)
            return this.initPromise;
        this.initPromise = this.initOnce();
        return this.initPromise;
    }
    async initOnce() {
        try {
            if (!window.YaGames && ['localhost', '127.0.0.1', '::1'].includes(location.hostname))
                return;
            if (!window.YaGames && !(await this.loadSdk()))
                return;
            if (!window.YaGames)
                return;
            let timeout = 0;
            try {
                this.sdk = await Promise.race([
                    window.YaGames.init(),
                    new Promise((_, reject) => { timeout = window.setTimeout(() => reject(new Error('Yandex SDK initialization timeout')), 10000); })
                ]);
            }
            finally {
                if (timeout)
                    window.clearTimeout(timeout);
            }
            this.available = !!this.sdk;
        }
        catch (error) {
            console.info('Yandex Games SDK is not available. Running in browser mode.', error);
            this.available = false;
        }
    }
    loadSdk() {
        if (window.YaGames)
            return Promise.resolve(true);
        if (YandexPlatform.sdkScriptPromise)
            return YandexPlatform.sdkScriptPromise;
        YandexPlatform.sdkScriptPromise = new Promise((resolve) => {
            const host = window.location.hostname.toLowerCase();
            const onYandexHost = host === 'yandex.ru' || host.endsWith('.yandex.ru') || host === 'yandex.com' || host.endsWith('.yandex.com') || host.endsWith('.yandex.net');
            const expectedSrc = onYandexHost ? '/sdk.js' : 'https://sdk.games.s3.yandex.net/sdk.js';
            const absoluteSrc = new URL(expectedSrc, document.baseURI).href;
            const existing = Array.from(document.querySelectorAll('script[src]')).find(script => script.src === absoluteSrc);
            const script = existing ?? document.createElement('script');
            if (!existing) {
                script.src = expectedSrc;
                script.async = true;
            }
            let done = false;
            const finish = (success) => {
                if (done)
                    return;
                done = true;
                window.clearTimeout(timer);
                resolve(success && !!window.YaGames);
            };
            const timer = window.setTimeout(() => finish(false), 10000);
            script.addEventListener('load', () => finish(true), { once: true });
            script.addEventListener('error', () => finish(false), { once: true });
            if (window.YaGames)
                finish(true);
            else if (!existing)
                document.head.appendChild(script);
        });
        return YandexPlatform.sdkScriptPromise;
    }
    ready() {
        try {
            this.sdk?.features?.LoadingAPI?.ready?.();
        }
        catch (error) {
            console.warn('Yandex LoadingAPI.ready failed.', error);
        }
    }
    async rewardedAd(onReward) {
        const show = this.sdk?.adv?.showRewardedVideo;
        if (typeof show !== 'function' || this.adBusy)
            return false;
        this.adBusy = true;
        return new Promise((resolve) => {
            let finished = false;
            let rewarded = false;
            const finish = () => {
                if (finished)
                    return;
                finished = true;
                this.adBusy = false;
                window.clearTimeout(timer);
                resolve(rewarded);
            };
            const timer = window.setTimeout(finish, 120000);
            try {
                const result = show.call(this.sdk?.adv, { callbacks: {
                        onRewarded: () => { if (!finished && !rewarded) {
                            rewarded = true;
                            try {
                                onReward();
                            }
                            catch (error) {
                                console.warn(error);
                            }
                        } },
                        onClose: finish,
                        onError: (error) => { console.warn('Rewarded video error:', error); finish(); }
                    } });
                if (result && typeof result.then === 'function')
                    result.catch((error) => { console.warn('Rewarded video promise rejected:', error); finish(); });
            }
            catch (error) {
                console.warn('Could not show rewarded video:', error);
                finish();
            }
        });
    }
    async interstitialAd() {
        const show = this.sdk?.adv?.showFullscreenAdv;
        if (typeof show !== 'function' || this.adBusy)
            return false;
        this.adBusy = true;
        return new Promise((resolve) => {
            let finished = false;
            const finish = (success) => {
                if (finished)
                    return;
                finished = true;
                this.adBusy = false;
                window.clearTimeout(timer);
                resolve(success);
            };
            const timer = window.setTimeout(() => finish(false), 30000);
            try {
                const result = show.call(this.sdk?.adv, { callbacks: {
                        onClose: (shown) => finish(shown !== false),
                        onError: (error) => { console.warn('Interstitial error:', error); finish(false); },
                        onOffline: () => finish(false)
                    } });
                if (result && typeof result.then === 'function')
                    result.catch((error) => { console.warn('Interstitial promise rejected:', error); finish(false); });
            }
            catch (error) {
                console.warn('Could not show interstitial.', error);
                finish(false);
            }
        });
    }
    async submitLeaderboardScore(name, score) {
        try {
            const player = this.player ?? await this.sdk?.getPlayer?.();
            if (this.sdk?.isAvailableMethod && !(await this.sdk.isAvailableMethod('leaderboards.setScore')))
                return false;
            const leaderboards = this.sdk?.leaderboards;
            if (!player || !leaderboards?.setScore)
                return false;
            await leaderboards.setScore(name, Math.max(0, Math.floor(score)));
            return true;
        }
        catch (error) {
            console.warn('Leaderboard score could not be submitted.', error);
            return false;
        }
    }
    async unlockAchievement(name) {
        try {
            await this.sdk?.features?.Achievements?.unlock?.(name);
        }
        catch (error) {
            console.info('Platform achievements are unavailable for this game configuration.', error);
        }
    }
}
Object.defineProperty(YandexPlatform, "sdkScriptPromise", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: null
});
