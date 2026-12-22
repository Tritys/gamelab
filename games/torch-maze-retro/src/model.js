export const TILE = 48;
export const MODES = [
  { id: 'easy', n: 15, floors: 10, monsters: 1, speed: 68, fuel: 0.25, light: 190, hp: 4, bonus: 1 },
  { id: 'normal', n: 19, floors: 10, monsters: 2, speed: 85, fuel: 0.38, light: 170, hp: 3, bonus: 1.4 },
  { id: 'hard', n: 23, floors: 10, monsters: 3, speed: 100, fuel: 0.5, light: 150, hp: 3, bonus: 1.9 },
  { id: 'hell', n: 27, floors: 10, monsters: 4, speed: 115, fuel: 0.65, light: 132, hp: 2, bonus: 2.6 },
  {
    id: 'endless',
    n: 21,
    floors: Infinity,
    monsters: 3,
    speed: 94,
    fuel: 0.45,
    light: 155,
    hp: 3,
    bonus: 1.6,
  },
  { id: 'daily', n: 19, floors: 10, monsters: 2, speed: 85, fuel: 0.38, light: 170, hp: 3, bonus: 1.4 },
  { id: 'speed', n: 17, floors: 10, monsters: 2, speed: 85, fuel: 0.38, light: 175, hp: 3, bonus: 1.4 },
];
export const DIR = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(a, r) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function distances(grid, x, y) {
  const n = grid.length,
    d = new Int16Array(n * n).fill(-1),
    q = [y * n + x];
  if (grid[y]?.[x] !== 0) return d;
  d[q[0]] = 0;
  for (let i = 0; i < q.length; i++) {
    let p = q[i],
      a = p % n,
      b = (p / n) | 0;
    for (const [dx, dy] of DIR) {
      let u = a + dx,
        v = b + dy,
        k = v * n + u;
      if (grid[v]?.[u] === 0 && d[k] < 0) {
        d[k] = d[p] + 1;
        q.push(k);
      }
    }
  }
  return d;
}
export function generate(mode, floor, seed, desktop = false) {
  const r = rng(seed),
    wide = desktop && !competitive(mode),
    final = floor % 10 === 0,
    n = Math.min(35, mode.n + 2 * Math.floor((floor - 1) / 2)) + (wide ? 6 : 0),
    grid = Array.from({ length: n }, () => Array(n).fill(1));
  grid[1][1] = 0;
  let stack = [[1, 1]];
  while (stack.length) {
    let [x, y] = stack.at(-1),
      opts = shuffle(DIR.slice(), r).filter(
        ([dx, dy]) =>
          x + dx * 2 > 0 &&
          y + dy * 2 > 0 &&
          x + dx * 2 < n - 1 &&
          y + dy * 2 < n - 1 &&
          grid[y + dy * 2][x + dx * 2] === 1,
      );
    if (!opts.length) {
      stack.pop();
      continue;
    }
    let [dx, dy] = opts[0];
    grid[y + dy][x + dx] = grid[y + dy * 2][x + dx * 2] = 0;
    stack.push([x + dx * 2, y + dy * 2]);
  }
  let walls = [];
  for (let y = 2; y < n - 2; y++)
    for (let x = 2; x < n - 2; x++)
      if (
        grid[y][x] === 1 &&
        ((grid[y][x - 1] === 0 && grid[y][x + 1] === 0) || (grid[y - 1][x] === 0 && grid[y + 1][x] === 0))
      )
        walls.push({ x, y });
  for (const { x, y } of shuffle(walls, r).slice(0, Math.floor((n * n) / 36))) grid[y][x] = 0;
  // Reserve a sealed 3x3 chamber in an expanded eastern wing. The only entry is a cracked wall.
  const size0 = n + 4;
  for (const row of grid) while (row.length < size0) row.push(1);
  while (grid.length < size0) grid.push(Array(size0).fill(1));
  let entrances = [];
  for (let y = 2; y < n - 3; y++) if (grid[y][n - 2] === 0) entrances.push(y);
  let sy = entrances.length ? entrances[Math.floor(r() * entrances.length)] : 1;
  let top = Math.max(1, Math.min(sy - 1, size0 - 5));
  let room = [];
  for (let y = top; y < top + 3; y++)
    for (let x = n; x < n + 3; x++) {
      grid[y][x] = 3;
      room.push({ x, y });
    }
  grid[sy][n - 1] = 2;
  let secrets = [{ x: n - 1, y: sy, rx: n + 1, ry: top + 1, room, open: false }];
  const size = grid.length,
    start = { x: 1, y: 1 };
  const d = distances(grid, start.x, start.y),
    cells = [];
  for (let y = 1; y < size - 1; y++)
    for (let x = 1; x < size - 1; x++)
      if (d[y * size + x] > 0 && !(x === n - 2 && y === sy)) cells.push({ x, y, d: d[y * size + x] });
  cells.sort((a, b) => b.d - a.d);
  let exit = cells[0],
    key = cells[Math.floor(cells.length * 0.4)];
  if (final) {
    const toDoor = distances(grid, exit.x, exit.y);
    const goal = mode.id === 'hell' ? 52 : mode.id === 'hard' ? 44 : 36;
    const options = cells.filter((c) => c !== exit && c.d >= 12);
    key =
      options.sort(
        (a, b) => Math.abs(toDoor[a.y * size + a.x] - goal) - Math.abs(toDoor[b.y * size + b.x] - goal),
      )[0] || key;
  }
  let pool = shuffle(
      cells.filter((c) => c.d > 4 && c !== exit && c !== key),
      r,
    ),
    chests = pool
      .splice(0, Math.floor(size / 4) + 1)
      .map((c, i) => ({
        ...c,
        kind: ['fuel', 'coin', 'heal', 'potion', 'map', 'mimic', 'fuel'][i % 7],
        opened: false,
      })); // Give each floor a recoverable oil supply before the far objective.
  const early = chests.reduce((a, b) => (a.d < b.d ? a : b));
  const oil = chests.find((c) => c.kind === 'fuel');
  [early.kind, oil.kind] = [oil.kind, early.kind];
  // A fuel chest on the mandatory route, before half the initial tank is consumed.
  const path = shortestPath(grid, start, key);
  const fuelCell = path
    .slice(Math.max(2, Math.floor(path.length * 0.32)), Math.max(3, Math.floor(path.length * 0.65)))
    .find((c) => !chests.some((z) => z.x === c.x && z.y === c.y) && !(c.x === n - 2 && c.y === sy));
  if (fuelCell) {
    early.x = fuelCell.x;
    early.y = fuelCell.y;
    early.d = d[fuelCell.y * size + fuelCell.x];
    pool = pool.filter((c) => c.x !== early.x || c.y !== early.y);
  }
  let enemies = pool
    .filter((c) => c.d > Math.min(14, Math.floor(size / 2)))
    .slice(0, Math.min(14, mode.monsters + Math.floor((floor - 1) / 2)))
    .map((c, i) => ({ ...c, type: (i + floor - 1) % 9 }));
  if (floor % 10 === 5) {
    const c = pool.find((c) => c.d > 12 && !enemies.some((e) => e.x === c.x && e.y === c.y));
    if (c) enemies.push({ ...c, type: 7, boss: true });
  }
  for (const e of enemies)
    if (e.type === 5) {
      const loc = pool
        .filter((c) => c.d > 5 && !enemies.some((z) => z !== e && z.x === c.x && z.y === c.y))
        .sort((a, b) => Math.hypot(a.x - key.x, a.y - key.y) - Math.hypot(b.x - key.x, b.y - key.y))[0];
      if (loc) {
        e.x = loc.x;
        e.y = loc.y;
      }
    }
  const used = new Set([key, exit, ...chests, ...enemies].map((c) => `${c.x},${c.y}`));
  // The shortest start→key→exit route must not contain unavoidable traps.
  const route = new Set(
    [...shortestPath(grid, start, key), ...shortestPath(grid, key, exit)].map((c) => `${c.x},${c.y}`),
  );
  const traps = pool
    .filter((c) => c.d > 5 && !used.has(`${c.x},${c.y}`) && !route.has(`${c.x},${c.y}`))
    .slice(0, Math.min(15, floor + 1))
    .map((c, i) => ({ ...c, kind: ['spikes', 'rocks', 'ice', 'false'][i % 4], cool: 0 }));
  // The four unused southern rows hold a second vault. Keep its threshold clear.
  const occupied = new Set([...used, ...traps.map((c) => c.x + ',' + c.y)]);
  const candidates = [];
  for (let x = 2; x < n - 2; x++)
    if (grid[n - 2][x] === 0 && !occupied.has(x + ',' + (n - 2))) candidates.push(x);
  const sx = candidates[(seed >>> 0) % candidates.length] ?? 1;
  const left = Math.max(1, sx - 1),
    vault = [];
  for (let y = n; y < n + 3; y++)
    for (let x = left; x < left + 3; x++) {
      grid[y][x] = 3;
      vault.push({ x, y });
    }
  grid[n - 1][sx] = 2;
  secrets[0].wing = 0;
  secrets[0].approach = { x: n - 2, y: sy };
  secrets.push({
    x: sx,
    y: n - 1,
    rx: left + 1,
    ry: n + 1,
    room: vault,
    open: false,
    wing: 1,
    approach: { x: sx, y: n - 2 },
  });
  return {
    final,
    wide,
    grid,
    start,
    exit,
    key,
    chests,
    secrets,
    enemies,
    traps,
    theme: (floor - 1) % 4,
    seed,
  };
}
export function passable(grid, x, y, r = 11) {
  for (const [dx, dy] of [
    [-r, -r],
    [r, -r],
    [-r, r],
    [r, r],
  ])
    if (grid[Math.floor((y + dy) / TILE)]?.[Math.floor((x + dx) / TILE)] !== 0) return false;
  return true;
}
export function move(grid, actor, dx, dy, r = 11) {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
  const steps = Math.min(128, Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 8)));
  if (Math.max(Math.abs(dx), Math.abs(dy)) / steps > 8) return;
  for (let i = 0; i < steps; i++) {
    if (passable(grid, actor.x + dx / steps, actor.y, r)) actor.x += dx / steps;
    if (passable(grid, actor.x, actor.y + dy / steps, r)) actor.y += dy / steps;
  }
}
export function center(c) {
  return { x: (c.x + 0.5) * TILE, y: (c.y + 0.5) * TILE };
}
export function tile(actor) {
  return { x: Math.floor(actor.x / TILE), y: Math.floor(actor.y / TILE) };
}
// Exact grid traversal: no corner peeking through diagonally touching walls.
export function los(grid, a, b) {
  let x = Math.floor(a.x / TILE),
    y = Math.floor(a.y / TILE),
    ex = Math.floor(b.x / TILE),
    ey = Math.floor(b.y / TILE);
  const dx = b.x - a.x,
    dy = b.y - a.y,
    sx = Math.sign(dx),
    sy = Math.sign(dy),
    clear = (u, v) => grid[v]?.[u] === 0;
  if (!clear(x, y) || !clear(ex, ey)) return false;
  let tx = dx ? ((sx > 0 ? (x + 1) * TILE : x * TILE) - a.x) / dx : Infinity,
    ty = dy ? ((sy > 0 ? (y + 1) * TILE : y * TILE) - a.y) / dy : Infinity;
  while (x !== ex || y !== ey) {
    if (x === ex) tx = Infinity;
    if (y === ey) ty = Infinity;
    if (Math.abs(tx - ty) < 1e-10) {
      if (!clear(x + sx, y) || !clear(x, y + sy)) return false;
      x += sx;
      y += sy;
      tx += TILE / Math.abs(dx);
      ty += TILE / Math.abs(dy);
    } else if (tx < ty) {
      x += sx;
      tx += TILE / Math.abs(dx);
    } else {
      y += sy;
      ty += TILE / Math.abs(dy);
    }
    if (!clear(x, y)) return false;
  }
  return true;
}
export function openSecret(level, s) {
  if (!level.secrets.includes(s) || s.open) return false;
  s.open = true;
  level.grid[s.y][s.x] = 0;
  for (const c of s.room || [{ x: s.rx, y: s.ry }]) level.grid[c.y][c.x] = 0;
  level.chests.push({ x: s.rx, y: s.ry, kind: 'rare', wing: s.wing, opened: false });
  if (!s.wing) level.merchant = { x: s.rx + 1, y: s.ry };
  return true;
}
export const DEFAULT_SAVE = {
  relics: [],
  coins: 0,
  wins: 0,
  runs: 0,
  secrets: 0,
  best: {},
  upgrades: {},
  achievements: [],
  skin: 'default',
  skins: ['default'],
  daily: {},
  settings: { sfx: 0.7, ambient: 0.4, invert: false, vibration: true },
  speedBest: 0,
  updated: 0,
  tutorial: false,
  reviewed: false,
};
export const UPGRADES = {
  hp: { cost: 80, max: 3 },
  fuel: { cost: 65, max: 3 },
  light: { cost: 75, max: 3 },
  revive: { cost: 180, max: 1 },
};
export const SKINS = { default: 0, ember: 100, forest: 120, royal: 180 };
export function normalizeSave(s) {
  let out = structuredClone(DEFAULT_SAVE);
  const integer = (v, max = 1e9) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
  for (const k of ['coins', 'wins', 'runs', 'secrets', 'speedBest', 'updated'])
    out[k] = integer(s?.[k], k === 'updated' ? Number.MAX_SAFE_INTEGER : 1e9);
  for (const m of MODES)
    if (Number.isFinite(s?.best?.[m.id]) && s.best[m.id] > 0)
      out.best[m.id] = integer(s.best[m.id], Math.min(1e9, m.floors));
  for (const [k, v] of Object.entries(UPGRADES)) out.upgrades[k] = integer(s?.upgrades?.[k], v.max);
  out.achievements = Array.isArray(s?.achievements)
    ? [...new Set(s.achievements.filter((x) => ['first', 'secrets', 'hell', 'onehp', 'daily'].includes(x)))]
    : [];
  out.skins = [
    'default',
    ...Object.keys(SKINS).filter((k) => k !== 'default' && Array.isArray(s?.skins) && s.skins.includes(k)),
  ];
  out.relics = Array.isArray(s?.relics)
    ? [...new Set(s.relics.filter((id) => Number.isInteger(id) && id >= 0 && id < 30))]
    : [];
  for (let i = 0; i < 5; i++) if (setCount(out, i) === 6) out.skins.push('cache' + i);
  out.skin = out.skins.includes(s?.skin) ? s.skin : 'default';
  for (const k of ['sfx', 'ambient'])
    if (Number.isFinite(s?.settings?.[k])) out.settings[k] = Math.max(0, Math.min(1, s.settings[k]));
  for (const k of ['invert', 'vibration'])
    if (typeof s?.settings?.[k] === 'boolean') out.settings[k] = s.settings[k];
  for (const k of ['played', 'reward', 'ad', 'upgrade', 'speedReward'])
    if (typeof s?.daily?.[k] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.daily[k]))
      out.daily[k] = s.daily[k];
  if (s?.rankVersion !== 3) out.speedBest = 0;
  out.rankVersion = 3;
  out.tutorial = s?.tutorial === true;
  out.reviewed = s?.reviewed === true;
  return out;
}
export function dayKey(now = new Date()) {
  return now.toISOString().slice(0, 10);
}
export function dailySeed(day = dayKey()) {
  let n = 2166136261;
  for (const c of day) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return n >>> 0;
}
export function buyUpgrade(save, k) {
  let u = UPGRADES[k],
    lv = save.upgrades[k] || 0;
  if (
    !Object.hasOwn(UPGRADES, k) ||
    !u ||
    !Number.isInteger(lv) ||
    lv < 0 ||
    lv >= u.max ||
    save.coins < u.cost * (lv + 1)
  )
    return false;
  save.coins -= u.cost * (lv + 1);
  save.upgrades[k] = lv + 1;
  return true;
}
export function recordFloor(save, s) {
  if (
    !Number.isSafeInteger(s.floor) ||
    s.floor < 1 ||
    s.floor > s.mode.floors ||
    s.countedWin ||
    (s.countedFloor || 0) >= s.floor
  )
    return false;
  s.countedFloor = s.floor;
  save.best[s.mode.id] = Math.max(save.best[s.mode.id] || 0, s.floor);
  if (s.floor >= s.mode.floors && !s.countedWin) {
    s.countedWin = true;
    save.wins = Math.min(1e9, save.wins + 1);
  }
  return true;
}

