import { t } from '../i18n/locale.js';
import Phaser from '../../vendor/PhaserRuntime.js';
import { RESOURCES, ZONES } from '../GameConfig.js';
export class GameScene extends Phaser.Scene {
    constructor(onGather, initialZone = 'coast', getGoldenNode = () => null, animationsEnabled = () => true, getState = () => null, gatherKind = () => 'normal') {
        super({ key: 'WorldScene' });
        Object.defineProperty(this, "activeZone", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'coast'
        });
        Object.defineProperty(this, "onGather", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "getGoldenNode", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "animationsEnabled", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "world", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "widthNow", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 1280
        });
        Object.defineProperty(this, "heightNow", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 560
        });
        Object.defineProperty(this, "resizeHandler", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "goldenContainer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "goldenKey", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: ''
        });
        Object.defineProperty(this, "settlement", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "settlementKey", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: ''
        });
        Object.defineProperty(this, "nodes", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "effects", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "lastClickAt", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "passiveAt", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "combo", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "getState", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "gatherKind", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.onGather = onGather;
        this.activeZone = initialZone;
        this.getGoldenNode = getGoldenNode;
        this.animationsEnabled = animationsEnabled;
        this.getState = getState;
        this.gatherKind = gatherKind;
    }
    create() {
        this.world = this.add.container(0, 0);
        this.resizeHandler = (size) => {
            this.widthNow = size.width;
            this.heightNow = size.height;
            this.redraw();
        };
        this.scale.on('resize', this.resizeHandler);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            if (this.resizeHandler)
                this.scale.off('resize', this.resizeHandler);
            this.tweens.killAll();
            this.goldenContainer = null;
            this.world = null;
        });
        this.widthNow = this.scale.width;
        this.heightNow = this.scale.height;
        this.redraw();
    }
    update(time) {
        this.syncGoldenNode();
        if (this.animationsEnabled() && time - this.passiveAt > 2200 && this.getState()?.stats.buildingsBuilt) {
            this.passiveAt = time;
            const state = this.getState();
            const n = Math.min(14, state.stats.buildingsBuilt);
            const i = Math.floor(time / 2200) % n;
            const x = this.widthNow * (.12 + (i % 7) * .125), y = this.heightNow * (.84 + Math.floor(i / 7) * .085);
            this.showParticleBurst(x, y, 0x96edc9, 3);
        }
    }
    setZone(id) { this.activeZone = id; this.goldenKey = ''; this.redraw(); }
    redraw() {
        if (!this.world || !this.add)
            return;
        this.tweens.killAll();
        this.world.removeAll(true);
        this.settlement = null;
        this.settlementKey = '';
        this.nodes.clear();
        this.effects = 0;
        this.goldenContainer = null;
        this.goldenKey = '';
        const width = Math.max(320, this.widthNow);
        const height = Math.max(280, this.heightNow);
        const zone = ZONES.find((item) => item.id === this.activeZone) ?? ZONES[0];
        const g = this.add.graphics();
        g.fillGradientStyle(0x102e4c, 0x22658b, zone.palette.sky, zone.palette.accent, 1);
        g.fillRect(0, 0, width, height);
        for (let i = 0; i < 5; i++) {
            const x = (i * 257 + 88) % width;
            const y = 45 + (i % 3) * 34;
            g.fillStyle(0xffffff, 0.25);
            g.fillEllipse(x, y, 90 + (i % 2) * 22, 18);
            g.fillEllipse(x + 17, y - 7, 42, 22);
        }
        // Parallax-inspired distant ridges and sun, no external assets.
        g.fillStyle(0xffe4ae, .18);
        g.fillCircle(width * .83, height * .19, 55);
        g.fillStyle(0xffe9bd, .78);
        g.fillCircle(width * .83, height * .19, 26);
        for (let i = 0; i < 6; i++) {
            const x = i * width / 5 - width * .08;
            g.fillStyle(i % 2 ? 0x183f58 : 0x245a6b, .55);
            g.fillTriangle(x, height * .49, x + width * .15, height * (.20 + (i % 3) * .035), x + width * .31, height * .49);
        }
        for (let i = 0; i < 18; i++) {
            const x = (i * 137) % width, y = height * (.45 + (i % 6) * .09);
            g.lineStyle(2, 0xa7e5df, .19);
            g.lineBetween(x, y, x + 25 + (i % 3) * 15, y);
        }
        g.fillStyle(0x438d99, 0.48);
        g.fillEllipse(width * 0.5, height * 0.84, width * 1.3, height * 0.43);
        g.fillStyle(0x102e3d, .42);
        g.fillEllipse(width * .5, height * .75, width * .87, height * .77);
        g.fillStyle(zone.palette.ground, 1);
        g.fillEllipse(width * 0.5, height * 0.69, width * 0.86, height * 0.76);
        g.fillStyle(0xffffff, .07);
        g.fillEllipse(width * .5, height * .58, width * .74, height * .48);
        for (let i = 0; i < 32; i++) {
            const x = width * (.12 + ((i * 37) % 77) / 100), y = height * (.45 + ((i * 23) % 45) / 100);
            if (zone.id === 'forest') {
                g.fillStyle(0x183e3b, .3);
                g.fillTriangle(x - 6, y + 5, x, y - 10, x + 6, y + 5);
            }
            else if (zone.id === 'ashen') {
                g.lineStyle(2, 0xfcb280, .38);
                g.lineBetween(x, y, x + 12, y + 4);
                g.lineBetween(x + 12, y + 4, x + 17, y - 5);
            }
            else if (zone.id === 'marsh') {
                g.fillStyle(0x224f65, .38);
                g.fillEllipse(x, y, 16, 6);
            }
            else {
                g.fillStyle(0x192f3d, .11);
                g.fillEllipse(x, y, 13, 4);
            }
        }
        g.fillStyle(zone.palette.accent, 0.22);
        g.fillEllipse(width * 0.5, height * 0.73, width * 0.69, height * 0.56);
        g.lineStyle(5, 0xffffff, 0.18);
        g.strokeEllipse(width * 0.5, height * 0.69, width * 0.86, height * 0.76);
        for (let i = 0; i < 28; i++) {
            const x = width * (0.12 + ((i * 37) % 76) / 100);
            const y = height * (0.48 + ((i * 19) % 40) / 100);
            g.fillStyle(0xffffff, 0.09);
            g.fillEllipse(x, y, 8 + (i % 3) * 4, 3);
        }
        this.world.add(g);
        g.lineStyle(3, 0xe9d9a9, .22);
        g.strokeEllipse(width * .5, height * .69, width * .72, height * .62);
        this.settlement = this.add.container(0, 0);
        this.world.add(this.settlement);
        this.syncSettlement();
        const positions = [
            { x: 0.25, y: 0.50 }, { x: 0.48, y: 0.42 }, { x: 0.72, y: 0.49 }, { x: 0.36, y: 0.75 },
            { x: 0.61, y: 0.73 }, { x: 0.80, y: 0.69 }, { x: 0.15, y: 0.69 }, { x: 0.50, y: 0.63 }
        ];
        zone.resources.forEach((resource, index) => {
            const pos = positions[index % positions.length];
            this.createResourceNode(resource, width * pos.x, height * pos.y, 0.82 + (index % 3) * 0.12);
        });
        const title = this.add.text(24, 18, t(zone.name).toUpperCase(), {
            fontFamily: 'Arial, sans-serif', fontSize: '14px', fontStyle: 'bold', color: '#ffffff',
            backgroundColor: '#173d3b88', padding: { x: 12, y: 8 }, letterSpacing: 1.5
        });
        this.world.add(title);
        const hint = this.add.text(width - 24, 23, t('НАЖИМАЙТЕ НА РЕСУРСЫ'), {
            fontFamily: 'Arial, sans-serif', fontSize: '10px', color: '#ffffff', backgroundColor: '#173d3b66', padding: { x: 10, y: 7 }
        }).setOrigin(1, 0);
        this.world.add(hint);
        this.syncGoldenNode();
    }
    createResourceNode(resource, x, y, scale) {
        this.nodes.set(resource, { x, y });
        const def = RESOURCES.find((item) => item.id === resource);
        const container = this.add.container(x, y);
        const shadow = this.add.ellipse(0, 30 * scale, 96 * scale, 25 * scale, 0x243d34, 0.22);
        const hit = this.add.circle(0, 0, 58 * scale, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
        const halo = this.add.circle(0, 0, 45 * scale, def.color, .10).setStrokeStyle(2, 0xffffff, .30);
        container.add([shadow, halo]);
        if (resource === 'wood') {
            container.add([
                this.add.rectangle(0, 5 * scale, 15 * scale, 58 * scale, 0x80543c),
                this.add.circle(-10 * scale, -20 * scale, 30 * scale, 0x34734d),
                this.add.circle(15 * scale, -34 * scale, 27 * scale, 0x4b925a),
                this.add.circle(-15 * scale, -46 * scale, 19 * scale, 0x64a36b)
            ]);
        }
        else if (resource === 'stone' || resource === 'copper' || resource === 'iron') {
            const baseColor = resource === 'copper' ? 0xb8744c : resource === 'iron' ? 0x8d9ba5 : 0x89949b;
            const rock = this.add.polygon(0, 0, [-38, 18, -27, -18, 0, -31, 31, -12, 39, 17, 9, 31], baseColor);
            const shine = this.add.polygon(-7 * scale, -12 * scale, [-19, 9, -12, -9, 4, -20, 12, -8, -3, -3], 0xffffff, 0.26);
            container.add([rock, shine]);
            if (resource !== 'stone')
                container.add(this.add.circle(17 * scale, 9 * scale, 7 * scale, resource === 'copper' ? 0xf2aa66 : 0xd7e2e8));
        }
        else if (resource === 'berries') {
            const bush = this.add.circle(0, 0, 32 * scale, 0x4d8b55);
            const dots = [-18, -5, 12, 22, -4, 7].map((dx, i) => this.add.circle(dx * scale, ((i % 2) * 18 - 12) * scale, 6 * scale, i % 2 ? 0xd65d7e : 0xb94c75));
            container.add([bush, ...dots]);
        }
        else if (resource === 'fiber') {
            const blades = Array.from({ length: 6 }, (_, i) => this.add.triangle((i - 2.5) * 8 * scale, 0, 0, 38 * scale, 14 * scale, -9 * scale, -7 * scale, -15 * scale, 0x57945b));
            container.add(blades);
        }
        else if (resource === 'crystal') {
            const crystal1 = this.add.polygon(-10 * scale, 0, [0, -35, 17, -9, 9, 28, -8, 21, -15, -5], 0x65cad3);
            const crystal2 = this.add.polygon(15 * scale, 5 * scale, [0, -24, 13, -4, 6, 22, -7, 17, -11, -5], 0x9be5e4);
            container.add([crystal1, crystal2]);
        }
        else {
            const shrine = this.add.rectangle(0, 0, 45 * scale, 45 * scale, 0x72618f).setStrokeStyle(3, 0xd6c4fb);
            const gem = this.add.polygon(0, -4 * scale, [0, -22, 15, -3, 0, 17, -15, -3], 0xc7a8ff);
            container.add([shrine, gem]);
        }
        const label = this.add.text(0, 48 * scale, `${def.icon} ${t(def.name)}`, {
            fontFamily: 'Arial, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#ffffff', stroke: '#27453d', strokeThickness: 3,
            shadow: { color: '#17362f', blur: 4, fill: true }
        }).setOrigin(0.5);
        container.add([label, hit]);
        hit.on('pointerover', () => halo.setStrokeStyle(3, 0xffefb4, .8));
        hit.on('pointerout', () => halo.setStrokeStyle(2, 0xffffff, .30));
        hit.on('pointerdown', () => {
            const amount = this.onGather(resource, x, y, false);
            if (amount > 0)
                this.showGatherEffect(resource, amount, x, y, this.gatherKind());
            if (this.animationsEnabled()) {
                this.tweens.killTweensOf(container);
                container.setScale(1);
                this.tweens.add({ targets: container, scaleX: 0.91, scaleY: 0.91, duration: 65, yoyo: true, ease: 'Quad.easeOut' });
                if (amount > 0)
                    this.showParticleBurst(x, y, this.gatherKind() === 'normal' ? def.color : 0xffe26e, this.gatherKind() === 'normal' ? 4 : 12);
            }
        });
        this.world.add(container);
    }
    syncGoldenNode() {
        if (!this.world || !this.add)
            return;
        const node = this.getGoldenNode();
        const key = node && node.expiresAt > Date.now() ? `${node.resource}:${node.expiresAt}` : '';
        if (key === this.goldenKey)
            return;
        if (this.goldenContainer) {
            this.tweens.killTweensOf(this.goldenContainer);
            this.world.remove(this.goldenContainer, true);
            this.goldenContainer = null;
        }
        this.goldenKey = key;
        if (!node || !key)
            return;
        const zone = ZONES.find((item) => item.id === this.activeZone);
        if (!zone?.resources.includes(node.resource))
            return;
        const x = this.widthNow * 0.5;
        const y = this.heightNow * 0.27;
        const orb = this.add.container(x, y);
        const glow = this.add.circle(0, 0, 34, 0xf7cf70, 0.22);
        const core = this.add.circle(0, 0, 21, 0xffdc83, 0.95).setStrokeStyle(3, 0xfff2be);
        const icon = this.add.text(0, 0, '✦', { fontSize: '25px', color: '#81551e', fontStyle: 'bold' }).setOrigin(0.5);
        const hit = this.add.circle(0, 0, 42, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
        orb.add([glow, core, icon, hit]);
        hit.on('pointerdown', () => {
            const amount = this.onGather(node.resource, x, y, true);
            if (amount > 0) {
                this.showGatherEffect(node.resource, amount, x, y, 'golden');
                this.showParticleBurst(x, y, 0xffd96b, 16);
            }
            this.tweens.killTweensOf(orb);
            this.world.remove(orb, true);
            this.goldenContainer = null;
            this.goldenKey = '';
        });
        this.goldenContainer = orb;
        this.world.add(orb);
        if (this.animationsEnabled())
            this.tweens.add({ targets: orb, y: y - 8, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    feedback(resource, amount, kind) { const point = this.nodes.get(resource); if (!point || !this.world)
        return; this.showGatherEffect(resource, amount, point.x, point.y, kind); if (this.animationsEnabled())
        this.showParticleBurst(point.x, point.y, kind === 'normal' ? RESOURCES.find(r => r.id === resource).color : 0xffd96b, kind === 'normal' ? 4 : 12); }
    syncSettlement() {
        const state = this.getState();
        if (!state || !this.settlement || !this.world)
            return;
        const count = state.stats.buildingsBuilt, stage = state.campaign.chapter, beacon = state.lighthouseLaunched;
        const key = `${Math.min(14, count)}:${stage}:${beacon}:${state.lighthouseBuilt}:${state.legacy.completed}`;
        if (key === this.settlementKey)
            return;
        this.settlementKey = key;
        for (const child of this.settlement.list)
            this.tweens.killTweensOf(child);
        this.settlement.removeAll(true);
        const w = this.widthNow, h = this.heightNow;
        const g = this.add.graphics();
        const n = Math.min(14, count);
        for (let i = 0; i < n; i++) {
            const x = w * (.12 + (i % 7) * .125), y = h * (.84 + Math.floor(i / 7) * .085), size = Math.min(25, w * .042), c = [0x426e85, 0x497e7f, 0x6a728b, 0x976f57][i % 4];
            g.fillStyle(0x132d3d, .34);
            g.fillEllipse(x, y + size * .45, size * 2.3, size * .7);
            g.fillStyle(c, 1);
            g.fillRect(x - size * .65, y - size * .5, size * 1.3, size);
            g.fillStyle(0x183e53, 1);
            g.fillTriangle(x - size * .9, y - size * .5, x, y - size * 1.2, x + size * .9, y - size * .5);
            g.fillStyle(0xffd780, .93);
            g.fillRect(x - size * .23, y - size * .15, size * .32, size * .33);
            if (i % 3 === 0) {
                g.fillStyle(0x263e50, 1);
                g.fillRect(x + size * .4, y - size * 1.2, size * .23, size * .9);
                if (this.animationsEnabled()) {
                    const smoke = this.add.circle(x + size * .5, y - size * 1.35, 3, 0xe8f5e9, .45);
                    this.settlement.add(smoke);
                    this.tweens.add({ targets: smoke, y: smoke.y - 16, alpha: 0, scale: 2, duration: 1600 + i * 80, repeat: -1 });
                }
            }
        }
        this.settlement.add(g);
        if (n > 0 && this.animationsEnabled())
            for (let i = 0; i < Math.min(4, n); i++) {
                const x = w * (.15 + i * .20), y = h * .93;
                const worker = this.add.container(x, y);
                const shadow = this.add.ellipse(0, 4, 18, 6, 0x0f2635, .45);
                const body = this.add.rectangle(0, -2, 10, 13, 0x55e6c6).setStrokeStyle(1, 0x173b4c);
                const helmet = this.add.circle(0, -10, 5, 0xffd18c);
                const load = this.add.rectangle(7, -2, 6, 8, 0xba8d56);
                worker.add([shadow, body, helmet, load]);
                this.settlement.add(worker);
                this.tweens.add({ targets: worker, x: x + Math.min(w * .10, 58), duration: 1700 + i * 230, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
            }
        if (state.lighthouseBuilt || stage > 0) {
            const x = w * .5, y = h * .23;
            const tower = this.add.graphics();
            tower.fillStyle(0x101f39, .8);
            tower.fillRoundedRect(x - 13, y - 12, 26, 54, 5);
            tower.fillStyle(0xe4f6ff, 1);
            tower.fillRect(x - 8, y - 6, 16, 30);
            tower.fillStyle(beacon ? 0x73f4e3 : 0x6e8da5, 1);
            tower.fillCircle(x, y - 13, 12);
            this.settlement.add(tower);
            if (beacon) {
                const beam = this.add.triangle(x, y - 30, 0, 30, -w * .17, -100, w * .17, -100, 0x9dfcf1, .17);
                this.settlement.add(beam);
                if (this.animationsEnabled())
                    this.tweens.add({ targets: beam, alpha: .4, duration: 1300, yoyo: true, repeat: -1 });
            }
        }
        if (stage > 0) {
            const city = this.add.graphics();
            const baseX = w * .12, baseY = h * .37, unit = Math.min(13, w * .025);
            for (let i = 0; i < stage * 3; i++) {
                const x = baseX + i * w * .045, ht = unit * (1.2 + (i * 3 % 5) * .6);
                city.fillStyle(0x1e425d, .95);
                city.fillRoundedRect(x, baseY - ht, unit * 1.3, ht, 3);
                city.fillStyle(0x87f1db, .8);
                for (let j = 0; j < Math.floor(ht / 7); j++)
                    city.fillRect(x + unit * .25, baseY - ht + 4 + j * 7, unit * .7, 2);
            }
            this.settlement.add(city);
            const landmarks = ['⚓', '🏙️', '⚡', '🛰️', '🚀'];
            for (let i = 0; i < stage; i++) {
                const x = w * (.12 + i * .19), y = h * .15;
                const disc = this.add.circle(x, y, Math.min(18, w * .045), 0x10293b, .8).setStrokeStyle(2, 0x68efd7, .8);
                const icon = this.add.text(x, y, landmarks[i], { fontSize: `${Math.min(24, w * .055)}px` }).setOrigin(.5);
                this.settlement.add([disc, icon]);
            }
        }
        if (state.legacy.completed > 0) {
            const landmarks = this.add.graphics();
            const y = h * .43, s = Math.min(1, w / 650);
            // Helios: solar array and illuminated mast.
            const x = w * .19;
            landmarks.fillStyle(0x12304d, .95);
            landmarks.fillRoundedRect(x - 35 * s, y - 9 * s, 70 * s, 30 * s, 5);
            landmarks.lineStyle(2, 0xfad980, .9);
            for (let i = 0; i < 3; i++) {
                landmarks.fillStyle(0x3976a3, 1);
                landmarks.fillRect(x + (-32 + i * 22) * s, y - 15 * s, 20 * s, 18 * s);
                landmarks.strokeRect(x + (-32 + i * 22) * s, y - 15 * s, 20 * s, 18 * s);
            }
            landmarks.fillStyle(0xffdf7c, 1);
            landmarks.fillCircle(x, y - 24 * s, 5 * s);
            if (state.legacy.completed >= 2) {
                const bx = w * .5;
                landmarks.fillStyle(0x266b67, .85);
                landmarks.fillEllipse(bx, y, 76 * s, 55 * s);
                landmarks.lineStyle(2, 0x93f6cd, .85);
                landmarks.strokeEllipse(bx, y, 76 * s, 55 * s);
                for (let i = 0; i < 5; i++) {
                    landmarks.fillStyle(0x9fe49b, 1);
                    landmarks.fillTriangle(bx + (i - 2) * 12 * s, y - 18 * s, bx + (i - 2) * 12 * s - 6 * s, y + 8 * s, bx + (i - 2) * 12 * s + 6 * s, y + 8 * s);
                }
            }
            if (state.legacy.completed >= 3) {
                const bx = w * .81;
                landmarks.fillStyle(0x1e224c, 1);
                landmarks.fillCircle(bx, y, 30 * s);
                landmarks.lineStyle(5, 0xa8a5ff, .9);
                landmarks.strokeCircle(bx, y, 28 * s);
                landmarks.lineStyle(2, 0x86fff2, .9);
                landmarks.strokeCircle(bx, y, 20 * s);
                const core = this.add.circle(bx, y, 12 * s, 0x89e7ff, .45);
                this.settlement.add(core);
                if (this.animationsEnabled())
                    this.tweens.add({ targets: core, scale: 1.55, alpha: .8, duration: 900, yoyo: true, repeat: -1 });
            }
            this.settlement.add(landmarks);
        }
    }
    rescuePulse() { if (this.world && this.animationsEnabled()) {
        this.cameras.main.flash(110, 90, 220, 255);
        this.showParticleBurst(this.widthNow * .5, this.heightNow * .55, 0x9cf7ff, 8);
    } }
    construction() { if (this.world && this.animationsEnabled())
        this.showParticleBurst(this.widthNow * .52, this.heightNow * .87, 0x8bf4d4, 12); }
    celebrate(launch = false, final = false) { if (!this.world || !this.animationsEnabled())
        return; this.cameras.main.flash(final ? 700 : 330, 120, 255, 225); if (launch || final) {
        const rocket = this.add.text(this.widthNow * .5, this.heightNow * .75, '🚀', { fontSize: '54px' }).setOrigin(.5);
        this.world.add(rocket);
        this.tweens.add({ targets: rocket, y: -80, x: this.widthNow * .72, duration: 2100, ease: 'Cubic.easeIn', onComplete: () => rocket.destroy() });
    } for (let i = 0; i < 5; i++)
        this.showParticleBurst(this.widthNow * (.12 + i * .19), this.heightNow * .32, 0xffd66f, 10); }
    showGatherEffect(resource, amount, x, y, kind = 'normal') {
        if (this.effects > 95)
            return;
        const def = RESOURCES.find(r => r.id === resource);
        const now = Date.now();
        this.combo = now - this.lastClickAt < 850 ? this.combo + 1 : 1;
        this.lastClickAt = now;
        const special = kind !== 'normal';
        const prefix = kind === 'golden' ? t('ЗОЛОТО!') : kind === 'critical' ? t('КРИТ!') : '';
        const text = `${prefix ? prefix + ' ' : ''}+${Number(amount.toFixed(1))} ${def.icon}`;
        const popup = this.add.text(x, y - 40, text, { fontFamily: 'Arial, sans-serif', fontSize: special ? '25px' : '19px', fontStyle: 'bold', color: special ? '#ffe77a' : '#ffffff', stroke: '#10273d', strokeThickness: 5 }).setOrigin(.5);
        this.world.add(popup);
        this.effects++;
        const remove = () => { popup.destroy(); this.effects = Math.max(0, this.effects - 1); };
        if (this.animationsEnabled()) {
            this.tweens.add({ targets: popup, y: popup.y - (special ? 75 : 50), alpha: 0, scale: special ? 1.18 : 1, duration: special ? 900 : 570, ease: 'Cubic.easeOut', onComplete: remove });
            if (special)
                this.cameras.main.shake(95, .0025);
            if (this.combo % 10 === 0) {
                const combo = this.add.text(x, y - 8, `COMBO ×${this.combo}`, { fontSize: '14px', fontStyle: 'bold', color: '#9dffda', stroke: '#10273d', strokeThickness: 4 }).setOrigin(.5);
                this.world.add(combo);
                this.tweens.add({ targets: combo, y: y - 33, alpha: 0, duration: 750, onComplete: () => combo.destroy() });
            }
        }
        else
            this.time.delayedCall(350, remove);
    }
    showParticleBurst(x, y, color = 0xf1d58b, count = 5) {
        if (!this.world || !this.animationsEnabled())
            return;
        for (let i = 0; i < count && this.effects < 110; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const particle = this.add.circle(x, y, 2 + (i % 3), color, .95);
            this.world.add(particle);
            this.effects++;
            const distance = 30 + (i % 4) * 14;
            this.tweens.add({ targets: particle, x: x + Math.cos(angle) * distance, y: y + Math.sin(angle) * distance - 12, alpha: 0, scale: .15, duration: 380 + (i % 3) * 90, ease: 'Cubic.easeOut', onComplete: () => { particle.destroy(); this.effects = Math.max(0, this.effects - 1); } });
        }
    }
}
