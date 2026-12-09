import { AUTO_OPERATION_UNLOCK, PROJECTS, campaignRequirements, LEGACY_GOALS, legacyRequirements, OPERATIONS, operationKind } from '../core/Campaign.js';
import { getLanguage } from '../i18n/locale.js';
import { ProductionTabs } from './ProductionTabs.js';
import { t } from '../i18n/locale.js';
import { patchChildren } from './domPatch.js';
import { Modal } from './Modal.js';
import { eventInfo, ACHIEVEMENTS, BUILDINGS, GAME_NAME, GAME_VERSION, LIGHTHOUSE_COST, LIGHTHOUSE_RELIC_COST, PETS, RESOURCES, TOOLS, ZONES } from '../GameConfig.js';
export { num } from './format.js';
import { num } from './format.js';
function costText(cost, inventory, compact = true) {
    return Object.entries(cost).filter(([, amount]) => (amount ?? 0) > 0).map(([id, amount]) => {
        const resource = RESOURCES.find((item) => item.id === id);
        const enough = inventory[id] >= (amount ?? 0);
        return `<span class="cost-item ${enough ? 'enough' : 'short'}">${resource?.icon ?? ''} ${num(amount ?? 0, compact)}</span>`;
    }).join('');
}
export class GameUI {
    captureLocale() {
        const walker = document.createTreeWalker(this.root, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode())
            if (/[А-Яа-яЁё]/.test(node.nodeValue ?? ''))
                this.staticText.push([node, node.nodeValue]);
        this.root.querySelectorAll('[title], [aria-label]').forEach(element => { for (const attr of ['title', 'aria-label']) {
            const text = element.getAttribute(attr);
            if (text)
                this.staticAttributes.push([element, attr, text]);
        } });
        this.applyLocale();
    }
    applyLocale() {
        for (const [node, original] of this.staticText)
            if (node.isConnected)
                node.nodeValue = t(original);
        for (const [element, attr, original] of this.staticAttributes)
            if (element.isConnected)
                element.setAttribute(attr, t(original));
        this.lastTabRenderAt = 0;
        this.lastMarkup = '';
        this.productionTabs.invalidate();
    }
    confirm(message, yes) { return this.modal.ask(message, yes); }
    get modalOpen() { return this.modal.open; }
    invalidateTab() { this.lastTabRenderAt = 0; }
    onStateReplaced() { this.el('world-announcement').hidden = true; this.productionTabs.invalidate(); this.displayedInventory = {}; this.rateSamples = []; this.tabScroll.clear(); this.lastSampleAt = 0; this.lastMarkup = ''; this.lastTabRenderAt = 0; }
    destroy() { this.listeners.abort(); cancelAnimationFrame(this.numberFrame); this.modal.destroy(); window.clearTimeout(this.toastTimer); window.clearTimeout(this.announceTimer); }
    el(id) { return this.elements.get(id); }
    constructor(root, actions) {
        Object.defineProperty(this, "root", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "actions", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "activeTab", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'buildings'
        });
        Object.defineProperty(this, "toastTimer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "lastState", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "lastRates", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "importInput", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "lastTabRenderAt", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "tabScroll", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "numberFrame", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "lastSampleAt", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "rateSamples", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "displayedInventory", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: {}
        });
        Object.defineProperty(this, "platformAvailable", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "elements", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "listeners", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new AbortController()
        });
        Object.defineProperty(this, "boostButtons", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "lastMarkup", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: ''
        });
        Object.defineProperty(this, "modal", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Modal()
        });
        Object.defineProperty(this, "productionTabs", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new ProductionTabs()
        });
        Object.defineProperty(this, "staticText", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "staticAttributes", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "announceTimer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        this.root = root;
        this.actions = actions;
        this.mount();
    }
    mount() {
        this.root.innerHTML = `
      <div class="app-shell">
        <header class="topbar">
          <div class="brand"><span class="brand-mark">S</span><div><strong>${GAME_NAME.toLocaleUpperCase('ru-RU')}</strong><small>ОПЕРАЦИЯ «КОВЧЕГ»</small></div></div>
          <div class="top-actions">
            <button class="top-button boost-button" data-action="boost" title="Удвоение производства за рекламное видео">▶ Удвоить добычу</button>
            <button class="top-button" data-action="export" title="Экспорт сохранения">⇧ Сохранить</button>
            <button class="top-button" data-action="import" title="Импорт сохранения">⇩ Загрузить</button>
            <button class="top-icon sound-toggle" id="sound-toggle" data-action="setting" data-id="sound" aria-label="Звуковые эффекты" title="Звуковые эффекты">🔊</button><button class="top-icon" data-action="reset" title="Начать заново">↻</button>
          </div>
        </header>
        <section class="resource-ribbon" id="resource-ribbon" aria-label="Ресурсы"></section>
        <section class="campaign-strip" aria-label="Кампания"><div class="campaign-label"><span class="eyebrow">ВОССТАНОВЛЕНИЕ МИРА</span><strong id="campaign-title">От острова до звёзд</strong><small id="campaign-count">0/6</small></div><div class="campaign-road" id="campaign-road"></div><div class="legacy-road" id="legacy-road" hidden></div><div class="survivors"><span>👥</span><div><b id="rescued-count">0</b><small>спасено</small></div></div></section>
        <main class="main-layout">
          <section class="world-card">
            <div class="world-heading"><div><span class="eyebrow">ТЕКУЩАЯ ТЕРРИТОРИЯ</span><h1 id="zone-title">Побережье</h1><p id="zone-subtitle">Тихая бухта · Начало экспедиции</p></div><div class="zone-badge" id="zone-badge">🏝️</div></div>
            <div class="world-canvas-wrap"><div id="game-canvas"></div><div class="world-announcement" id="world-announcement" hidden><span id="announcement-icon">✦</span><b id="announcement-title"></b><small id="announcement-sub"></small></div><svg id="operation-route" class="operation-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" hidden><polyline id="route-path"/><polyline id="route-done"/></svg><button id="operation-target" class="operation-target" data-action="operation-hit" hidden>✚<span>СИГНАЛ</span></button><div class="operation-hud" id="operation-hud" hidden></div><div class="canvas-hint">Нажимайте на объекты, чтобы добывать ресурсы</div><div id="onboarding-tip" class="onboarding-tip" hidden><span id="onboarding-copy"></span><button data-action="skip-tutorial" class="skip-tutorial">Пропустить обучение</button></div></div>
            <div class="gather-dock" id="gather-dock"></div><div class="zone-dock" id="zone-dock"></div><div class="world-footer"><span id="world-description">Собирайте ресурсы, чтобы развивать лагерь.</span><span id="world-stat">0 нажатий</span></div>
          </section>
          <aside class="side-column">
            <section class="side-card mission-card"><div class="card-eyebrow">ГЛАВНАЯ ЦЕЛЬ</div><h2 id="main-goal">Развить экспедицию</h2><p id="goal-description">Постройте первые производственные здания и откройте новые территории.</p><div class="goal-progress" role="progressbar" aria-label="Исследование территорий" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="goal-progress-bar"></i></div><div class="goal-meta"><span id="goal-progress-text">0 / 5 территорий</span><b id="goal-percent">0%</b></div><div id="mission-details" class="mission-details"></div><button id="mission-action" class="primary-button mission-action" data-action="mission-nav">Продолжить</button><button id="operation-start" class="primary-button operation-start" data-action="operation-start" hidden>✚ Спасти выживших</button><button id="operation-auto" class="primary-button" data-action="operation-auto" hidden>🤖 Автоспасение</button></section>
            <section class="side-card"><div class="side-card-title"><h3>Производство</h3><span class="live-dot">● В РАБОТЕ</span></div><div id="production-list" class="production-list"></div><div class="production-total" id="production-total">0 ресурсов / сек</div></section>
            <section class="side-card stats-card"><div class="side-card-title"><h3>Экспедиция</h3><span class="stat-icon">✦</span></div><div class="stat-grid"><div><b id="stat-buildings">0</b><small>построек</small></div><div><b id="stat-clicks">0</b><small>нажатий</small></div><div><b id="stat-zones">1/5</b><small>территорий</small></div><div><b id="stat-tools">0/5</b><small>инструментов</small></div></div></section>
            <section class="side-card boost-card"><div class="boost-icon">⚡</div><div><b>Импульс производства</b><p id="boost-status">Бонусное видео доступно на Яндекс Играх.</p></div><button data-action="boost" class="boost-mini">×2</button></section>
            <section class="side-card event-card"><div class="event-icon" id="event-icon">🌤️</div><div><b id="event-title">Остров спокоен</b><p id="event-description">Случайные события появятся во время экспедиции.</p></div></section>
          </aside>
        <section class="management-card">
          <div class="management-heading"><div><span class="eyebrow">РАЗВИТИЕ ОСТРОВА</span><h2>Управление экспедицией</h2></div><div class="management-tip">Покупайте здания и улучшения, чтобы добывать ресурсы автоматически.</div></div>
          <nav class="tab-bar" role="tablist" aria-label="Разделы игры">
            <button id="tab-buildings" role="tab" aria-selected="true" aria-controls="tab-content" data-tab="buildings" class="tab active">🏗️ Постройки</button>
            <button id="tab-research" role="tab" aria-selected="false" aria-controls="tab-content" data-tab="research" class="tab">🧰 Инструменты и наука</button>
            <button id="tab-zones" role="tab" aria-selected="false" aria-controls="tab-content" data-tab="zones" class="tab">🧭 Территории</button>
            <button id="tab-goals" role="tab" aria-selected="false" aria-controls="tab-content" data-tab="goals" class="tab">🏅 Достижения</button>
            <button id="tab-quests" role="tab" aria-selected="false" aria-controls="tab-content" data-tab="quests" class="tab">📜 Задания</button>
            <button id="tab-statistics" role="tab" aria-selected="false" aria-controls="tab-content" data-tab="statistics" class="tab">📊 Статистика</button>
            <button id="tab-prestige" role="tab" aria-selected="false" aria-controls="tab-content" data-tab="prestige" class="tab">♻️ Престиж</button>
            <button id="tab-lighthouse" role="tab" aria-selected="false" aria-controls="tab-content" data-tab="lighthouse" class="tab">🚀 Кампания</button>
            <button id="tab-settings" role="tab" aria-selected="false" aria-controls="tab-content" data-tab="settings" class="tab">⚙️ Настройки</button>
          </nav>
          <div class="tab-content" id="tab-content" role="tabpanel" aria-labelledby="tab-buildings" tabindex="0"></div>
        </section>
        </main>
        <footer class="footer"><span>Survival Clicker · ${GAME_VERSION}</span><span>Автосохранение · IndexedDB + резервная копия · PWA</span></footer>
        <input id="save-import-file" type="file" accept="application/json,.json" hidden>
        <div class="toast" id="game-toast" role="status" aria-live="polite"></div>
      </div>`;
        this.importInput = this.root.querySelector('#save-import-file');
        this.root.querySelectorAll('[id]').forEach(el => this.elements.set(el.id, el));
        this.boostButtons = Array.from(this.root.querySelectorAll('[data-action="boost"]'));
        this.el('resource-ribbon').innerHTML = RESOURCES.map(r => `<div class="resource-chip" title="${r.description}"><span>${r.icon}</span><div><small>${r.name}</small><b id="res-${r.id}">0</b></div></div>`).join('');
        this.el('production-list').innerHTML = RESOURCES.map(r => `<div class="production-row" id="prod-${r.id}" hidden><span>${r.icon} ${r.name}</span><b id="rate-${r.id}"></b></div>`).join('') + '<p id="production-empty" class="empty-note">Пока нет автоматического производства. Постройте первое здание.</p>';
        this.root.querySelectorAll('[id]').forEach(el => this.elements.set(el.id, el));
        this.el('campaign-road').innerHTML = ['🔆', ...PROJECTS.map(p => p.icon)].map((icon, i) => `<span class="campaign-node" id="chapter-${i}">${icon}<i></i></span>`).join('');
        this.el('legacy-road').innerHTML = LEGACY_GOALS.map((g, i) => `<span class="legacy-node" id="legacy-${i}"><b>${g.icon}</b><small>${g.name}</small></span>`).join('');
        this.el('gather-dock').innerHTML = RESOURCES.map(r => `<button data-action="gather-resource" data-id="${r.id}" class="gather-button" title="${r.name}">${r.icon} <span>${r.name}</span></button>`).join('');
        this.el('zone-dock').innerHTML = ZONES.map(z => `<button data-action="zone-shortcut" data-id="${z.id}" class="zone-shortcut" title="${z.name}">${z.icon} <span>${z.name}</span></button>`).join('');
        this.root.querySelectorAll('[id]').forEach(el => this.elements.set(el.id, el));
        this.captureLocale();
        this.bindEvents();
        this.setActiveTab('buildings');
    }
    bindEvents() {
        this.root.addEventListener('click', (event) => {
            const target = event.target.closest('[data-action], [data-tab]');
            if (!target)
                return;
            if (target.dataset.tab) {
                const changed = this.activeTab !== target.dataset.tab;
                this.setActiveTab(target.dataset.tab);
                this.renderTab(changed);
                return;
            }
            const action = target.dataset.action;
            const id = target.dataset.id;
            this.lastTabRenderAt = 0;
            switch (action) {
                case 'gather-resource':
                    if (id)
                        this.actions.gatherResource(id);
                    break;
                case 'skip-tutorial':
                    this.actions.skipTutorial();
                    break;
                case 'operation-auto':
                    this.actions.startOperation(true);
                    this.el('game-canvas').scrollIntoView({ block: 'center', behavior: 'auto' });
                    break;
                case 'operation-start':
                    this.actions.startOperation();
                    this.el('game-canvas').scrollIntoView({ block: 'center', behavior: 'auto' });
                    break;
                case 'operation-hit':
                    this.actions.hitOperation(Number(id));
                    break;
                case 'project-complete':
                    this.actions.completeProject();
                    break;
                case 'legacy-complete':
                    this.actions.completeLegacy();
                    break;
                case 'zone-shortcut':
                    if (id && this.lastState) {
                        if (this.lastState.unlockedZones.includes(id))
                            this.actions.selectZone(id);
                        else
                            this.openTab('zones');
                    }
                    break;
                case 'go-resource':
                    if (id && this.lastState) {
                        const zone = ZONES.find(z => z.id === this.lastState.activeZone && z.resources.includes(id)) ?? ZONES.find(z => this.lastState.unlockedZones.includes(z.id) && z.resources.includes(id));
                        if (zone) {
                            this.actions.selectZone(zone.id);
                            this.el('game-canvas').scrollIntoView({ block: 'center', behavior: 'auto' });
                        }
                        else
                            this.openTab('zones');
                    }
                    break;
                case 'mission-nav':
                    this.openTab(id || 'buildings');
                    break;
                case 'buy-building':
                    if (id)
                        this.actions.buyBuilding(id);
                    break;
                case 'buy-tool':
                    if (id)
                        this.actions.buyTool(id);
                    break;
                case 'buy-upgrade':
                    if (id)
                        this.actions.buyUpgrade(id);
                    break;
                case 'buy-pet':
                    if (id)
                        this.actions.buyPet(id);
                    break;
                case 'unlock-zone':
                    if (id)
                        this.actions.unlockZone(id);
                    break;
                case 'select-zone':
                    if (id)
                        this.actions.selectZone(id);
                    break;
                case 'build-lighthouse':
                    this.actions.buildLighthouse();
                    break;
                case 'launch-lighthouse':
                    this.actions.launchLighthouse();
                    break;
                case 'boost':
                    if (this.platformAvailable && !target.hasAttribute('disabled'))
                        this.actions.rewardBoost();
                    break;
                case 'daily-claim':
                    this.actions.claimDaily();
                    break;
                case 'daily-video':
                    if (this.platformAvailable)
                        this.actions.dailyVideoReward();
                    break;
                case 'prestige':
                    this.actions.prestige();
                    break;
                case 'setting':
                    if (id === 'animations' || id === 'sound' || id === 'compactNumbers' || id === 'vibration')
                        this.actions.toggleSetting(id);
                    break;
                case 'export':
                    this.actions.exportSave();
                    break;
                case 'import':
                    this.importInput.click();
                    break;
                case 'reset':
                    this.actions.reset();
                    break;
            }
        }, { signal: this.listeners.signal });
        this.root.querySelector('.tab-bar')?.addEventListener('keydown', (event) => {
            const keyboard = event;
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(keyboard.key))
                return;
            const tabs = [...this.root.querySelectorAll('[role="tab"]')];
            const current = tabs.indexOf(document.activeElement);
            if (current < 0)
                return;
            keyboard.preventDefault();
            const next = keyboard.key === 'Home' ? 0 : keyboard.key === 'End' ? tabs.length - 1 : (current + (keyboard.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
            tabs[next].focus();
            tabs[next].click();
        }, { signal: this.listeners.signal });
        this.root.addEventListener('change', event => { const input = event.target; if (input.dataset.setting === 'language')
            this.actions.setLanguage(input.value === 'en' || input.value === 'ru' ? input.value : 'auto'); if (input.dataset.setting === 'volume')
            this.actions.setVolume(Number(input.value)); if (input.dataset.setting === 'quality')
            this.actions.setQuality(input.value === 'low' ? 'low' : 'high'); }, { signal: this.listeners.signal });
        this.importInput.addEventListener('change', async () => {
            const file = this.importInput.files?.[0];
            if (!file)
                return;
            if (file.size > 1024 * 1024) {
                this.notify('Файл превышает 1 МБ.');
                this.importInput.value = '';
                return;
            }
            try {
                this.actions.importSave(JSON.parse(await file.text()));
            }
            catch {
                this.notify('Не удалось прочитать файл. Выберите корректный JSON профиля Survival Clicker.');
            }
            finally {
                this.importInput.value = '';
            }
        }, { signal: this.listeners.signal });
    }
    openTab(tab) { const changed = this.activeTab !== tab; this.setActiveTab(tab); this.renderTab(changed); this.el('tab-content').scrollIntoView({ block: 'nearest', behavior: 'auto' }); }
    celebrate(icon, title, subtitle) {
        this.setText('announcement-icon', icon);
        this.setText('announcement-title', title);
        this.setText('announcement-sub', subtitle);
        const el = this.el('world-announcement');
        el.hidden = false;
        el.classList.remove('burst');
        void el.offsetWidth;
        el.classList.add('burst');
        window.clearTimeout(this.announceTimer);
        this.announceTimer = window.setTimeout(() => { el.hidden = true; }, 2800);
    }
    setActiveTab(tab) {
        if (this.activeTab !== tab) {
            this.tabScroll.set(this.activeTab, this.el('tab-content').scrollTop);
            this.lastMarkup = '';
            this.productionTabs.invalidate();
        }
        this.activeTab = tab;
        this.root.querySelectorAll('[role="tab"]').forEach((button) => {
            const active = button.dataset.tab === tab;
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', String(active));
            button.tabIndex = active ? 0 : -1;
        });
        const panel = this.root.querySelector('#tab-content');
        panel?.setAttribute('aria-labelledby', `tab-${tab}`);
    }
    update(state, rates, now = Date.now(), platformAvailable = false) {
        this.lastState = state;
        this.lastRates = rates;
        this.platformAvailable = platformAvailable;
        this.root.classList.toggle('no-animations', !state.settings.animations);
        this.el('sound-toggle').textContent = state.settings.sound ? '🔊' : '🔇';
        this.el('sound-toggle').setAttribute('aria-pressed', String(state.settings.sound));
        const compact = state.settings.compactNumbers;
        if (!this.numberFrame)
            this.numberFrame = requestAnimationFrame(() => this.animateNumbers());
        const zone = ZONES.find((item) => item.id === state.activeZone);
        this.setText('zone-title', zone.name);
        this.setText('zone-subtitle', `${zone.subtitle} · ${zone.resources.map((id) => RESOURCES.find((r) => r.id === id)?.name).join(' · ')}`);
        this.setText('zone-badge', zone.icon);
        this.setText('world-description', zone.description);
        this.setText('world-stat', `⚙️ ${num(state.stats.buildingsBuilt, compact)} ${t('построек')} · ${num(state.stats.totalClicks, compact)} нажатий`);
        this.setText('stat-buildings', String(state.stats.buildingsBuilt));
        this.setText('stat-clicks', num(state.stats.totalClicks, compact));
        this.setText('stat-zones', `${state.unlockedZones.length}/${ZONES.length}`);
        this.setText('stat-tools', `${Object.values(state.tools).filter(Boolean).length}/${TOOLS.length}`);
        const totalRate = this.actions.getTotalRate(now);
        this.setText('production-total', `${num(totalRate, compact)} ресурсов / сек`);
        for (const resource of RESOURCES) {
            this.el(`prod-${resource.id}`).hidden = rates[resource.id] <= 0;
            this.setText(`rate-${resource.id}`, `+${num(rates[resource.id], compact)}/с`);
        }
        this.el('production-empty').hidden = totalRate > 0;
        const progress = state.unlockedZones.length / ZONES.length * 100;
        this.setText('goal-progress-text', `${state.unlockedZones.length} / ${ZONES.length} территорий`);
        this.setText('goal-percent', `${Math.round(progress)}%`);
        const bar = this.el('goal-progress-bar');
        bar.style.width = `${progress}%`;
        bar.parentElement?.setAttribute('aria-valuenow', String(Math.round(progress)));
        this.updateCampaign(state, now);
        const boosted = state.productionBoostUntil > now;
        this.setText('boost-status', boosted ? t('Удвоенная добыча активна: {seconds} сек.', { seconds: Math.ceil((state.productionBoostUntil - now) / 1000) }) : platformAvailable ? 'Удвойте автоматическую добычу на 5 минут за видео.' : 'Доступно в опубликованной версии на Яндекс Играх.');
        this.boostButtons.forEach((button) => {
            button.disabled = !platformAvailable || boosted;
            button.title = t(platformAvailable ? (boosted ? 'Бонус уже активен' : 'Посмотреть видео и удвоить производство на 5 минут') : 'Рекламный бонус доступен на Яндекс Играх');
            button.textContent = t(button.classList.contains('boost-mini') ? (boosted ? '✓' : '×2') : (boosted ? '⚡ Активно' : '▶ Удвоить добычу'));
        });
        const event = state.activeEvent && state.eventEndsAt > now ? eventInfo(state.activeEvent) : null;
        this.setText('event-icon', event?.icon ?? '🌤️');
        this.setText('event-title', event?.title ?? 'Остров спокоен');
        this.setText('event-description', event ? t('{description} Осталось {seconds} сек.', { description: t(event.description), seconds: Math.ceil((state.eventEndsAt - now) / 1000) }) : 'Следующее событие скоро изменит привычный ритм добычи.');
        this.updateOnboarding(state);
        if (now - this.lastSampleAt > 5000) {
            this.rateSamples.push(totalRate);
            if (this.rateSamples.length > 12)
                this.rateSamples.shift();
            this.lastSampleAt = now;
        }
        this.renderTab(false, now);
    }
    animateNumbers() {
        this.numberFrame = 0;
        const state = this.lastState;
        if (!state)
            return;
        let pending = false;
        for (const resource of RESOURCES) {
            const target = state.inventory[resource.id], previous = this.displayedInventory[resource.id] ?? target;
            const next = !state.settings.animations || Math.abs(target - previous) < 0.1 ? target : previous + (target - previous) * 0.25;
            this.displayedInventory[resource.id] = next;
            pending || (pending = next !== target);
            this.setText(`res-${resource.id}`, num(next, state.settings.compactNumbers));
        }
        if (pending)
            this.numberFrame = requestAnimationFrame(() => this.animateNumbers());
    }
    missionCosts(cost, state) { return Object.entries(cost).map(([id, n]) => { const r = RESOURCES.find(r => r.id === id); const have = state.inventory[id], need = n; return `<button class="cost-item ${have >= need ? 'enough' : 'short'}" data-action="go-resource" data-id="${id}" title="${t(r.name)}: ${num(have)}/${num(need)}">${r.icon} ${num(Math.min(have, need))}/${num(need)} ${have >= need ? '✓' : '↗'}</button>`; }).join(''); }
    updateCampaign(state, now) {
        const c = state.campaign, req = campaignRequirements(state), en = getLanguage() === 'en';
        const done = c.chapter + (state.lighthouseLaunched || c.chapter > 0 ? 1 : 0);
        this.setText('campaign-count', c.chapter === PROJECTS.length ? `${done}/${PROJECTS.length + 1} · ${state.legacy.completed}/${LEGACY_GOALS.length} ${t('целей наследия')}` : `${done}/${PROJECTS.length + 1}`);
        this.setText('rescued-count', num(c.rescued));
        this.setText('campaign-title', state.legacy.finishedAt ? 'Хранитель человечества' : c.chapter === PROJECTS.length ? 'Наследие человечества' : 'От острова до звёзд');
        const legacyRoad = this.el('legacy-road');
        legacyRoad.hidden = c.chapter !== PROJECTS.length;
        for (let i = 0; i < LEGACY_GOALS.length; i++) {
            const node = this.el(`legacy-${i}`);
            node.classList.toggle('done', i < state.legacy.completed);
            node.classList.toggle('current', i === state.legacy.completed);
            node.querySelector('small').textContent = en ? LEGACY_GOALS[i].en : LEGACY_GOALS[i].name;
            node.title = en ? LEGACY_GOALS[i].en : LEGACY_GOALS[i].name;
        }
        this.root.classList.toggle('legacy-era', c.chapter === PROJECTS.length);
        for (let i = 0; i <= PROJECTS.length; i++) {
            const node = this.el(`chapter-${i}`);
            node.classList.toggle('done', i < done);
            node.classList.toggle('current', i === done);
            node.title = i === 0 ? t('Маяк') : en ? PROJECTS[i - 1].en : PROJECTS[i - 1].name;
        }
        this.el('gather-dock').querySelectorAll('button').forEach(b => b.hidden = !ZONES.find(z => z.id === state.activeZone)?.resources.includes(b.dataset.id));
        this.el('zone-dock').querySelectorAll('button').forEach(b => { b.classList.toggle('active', b.dataset.id === state.activeZone); b.classList.toggle('locked', !state.unlockedZones.includes(b.dataset.id)); });
        const action = this.el('mission-action'), op = this.el('operation-start');
        action.hidden = false;
        action.disabled = false;
        action.dataset.action = 'mission-nav';
        action.dataset.id = 'buildings';
        op.hidden = true;
        const auto = this.el('operation-auto');
        auto.hidden = true;
        const details = this.el('mission-details');
        let markup = '', pct = 0, label = '';
        const progress = (value, total) => total > 0 ? Math.min(1, value / total) : 1;
        const line = (icon, name, value, total) => `<div class="mission-line ${value >= total ? 'done' : ''}"><span>${icon} ${t(name)}</span><b>${num(Math.min(value, total))}/${num(total)}</b><i style="--pct:${progress(value, total) * 100}%"></i></div>`;
        const opButton = () => { const active = this.actions.getOperation(), wait = Math.max(0, Math.ceil((c.nextOperationAt - now) / 1000)), def = OPERATIONS[operationKind(state)]; op.hidden = false; op.disabled = !!active || wait > 0; auto.hidden = false; auto.title = t('После 10 успешных операций команда сможет проходить маршруты сама.'); auto.disabled = !!active || wait > 0 || state.lifetimeOperations < AUTO_OPERATION_UNLOCK; auto.textContent = state.lifetimeOperations < AUTO_OPERATION_UNLOCK ? t('Автоспасение: {done}/10', { done: state.lifetimeOperations }) : t('🤖 Автоспасение'); op.textContent = active ? t('✚ Найдите сигнал на карте') : wait > 0 ? `${t('✚ Следующий сигнал:')} ${wait} ${t('с')}` : `${def.icon} ${en ? def.en : def.name}`; };
        if (!state.lighthouseLaunched) {
            if (state.stats.buildingsBuilt === 0) {
                this.setText('main-goal', 'Постройте первый лагерь');
                this.setText('goal-description', 'Соберите древесину и волокно. Ферма будет работать сама.');
                markup = this.missionCosts(BUILDINGS[0].cost, state);
                action.textContent = t('🏗️ Построить ферму');
                if (this.affordable(BUILDINGS[0].cost, state)) {
                    action.dataset.action = 'buy-building';
                    action.dataset.id = 'berryFarm';
                }
                else {
                    action.textContent = t('🏗️ К постройкам');
                }
            }
            else if (state.unlockedZones.length < ZONES.length) {
                const next = ZONES.find(z => !state.unlockedZones.includes(z.id));
                this.setText('main-goal', `Открыть: ${t(next.name)}`);
                this.setText('goal-description', 'Новая земля — новые ресурсы и заводы.');
                markup = this.missionCosts(next.unlockCost ?? {}, state);
                action.textContent = t('🧭 К территориям');
                action.dataset.id = 'zones';
                if (this.affordable(next.unlockCost ?? {}, state)) {
                    action.dataset.action = 'unlock-zone';
                    action.dataset.id = next.id;
                    action.textContent = t('🧭 Открыть новую землю');
                }
            }
            else {
                this.setText('main-goal', state.lighthouseBuilt ? 'Зажгите древний маяк' : 'Восстановите древний маяк');
                this.setText('goal-description', 'Маяк откроет сигналы выживших и большую кампанию.');
                const cost = state.lighthouseBuilt ? { relic: LIGHTHOUSE_RELIC_COST } : LIGHTHOUSE_COST;
                markup = this.missionCosts(cost, state);
                action.textContent = t('🔆 К маяку');
                action.dataset.id = 'lighthouse';
                if (this.affordable(cost, state)) {
                    action.dataset.action = state.lighthouseBuilt ? 'launch-lighthouse' : 'build-lighthouse';
                    action.textContent = t(state.lighthouseBuilt ? 'Зажечь маяк' : 'Построить маяк');
                }
            }
            pct = state.unlockedZones.length / ZONES.length * 100;
            label = `${state.unlockedZones.length}/${ZONES.length} ${t('территорий')}`;
        }
        else if (req) {
            const p = req.project;
            this.setText('main-goal', `${p.icon} ${en ? p.en : p.name}`);
            this.setText('goal-description', en ? p.storyEn : p.story);
            const resourceProgress = Object.entries(p.cost).reduce((sum, [id, n]) => sum + progress(state.inventory[id], n), 0) / Object.keys(p.cost).length;
            pct = 25 * (resourceProgress + progress(c.produced, p.produced) + progress(c.operations, p.operations) + progress(state.stats.buildingsBuilt, p.buildings));
            markup = line('⚙️', 'Произведено', c.produced, p.produced) + line('✚', 'Спасательные операции', c.operations, p.operations) + line('🏗️', 'Постройки', state.stats.buildingsBuilt, p.buildings) + `<div class="mission-cost">${this.missionCosts(p.cost, state)}</div>`;
            action.dataset.action = req.ready ? 'project-complete' : 'mission-nav';
            action.dataset.id = 'buildings';
            action.textContent = t(req.ready ? '✦ Построить проект' : '⚙️ Усилить производство');
            if (!req.ready && c.produced >= p.produced && c.operations >= p.operations && state.stats.buildingsBuilt >= p.buildings) {
                const missing = Object.entries(p.cost).find(([id, n]) => state.inventory[id] < n);
                if (missing) {
                    action.dataset.action = 'go-resource';
                    action.dataset.id = missing[0];
                    action.textContent = `${t('Добыть')}: ${t(RESOURCES.find(x => x.id === missing[0]).name)}`;
                }
            }
            opButton();
            label = `${c.chapter + 1}/${PROJECTS.length} ${t('проектов')}`;
        }
        else if (!state.legacy.finishedAt) {
            const r = legacyRequirements(state);
            const g = r.goal, l = state.legacy;
            this.setText('main-goal', `${g.icon} ${en ? g.en : g.name}`);
            this.setText('goal-description', en ? g.storyEn : g.story);
            const checks = [progress(l.produced, g.produced), progress(l.operations, g.operations), progress(state.stats.buildingsBuilt, g.buildings), ...Object.entries(g.cost).map(([id, n]) => progress(state.inventory[id], n))];
            if (g.clicks)
                checks.push(progress(l.clicks, g.clicks));
            pct = 100 * checks.reduce((a, b) => a + b, 0) / checks.length;
            markup = line('⚙️', 'Произведено', l.produced, g.produced) + line('🚁', 'Спасательные операции', l.operations, g.operations) + line('🏗️', 'Постройки', state.stats.buildingsBuilt, g.buildings) + (g.clicks ? line('👆', 'Ручные нажатия', l.clicks, g.clicks) : '') + `<div class="mission-cost">${this.missionCosts(g.cost, state)}</div>`;
            action.dataset.action = r.ready ? 'legacy-complete' : 'mission-nav';
            action.dataset.id = 'buildings';
            action.textContent = t(r.ready ? (l.completed < 3 ? '✦ Возвести легендарную постройку' : '🏆 Завершить испытание') : '⚙️ Усилить производство');
            if (!r.ready && l.produced >= g.produced && l.operations >= g.operations && l.clicks >= g.clicks && state.stats.buildingsBuilt >= g.buildings) {
                const missing = Object.entries(g.cost).find(([id, n]) => state.inventory[id] < n);
                if (missing) {
                    action.dataset.action = 'go-resource';
                    action.dataset.id = missing[0];
                    action.textContent = `${t('Добыть')}: ${t(RESOURCES.find(x => x.id === missing[0]).name)}`;
                }
            }
            opButton();
            label = `${l.completed + 1}/${LEGACY_GOALS.length} ${t('целей наследия')}`;
        }
        else {
            this.setText('main-goal', '🏆 Хранитель человечества');
            this.setText('goal-description', 'Все проекты и испытания завершены. Цивилизация спасена! Продолжайте в свободном режиме.');
            markup = `<div class="victory-medal">${t('Спасибо за игру!')}<br>✦ ${t('Легенда острова')} ✦<small>${LEGACY_GOALS.length}/${LEGACY_GOALS.length} ${t('целей наследия')}</small><button class="primary-button" data-action="mission-nav" data-id="buildings">${t('Продолжить в свободном режиме')}</button></div>`;
            action.hidden = true;
            pct = 100;
            label = t('Кампания завершена');
        }
        if (details.dataset.markup !== markup) {
            details.dataset.markup = markup;
            const template = document.createElement('template');
            template.innerHTML = markup;
            patchChildren(details, template.content);
        }
        this.setText('goal-progress-text', label);
        this.setText('goal-percent', `${Math.round(pct)}%`);
        this.el('goal-progress-bar').style.width = `${pct}%`;
        this.el('goal-progress-bar').parentElement?.setAttribute('aria-valuenow', String(Math.round(pct)));
        const target = this.el('operation-target'), hud = this.el('operation-hud'), current = this.actions.getOperation();
        target.hidden = hud.hidden = !current || current.endsAt <= now;
        target.disabled = !!current?.auto;
        const route = this.el('operation-route');
        route.toggleAttribute('hidden', !current || target.hidden);
        if (current && !target.hidden) {
            const def = OPERATIONS[current.kind], positions = def.points, pos = positions[current.step];
            target.style.left = `${pos[0]}%`;
            target.style.top = `${pos[1]}%`;
            target.dataset.id = String(current.step);
            target.dataset.kind = def.id;
            target.setAttribute('aria-label', `${en ? def.en : def.name} ${current.step + 1}`);
            if (target.firstChild)
                target.firstChild.textContent = def.target;
            target.querySelector('span').textContent = `${current.step + 1}/${current.total}`;
            this.el('route-path').setAttribute('points', positions.map(p => p.join(',')).join(' '));
            this.el('route-done').setAttribute('points', positions.slice(0, current.step + 1).map(p => p.join(',')).join(' '));
            hud.textContent = `${current.auto ? '🤖 ' : ''}${def.icon} ${current.step}/${current.total} · ${Math.ceil((current.endsAt - now) / 1000)}${t('с')}`;
            hud.style.setProperty('--time', `${100 * Math.max(0, current.endsAt - now) / current.duration}%`);
        }
    }
    updateOnboarding(state) {
        const tip = this.el('onboarding-tip');
        if (!tip)
            return;
        if (state.tutorialSkipped || state.lighthouseLaunched || state.campaign.chapter > 0 || state.stats.buildingsBuilt > 0) {
            tip.hidden = true;
            return;
        }
        if (state.stats.totalClicks === 0) {
            tip.hidden = false;
            this.el('onboarding-copy').textContent = t('Шаг 1 из 3 · Нажмите на дерево, чтобы собрать первую древесину.');
        }
        else if (state.stats.totalClicks < 3) {
            tip.hidden = false;
            this.el('onboarding-copy').textContent = t('Шаг 2 из 3 · Соберите ещё немного ресурсов — они пригодятся для первого инструмента.');
        }
        else if (state.stats.buildingsBuilt === 0) {
            tip.hidden = false;
            this.el('onboarding-copy').textContent = t('Шаг 3 из 3 · Соберите 20 дерева и 8 волокна, затем постройте ферму.');
        }
        else
            tip.hidden = true;
    }
    renderTab(force = false, now = Date.now()) {
        if (!this.lastState || !this.lastRates)
            return;
        if (!force && now - this.lastTabRenderAt < 1000)
            return;
        if (!force && this.lastMarkup && this.activeTab === 'settings' && this.el('tab-content').contains(document.activeElement) && document.activeElement?.matches('input,select'))
            return;
        const state = this.lastState;
        const compact = state.settings.compactNumbers;
        const target = this.el('tab-content');
        const scrollTop = force ? (this.tabScroll.get(this.activeTab) ?? 0) : target.scrollTop;
        let markup = '';
        this.lastTabRenderAt = now;
        if (this.activeTab === 'buildings' || this.activeTab === 'research') {
            this.productionTabs.render(target, this.activeTab, state, now, this.actions);
            this.lastMarkup = '';
            target.scrollTop = scrollTop;
            return;
        }
        this.productionTabs.invalidate();
        if (this.activeTab === 'zones') {
            markup = `<div class="zone-grid">${ZONES.map((zone, index) => {
                const unlocked = state.unlockedZones.includes(zone.id);
                const active = state.activeZone === zone.id;
                return `<article class="zone-card ${unlocked ? 'zone-open' : 'zone-locked'} ${active ? 'zone-active' : ''}"><div class="zone-art" style="--zone-color:#${zone.palette.ground.toString(16).padStart(6, '0')}"><span>${zone.icon}</span><small>ЗОНА ${index + 1}</small></div><div class="zone-info"><div class="item-title-line"><h3>${zone.name}</h3>${active ? '<span class="status-pill done">Вы здесь</span>' : unlocked ? '<span class="status-pill">Открыта</span>' : '<span class="status-pill locked">Закрыта</span>'}</div><p>${zone.description}</p><div class="zone-resource-list">${zone.resources.map((id) => { const r = RESOURCES.find((item) => item.id === id); return `<span>${r.icon} ${r.name}</span>`; }).join('')}</div>${unlocked ? `<button class="primary-button" data-action="select-zone" data-id="${zone.id}" ${active ? 'disabled' : ''}>${active ? 'Текущая территория' : 'Переместить экспедицию'}</button>` : `<div class="cost-row">${costText(zone.unlockCost ?? {}, state.inventory, compact)}</div><button class="primary-button" data-action="unlock-zone" data-id="${zone.id}" ${this.affordable(zone.unlockCost ?? {}, state) ? '' : 'disabled'}>Отправить экспедицию</button>`}</div></article>`;
            }).join('')}</div>`;
        }
        else if (this.activeTab === 'goals') {
            markup = `<div class="achievement-grid">${ACHIEVEMENTS.map((achievement) => {
                const done = state.achievements.includes(achievement.id);
                return `<article class="achievement-card ${done ? 'achievement-done' : ''}"><div class="achievement-medal">${done ? '🏅' : '🔒'}</div><div><h3>${achievement.title}</h3><p>${achievement.description}</p><small>${done ? 'Выполнено · ' : 'В процессе · '}${achievement.reward}</small></div><div class="achievement-check">${done ? '✓' : '·'}</div></article>`;
            }).join('')}</div><div class="achievement-summary">Получено достижений: <b>${state.achievements.length} / ${ACHIEVEMENTS.length}</b></div>`;
        }
        else if (this.activeTab === 'quests') {
            const canDaily = Math.floor(Date.now() / 86400000) > Math.floor(state.lastDailyClaim / 86400000);
            const canDailyVideo = Math.floor(Date.now() / 86400000) > Math.floor(state.lastDailyVideoClaim / 86400000);
            markup = `<section class="daily-panel"><div class="daily-icon">🎁</div><div class="daily-copy"><h3>Ежедневная награда · серия ${state.dailyStreak}/7</h3><p>${canDaily ? 'Заберите подарок экспедиции. На седьмой день — редкие ресурсы и час двойного производства.' : 'Награда уже получена сегодня. Следующая будет доступна после смены дня.'}</p></div><button class="primary-button" data-action="daily-claim" ${canDaily ? '' : 'disabled'}>${canDaily ? 'Забрать награду' : 'Получено сегодня'}</button></section><section class="daily-panel video-daily-panel"><div class="daily-icon">▶️</div><div class="daily-copy"><h3>Видео-бонус дня</h3><p>Посмотрите короткое видео и получите 150 древесины, 75 камня и 60 ягод.</p></div><button class="primary-button" data-action="daily-video" ${this.platformAvailable && canDailyVideo ? '' : 'disabled'} title="${this.platformAvailable ? 'Доступно один раз в день' : 'Доступно на Яндекс Играх'}">${canDailyVideo ? 'Получить за видео' : 'Уже получено'}</button></section><h3 class="section-label second-label">Текущие задания</h3><div class="quest-grid">${state.quests.map((quest) => `<article class="quest-card ${quest.completed ? 'quest-complete' : ''}"><div class="quest-symbol">${quest.completed ? '✓' : '✦'}</div><div class="quest-copy"><h3>${quest.title}</h3><p>${quest.description}</p><div class="level-track"><i style="width:${quest.progress / quest.target * 100}%"></i></div><small>${Math.floor(quest.progress)} / ${quest.target}${quest.completed ? ' · Награда получена' : ''}</small></div><div class="cost-row">${costText(quest.reward, state.inventory, compact)}</div></article>`).join('')}</div>`;
        }
        else if (this.activeTab === 'statistics') {
            const sessionSeconds = state.stats.sessionActiveSeconds;
            const maxRate = Math.max(1, ...this.rateSamples);
            const graph = this.rateSamples.map((value, index) => `<i title="${num(value, compact)} / сек" style="height:${Math.max(5, value / maxRate * 100)}%" aria-label="Замер ${index + 1}: ${num(value, compact)} ресурсов в секунду"></i>`).join('');
            markup = `<div class="statistics-grid"><article><small>Собрано за всё время</small><b>${num(state.stats.lifetimeGathered, compact)}</b></article><article><small>Произведено за всё время</small><b>${num(state.stats.lifetimeProduced, compact)}</b></article><article><small>Всего спасательных операций</small><b>${num(state.lifetimeOperations, compact)}</b></article><article><small>Собрано вручную за экспедицию</small><b>${num(state.stats.totalGathered, compact)}</b></article><article><small>Произведено за экспедицию</small><b>${num(state.stats.totalProduced, compact)}</b></article><article><small>Всё время в игре</small><b>${this.duration(state.stats.playSeconds)}</b></article><article><small>Время офлайн</small><b>${this.duration(state.stats.offlineSeconds)}</b></article><article><small>Текущая сессия</small><b>${this.duration(sessionSeconds)}</b></article><article><small>Критические сборы</small><b>${num(state.stats.criticalHits, compact)}</b></article><article><small>Золотые узлы</small><b>${state.stats.goldenNodesFound}</b></article><article><small>Всего престиж-очков получено</small><b>${state.stats.totalPrestigePoints}</b></article></div><h3 class="section-label second-label">Производство в реальном времени</h3><div class="rate-chart" role="img" aria-label="График скорости производства за последнюю минуту">${graph || '<span class="empty-note">Данные появятся через несколько секунд.</span>'}</div><p class="chart-caption">Последние 12 замеров · примерно последняя минута · сейчас ${num(this.actions.getTotalRate(now), compact)} ресурсов/сек</p>`;
        }
        else if (this.activeTab === 'prestige') {
            const reward = this.actions.getPrestigeReward();
            const canPrestige = state.lighthouseLaunched;
            const pets = PETS.map((pet) => {
                const owned = state.pets.includes(pet.id);
                return `<article class="item-card pet-card"><div class="item-icon">${pet.icon}</div><div class="item-main"><div class="item-title-line"><h3>${t(pet.name)}</h3><span class="owned-count">${owned ? 'Нанят' : `${pet.cost} ✦`}</span></div><p>${t(pet.description)}</p><button class="primary-button" data-action="buy-pet" data-id="${pet.id}" ${owned || state.prestigePoints < pet.cost ? 'disabled' : ''}>${owned ? 'Ваш помощник' : 'Нанять помощника'}</button></div></article>`;
            }).join('');
            markup = `<section class="prestige-panel"><div class="prestige-symbol">♻️</div><div><h3>Новая эпоха</h3><p>Перерождение сбрасывает местную экономику, но сохраняет глобальные проекты и постоянные бонусы.</p><p>После запуска маяка вы можете начать экспедицию заново. Территории, ресурсы, инструменты и постройки сбросятся, но очки престижа, питомцы и глобальные проекты останутся.</p><div class="prestige-stats"><span>Очки престижа: <b>${state.prestigePoints}</b></span><span>Постоянный множитель: <b>×${this.actions.getPrestigeMultiplier().toFixed(2)}</b></span><span>Перерождений: <b>${state.totalPrestiges}</b></span></div><button class="primary-button" data-action="prestige" ${canPrestige ? '' : 'disabled'}>${canPrestige ? `Переродиться · +${reward} оч.` : 'Сначала зажгите маяк'}</button></div></section><h3 class="section-label second-label">Питомцы экспедиции</h3><p class="branch-hint">Помощников можно нанять за очки престижа. Они сохраняются между перерождениями.</p><div class="card-grid">${pets}</div>`;
        }
        else if (this.activeTab === 'settings') {
            markup = `<div class="settings-grid"><article class="setting-row"><div><b>Вибрация</b><p>Короткий отклик при критической и золотой добыче.</p></div><button class="toggle-button ${state.settings.vibration ? 'is-on' : ''}" data-action="setting" data-id="vibration" aria-pressed="${state.settings.vibration}">${state.settings.vibration ? 'Включено' : 'Выключено'}</button></article><article class="setting-row"><div><b>Анимации</b><p>Включает визуальные эффекты добычи и переходов.</p></div><button class="toggle-button ${state.settings.animations ? 'is-on' : ''}" data-action="setting" data-id="animations" aria-pressed="${state.settings.animations}">${state.settings.animations ? 'Включено' : 'Выключено'}</button></article><article class="setting-row"><div><b>Звуковые эффекты</b><p>Короткий звук нажатия при ручной добыче.</p></div><button class="toggle-button ${state.settings.sound ? 'is-on' : ''}" data-action="setting" data-id="sound" aria-pressed="${state.settings.sound}">${state.settings.sound ? 'Включено' : 'Выключено'}</button></article><article class="setting-row"><div><b>Компактные числа</b><p>Показывать 1.2к вместо 1 200.</p></div><button class="toggle-button ${state.settings.compactNumbers ? 'is-on' : ''}" data-action="setting" data-id="compactNumbers" aria-pressed="${state.settings.compactNumbers}">${state.settings.compactNumbers ? 'Включено' : 'Выключено'}</button></article><article class="setting-row"><div><b>Громкость</b><p>Уровень звуковых эффектов.</p></div><input aria-label="Громкость" data-setting="volume" type="range" min="0" max="1" step="0.05" value="${state.settings.volume}"></article><article class="setting-row"><div><b>Качество графики</b><p>Низкое качество уменьшает нагрузку на следующем запуске.</p></div><select aria-label="Качество графики" data-setting="quality"><option value="low" ${state.settings.quality === 'low' ? 'selected' : ''}>Низкое</option><option value="high" ${state.settings.quality === 'high' ? 'selected' : ''}>Высокое</option></select></article><article class="setting-row"><div><b>Язык интерфейса</b></div><select aria-label="Язык интерфейса" data-setting="language"><option value="auto" ${state.settings.language === 'auto' ? 'selected' : ''}>Автоматически</option><option value="ru" ${state.settings.language === 'ru' ? 'selected' : ''}>Русский</option><option value="en" ${state.settings.language === 'en' ? 'selected' : ''}>Английский</option></select></article><article class="setting-row"><div><b>Сохранения</b></div><div class="save-settings"><button class="primary-button" data-action="export">Экспорт JSON</button><button class="primary-button" data-action="import">Импорт JSON</button></div></article></div><div class="hint-strip">Подсказка: используйте вкладки клавишами Tab и стрелками. Сохранение можно экспортировать в JSON.</div>`;
        }
        else {
            const cost = LIGHTHOUSE_COST;
            const allZones = state.unlockedZones.length === ZONES.length;
            markup = `<div class="lighthouse-panel ${state.lighthouseLaunched ? 'lighthouse-complete' : ''}"><div class="lighthouse-illustration">${state.lighthouseLaunched ? '🌅' : '🔆'}</div><div class="lighthouse-copy"><span class="eyebrow">ПЕРВЫЙ ЭТАП КАМПАНИИ</span><h3>${state.lighthouseLaunched ? 'Сигнал достиг звёзд' : state.lighthouseBuilt ? 'Маяк ждёт активации' : 'Восстановите древний маяк'}</h3><p>${state.lighthouseLaunched ? 'Маяк работает! Продолжайте строительство глобальных проектов в главной цели.' : 'На вершине Пепельных земель скрыта древняя конструкция. Соберите ресурсы, восстановите её и зажгите свет.'}</p>${state.lighthouseBuilt ? `<div class="cost-row">${costText({ relic: LIGHTHOUSE_RELIC_COST }, state.inventory, compact)}</div><button class="primary-button lighthouse-button" data-action="launch-lighthouse" ${state.inventory.relic >= LIGHTHOUSE_RELIC_COST && !state.lighthouseLaunched ? '' : 'disabled'}>${state.lighthouseLaunched ? 'Маяк активен' : 'Зажечь маяк'}</button>` : `<div class="cost-row">${costText(cost, state.inventory, compact)}</div><div class="requirement-note">${allZones ? 'Все территории исследованы. Можно начинать строительство.' : `Откройте все территории: ${state.unlockedZones.length}/${ZONES.length}.`}</div><button class="primary-button lighthouse-button" data-action="build-lighthouse" ${allZones && this.affordable(cost, state) ? '' : 'disabled'}>Построить маяк</button>`}</div></div><div class="hint-strip">Древние реликвии добываются в Пепельных землях. Золотые узлы дают ×20 ресурса, если успеть нажать на них.</div>`;
        }
        markup = t(markup);
        if (markup !== this.lastMarkup || force) {
            if (force || !this.lastMarkup)
                target.innerHTML = markup;
            else {
                const template = document.createElement('template');
                template.innerHTML = markup;
                patchChildren(target, template.content);
            }
            this.lastMarkup = markup;
        }
        target.scrollTop = scrollTop;
    }
    affordable(cost, state) {
        return Object.entries(cost).every(([id, amount]) => state.inventory[id] >= (amount ?? 0));
    }
    duration(seconds) {
        const total = Math.floor(seconds);
        const hours = Math.floor(total / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        return hours ? `${hours} ч ${minutes} мин` : `${minutes} мин`;
    }
    notify(message) {
        const toast = this.el('game-toast');
        toast.textContent = t(message);
        toast.classList.add('visible');
        window.clearTimeout(this.toastTimer);
        this.toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 3000);
    }
    setText(id, value) {
        const element = this.elements.get(id);
        const localized = t(value);
        if (element && element.textContent !== localized)
            element.textContent = localized;
    }
}