export const competitive = (m) => m.id === 'daily' || m.id === 'speed';
export const canClaim = (last, day) => !last || last < day;
export function credit(save, n) {
  if (!Number.isSafeInteger(n) || n <= 0) return 0;
  const actual = Math.min(n, Math.max(0, 1e9 - save.coins));
  save.coins += actual;
  return actual;
}
export function dailyPayout(save, s) {
  const field = s.mode.id === 'daily' ? 'played' : 'speedReward';
  if (!competitive(s.mode) || !s.countedWin || !canClaim(save.daily[field], s.day)) return 0;
  save.daily[field] = s.day;
  return credit(save, s.coins + (s.mode.id === 'daily' ? 50 : 0));
}
export function lightRadius(s, save) {
  return (
    65 +
    (s.mode.light - 65 + (competitive(s.mode) ? 0 : (save.upgrades.light || 0) * 15)) *
      Math.sqrt(Math.max(0, Math.min(100, s.fuel)) / 100)
  );
}

const EPOCH = Date.UTC(2020, 0, 1);
export function dailyRank(day, seconds) {
  let index = Math.floor((Date.parse(day + 'T00:00:00Z') - EPOCH) / 86400000);
  return index * 100000 + 99999 - Math.min(99998, Math.max(1, Math.ceil(seconds)));
}
export function decodeDailyRank(score) {
  if (
    !Number.isSafeInteger(score) ||
    score < 100000 ||
    score > 2147483647 ||
    score % 100000 === 0 ||
    score % 100000 === 99999
  )
    return null;
  return {
    day: dayKey(new Date(EPOCH + Math.floor(score / 100000) * 86400000)),
    seconds: 99999 - (score % 100000),
  };
}

