import { CLOAKS, TILE, center } from './model.js';
// Original hand-authored pixel silhouettes. Every character uses the same world coordinates as the base game.
const tiles = [
  [0x62615b, 0x83847a, 0x3e403d, 0x9a988a, 0x252825],
  [0x74503a, 0xa3774d, 0x493023, 0xc49055, 0x271c17],
  [0x4e5065, 0x777e96, 0x323445, 0xa3a5bb, 0x202130],
  [0x3c6252, 0x6a8b68, 0x294638, 0x91a976, 0x172b24],
];
function rect(g, c, x, y, w, h, a = 1) {
  g.fillStyle(c, a);
  g.fillRect(Math.round(x), Math.round(y), w, h);
}
const hash = (x, y, n = 0) =>
  (Math.imul(x + 17, 73856093) ^ Math.imul(y + 31, 19349663) ^ Math.imul(n + 1, 83492791)) >>> 0;
export function drawMap(state) {
  const g = this.mapG,
    l = state.level;
  g.clear();
  const [base, hi, lo, edge, deep] = tiles[l.theme] || tiles[0];
  for (let y = 0; y < l.grid.length; y++)
    for (let x = 0; x < l.grid[y].length; x++) {
      const v = l.grid[y][x],
        a = x * TILE,
        b = y * TILE;
      if (v === 0) {
        rect(g, lo, a, b, 48, 48);
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 2; i++) {
            let xx = a + i * 24,
              yy = b + j * 24;
            rect(g, base, xx + 1, yy + 1, 22, 22);
            rect(g, hi, xx + 2, yy + 2, 20, 2);
            rect(g, hi, xx + 2, yy + 2, 2, 18);
            rect(g, deep, xx + 2, yy + 22, 20, 1);
            for (let k = 0; k < 4; k++) {
              let h = hash(x * 2 + i, y * 2 + j, k);
              rect(
                g,
                k % 2 ? hi : lo,
                xx + 4 + (h % 8) * 2,
                yy + 4 + ((h >>> 8) % 8) * 2,
                2 + (h % 2) * 2,
                2,
                0.65,
              );
            }
          }
        if (hash(x, y) % 9 === 0) {
          rect(g, deep, a + 12, b + 14, 12, 2);
          rect(g, deep, a + 22, b + 16, 2, 10);
          rect(g, deep, a + 24, b + 24, 9, 2);
        }
        const h = hash(x, y, 31);
        if (h % 7 === 0) {
          if (l.theme === 0) {
            rect(g, 0x8c8672, a + 7, b + 33, 11, 3);
            rect(g, 0xb6ab8a, a + 6, b + 31, 3, 7);
            rect(g, 0xb6ab8a, a + 17, b + 31, 3, 7);
          } else if (l.theme === 1) {
            rect(g, 0x251d18, a + 5, b + 9, 38, 5);
            rect(g, 0xb38858, a + 5, b + 10, 38, 2);
            rect(g, 0x251d18, a + 5, b + 33, 38, 5);
            rect(g, 0xb38858, a + 5, b + 34, 38, 2);
          } else if (l.theme === 2) {
            rect(g, 0x6b3041, a + 8, b + 8, 32, 32, 0.7);
            rect(g, 0xc49b63, a + 9, b + 9, 30, 2);
            rect(g, 0xc49b63, a + 9, b + 37, 30, 2);
            rect(g, 0x9e6666, a + 21, b + 17, 6, 14);
          } else {
            rect(g, 0x264939, a + 5, b + 30, 17, 11);
            rect(g, 0x4d8c65, a + 6, b + 32, 9, 4);
            rect(g, 0x81bda4, a + 17, b + 36, 3, 2);
          }
        }
      } else {
        rect(g, deep, a, b, 48, 48);
        for (let j = 0; j < 3; j++) {
          const yy = b + j * 14;
          let offset = j % 2 ? 12 : 0;
          for (let i = -1; i < 3; i++) {
            let xx = a + i * 24 + offset,
              start = Math.max(a, xx + 1),
              end = Math.min(a + 48, xx + 23);
            if (end <= start) continue;
            rect(g, lo, start, yy + 1, end - start, 12);
            rect(g, base, start + 1, yy + 2, Math.max(1, end - start - 2), 9);
            rect(g, hi, start, yy + 1, end - start, 2);
            rect(g, edge, start + 1, yy + 3, 2, 6, 0.45);
            rect(g, deep, start, yy + 12, end - start, 1);
          }
        }
        rect(g, hi, a, b, 48, 2);
        rect(g, lo, a, b + 41, 48, 3);
        rect(g, deep, a, b + 44, 48, 4);
        if (v === 2) {
          for (const [dx, dy] of [
            [28, 4],
            [26, 8],
            [23, 12],
            [21, 16],
            [24, 20],
            [27, 24],
            [24, 28],
            [20, 32],
            [17, 36],
          ])
            rect(g, 0x100d09, a + dx, b + dy, 4, 5);
          rect(g, 0xb49960, a + 25, b + 12, 2, 3);
        }
      }
    }
}
const player = [
  '....oooo....',
  '...ohhhho...',
  '..ohhhhhho..',
  '..ohshssho..',
  '...osssso...',
  '....oooo....',
  '..ooccccoo..',
  '.occcccccco.',
  '.osccgccsso.',
  '..ocggcco...',
  '...obbbbo...',
  '..obbbbbo...',
  '..obboobbo..',
  '..oBBo.oBBo.',
  '..oooo.oooo.',
];
const hunter = [
  '..oo....oo..',
  '.ohho..ohho.',
  'ohhhhoohhhho',
  'ohhhhhhhhhho',
  '.ohhehhehho.',
  '.ohhhmmhhho.',
  '..ohmmmho...',
  '..ohhhhho...',
  '.ohhhhhhhho.',
  'ohhohhhohhho',
  'oh.ohhho.oh.',
  '...ohhho....',
  '...ohoho....',
  '..ooo.ooo...',
];
const blind = [
  '....oooo....',
  '...ohhhho...',
  '..ohhhhhho..',
  '..ommmmmmo..',
  '..ohhhhhho..',
  '...ohmmho...',
  '..oohhhhoo..',
  '.ohhhhhhhho.',
  'ohhohhhohhho',
  'oh.ohhho.oh.',
  '...ohhho....',
  '...ohoho....',
  '..ooo.ooo...',
];
const ghost = [
  '....oooo....',
  '..oohhhhoo..',
  '.ohhhhhhhho.',
  '.ohhehhehho.',
  '.ohhhmmhhho.',
  'ohhhhhhhhhho',
  'ohhhhhhhhhho',
  '.ohhhhhhhho.',
  '..ohhhhhho..',
  '..ohhhohho..',
  '..oho..oho..',
  '..oo....oo..',
];
const mimic = [
  '.oooooooooo.',
  'ohhhhhhhhhho',
  'ohhhhhhhhhho',
  'oggggggggggo',
  'omememememo.',
  'ommmmmmmmmmo',
  'oemememememo',
  'ohhhhhhhhhho',
  '.oooooooooo.',
  '..oo....oo..',
];
const spider = [
  '...o....o...',
  '..oho..oho..',
  'o..ohhho..o.',
  '.ooohhhoo.o.',
  'o.ohhehho.oo',
  'ooohhhhhhooo',
  '.oohhmmhhoo.',
  'o..ohhho..o.',
  '.oo.ooo.oo..',
  'o.........o.',
];
const guard = [
  '...oooooo...',
  '..ohhhhhho..',
  '..oggeeggo..',
  '..ohhhhhho..',
  '...ommmmo...',
  '.oohhhhhooo.',
  'ohhhhhhhhhho',
  'ogghhhhhhggo',
  'ogghhhhhhggo',
  'ogghhhhhhggo',
  '..ohhhhho...',
  '..ohhohho...',
  '..ooo.ooo...',
];
const shade = [
  '.....oo.....',
  '....ohho....',
  '...ohhhho...',
  '..ohheehho..',
  '..ohhhhhho..',
  '.ohhmmhhhho.',
  'ohhhmmhhhhho',
  'ohhhhhhhhhho',
  '.ohhhhhhhho.',
  '..ohhhhhho..',
  '.ohh.ohhhho.',
  'ohho..ohhhho',
  'oo......oooo',
];
const parasite = [
  '....oooo....',
  '..oohhhhoo..',
  '.ohhehhehho.',
  'ohhhhhhhhhho',
  'ohhmmmmhhhho',
  '.ohhmmhhhho.',
  '..oggggggo..',
  '.ogoggggogo.',
  'og.oggggo.go',
  'o..oggggo..o',
  '..oooggooo..',
  '..o.o..o.o..',
];
const nightmare = [
  'o..........o',
  'oho........o',
  'ohho....ohho',
  '.ohho..ohho.',
  '..ohhhhho...',
  '.ohheehhho..',
  '.ohhmmhhho..',
  'ohhmmmmhhhho',
  'ohhhhhhhhhho',
  'ohogggggo.ho',
  '..ohhhhho...',
  '..ohhohho...',
  '.ohho.ohho..',
  '.ooo...ooo..',
];
const boss = [
  'o............o',
  'oho........oho',
  'ohho......ohho',
  '.ohho....ohho.',
  '..ohhhooohho..',
  '.ohghhhhhghho.',
  'ohhheehheehhho',
  'ohhhmmmmmmhhho',
  '.ohhmmmmmmhho.',
  '.ohggggggghho.',
  'ohgghhhhhgggho',
  'ohgghhhhhgggho',
  'ohohhhhhhhhoho',
  '..ohhhhhhhho..',
  '..ohhhoohhho..',
  '.ohhho..ohhho.',
  '.oooo....oooo.',
];
const chest = [
  '..oooooooo..',
  '.ohhhhhhhho.',
  'ohhhghghhhho',
  'ohhhghghhhho',
  'oggggggggggo',
  'ohhhggghhhho',
  'ohhhgeghhhho',
  'ohhhhhhhhhho',
  '.oooooooooo.',
];
const chestOpen = [
  '.oooooooooo.',
  'ohhhhhhhhhho',
  'ohhhhhhhhhho',
  '.oooooooooo.',
  'ommmmmmmmmmo',
  'ommmmmmmmmmo',
  'oggggggggggo',
  'ohhhhhhhhhho',
  '.oooooooooo.',
];
const key = [
  '.oooo.......',
  'oggggo......',
  'og..go......',
  'og..go......',
  '.ogggggggggo',
  '..ooooogogoo',
  '.......ooo..',
];
const door = [
  '...oooooo...',
  '..ohhhhhho..',
  '.ohhhhhhhho.',
  'ohhgggghhhho',
  'ohgmggmghhho',
  'ohgggggghhho',
  'ohgmgmgghhho',
  'ohgggeghhhho',
  'ohgggggghhho',
  'ohhhhhhhhhho',
  'oooooooooooo',
];
const flame = [
  '...e...',
  '..ege..',
  '..egge.',
  '.egggge',
  'eggggge',
  'eggggee',
  '.egeee.',
  '..hhh..',
  '...h...',
  '...h...',
];
function sprite(g, rows, x, y, palette, scale = 3, flip = false, alpha = 1) {
  const h = rows.length,
    w = Math.max(...rows.map((r) => r.length)),
    left = Math.round((x - (w * scale) / 2) / 2) * 2,
    top = Math.round((y - (h * scale) / 2) / 2) * 2;
  for (let j = 0; j < h; j++) {
    let r = rows[j];
    for (let i = 0; i < r.length; i++) {
      const c = palette[r[i]];
      if (c !== undefined)
        rect(g, c, left + (flip ? w - 1 - i : i) * scale, top + j * scale, scale, scale, alpha);
    }
  }
}
const shadow = (g, x, y, w = 30) => rect(g, 0x090806, x - w / 2, y + 13, w, 6, 0.55);
export function drawActors(time, state, save) {
  const s = state,
    l = s.level,
    g = this.actorG;
  const cam = this.cameras.main;
  const visible = (x, y) =>
    Math.abs(x - s.player.x) < cam.width / 2 + 64 && Math.abs(y - s.player.y) < cam.height / 2 + 64;
  g.clear();
  if ((s.guided || s.pin) && s.route) {
    for (let i = 1; i < Math.min(s.route.length, 7); i++) {
      const a = center(s.route[i - 1]),
        b = center(s.route[i]),
        dx = (b.x - a.x) / TILE,
        dy = (b.y - a.y) / TILE;
      const x = (a.x + b.x) / 2,
        y = (a.y + b.y) / 2;
      g.lineStyle(4, 0x143539, 1);
      g.lineBetween(x - dx * 6, y - dy * 6, x + dx * 6, y + dy * 6);
      g.lineStyle(3, 0x70ffde, 0.85 + 0.15 * Math.sin(time * 5 - i));
      for (const k of [-1, 1])
        g.lineBetween(x + dx * 5, y + dy * 5, x - dx * 2 + dy * k * 5, y - dy * 2 + dx * k * 5);
    }
  }
  for (const z of l.secrets)
    if (z.open) {
      const hue = z.wing ? 0x9ecbff : 0xffbe6e;
      for (const q of z.room) {
        const u = center(q);
        if (!visible(u.x, u.y)) continue;
        rect(g, z.wing ? 0x30345a : 0x673823, u.x - 23, u.y - 23, 46, 46, 0.55);
        g.lineStyle(2, hue, 0.48);
        g.strokeCircle(u.x, u.y, z.wing ? 11 : 16);
        rect(g, hue, u.x - 2, u.y - 2, 4, 4, 0.85);
        if (z.wing) rect(g, 0x353853, u.x - 4, u.y - 13, 12, 16, 0.9);
      }
    }
  let { x, y } = center(l.exit);
  shadow(g, x, y, 40);
  sprite(
    g,
    door,
    x,
    y,
    { o: 0x17120d, h: 0x817050, g: s.hasKey ? 0x67864d : 0x573921, m: 0x38291d, e: 0xf0cd75 },
    3,
  );
  if (!s.hasKey) {
    ({ x, y } = center(l.key));
    sprite(g, key, x, y + Math.round(Math.sin(time * 3) * 2) * 2, { o: 0x513912, g: 0xffd66c }, 3);
  }
  if (!s.chase)
    for (const c of l.chests) {
      ({ x, y } = center(c));
      if (!visible(x, y)) continue;
      shadow(g, x, y);
      const color =
        {
          rare: c.wing ? 0x536dbe : 0x985139,
          heal: 0x718743,
          fuel: 0x9b5932,
          map: 0x4f8190,
          potion: 0x586899,
        }[c.kind] || 0x86552c;
      sprite(
        g,
        c.opened ? chestOpen : chest,
        x,
        y,
        { o: 0x26190e, h: c.opened ? 0x5b4630 : color, g: 0xc2a15c, e: 0xffe6a1, m: 0x17130d },
        3,
      );
      if (c.kind === 'rare' && !c.opened)
        rect(g, 0xffd67b, x - 2, y - 20, 4, 4, 0.5 + 0.4 * Math.sin(time * 5));
    }
  for (const z of l.traps) {
    ({ x, y } = center(z));
    if (!visible(x, y)) continue;
    const c = z.kind === 'ice' ? 0x83a7b3 : z.kind === 'false' ? 0x8e744d : 0xa08a78;
    rect(g, 0x26221c, x - 17, y - 11, 34, 22, 0.7);
    if (z.kind === 'ice') {
      rect(g, 0x405e69, x - 15, y - 12, 30, 24);
      for (let i = -1; i <= 1; i++) rect(g, c, x + i * 9 - 2, y - 9 + i * 3, 3, 14, 0.9);
    } else if (z.kind === 'rocks') {
      for (let i = -1; i <= 1; i++) {
        rect(g, c, x + i * 9 - 3, y - 3 + i * 3, 7, 9);
        rect(g, 0x53463c, x + i * 9 - 3, y + 4 + i * 3, 7, 2);
      }
    } else if (z.kind === 'false') {
      rect(g, c, x - 12, y - 8, 24, 16);
      rect(g, 0x32281c, x - 2, y - 8, 3, 16);
      rect(g, 0x32281c, x - 12, y - 1, 24, 3);
    } else
      for (let i = -1; i <= 1; i++) {
        rect(g, c, x + i * 9 - 3, y + 1, 6, 6);
        rect(g, c, x + i * 9 - 1, y - (z.cool > 0 ? 1 : 7), 2, z.cool > 0 ? 2 : 8);
      }
  }
  for (const c of l.secrets)
    if (!c.open && !s.chase) {
      ({ x, y } = center(c));
      const hue = c.wing ? 0x9fe5ff : 0xffd58b;
      for (let i = -1; i <= 1; i++)
        rect(
          g,
          hue,
          x + (c.wing ? i * 6 : -22),
          y + (c.wing ? -22 : i * 6),
          4,
          4,
          0.7 + 0.3 * Math.sin(time * 5 + i),
        );
    }
  if (l.merchant && !s.chase && !['daily', 'speed'].includes(s.mode.id)) {
    ({ x, y } = center(l.merchant));
    shadow(g, x, y);
    sprite(
      g,
      player,
      x,
      y,
      { o: 0x20170e, h: 0xa28b47, s: 0xd9b47b, c: 0x568b69, g: 0xcc9d44, b: 0x59432b, B: 0x2b2218 },
      3,
    );
  }
  for (const e of [...s.enemies].sort((a, b) => a.y - b.y)) {
    x = e.x;
    y = e.y;
    if (!visible(x, y)) continue;
    shadow(g, x, y, e.boss ? 32 : 22);
    const type = e.type,
      rows = e.boss
        ? boss
        : [hunter, blind, shade, ghost, mimic, guard, parasite, nightmare, spider][type] || hunter,
      color =
        [0x786080, 0x72765d, 0x4f4167, 0xa0b5b8, 0x96602d, 0x8a8273, 0x799147, 0xa23d40, 0x8d6743][type] ||
        0x815544;
    const bob = (Math.floor(time * 5 + e.phase) % 2) * 2;
    if (e.boss) {
      g.lineStyle(2, s.chase?.phase === 'warn' ? 0xffec69 : 0xce5834, 0.85);
      g.strokeCircle(x, y, 20 + Math.floor(Math.sin(time * 4) * 2));
    }
    sprite(
      g,
      rows,
      x,
      y + bob,
      { o: 0x231b19, h: color, e: e.alert ? 0xff5135 : 0xe9b86f, m: 0x2a1818, g: 0xa89059 },
      e.boss ? 3 : 2,
      false,
      type === 3 ? 0.85 : 1,
    );
    if (e.alert) {
      rect(g, 0xf8613b, x - 1, y - (e.boss ? 32 : 23), 3, 8);
      rect(g, 0xffb154, x - 1, y - (e.boss ? 21 : 12), 3, 3);
    }
  }
  x = s.player.x;
  y = s.player.y;
  shadow(g, x, y, 22);
  const coat =
    (save.skin.startsWith('cache') ? CLOAKS[Number(save.skin.slice(5))] : null) ||
    { default: 0x648878, ember: 0xb65a34, forest: 0x71924a, royal: 0x9c6bc1 }[save.skin] ||
    0x648878;
  const walk = s.walking && Math.floor(time * 9) % 2;
  const pose = walk ? [...player.slice(0, 12), '...obboBbo..', '..oBBo.oooo.', '..oooo......'] : player;
  sprite(
    g,
    pose,
    x,
    y,
    {
      o: 0x251a13,
      h: 0x947447,
      s: 0xe0b584,
      c: s.inv > 0 && Math.floor(time * 12) % 2 ? 0xa9b8a2 : coat,
      g: 0xe1b269,
      b: 0x65503a,
      B: 0x35291f,
    },
    2,
    s.dir < 0,
  );
  sprite(
    g,
    flame,
    x + s.dir * 13,
    y - 10 + (Math.floor(time * 9) % 2) * 2,
    { e: 0xd85b21, g: 0xffcf54, h: 0x896038 },
    2,
    s.dir < 0,
    s.fuel > 0 ? 1 : 0.35,
  );
  drawEffects(g, s, time, visible);
}

