import { t, setLanguage } from './i18n/locale.js';
import { AudioManager } from './core/AudioManager.js';
import { SessionClock } from './core/SessionClock.js';
import Phaser from '../vendor/PhaserRuntime.js';

import { eventInfo, resourceIcon, LIGHTHOUSE_RELIC_COST, SAVE_INTERVAL_MS } from './GameConfig.js';
import { OPERATIONS } from './core/Campaign.js';
import { GameModel, createNewGame } from './core/GameModel.js';
import { SaveManager } from './core/SaveManager.js';
import { YandexPlatform } from './platform/YandexPlatform.js';
import { GameScene } from './core/GameScene.js';
import { GameUI } from './ui/GameUI.js';
async function startGame() {
    const loading = document.getElementById('game-loading');
    const uiRoot = document.getElementById('ui-layer');
    if (!uiRoot)
        throw new Error('Missing #ui-layer root element.');
    const loadingProgress = document.getElementById('loading-progress');
    const loadingTip = document.getElementById('loading-tip');
    const loadingTips = ['Совет: улучшения усиливают ручную добычу и производство.', 'Совет: здания в новых биомах открывают доступ к редким ресурсам.', 'Совет: не забывайте забирать ежедневные награды.', 'Совет: золотые узлы дают ×20 ресурса — нажмите на них до исчезновения.'];
    let loadingValue = 12;
    let loadingTipIndex = 0;
    const loadingTimer = window.setInterval(() => {
        loadingValue = Math.min(92, loadingValue + 4);
        if (loadingProgress)
            loadingProgress.value = loadingValue;
        if (loadingTip && loadingValue % 20 === 0) {
            loadingTipIndex = (loadingTipIndex + 1) % loadingTips.length;
            loadingTip.textContent = loadingTips[loadingTipIndex];
        }
    }, 180);
    const platform = new YandexPlatform();
    const platformInit = platform.init();
    const local = await SaveManager.readBest();
    await platformInit;
    const remote = await platform.readCloud(4500);
    const loaded = [local, ...remote.map(value => SaveManager.normalize(value))].filter((v) => v !== null).sort((a, b) => b.savedAt - a.savedAt)[0] ?? null;
    const audio = new AudioManager();
    const model = new GameModel(loaded ?? createNewGame());
    setLanguage(model.state.settings.language, platform.language);
    let offlineSummary = null;
    if (loaded) {
        const now = Date.now();
        const elapsed = Math.max(0, (now - loaded.savedAt) / 1000);
        if (elapsed > 0) {
            const result = model.applyOfflineProgress(elapsed, now, loaded.savedAt);
            const gains = Object.entries(result.gained).filter(([, amount]) => amount > 0).map(([id, amount]) => {
                return `${resourceIcon(id)} +${Math.floor(amount)}`;
            });
            if (gains.length)
                offlineSummary = `Пока вас не было (${formatDuration(result.seconds)}), производство принесло: ${gains.join(' · ')}.`;
        }
    }
    model.state.stats.sessionStartedAt = Date.now();
    model.state.stats.sessionActiveSeconds = 0;
    function haptic() { if (model.state.settings.vibration && model.lastGatherKind !== 'normal') {
        try {
            navigator.vibrate?.(model.lastGatherKind === 'golden' ? [30, 40, 55] : 25);
        }
        catch { /* optional hardware */ }
    } }
    const ui = new GameUI(uiRoot, {
        skipTutorial: () => { model.skipTutorial(); save(); refresh(); },
        gatherResource: id => { if (clock.paused || ui.modalOpen)
            return; const amount = model.gather(id); if (amount > 0) {
            scene?.feedback(id, amount, model.lastGatherKind);
            haptic();
            if (model.state.settings.sound)
                audio.play(model.lastGatherKind === 'normal' ? 'gather' : model.lastGatherKind, model.state.settings.volume);
            refresh();
        } },
        startOperation: (automatic = false) => { if (clock.paused || ui.modalOpen)
            return; const result = model.startOperation(Date.now(), automatic); if (result.ok && model.operation) {
            const def = OPERATIONS[model.operation.kind];
            ui.celebrate(def.icon, def.name, automatic ? 'Автоспасение: команда выполняет маршрут.' : 'Нажимайте на светящиеся цели по порядку!');
        }
        else
            ui.notify(result.reason ?? ''); refresh(); },
        hitOperation: step => finishOperationStep(step),
        completeProject: () => { if (clock.paused || ui.modalOpen)
            return; const result = model.completeProject(); if (result.ok) {
            ui.celebrate(model.state.campaign.chapter === 5 ? '🚀' : '🏙️', result.name ?? '', model.state.campaign.chapter === 5 ? 'Ковчег запущен. Человечество спасено!' : 'Новый этап открыт · +2 очка престижа');
            scene?.celebrate(model.state.campaign.chapter === 5);
            if (model.state.settings.sound)
                audio.play('victory', model.state.settings.volume);
            save(true);
        }
        else
            ui.notify(result.reason ?? ''); refresh(); },
        completeLegacy: () => { if (clock.paused || ui.modalOpen)
            return; const result = model.completeLegacy(); if (result.ok) {
            ui.celebrate(result.icon ?? '🏆', result.name ?? '', result.final ? 'Все испытания завершены!' : 'Наследие улучшено · +3 очка престижа');
            scene?.celebrate(false, result.final);
            if (model.state.settings.sound)
                audio.play('victory', model.state.settings.volume);
            save(true);
        }
        else
            ui.notify(result.reason ?? ''); refresh(); },
        getOperation: () => model.operation,
        buyBuilding: (id) => { const result = model.buyBuilding(id); actionResult(result, 'Постройка возведена. Производство запущено.'); if (result.ok)
            scene?.construction(); },
        buyTool: (id) => actionResult(model.buyTool(id), 'Инструмент создан. Ручная добыча стала эффективнее.'),
        buyUpgrade: (id) => actionResult(model.buyUpgrade(id), 'Исследование завершено. Эффект применён.'),
        buyPet: (id) => actionResult(model.buyPet(id), 'Новый помощник присоединился к экспедиции.'),
        unlockZone: (id) => {
            const result = model.unlockZone(id);
            if (result.ok) {
                scene?.setZone(id);
                ui.celebrate('🧭', 'Новая территория!', 'Новые ресурсы и производства');
            }
            actionResult(result, 'Новая территория открыта!');
        },
        selectZone: (id) => { model.setActiveZone(id); scene?.setZone(id); refresh(); ui.notify('Экспедиция переместилась в новую территорию.'); },
        buildLighthouse: () => actionResult(model.buildLighthouse(), `Маяк восстановлен. Осталось собрать ${LIGHTHOUSE_RELIC_COST} древних реликвий.`),
        launchLighthouse: () => {
            const result = model.launchLighthouse();
            actionResult(result, 'Маяк зажжён! Открыта операция «Ковчег».');
            if (result.ok) {
                ui.celebrate('🔆', 'Маяк зажжён!', 'Начинается спасение человечества');
                scene?.celebrate();
            }
            if (result.ok && platform.available) {
                // Yandex leaderboard type TIME, ascending (lower is better), milliseconds.
                const elapsed = Math.max(1000, Date.now() - model.state.createdAt);
                void platform.submitLeaderboardScore('fastest_lighthouse_time', Math.floor(elapsed));
                void platform.unlockAchievement('lighthouse');
            }
        },
        rewardBoost: async () => {
            if (model.state.productionBoostUntil > Date.now() || platform.advertising)
                return;
            if (!platform.rewardedAvailable) {
                ui.notify('Бонусное видео доступно после публикации игры на Яндекс Играх.');
                return;
            }
            const rewarded = await withAd(() => platform.rewardedAd(() => { model.activateProductionBoost(); refresh(); ui.notify('Производство удвоено на 5 минут!'); save(true); }));
            if (!rewarded)
                ui.notify('Просмотр видео не завершён. Бонус не начислен.');
        },
        claimDaily: () => {
            const result = model.claimDailyReward();
            if (!result.ok) {
                ui.notify(result.reason ?? 'Награда недоступна.');
                return;
            }
            const rewardText = Object.entries(result.reward ?? {}).map(([id, amount]) => `${resourceIcon(id)} +${amount}`).join(' · ');
            save();
            refresh();
            ui.notify(`День ${result.streak}/7 · ежедневная награда: ${rewardText}${result.streak === 7 ? ' · буст ×2 на час!' : ''}`);
        },
        dailyVideoReward: async () => {
            if (!platform.rewardedAvailable) {
                ui.notify('Видео-бонус доступен в опубликованной версии на Яндекс Играх.');
                return;
            }
            if (!model.canDailyVideo() || platform.advertising) {
                ui.notify('Бонус уже получен или видео открыто.');
                return;
            }
            let granted = false;
            const watched = await withAd(() => platform.rewardedAd(() => {
                const result = model.claimDailyVideoReward();
                if (result.ok) {
                    granted = true;
                    const rewardText = Object.entries(result.reward ?? {}).map(([id, amount]) => `${resourceIcon(id)} +${amount}`).join(' · ');
                    refresh();
                    ui.notify(`Видео-бонус получен: ${rewardText}`);
                }
                else
                    ui.notify(result.reason ?? 'Бонус недоступен.');
            }));
            if (granted) {
                save(true);
                ui.invalidateTab();
                refresh();
            }
            if (!watched || !granted)
                ui.notify('Видео не завершено. Награда не начислена.');
        },
        prestige: async () => {
            const earned = model.prestigeReward();
            if (!(await ui.confirm(`Экспортируйте сохранение перед сбросом. Начать новую экспедицию? Все ресурсы, территории, постройки и исследования будут сброшены. Вы сохраните глобальные проекты, спасённых людей, питомцев и получите ${earned} очков престижа (постоянный бонус к добыче).`)))
                return;
            const result = model.prestige();
            if (!result.ok) {
                ui.notify(result.reason ?? 'Престиж недоступен.');
                return;
            }
            stateReplaced();
            scene?.setZone('coast');
            save(true);
            refresh();
            ui.notify(`Новая эпоха началась! Получено ${result.points} очков престижа.`);
        },
        toggleSetting: (key) => { model.state.settings[key] = !model.state.settings[key]; if (key === 'sound') {
            if (model.state.settings.sound)
                audio.play('purchase', model.state.settings.volume);
            else
                audio.suspend();
        } refresh(); save(); },
        setLanguage: language => { model.state.settings.language = language; setLanguage(language, platform.language); ui.applyLocale(); scene?.setZone(model.state.activeZone); save(); refresh(); },
        setVolume: volume => { if (!Number.isFinite(volume))
            return; model.state.settings.volume = Math.max(0, Math.min(1, volume)); save(); refresh(); },
        setQuality: quality => { model.state.settings.quality = quality; save(); ui.notify('Качество применится при следующем запуске.'); refresh(); },
        getBuildingCost: (id) => model.getBuildingCost(id),
        getUpgradeCost: (id) => model.getUpgradeCost(id),
        getBuildingRate: (id, now) => model.getBuildingRate(id, now),
        getPrestigeReward: () => model.prestigeReward(),
        getPrestigeMultiplier: () => model.getPrestigeMultiplier(),
        getTotalRate: (now) => model.getTotalRate(now),
        reset: async () => {
            if (!(await ui.confirm('Начать новую экспедицию? Текущий прогресс будет заменён. Экспортируйте сохранение, если хотите его оставить.')))
                return;
            model.replaceState(createNewGame());
            stateReplaced();
            scene?.setZone('coast');
            save(true);
            refresh();
            ui.notify('Новая экспедиция началась. Удачи!');
        },
        exportSave: () => exportSave(model.state),
        importSave: async (value) => {
            const imported = SaveManager.import(value);
            if (!imported) {
                ui.notify('Файл сохранения повреждён или создан другой игрой.');
                return;
            }
            if (!(await ui.confirm('Заменить текущий прогресс импортированным сохранением?')))
                return;
            model.replaceState(imported);
            model.state.savedAt = Date.now();
            model.state.stats.sessionStartedAt = Date.now();
            stateReplaced();
            save(true);
            scene?.setZone(model.state.activeZone);
            refresh();
            ui.notify('Сохранение успешно загружено.');
        }
    });
    let scene = null;
    const config = {
        type: Phaser.AUTO,
        parent: 'game-canvas',
        backgroundColor: '#7ec4c9',
        width: 1280,
        height: 540,
        resolution: model.state.settings.quality === 'low' ? 1 : Math.min(2, window.devicePixelRatio || 1),
        scale: {
            mode: Phaser.Scale.RESIZE,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            min: { width: 320, height: 280 },
            max: { width: 2400, height: 1200 }
        },
        render: { antialias: model.state.settings.quality === 'high', pixelArt: false, roundPixels: true, powerPreference: 'high-performance' },
        input: { activePointers: 3, touch: { capture: true } },
        scene: [(scene = new GameScene((resource, _x, _y, golden = false) => {
                if (clock.paused || ui.modalOpen)
                    return 0;
                const amount = model.gather(resource, golden);
                if (amount > 0) {
                    haptic();
                    refresh();
                    if (model.state.settings.sound)
                        audio.play(model.lastGatherKind === 'normal' ? 'gather' : model.lastGatherKind, model.state.settings.volume);
                }
                return amount;
            }, model.state.activeZone, () => model.state.goldenNode, () => model.state.settings.animations, () => model.state, () => model.lastGatherKind))]
    };
    const game = new Phaser.Game(config);
    const knownAchievements = new Set(model.state.achievements);
    const knownCompletedQuests = new Set(model.state.quests.filter((quest) => quest.completed).map((quest) => quest.id));
    let lastEventId = model.state.activeEvent;
    let lastUi = 0;
    let activeSecondsSinceInterstitial = 0;
    function refresh(now = Date.now()) {
        ui.update(model.state, model.productionRates(now), now, platform.rewardedAvailable);
        scene?.syncSettlement();
        if (model.state.activeEvent && model.state.activeEvent !== lastEventId) {
            ui.notify(`Событие началось: ${eventInfo(model.state.activeEvent)?.title ?? 'Новое событие'}!`);
            if (!clock.paused && model.state.settings.sound)
                audio.play('event', model.state.settings.volume);
        }
        lastEventId = model.state.activeEvent;
        for (const quest of model.state.quests) {
            if (quest.completed && !knownCompletedQuests.has(quest.id)) {
                knownCompletedQuests.add(quest.id);
                ui.notify(`📜 Задание выполнено: ${quest.title}`);
            }
        }
        for (const achievement of model.state.achievements) {
            if (!knownAchievements.has(achievement)) {
                knownAchievements.add(achievement);
                const definition = model.getAchievementDefinitions().find((item) => item.id === achievement);
                if (!clock.paused && model.state.settings.sound)
                    audio.play(achievement === 'lighthouse' ? 'victory' : 'achievement', model.state.settings.volume);
                if (definition)
                    ui.notify(`🏅 Достижение получено: ${definition.title}`);
                if (platform.available)
                    void platform.unlockAchievement(achievement);
            }
        }
    }
    function finishOperationStep(step) { if (clock.paused || ui.modalOpen)
        return; const result = model.hitOperation(step); if (result.complete) {
        const def = OPERATIONS[result.kind ?? 0], reward = Object.entries(result.reward ?? {}).map(([id, n]) => `${resourceIcon(id)} +${n}`).join(' · ');
        ui.celebrate(def.icon, 'Операция завершена!', `👥 +${result.rescued ?? 0} · ${reward}`);
        scene?.celebrate();
        if (model.state.settings.sound)
            audio.play('victory', model.state.settings.volume);
        save(true);
    }
    else if (result.ok) {
        scene?.rescuePulse();
        if (model.state.settings.sound)
            audio.play('purchase', model.state.settings.volume);
    }
    else
        ui.notify(result.reason ?? ''); refresh(); }
    function actionResult(result, success) {
        if (!result.ok)
            ui.notify(result.reason ?? 'Действие недоступно.');
        else {
            ui.notify(success);
            if (model.state.settings.sound)
                audio.play('purchase', model.state.settings.volume);
            save();
        }
        refresh();
    }
    const controller = new AbortController();
    const timers = [];
    let adLock = false;
    let destroyed = false;
    function save(force = false) { SaveManager.writeLocal(model.state, clock.paused ? clock.lastTick : Date.now()); platform.saveCloud(model.state, force); }
    function stateReplaced() {
        knownAchievements.clear();
        model.state.achievements.forEach(id => knownAchievements.add(id));
        knownCompletedQuests.clear();
        model.state.quests.filter(q => q.completed).forEach(q => knownCompletedQuests.add(q.id));
        lastEventId = model.state.activeEvent;
        activeSecondsSinceInterstitial = 0;
        setLanguage(model.state.settings.language, platform.language);
        ui.applyLocale();
        model.state.stats.sessionActiveSeconds = 0;
        clock.reset(Date.now());
        ui.onStateReplaced();
    }
    let operationPausedAt = 0;
    const clock = new SessionClock(Date.now(), (delta, now) => {
        const previousOperation = model.operation;
        model.tick(delta, now);
        if (previousOperation && !model.operation)
            ui.notify('Время вышло. Попробуйте спасательную операцию снова.');
        else if (model.operation?.auto && now >= (model.operation.nextStepAt ?? now))
            finishOperationStep(model.operation.step);
        activeSecondsSinceInterstitial += delta;
    }, (delta, now, from) => {
        const result = model.applyOfflineProgress(delta, now, from);
        if (delta > 30)
            ui.notify(`Офлайн: ${formatDuration(result.seconds)} · +${Math.floor(Object.values(result.gained).reduce((a, b) => a + b, 0))} ресурсов`);
        refresh(now);
    }, paused => {
        platform.gameplay(!paused);
        uiRoot.inert = paused;
        if (paused) {
            operationPausedAt = Date.now();
            game.scene.pause('WorldScene');
            audio.suspend();
        }
        else {
            if (model.operation && operationPausedAt) {
                const pausedFor = Math.max(0, Date.now() - operationPausedAt);
                model.operation.endsAt += pausedFor;
                if (model.operation.nextStepAt !== undefined)
                    model.operation.nextStepAt += pausedFor;
            }
            operationPausedAt = 0;
            game.scene.resume('WorldScene');
            if (model.state.settings.sound)
                audio.resume();
        }
    });
    async function withAd(fn) {
        if (adLock || clock.paused || ui.modalOpen)
            return false;
        adLock = true;
        clock.pause('ad', Date.now());
        save();
        try {
            return await fn();
        }
        finally {
            adLock = false;
            clock.resume('ad', Date.now());
            refresh();
        }
    }
    function pause(reason, absence = true) {
        clock.pause(reason, Date.now(), absence && !adLock);
        save(true);
    }
    function resume(reason) { clock.resume(reason, Date.now()); refresh(); if (!clock.paused)
        save(); }
    refresh();
    window.clearInterval(loadingTimer);
    if (loadingProgress)
        loadingProgress.value = 100;
    if (loading)
        loading.classList.add('hidden');
    if (offlineSummary)
        ui.notify(offlineSummary);
    else if (!loaded)
        ui.notify('Добро пожаловать! Нажимайте на ресурсы на острове, чтобы начать добычу.');
    if (platform.guest)
        ui.notify('Гостевой режим: сохранение доступно локально. Войдите в аккаунт Яндекса для рейтинга.');
    platform.ready();
    platform.gameplay(true);
    platform.bindLifecycle(() => pause('sdk'), () => resume('sdk'));
    if (document.hidden)
        pause('visibility');
    timers.push(window.setInterval(() => { const now = Date.now(); clock.advance(now); if (now - lastUi > 500) {
        refresh(now);
        lastUi = now;
    } }, 200));
    timers.push(window.setInterval(() => { if (!clock.paused)
        save(); }, SAVE_INTERVAL_MS));
    document.addEventListener('visibilitychange', () => document.hidden ? pause('visibility') : resume('visibility'), { signal: controller.signal });
    window.addEventListener('pagehide', event => { pause('page'); if (!event.persisted)
        destroy(); }, { signal: controller.signal });
    window.addEventListener('beforeunload', () => { if (!destroyed)
        save(true); }, { signal: controller.signal });
    window.addEventListener('pageshow', () => { resume('page'); if (!document.hidden)
        resume('visibility'); }, { signal: controller.signal });
    function destroy() {
        if (destroyed)
            return;
        destroyed = true;
        controller.abort();
        timers.forEach(id => clearInterval(id));
        platform.destroy();
        ui.destroy();
        audio.destroy();
        try {
            game.destroy(true);
        }
        catch { /* teardown */ }
    }
    timers.push(window.setInterval(() => {
        if (!platform.interstitialAvailable || activeSecondsSinceInterstitial < 20 * 60 || clock.paused || ui.modalOpen)
            return;
        activeSecondsSinceInterstitial = 0;
        void withAd(() => platform.interstitialAd());
    }, 60000));
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window.self) {
        void navigator.serviceWorker.register('./service-worker.js').then(reg => {
            const offer = async () => { if (reg.waiting && await ui.confirm('Доступно обновление игры. Сохранить прогресс и перезапустить?', 'Обновить')) {
                save(true);
                navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
                reg.waiting.postMessage('SKIP_WAITING');
            } };
            if (reg.waiting)
                void offer();
            reg.addEventListener('updatefound', () => { reg.installing?.addEventListener('statechange', () => { if (reg.installing?.state === 'installed' || reg.waiting)
                void offer(); }); });
        }).catch(() => undefined);
    }
    save();
}
function exportSave(state) {
    const blob = new Blob([SaveManager.export(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `survival-clicker-save-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours ? `${hours} ч ${minutes} мин` : `${minutes} мин`;
}
void startGame().catch((error) => {
    console.error('Survival Clicker failed to start:', error);
    const root = document.getElementById('game-loading');
    if (root) {
        root.classList.remove('hidden');
        root.textContent = t('Не удалось запустить игру. Обновите страницу или проверьте консоль разработчика.');
    }
});