export function shortestPath(grid, start, end) {
  const n = grid.length,
    d = distances(grid, start.x, start.y);
  let p = { x: end.x, y: end.y };
  if (d[p.y * n + p.x] < 0) return [];
  const path = [p];
  while (p.x !== start.x || p.y !== start.y) {
    const prev = DIR.map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy })).find(
      (q) => grid[q.y]?.[q.x] === 0 && d[q.y * n + q.x] === d[p.y * n + p.x] - 1,
    );
    if (!prev) return [];
    path.push(prev);
    p = prev;
  }
  return path.reverse();
}

// Difficulty-dependent damage grace, shared by traps and enemies.
export const hitGrace = (mode) => ({ easy: 2.5, normal: 2, hard: 1.7, hell: 1.5 })[mode.id] || 2;
export function runCredit(save, s, n) {
  if (!Number.isSafeInteger(n) || n <= 0) return 0;
  const amount = Math.min(n, Math.max(0, 1e9 - s.coins));
  const actual = competitive(s.mode) ? amount : credit(save, amount);
  s.coins += actual;
  return actual;
}

// A portcullis only opens. Score each possible breach using both distance fields.
export function breach(l) {
  const { grid: g, key, exit } = l,
    n = g.length,
    a = distances(g, key.x, key.y),
    b = distances(g, exit.x, exit.y);
  const old = b[key.y * n + key.x],
    floor = Math.floor(old * 0.78);
  let best = -Infinity,
    gate;
  for (let y = 1; y < n - 5; y++)
    for (let x = 1; x < n - 5; x++) {
      if (g[y][x] !== 1) continue;
      const ids = DIR.map(([u, v]) => (y + v) * n + x + u).filter((i) => a[i] >= 0);
      if (ids.length < 2) continue;
      const via = 2 + Math.min(...ids.map((i) => a[i])) + Math.min(...ids.map((i) => b[i]));
      if (via < floor) continue;
      const score = old - via;
      if (score > best) {
        best = score;
        gate = { x, y };
      }
    }
  if (gate) g[gate.y][gate.x] = 0;
  l.gate = gate;
  const path = shortestPath(g, key, exit);
  const safe = new Set(path.map((c) => c.y * n + c.x));
  l.traps = l.traps.filter((c) => !safe.has(c.y * n + c.x));
  return path;
}
export function beginChase(s) {
  const l = s.level;
  if (!l.gate) breach(l);
  const hell = s.mode.id === 'hell',
    hard = s.mode.id === 'hard';
  const home = center(l.key);
  s.chase = {
    age: 0,
    delay: hell ? 2.9 : hard ? 3.3 : 4,
    speed: { easy: 93, normal: 111, hard: 127, hell: 162, endless: 132 }[s.mode.id] || 118,
    phase: 'wake',
  };
  s.enemies = [{ ...home, home, boss: true, type: 7, alert: 1, phase: 0 }];
  s.inv = 0;
  s.stamina = 100;
  s.slip = 0;
  s.exhausted = false;
  s.fuel = Math.max(55, s.fuel);
}
// Move along corridor centres, retaining fractional motion across turns.
export function pursue(s, dt) {
  const c = s.chase,
    e = s.enemies[0],
    g = s.level.grid,
    p = s.player;
  c.age += dt;
  if (c.age < c.delay) return false;
  const cycle = (c.age - c.delay) % 6;
  c.phase = cycle < 3.6 ? 'hunt' : cycle < 4.6 ? 'warn' : cycle < 5.4 ? 'rush' : 'rest';
  if (c.stun > 0) {
    c.stun -= dt;
    c.phase = 'rest';
    return false;
  }
  let budget = c.speed * dt * { hunt: 1, warn: 0.72, rush: 1.75, rest: 0.46 }[c.phase];
  while (budget > 0) {
    if (!e.target) {
      const here = tile(e),
        to = tile(p);
      if (here.x === to.x && here.y === to.y) {
        e.target = { ...p };
      } else {
        const mid = center(here);
        e.target = Math.hypot(mid.x - e.x, mid.y - e.y) > 0.001 ? mid : center(shortestPath(g, here, to)[1]);
      }
    }
    const dx = e.target.x - e.x,
      dy = e.target.y - e.y,
      len = Math.hypot(dx, dy);
    if (len <= budget) {
      Object.assign(e, e.target);
      e.target = null;
      budget -= len;
      if (len === 0) break;
    } else {
      e.x += (dx * budget) / len;
      e.y += (dy * budget) / len;
      budget = 0;
    }
  }
  if (s.inv <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 27 && los(g, e, p)) {
    c.stun = 1.35;
    s.inv = 2;
    s.hp = Math.max(0, s.hp - 1);
    return true;
  }
  return false;
}
export function guide(s) {
  const l = s.level,
    p = tile(s.player),
    goal = s.pin || (s.hasKey ? l.exit : l.key);
  const id = p.x + p.y * l.grid.length;
  if (s.routeId !== id || goal !== s.goal) {
    s.routeId = id;
    s.goal = goal;
    s.route = shortestPath(l.grid, p, goal);
  }
  return s.route;
}
export function staminaTick(s, dt, held) {
  const sprint = held && !s.exhausted && s.stamina > 2;
  if (sprint) {
    s.sprinted = true;
    s.stamina = Math.max(0, s.stamina - dt * 27);
  } else s.stamina = Math.min(100, s.stamina + dt * 16);
  if (s.stamina <= 2) s.exhausted = true;
  if (s.stamina >= 25) s.exhausted = false;
  return sprint;
}