const EFFECTS = {
  ember: [2, 0.58, 0xffb84a],
  key: [12, 0.75, 0xffe6a1],
  loot: [10, 0.55, 0xecc270],
  secret: [18, 0.8, 0x9ce1d2],
  hit: [14, 0.45, 0xf46348],
  trap: [12, 0.5, 0xd4b49a],
  ice: [10, 0.7, 0x99dffa],
  heal: [12, 0.7, 0xa7e077],
  ghost: [10, 0.45, 0xb7d5f3],
};
export function emitEffect(s, kind, p) {
  if (!s || !p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !EFFECTS[kind]) return;
  let [count, life, color] = EFFECTS[kind];
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (kind === 'ember') return;
    count = Math.min(4, count);
    life *= 0.6;
  }
  s.effects ??= [];
  if (s.effects.length >= 32) s.effects.shift();
  s.effects.push({ kind, x: p.x, y: p.y, start: s.time || 0, count, life, color });
}
function drawEffects(g, s, time, visible) {
  for (const e of s.effects || []) {
    const age = Math.max(0, time - e.start),
      q = age / e.life;
    if (q >= 1 || !visible(e.x, e.y)) continue;
    const a = 1 - q;
    for (let i = 0; i < e.count; i++) {
      let angle = i * 2.399963 + e.start * 7,
        dist = (e.kind === 'ember' ? 8 : 28) * q;
      let x = e.x + Math.cos(angle) * dist,
        y = e.y + Math.sin(angle) * dist - age * (e.kind === 'ember' ? 35 : 10);
      rect(g, e.color, x, y, q < 0.45 ? 3 : 2, q < 0.45 ? 3 : 2, a);
      if (q < 0.4 && i % 3 === 0) rect(g, 0xfff0cc, x, y, 1, 1, a);
    }
    if (e.kind !== 'ember') {
      g.lineStyle(2, e.color, a * 0.75);
      g.strokeCircle(e.x, e.y, 8 + q * 23);
    }
  }
}
