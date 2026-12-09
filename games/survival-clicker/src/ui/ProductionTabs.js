import { BUILDINGS, TOOLS, UPGRADES, ZONES, resourceIcon } from '../GameConfig.js';
import { t } from '../i18n/locale.js';
import { num } from './format.js';
const branches = [
    { id: 'click', title: 'Ветка ручной добычи', hint: 'Усиливает клики и инструменты.' },
    { id: 'production', title: 'Ветка автоматизации', hint: 'Развивает фабрики и офлайн-производство.' },
    { id: 'exploration', title: 'Ветка исследования', hint: 'Открывает редкие материалы и реликвии.' }
];
const text = (el, value) => { const translated = t(value); if (el.textContent !== translated)
    el.textContent = translated; };
const get = (el, selector) => el.querySelector(selector);
function costMount(cost) { return Object.keys(cost).map(id => `<span class="cost-item" data-resource="${id}"></span>`).join(''); }
function costUpdate(el, cost, state) { let affordable = true; for (const child of Array.from(el.children)) {
    const id = child.dataset.resource;
    const amount = cost[id] ?? 0;
    const enough = state.inventory[id] >= amount;
    affordable && (affordable = enough);
    child.hidden = amount <= 0;
    child.classList.toggle('enough', enough);
    child.classList.toggle('short', !enough);
    text(child, `${resourceIcon(id)} ${num(amount, state.settings.compactNumbers)}`);
} return affordable; }
function refs(el) { return { el, status: get(el, '[data-status]'), cost: get(el, '[data-cost]'), button: get(el, 'button'), hint: get(el, '[data-hint]'), progress: el.querySelector('[data-progress]') ?? undefined, base: el.querySelector('[data-base]') ?? undefined, rate: el.querySelector('[data-rate]') ?? undefined }; }
export class ProductionTabs {
    constructor() {
        Object.defineProperty(this, "mode", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "cards", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
    }
    invalidate() { this.mode = null; this.cards.clear(); }
    render(panel, mode, state, now, api) {
        if (this.mode !== mode) {
            this.mode = mode;
            this.cards.clear();
            const card = (id, name, icon, description, action, cost, extra = '', className = '') => `<article class="item-card ${className}" data-card="${id}"><div class="item-icon">${icon}</div><div class="item-main"><div class="item-title-line"><h3>${name}</h3><span data-status class="owned-count"></span></div><p>${description}</p>${extra}<div class="unlock-hint" data-hint hidden></div><div class="cost-row" data-cost>${costMount(cost)}</div><button class="primary-button" data-action="${action}" data-id="${id}"></button></div></article>`;
            if (mode === 'buildings')
                panel.innerHTML = t(`<div class="card-grid">${BUILDINGS.map(b => card(b.id, b.name, b.icon, b.description, 'buy-building', b.cost, '<div class="item-meta"><span>Производство</span><b data-base></b></div><div class="item-meta"><span>Сейчас</span><b data-rate></b></div>')).join('')}</div>`);
            else
                panel.innerHTML = t(`<h3 class="section-label">Инструменты экспедиции</h3><div class="card-grid">${TOOLS.map(tool => card(tool.id, tool.name, tool.icon, tool.description, 'buy-tool', tool.cost)).join('')}</div><h3 class="section-label second-label">Дерево исследований</h3>${branches.map(branch => `<h3 class="section-label">${branch.title}</h3><p class="branch-hint">${branch.hint}</p><div class="card-grid">${UPGRADES.filter(u => u.branch === branch.id).map(u => card(u.id, u.name, u.icon, u.description, 'buy-upgrade', u.baseCost, '<div class="level-track"><i data-progress></i></div>', 'upgrade-card')).join('')}</div>`).join('')}`);
            panel.querySelectorAll('[data-card]').forEach(el => this.cards.set(el.dataset.card, refs(el)));
        }
        if (mode === 'buildings')
            for (const b of BUILDINGS) {
                const card = this.cards.get(b.id);
                const unlocked = state.unlockedZones.includes(b.zone) && (b.id !== 'relicReactor' || state.lighthouseLaunched), count = state.buildings[b.id];
                card.el.classList.toggle('locked-card', !unlocked);
                text(card.status, `${count} шт.`);
                text(card.base, t('+{rate}/с {icon} за здание', { rate: num(b.baseRate, state.settings.compactNumbers), icon: resourceIcon(b.output) }));
                text(card.rate, unlocked ? t('+{rate}/с {icon}', { rate: num(api.getBuildingRate(b.id, now), state.settings.compactNumbers), icon: resourceIcon(b.output) }) : '—');
                card.hint.hidden = unlocked;
                card.cost.hidden = !unlocked;
                text(card.hint, b.id === 'relicReactor' && !state.lighthouseLaunched ? 'Сначала зажгите маяк' : `Требуется: ${ZONES.find(z => z.id === b.zone)?.name ?? ''}`);
                const afford = costUpdate(card.cost, api.getBuildingCost(b.id), state);
                card.button.disabled = !unlocked || !afford;
                text(card.button, `Построить · ${count + 1}`);
            }
        else {
            for (const tool of TOOLS) {
                const card = this.cards.get(tool.id);
                const owned = state.tools[tool.id];
                card.status.className = `status-pill ${owned ? 'done' : ''}`;
                text(card.status, owned ? 'Создан' : 'Не изучен');
                const afford = costUpdate(card.cost, tool.cost, state);
                card.button.disabled = owned || !afford;
                text(card.button, owned ? 'Уже создан' : 'Создать инструмент');
            }
            for (const upgrade of UPGRADES) {
                const card = this.cards.get(upgrade.id);
                const level = state.upgrades[upgrade.id];
                const locked = !!upgrade.prerequisites?.some(id => state.upgrades[id] <= 0);
                card.el.classList.toggle('locked-card', locked);
                text(card.status, `${level}/${upgrade.maxLevel}`);
                card.hint.hidden = !locked;
                text(card.hint, 'Требуется предыдущий узел ветки');
                card.progress.style.width = `${level / upgrade.maxLevel * 100}%`;
                const afford = costUpdate(card.cost, api.getUpgradeCost(upgrade.id), state);
                card.button.disabled = locked || level >= upgrade.maxLevel || !afford;
                text(card.button, level >= upgrade.maxLevel ? 'Максимум' : `Улучшить до ${level + 1} уровня`);
            }
        }
    }
}