// Relic numbers 0..29 are stable save IDs. Cosmetic unlocks are derived from ownership.
export const CLOAKS = [0xf1b546, 0x68dcd6, 0xc17be2, 0xec6d52, 0x809cff];
export function setCount(save, group) {
  return save.relics.filter((id) => Math.floor(id / 6) === group).length;
}
export function collect(save, chest, seed) {
  if (chest.found !== undefined || chest.opened) return null;
  const group =
    chest.kind === 'rare' ? 3 + chest.wing : { coin: 0, fuel: 1, heal: 1, potion: 2, map: 2 }[chest.kind];
  if (!Number.isInteger(group) || group < 0 || group > 4) return null;
  const missing = Array.from({ length: 6 }, (_, i) => 6 * group + i).filter(
    (id) => !save.relics.includes(id),
  );
  if (!missing.length) return null;
  const id = missing[((seed ^ Math.imul(chest.x, 173) ^ Math.imul(chest.y, 751)) >>> 0) % missing.length];
  chest.found = id;
  save.relics.push(id);
  if (missing.length === 1) save.skins.push('cache' + group);
  return { id, group, complete: missing.length === 1 };
}

// Keep actors, discovery, consumables on the ground and AI random stream local.
// Health, oil, inventory and real elapsed time remain shared by the expedition.
const localFields = [
  'level',
  'player',
  'enemies',
  'hasKey',
  'seen',
  'random',
  'guided',
  'pin',
  'inv',
  'slip',
  'dir',
  'routeId',
  'goal',
  'route',
  'effects',
  'since',
  'emberClock',
];
export function storeFloor(s) {
  if (s.chase) return false;
  const snapshot = { at: s.time };
  for (const k of localFields) snapshot[k] = s[k];
  s.visits.set(s.floor, snapshot);
  return true;
}
export function restoreFloor(s, floor) {
  if (s.chase || !s.visits.has(floor) || floor === s.floor) return false;
  storeFloor(s);
  const snap = s.visits.get(floor),
    offset = s.time - snap.at;
  for (const k of localFields) s[k] = snap[k];
  for (const e of s.enemies) if (e.phaseReady) e.phaseReady += offset;
  s.floor = floor;
  s.since += offset;
  s.dist = null;
  s.aiTime = 0;
  s.walking = false;
  s.effects = [];
  s.emberClock = 0;
  s.goal = null;
  s.route = [];
  return true;
}
