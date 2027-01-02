import { createUI } from './ui.js';
import { ru, en } from './i18n.js';
import { drawMap, drawActors, emitEffect } from './render.js';
import { lighting } from './lighting.js';
import Phaser from '../vendor/PhaserRuntime.js';
import {
  CLOAKS,
  setCount,
  collect,
  storeFloor,
  restoreFloor,
  beginChase,
  pursue,
  guide,
  staminaTick,
  TILE,
  MODES,
  DIR,
  generate,
  distances,
  center,
  tile,
  move,
  los,
  openSecret,
  normalizeSave,
  UPGRADES,
  SKINS,
  buyUpgrade,
  recordFloor,
  dayKey,
  dailySeed,
  rng,
  competitive,
  canClaim,
  credit,
  dailyPayout,
  lightRadius,
  dailyRank,
  decodeDailyRank,
  hitGrace,
  runCredit,
} from './model.js';
import { Platform } from './platform.js';
import { AudioFX } from './audio.js';
const $ = (id) => document.getElementById(id),
  dark = $('dark'),
  ctx = dark.getContext('2d'),
  platform = new Platform(),
  audio = new AudioFX();
let lang = 'ru';
try {
  lang = localStorage.getItem('torch-retro-lang') === 'en' ? 'en' : 'ru';
} catch {}
let t = lang === 'en' ? en : ru;
let save;
try {
  save = normalizeSave(JSON.parse(localStorage.getItem('torch-retro-save-v1')));
} catch {
  save = normalizeSave(null);
}
function persist() {
  save.updated = Math.max(Date.now(), save.updated + 1);
  try {
    localStorage.setItem('torch-retro-save-v1', JSON.stringify(save));
  } catch {}
  platform.saveCloud(save);
}
try {
  audio.muted = localStorage.getItem('torch-retro-mute') === '1';
} catch {}
let runPointer = null;
let scene,
  game,
  screen = 'loading',
  state = null,
  visible = !document.hidden,
  keys = new Set(),
  joy = { x: 0, y: 0, id: null },
  running = false,
  action = false,
  toastTime = 0,
  adBusy = false,
  deathAdUsed = false;
const { btn, overlay, row } = createUI(
  $,
  () => audio.unlock(),
  () => t.sub,
  () => adBusy || platform.ad,
);
function updateClock(active) {
  if (!state) return;
  const now = performance.now();
  if (state.clockAt != null) state.activeTime += Math.max(0, now - state.clockAt) / 1000;
  state.clockAt = active ? now : null;
}
function sync() {
  let active = screen === 'play' && visible && !platform.paused && !platform.ad && !adBusy;
  updateClock(active);
  platform.gameplay(active);
  audio.sync(!visible || platform.paused || platform.ad || adBusy || !['play', 'menu'].includes(screen));
  if (!active) clearInput();
}
function setScreen(s) {
  screen = s;
  $('app').classList.toggle('playing', s === 'play');
  $('hud').hidden = s !== 'play';
  $('overlay').hidden = s === 'play';
  if (s !== 'play') clearInput();
  sync();
  platform.banner(s === 'menu' && !adBusy);
}
function setLang(l, remember = true) {
  lang = l;
  t = l === 'en' ? en : ru;
  document.documentElement.lang = l;
  document.title = t.title + ' | Retro Edition';
  if (remember)
    try {
      localStorage.setItem('torch-retro-lang', l);
    } catch {}
  for (const [id, k] of [
    ['lightLabel', 'fuel'],
    ['staminaLabel', 'stamina'],
    ['runLabel', 'run'],
    ['useLabel', 'use'],
  ])
    $(id).textContent = t[k];
}
function menu() {
  if (adBusy) return;
  leavePage = null;
  setScreen('menu');
  state = null;
  scene?.clear();
  dark.style.display = 'none';
  $('toast').textContent = '';
  $('hint').textContent = '';
  delete hudCache.hint;
  let p = overlay(t.title, t.intro);
  let stats = document.createElement('div');
  stats.className = 'stats';
  stats.textContent = `◆ ${t.coins}: ${save.coins}   •   ${t.wins}: ${save.wins}   •   ${t.secrets}: ${save.secrets} • ${t.runs}: ${save.runs}`;
  p.append(stats);
  let grid = document.createElement('div');
  grid.className = 'modegrid';
  MODES.forEach((m, i) => {
    let b = btn('', () => start(m));
    b.innerHTML = `<b>${['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', '∞', '☀', '◷'][i]} · ${t.modes[i]}</b><small>${Number.isFinite(m.floors) ? m.floors : '∞'} ${t.floors} · ${m.hp} HP · ${m.monsters}–${m.monsters + 4} ${t.monsters} · ${t.best}: ${save.best[m.id] || 0}</small>`;
    grid.append(b);
  });
  grid.append(btn(t.album + ' · ' + save.relics.length + '/30', album, 'primary'));
  p.append(grid);
  row(
    p,
    btn(t.help, help),
    btn(`${t.sound}: ${audio.muted ? t.off : t.on}`, () => {
      audio.muted = !audio.muted;
      try {
        localStorage.setItem('torch-retro-mute', audio.muted ? '1' : '0');
      } catch {}
      menu();
    }),
    btn(t.language, () => {
      setLang(lang === 'ru' ? 'en' : 'ru');
      menu();
    }),
  );
  row(p, btn(t.shop, shop), btn(t.settings, settings), btn(t.ach, achievements), btn(t.leaders, leaders));
  let note = document.createElement('p');
  note.className = 'note';
  note.textContent =
    'RETRO EDITION • v1.3.0 • ' +
    (lang === 'ru' ? 'Каждый 10-й этаж — побег от Стража' : 'Escape the Warden every 10th floor');
  p.append(note);
}
function help() {
  setScreen('help');
  let p = overlay(t.help, t.helpText);
  row(p, btn(t.back, menu, 'primary'));
}
function shop() {
  setScreen('shop');
  let p = overlay(t.shop, `${t.coins}: ${save.coins}`);
  Object.keys(UPGRADES).forEach((k, i) => {
    let u = UPGRADES[k],
      lv = save.upgrades[k] || 0,
      b = btn(`${t.up[i]} ${lv}/${u.max} · ${lv >= u.max ? 'MAX' : u.cost * (lv + 1) + ' ◆'}`, () => {
        if (buyUpgrade(save, k)) {
          persist();
          shop();
        }
      });
    b.disabled = lv >= u.max || save.coins < u.cost * (lv + 1);
    row(p, b);
  });
  for (let [k, c] of Object.entries(SKINS)) {
    let b = btn(`${t.skins}: ${k} ${save.skin === k ? '✓' : save.skins.includes(k) ? '' : c + ' ◆'}`, () => {
      if (!save.skins.includes(k)) {
        if (save.coins < c) return;
        save.coins -= c;
        save.skins.push(k);
      }
      save.skin = k;
      persist();
      shop();
    });
    row(p, b);
  }
  let claim = btn(t.claim, () => {
    if (!canClaim(save.daily.reward, today())) return;
    save.daily.reward = today();
    credit(save, 25);
    persist();
    shop();
  });
  claim.disabled = !canClaim(save.daily.reward, today());
  row(p, claim);
  let free = btn(
    lang === 'ru' ? 'Улучшение за победу в испытании дня' : 'Upgrade for winning today’s challenge',
    () => {
      if (!canClaim(save.daily.upgrade, today()) || save.daily.played !== today()) return;
      let k = Object.keys(UPGRADES).find((k) => (save.upgrades[k] || 0) < UPGRADES[k].max);
      if (!k) return;
      save.upgrades[k] = (save.upgrades[k] || 0) + 1;
      save.daily.upgrade = today();
      persist();
      shop();
    },
  );
  free.disabled =
    !canClaim(save.daily.upgrade, today()) ||
    save.daily.played !== today() ||
    Object.keys(UPGRADES).every((k) => (save.upgrades[k] || 0) >= UPGRADES[k].max);
  row(p, free);
  if (platform.rewardAvailable) {
    let b = btn(t.rareSkin, async () => {
      if (await rewardedOnce('skin', b)) {
        if (!save.skins.includes('royal')) save.skins.push('royal');
        save.daily.ad = today();
        persist();
        shop();
      }
    });
    b.disabled = !canClaim(save.daily.ad, today()) || save.skins.includes('royal');
    row(p, b);
  }
  row(p, btn(t.back, menu));
}
async function rewardedOnce(k, b) {
  if (adBusy) return false;
  adBusy = true;
  b.disabled = true;
  sync();
  let ok = false;
  try {
    ok = await platform.showReward();
  } catch {
  } finally {
    adBusy = false;
    sync();
  }
  if (!ok) {
    b.textContent = t.rewardFail;
    b.disabled = false;
  }
  return ok;
}
function settings() {
  setScreen('settings');
  let p = overlay(t.settings, '');
  for (let [k, label] of [
    ['sfx', t.sfx],
    ['ambient', t.ambient],
  ]) {
    let a = document.createElement('label'),
      i = document.createElement('input');
    i.type = 'range';
    i.min = 0;
    i.max = 1;
    i.step = 0.05;
    i.value = save.settings[k];
    i.oninput = () => {
      save.settings[k] = +i.value;
      audio.volume(save.settings.sfx, save.settings.ambient);
    };
    i.onchange = () => persist();
    a.append(label, i);
    p.append(a);
  }
  for (let [k, label] of [
    ['invert', t.invert],
    ['vibration', t.vibrate],
  ])
    row(
      p,
      btn(`${label}: ${save.settings[k] ? t.on : t.off}`, () => {
        save.settings[k] = !save.settings[k];
        persist();
        settings();
      }),
    );
  row(
    p,
    btn(t.language, () => {
      setLang(lang === 'ru' ? 'en' : 'ru');
      settings();
    }),
    btn(t.fullscreen, async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {}
    }),
    btn(lang === 'ru' ? 'Авторы и лицензии' : 'Credits & licenses', credits),
    btn(t.back, menu),
  );
}
function credits() {
  setScreen('credits');
  let p = overlay(
    lang === 'ru' ? 'Авторы и лицензии' : 'Credits & licenses',
    lang === 'ru'
      ? 'Графика и звук создаются кодом проекта. Phaser 3.90.0 и вложенные библиотеки — MIT / ISC. Полные тексты лицензий включены в архив.'
      : 'Graphics and audio are generated by the project code. Phaser 3.90.0 and bundled libraries use MIT / ISC. Full notices are included in the archive.',
  );
  let files = [
    ['LICENSE.txt', lang === 'ru' ? 'Лицензия игры (проект)' : 'Game license (draft)'],
    ['vendor/THIRD_PARTY_NOTICES.md', 'Third-party notices'],
    ...['Phaser-MIT', 'EventEmitter3-MIT', 'Matter-MIT', 'Earcut-ISC', 'RBush-MIT', 'Quickselect-ISC'].map(
      (k) => ['vendor/licenses/' + k + '.txt', k],
    ),
  ];
  let pre = document.createElement('pre');
  pre.className = 'license-text';
  pre.hidden = true;
  let serial = 0;
  for (let [file, label] of files)
    row(
      p,
      btn(label, async () => {
        let id = ++serial;
        pre.hidden = false;
        pre.textContent = lang === 'ru' ? 'Загрузка…' : 'Loading…';
        try {
          let r = await fetch('./' + file);
          if (!r.ok) throw Error();
          let text = await r.text();
          if (id === serial && pre.isConnected) pre.textContent = text;
        } catch {
          if (id === serial && pre.isConnected)
            pre.textContent =
              lang === 'ru' ? 'Файл доступен в архиве: ' + file : 'See file in archive: ' + file;
        }
      }),
    );
  p.append(pre);
  row(p, btn(t.back, settings));
}
function achievements() {
  setScreen('ach');
  let p = overlay(t.ach, '');
  ['first', 'secrets', 'hell', 'onehp', 'daily'].forEach((k, i) => {
    let a = document.createElement('p');
    a.textContent = (save.achievements.includes(k) ? '✓ ' : '◇ ') + t.achNames[i];
    p.append(a);
  });
  row(p, btn(t.back, menu));
}
function award(k, commit = true) {
  if (!save.achievements.includes(k)) {
    save.achievements.push(k);
    credit(save, 20);
    if (commit) persist();
  }
}
async function leaders() {
  setScreen('leaders');
  let p = overlay(
    t.leaders,
    `${t.local}: ${Math.max(0, ...Object.values(save.best))} · ${t.speed}: ${save.speedBest ? save.speedBest / 1000 + 's' : '—'}`,
  );
  row(p, btn(t.back, menu));
  for (let name of ['best_floor', 'daily_v3', 'speedrun_v3']) {
    let h = document.createElement('h2');
    h.textContent = name === 'best_floor' ? t.best : name === 'daily_v3' ? t.daily : t.speed;
    p.append(h);
    let entries = await platform.leaders(name);
    if (screen !== 'leaders' || !h.isConnected) return;
    entries = Array.isArray(entries)
      ? entries.filter((e) => e && Number.isFinite(e.score) && Number.isFinite(e.rank))
      : [];
    if (name === 'daily_v3') entries = entries.filter((e) => decodeDailyRank(e.score)?.day === today());
    if (!entries.length) {
      let a = document.createElement('p');
      a.textContent = lang === 'ru' ? 'Нет доступных результатов' : 'No results available';
      p.append(a);
    }
    for (let e of entries) {
      let a = document.createElement('p');
      a.textContent = `${e.rank}. ${e.player?.publicName || '—'} · ${name === 'speedrun_v3' ? (e.score / 1000).toFixed(2) + ' s' : name === 'daily_v3' ? decodeDailyRank(e.score).seconds + ' s' : e.score}`;
      p.append(a);
    }
  }
}
function clearInput() {
  keys.clear();
  joy = { x: 0, y: 0, id: null };
  running = false;
  runPointer = null;
  action = false;
  $('stick').firstElementChild.style.transform = 'translate(-50%,-50%)';
  $('run').classList.remove('active');
}
function today() {
  let now;
  try {
    now = platform.sdk?.serverTime?.();
  } catch {}
  return dayKey(Number.isFinite(now) && now > 0 ? new Date(now) : new Date());
}
function start(mode) {
  if (!scene || adBusy) return;
  save.runs = Math.min(1e9, save.runs + 1);
  persist();
  leavePage = null;
  state = {
    mode,
    visits: new Map(),
    wide: matchMedia('(pointer:fine)').matches && innerWidth >= 900,
    floor: 1,
    hp: mode.hp + (mode.id === 'daily' || mode.id === 'speed' ? 0 : save.upgrades.hp || 0),
    fuel: 100,
    stamina: 100,
    coins: 0,
    time: 0,
    activeTime: 0,
    revived: false,
    seed:
      mode.id === 'daily'
        ? dailySeed(today())
        : mode.id === 'speed'
          ? 20261202
          : (Math.random() * 4294967296) >>> 0,
    day: today(),
    maxHp: mode.hp + (mode.id === 'daily' || mode.id === 'speed' ? 0 : save.upgrades.hp || 0),
    inventory: { potion: 0, map: 0 },
    sprinted: false,
    autoRevived: false,
    oilAd: false,
    extraAd: false,
    seen: new Set(),
  };
  deathAdUsed = false;
  loadFloor();
}
function loadFloor() {
  let s = state;
  text('hint', '');
  s.pin = null;
  s.level = generate(s.mode, s.floor, (s.seed + Math.imul(s.floor, 0x9e3779b9)) >>> 0, s.wide);
  s.ward = 0;
  s.chase = null;
  s.goal = null;
  s.route = [];
  s.guided = false;
  s.since = s.time;
  s.player = center(s.level.start);
  s.hasKey = false;
  s.inv = 1.5;
  s.aiTime = 0;
  s.dist = null;
  s.slip = 0;
  s.exhausted = false;
  s.random = rng(s.level.seed ^ 0x9e3779b9);
  s.seen = new Set();
  s.effects = [];
  s.emberClock = 0;
  miniTime = -1;
  s.dir = 1;
  s.walking = false;
  s.enemies = s.level.enemies.map((e, i) => ({
    ...center(e),
    type: e.type,
    boss: e.boss,
    home: center(e),
    target: null,
    alert: 0,
    phase: i * 2.7,
  }));
  s.stamina = 100;
  s.fuel = Math.min(100, Math.max(s.mode.id === 'easy' ? 65 : 45, s.fuel) + 5);
  s.hp = Math.min(s.maxHp, s.hp + 1);
  scene.loadLevel(s);
  dark.style.display = 'block';
  setScreen('play');
  toast(s.level.final ? t.warning : t.themes[s.level.theme] + ' · ' + t.newFloor);
  if (!save.tutorial) {
    save.tutorial = true;
    persist();
    toast(t.tutorial);
    toastTime = 8;
  }
  updateHud();
}
function useItem(k) {
  let s = state;
  if (
    !s ||
    (s.chase && k === 'map') ||
    !['play', 'pause'].includes(screen) ||
    adBusy ||
    platform.ad ||
    !s.inventory[k] ||
    (k === 'potion' && s.hp >= s.maxHp)
  )
    return;
  s.inventory[k]--;
  emitEffect(s, k === 'potion' ? 'heal' : 'key', s.player);
  if (k === 'potion') s.hp = Math.min(s.maxHp, s.hp + 1);
  else {
    s.guided = true;
    for (let y = 0; y < s.level.grid.length; y++)
      for (let x = 0; x < s.level.grid.length; x++)
        if (s.level.grid[y][x] === 0) s.seen.add(y * s.level.grid.length + x);
  }
  miniTime = -1;
  updateHud();
}
function pause() {
  if (screen !== 'play') return;
  setScreen('pause');
  let p = overlay(
    t.pause,
    `${t.stage} ${state.floor} / ${Number.isFinite(state.mode.floors) ? state.mode.floors : '∞'}`,
  );
  row(
    p,
    btn(t.album, album),
    Object.assign(btn(state.chase ? t.blocked : t.stairs, stairs), { disabled: !!state.chase }),
  );
  row(
    p,
    btn(t.resume, () => setScreen('play'), 'primary'),
    Object.assign(
      btn(`${t.potion} (${state.inventory.potion})`, () => {
        useItem('potion');
        setScreen('play');
      }),
      { disabled: !state.inventory.potion || state.hp >= state.maxHp },
    ),
    Object.assign(
      btn(`${t.map} (${state.inventory.map})`, () => {
        useItem('map');
        setScreen('play');
      }),
      { disabled: !!state.chase || !state.inventory.map },
    ),
    btn(t.menu, confirmExit),
    btn(`${t.sound}: ${audio.muted ? t.off : t.on}`, () => {
      audio.muted = !audio.muted;
      try {
        localStorage.setItem('torch-retro-mute', audio.muted ? '1' : '0');
      } catch {}
      setScreen('play');
      pause();
    }),
  );
  if (platform.rewardAvailable && !state.oilAd && !['daily', 'speed'].includes(state.mode.id)) {
    let s = state,
      b = btn(t.rewardOil, async () => {
        if ((await rewardedOnce('oil', b)) && state === s) {
          s.oilAd = true;
          s.fuel = Math.min(100, s.fuel + 40);
          setScreen('play');
        }
      });
    b.disabled = s.fuel > 60;
    row(p, b);
  }
}
function confirmExit() {
  setScreen('confirm');
  let p = overlay(t.pause, t.noExit);
  row(
    p,
    btn(t.yes, menu),
    btn(
      t.cancel,
      () => {
        setScreen('play');
        pause();
      },
      'primary',
    ),
  );
}
function toast(msg) {
  $('toast').textContent = msg;
  toastTime = 2.7;
}
function addCoins(n, commit = true) {
  const gained = runCredit(save, state, n);
  if (gained && !competitive(state.mode) && commit) persist();
  return gained;
}
const hudCache = {};
function text(id, v) {
  v = String(v);
  if (hudCache[id] !== v) {
    hudCache[id] = v;
    $(id).textContent = v;
  }
}
function width(id, v) {
  v = Math.round(v) + '%';
  if (hudCache[id] !== v) {
    hudCache[id] = v;
    $(id).style.width = v;
  }
}
let miniTime = -1;
function updateHud() {
  let s = state;
  if (!s) return;
  $('floor').title = t.stairHint;
  text(
    'floor',
    `⇅ ${t.stage} ${s.floor}/${Number.isFinite(s.mode.floors) ? s.mode.floors : '∞'} · ${t.themes[s.level.theme]}`,
  );
  text('hearts', '♥'.repeat(Math.max(0, s.hp)) + '♡'.repeat(Math.max(0, s.maxHp - s.hp)));
  text(
    'objective',
    s.pin
      ? t.vault
      : s.floor <= s.countedFloor
        ? t.cleared
        : `${s.hasKey ? '🔑 ✓ ' : ''}${s.chase ? t.flee : s.hasKey ? t.exit : t.key}`,
  );
  text('fuelText', Math.ceil(s.fuel) + '%');
  width('fuel', s.fuel);
  width('stamina', s.stamina);
  text('loot', `◆ ${s.coins}`);
  text(
    'inventory',
    Math.floor(s.activeTime) +
      's' +
      (s.chase ? '' : s.fuel < 8 ? ' · ×' : s.ward > 0 ? ' · ◇ ' + Math.ceil(s.ward) : ' · ◆'),
  );
  text('quickPotion', `✚ ${s.inventory.potion}`);
  text('quickMap', `▧ ${s.inventory.map}`);
  $('quickPotion').disabled = !s.inventory.potion || s.hp >= s.maxHp;
  $('quickMap').disabled = !!s.chase || !s.inventory.map;
  $('quickPotion').title = t.potion;
  $('quickMap').title = t.map;
  $('hud').classList.toggle('low', s.fuel < 15);
  $('fuelText').title = s.fuel < 15 ? t.low : '';
  const path = guide(s);
  const c = s.chase;
  const phase = c ? (c.phase === 'wake' ? t.wake + ' ' + Math.ceil(c.delay - c.age) : t[c.phase]) : '';
  text('alarm', phase ? phase + '  ·  ' + (path.length - 1) + ' ◈' : '');
  $('alarm').dataset.phase = c?.phase || '';
  let goal = center(s.goal);
  if ((s.guided || s.pin) && path[1]) {
    const mid = center(path[0]),
      next = center(path[1]);
    const across = next.x === mid.x ? Math.abs(s.player.x - mid.x) : Math.abs(s.player.y - mid.y);
    goal = across > 12 ? mid : next;
  }
  $('compass').style.transform =
    `rotate(${(Math.atan2(goal.y - s.player.y, goal.x - s.player.x) * 180) / Math.PI + 90}deg)`;
  if (s.time - miniTime > 0.15 || s.time < miniTime) {
    miniTime = s.time;
    drawMini(s);
  }
}
function drawMini(s) {
  let c = $('minimap'),
    g = c.getContext('2d'),
    n = s.level.grid.length,
    w = c.width / n;
  g.clearRect(0, 0, c.width, c.height);
  let p = tile(s.player);
  const range = Math.ceil(lightRadius(s, save) / TILE);
  for (let y = Math.max(0, p.y - range); y <= Math.min(n - 1, p.y + range); y++)
    for (let x = Math.max(0, p.x - range); x <= Math.min(n - 1, p.x + range); x++)
      if (
        Math.hypot(center({ x, y }).x - s.player.x, center({ x, y }).y - s.player.y) <=
          lightRadius(s, save) &&
        los(s.level.grid, s.player, center({ x, y }))
      )
        s.seen.add(y * n + x);
  g.fillStyle = '#86785b';
  for (let i of s.seen)
    if (s.level.grid[Math.floor(i / n)]?.[i % n] === 0)
      g.fillRect((i % n) * w, Math.floor(i / n) * w, w + 0.2, w + 0.2);
  if (s.guided || s.pin) {
    g.fillStyle = '#58decc';
    for (const q of s.route) g.fillRect(q.x * w, q.y * w, w + 0.3, w + 0.3);
  }
  function mark(q, col, r) {
    g.fillStyle = '#100f10';
    g.fillRect((q.x + 0.5) * w - r - 1, (q.y + 0.5) * w - r - 1, r * 2 + 2, r * 2 + 2);
    g.fillStyle = col;
    g.fillRect((q.x + 0.5) * w - r, (q.y + 0.5) * w - r, r * 2, r * 2);
  }
  mark(s.goal, '#ffb32a', 4);
  if (s.chase) mark(tile(s.enemies[0]), '#ff4030', 4);
  mark(p, '#fff8cd', 3);
}
function target() {
  let s = state,
    l = s.level,
    p = s.player;
  if (s.chase) return null;
  let a = [];
  if (!s.hasKey) a.push({ kind: 'key', ...l.key, label: t.take });
  a.push({
    kind: 'exit',
    ...l.exit,
    label: s.floor <= s.countedFloor ? t.stairs : s.hasKey ? t.leave : t.locked,
  });
  for (const c of l.chests) if (!c.opened) a.push({ ...c, kind: 'chest', ref: c, label: t.open });
  for (const c of l.secrets) if (!c.open) a.push({ kind: 'secret', ...c, ref: c, label: t.secret });
  if (l.merchant && !['daily', 'speed'].includes(s.mode.id))
    a.push({ kind: 'merchant', ...l.merchant, label: t.merchant });
  return a
    .map((o) => ({ ...o, d: Math.hypot(center(o).x - p.x, center(o).y - p.y) }))
    .filter((o) => o.d < 75 && los(l.grid, p, o.kind === 'secret' ? center(o.approach) : center(o)))
    .sort((a, b) =>
      Math.abs(a.d - b.d) < 0.01 ? (a.kind === 'secret' ? -1 : b.kind === 'secret' ? 1 : 0) : a.d - b.d,
    )[0];
}
function interact(o) {
  if (!o || screen !== 'play') return;
  let s = state;
  if (o.kind === 'key') {
    if (s.hasKey) return;
    s.hasKey = true;
    emitEffect(s, 'key', center(o));
    audio.event('loot');
    s.since = s.time;
    if (s.level.final) {
      s.pin = null;
      beginChase(s);
      s.guided = true;
      scene.drawMap();
      audio.event('growl');
      miniTime = -1;
      toast(t.escape);
    } else {
      s.ward = 0;
      s.inv = Math.max(s.inv, 2);
      s.stamina = 100;
      s.exhausted = false;
      toast(t.keyLoot);
    }
  } else if (o.kind === 'secret') {
    if (openSecret(s.level, o.ref)) {
      if (!competitive(s.mode)) {
        save.secrets = Math.min(1e9, save.secrets + 1);
        if (save.secrets >= 10) award('secrets', false);
        persist();
      }
      if (s.pin === o.ref.approach) s.pin = s.level.chests.at(-1);
      scene.drawMap();
      s.dist = null;
      emitEffect(s, 'secret', center(o));
      audio.event('secret');
      toast(t.secretLoot + ' · ' + t.wings[o.ref.wing]);
    }
  } else if (o.kind === 'merchant') {
    if (save.coins >= 15 && s.fuel <= 65) {
      save.coins -= 15;
      s.fuel = Math.min(100, s.fuel + 35);
      persist();
      toast(t.fuelLoot);
    } else toast(lang === 'ru' ? 'Нужно 15 монет и не более 65% масла' : 'Need 15 coins and at most 65% oil');
  } else if (o.kind === 'chest') {
    if (o.ref.opened) return;
    let k = o.ref.kind;
    const found = collect(save, o.ref, s.level.seed);
    if (found) {
      persist();
      emitEffect(s, 'secret', center(o));
      audio.event('secret');
      toast(
        t.relicNames[found.id] +
          ' · ' +
          (found.complete ? t.rewardCloak : t.sets[found.group] + ' ' + setCount(save, found.group) + '/6'),
      );
    }
    if (
      found &&
      ((k === 'fuel' && s.fuel >= 99) || (k === 'heal' && s.hp >= s.maxHp) || s.inventory[k] >= 99)
    ) {
      toast($('toast').textContent + ' · ' + t.supply);
      return;
    }
    const message = found ? $('toast').textContent : '';
    if (k === 'fuel' && s.fuel >= 99) {
      toast(
        lang === 'ru'
          ? 'Факел почти полон. Масло останется в сундуке.'
          : 'Torch nearly full. Oil remains in the chest.',
      );
      return;
    }
    if (k === 'heal' && s.hp >= s.maxHp) {
      toast(
        lang === 'ru'
          ? 'Здоровье полное. Лечение останется в сундуке.'
          : 'Health full. Healing remains in the chest.',
      );
      return;
    }
    if ((k === 'potion' || k === 'map') && s.inventory[k] >= 99) {
      toast(lang === 'ru' ? 'Инвентарь заполнен' : 'Inventory full');
      return;
    }
    o.ref.opened = true;
    if (s.pin === o.ref) s.pin = null;
    emitEffect(s, k === 'mimic' ? 'hit' : k === 'rare' ? 'secret' : 'loot', center(o));
    audio.event('loot');
    if (k === 'mimic') {
      s.enemies.push({ ...center(o.ref), type: 4, target: null, alert: 5, phase: 0, home: center(o.ref) });
      toast(t.mimic);
    } else if (k === 'potion' || k === 'map') {
      s.inventory[k] = Math.min(99, s.inventory[k] + 1);
      toast(t[k] + ' +1');
    } else if (k === 'fuel') {
      let before = s.fuel;
      s.fuel = Math.min(100, s.fuel + 35);
      toast(
        (lang === 'ru' ? 'Масло для факела +' : 'Torch oil +') +
          (s.fuel - before).toFixed(1).replace(/\.0$/, '') +
          '%',
      );
    } else if (k === 'heal') {
      s.hp = Math.min(s.maxHp, s.hp + 1);
      toast(t.healLoot);
    } else if (k === 'rare') {
      addCoins(Math.ceil(25 * s.mode.bonus));
      s.fuel = Math.min(100, s.fuel + 25);
      s.hp = Math.min(s.maxHp, s.hp + 1);
      toast(t.rareLoot);
    } else {
      let n = Math.ceil(12 * s.mode.bonus);
      toast(t.coinLoot + addCoins(n));
    }
    if (message) toast(message + ' · ' + $('toast').textContent);
  } else if (o.kind === 'exit') {
    if (s.floor <= s.countedFloor) {
      stairs();
      return;
    }
    if (!s.hasKey) {
      toast(t.locked);
      return;
    }
    finishFloor();
  }
  updateHud();
}
function finishFloor() {
  let s = state;
  if (!s || screen !== 'play' || !s.hasKey || (s.level.final && !s.chase) || !recordFloor(save, s)) return;
  if (s.chase) {
    s.chase = null;
    s.enemies = [];
    s.guided = false;
    s.goal = null;
  }
  s.pin = null;
  storeFloor(s);
  updateClock(false);
  addCoins(Math.ceil(20 * s.mode.bonus), false);
  let won = s.floor >= s.mode.floors;
  if (won) {
    award('first', false);
    if (s.hp === 1) award('onehp', false);
    if (s.mode.id === 'hell' && !s.revived) award('hell', false);
    if (competitive(s.mode)) {
      const paid = dailyPayout(save, s);
      s.paid = paid;
      if (s.mode.id === 'daily' && save.daily.played === s.day) award('daily', false);
    }
    if (s.mode.id === 'speed') {
      let ms = Math.max(1, Math.round(s.activeTime * 1000));
      if (!save.speedBest || ms < save.speedBest) {
        save.speedBest = ms;
        platform.score('speedrun_v3', ms);
      }
    }
  }
  if (s.mode.id === 'daily' && won && s.day === today())
    platform.score('daily_v3', dailyRank(s.day, s.activeTime));
  else if (!competitive(s.mode))
    platform.score(
      'best_floor',
      Math.max(
        ...Object.entries(save.best)
          .filter(([k]) => !['daily', 'speed'].includes(k))
          .map(([, v]) => v),
        0,
      ),
    );
  persist();
  audio.event('win');
  setScreen(won ? 'win' : 'floor');
  let p = overlay(
    won ? t.win : t.floorWin,
    `${t.earned}: ${s.coins} ◆` +
      (competitive(s.mode) && won
        ? ` · ${lang === 'ru' ? 'Начислено' : 'Paid'}: ${s.paid || 0} ◆`
        : competitive(s.mode)
          ? lang === 'ru'
            ? ' (при победе)'
            : ' (on victory)'
          : ''),
  );
  if (!won && platform.rewardAvailable && !s.extraAd && !['daily', 'speed'].includes(s.mode.id)) {
    let b = btn(t.extraChest, async () => {
      if ((await rewardedOnce('extra', b)) && state === s) {
        s.extraAd = true;
        addCoins(20);
        s.inventory.potion = Math.min(99, s.inventory.potion + 1);
        b.textContent = '✓';
      }
    });
    row(p, b);
  }
  if (won && platform.rewardAvailable && !competitive(s.mode) && s.coins > 0) {
    let b = btn(t.double, async () => {
      if ((await rewardedOnce('double', b)) && state === s) {
        addCoins(s.coins);
        b.disabled = true;
        b.textContent = '✓';
        const desc = p.querySelector('p');
        if (desc) desc.textContent = `${t.earned}: ${s.coins} ◆`;
      }
    });
    row(p, b);
  }
  if (won && platform.sdk?.feedback && !save.reviewed && save.wins >= 3) {
    row(
      p,
      btn(lang === 'ru' ? 'Оценить игру' : 'Rate game', async () => {
        if (adBusy || save.reviewed) return;
        adBusy = true;
        sync();
        try {
          if (await platform.review()) {
            save.reviewed = true;
            persist();
          }
        } finally {
          adBusy = false;
          sync();
        }
      }),
    );
  }
  row(p, btn(t.stairs, stairs), btn(t.album, album));
  if (won)
    row(
      p,
      btn(t.retry, () => start(s.mode), 'primary'),
      btn(t.menu, menu),
    );
  else row(p, btn(t.next, advance, 'primary'), btn(t.menu, menu));
}
function revive(s) {
  s.revived = true;
  s.hp = 1;
  s.fuel = Math.max(s.fuel, 45);
  s.player = center(s.chase ? s.level.key : s.level.start);
  if (s.chase) beginChase(s);
  s.ward = 0;
  s.inv = 4;
  s.enemies = s.enemies.map((e) => ({
    ...e.home,
    type: e.type,
    boss: e.boss,
    home: e.home,
    target: null,
    alert: 0,
    phase: 0,
  }));
  emitEffect(s, 'heal', s.player);
  s.dist = null;
  s.aiTime = 0;
  s.stamina = 100;
  s.slip = 0;
  s.exhausted = false;
  scene.follow();
  scene.drawActors(s.time);
  scene.lighting(s.time);
  setScreen('play');
  toast(t.revived);
}
function die() {
  let s = state;
  if (!s.autoRevived && !s.revived && save.upgrades.revive && !['daily', 'speed'].includes(s.mode.id)) {
    s.autoRevived = true;
    revive(s);
    return;
  }
  if (save.settings.vibration) vibrate(100);
  $('app').classList.add('death');
  setTimeout(() => $('app').classList.remove('death'), 500);
  setScreen('dead');
  let p = overlay(
    t.dead,
    `${t.stage} ${s.floor}/${Number.isFinite(s.mode.floors) ? s.mode.floors : '∞'} · ${t.earned}: ${s.coins} ◆`,
  );
  if (platform.rewardAvailable && !deathAdUsed && !s.revived && !['daily', 'speed'].includes(s.mode.id)) {
    let b = btn(
      t.reward,
      async () => {
        if (adBusy) return;
        deathAdUsed = true;
        adBusy = true;
        b.disabled = true;
        sync();
        let ok = await platform.showReward();
        adBusy = false;
        if (state !== s || screen !== 'dead') return;
        if (ok) {
          revive(s);
        } else {
          b.textContent = t.rewardFail;
          b.disabled = true;
          sync();
        }
      },
      'primary',
    );
    row(p, b);
  }
  row(
    p,
    btn(t.retry, () => {
      if (!adBusy) start(s.mode);
    }),
    btn(t.menu, () => {
      if (!adBusy) menu();
    }),
  );
}
function vibrate(ms) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}
function flash() {
  emitEffect(state, 'hit', state.player);
  if (save.settings.vibration) vibrate(50);
  $('app').classList.remove('hit');
  void $('app').offsetWidth;
  $('app').classList.add('hit');
}
function traps(s, dt) {
  for (let z of s.level.traps) {
    z.cool = Math.max(0, z.cool - dt);
    let c = center(z);
    if (Math.hypot(c.x - s.player.x, c.y - s.player.y) < 22 && z.cool === 0) {
      z.cool = 5;
      emitEffect(s, z.kind === 'ice' ? 'ice' : 'trap', c);
      if (z.kind === 'ice') s.slip = 2;
      else if (z.kind === 'false') s.fuel = Math.max(0, s.fuel - 8);
      else if (s.inv <= 0) {
        s.hp = Math.max(0, s.hp - 1);
        s.inv = hitGrace(s.mode);
        flash();
        audio.event('hit');
        if (!s.hp) {
          die();
          return;
        }
      }
      toast(t.trap);
    }
  }
}
function enemyTick(s, dt, sprinting) {
  if (s.chase) {
    const before = s.chase.phase;
    const hit = pursue(s, dt);
    if (before !== s.chase.phase && s.chase.phase === 'warn') audio.event('growl');
    if (hit) {
      flash();
      audio.event('hit');
      if (!s.hp) die();
    }
    audio.tick(dt, true);
    return;
  }
  let g = s.level.grid,
    n = g.length,
    p = s.player,
    pt = tile(p);
  s.aiTime -= dt;
  if ((s.aiTime <= 0 || !s.dist) && s.enemies.some((e) => e.alert > 0)) {
    s.dist = distances(g, pt.x, pt.y);
    s.aiTime = 0.25;
  }
  for (let e of s.enemies) {
    if (e.stun > 0) {
      e.stun -= dt;
      continue;
    }
    let d = Math.hypot(e.x - p.x, e.y - p.y);
    let sees = e.type !== 1 && d < (e.type === 3 ? 245 : 105 + (85 * s.fuel) / 100) && los(g, e, p),
      hears = sprinting && d < (e.type === 1 ? 275 : 155);
    if (e.type === 2 && s.fuel > 50 && d < Math.min(125, lightRadius(s, save)) && los(g, e, p)) {
      sees = false;
      hears = false;
      e.alert = 0;
    }
    if (sees || hears) {
      if (!e.alert) audio.event('growl', (e.x - p.x) / 220);
      e.alert = 5;
    } else e.alert = Math.max(0, e.alert - dt);
    if (!e.alert) e.chase = 0;
    let speed =
      (s.mode.speed + Math.min(20, s.floor * 2)) *
      ([1, 1.12, 0.86, 0.92, 1.15, 0.85, 0.98, 1.1, 1.25][e.type] || 1) *
      (e.boss ? 1.12 : 1) *
      (e.type === 7 && e.alert ? 1 + Math.min(0.25, (e.chase = (e.chase || 0) + dt) / 60) : 1) *
      (e.alert ? 1 : 0.64);
    if (!e.target || Math.hypot(e.target.x - e.x, e.target.y - e.y) < 3 || (e.stuck || 0) > 0.6) {
      e.stuck = 0;
      let c = tile(e);
      let mid = center(c);
      if (Math.hypot(mid.x - e.x, mid.y - e.y) > 3) {
        e.target = mid;
        continue;
      }
      let ns = DIR.map(([dx, dy]) => ({ x: c.x + dx, y: c.y + dy })).filter((q) => g[q.y]?.[q.x] === 0);
      let choice;
      if (e.type === 2 && s.fuel > 50 && d < Math.min(125, lightRadius(s, save)) && los(g, e, p)) {
        ns.sort((a, b) => Math.hypot(b.x - pt.x, b.y - pt.y) - Math.hypot(a.x - pt.x, a.y - pt.y));
        choice = ns[0];
      }
      if (e.type === 3 && e.alert && s.time > (e.phaseReady || 0)) {
        let ghost = DIR.map(([dx, dy]) => ({
          x: c.x + dx * 2,
          y: c.y + dy * 2,
          mx: c.x + dx,
          my: c.y + dy,
        })).filter(
          (q) =>
            g[q.y]?.[q.x] === 0 &&
            g[q.my]?.[q.mx] === 1 &&
            Math.hypot(q.x - pt.x, q.y - pt.y) + 1 < Math.hypot(c.x - pt.x, c.y - pt.y),
        );
        if (ghost.length) {
          let z = center(ghost[0]);
          emitEffect(s, 'ghost', e);
          e.x = z.x;
          e.y = z.y;
          emitEffect(s, 'ghost', e);
          e.target = z;
          e.phaseReady = s.time + 6;
          continue;
        }
      }
      if (choice) {
      } else if (e.alert) {
        if (!s.dist) s.dist = distances(g, pt.x, pt.y);
        ns.sort(
          (a, b) =>
            (s.dist[a.y * n + a.x] < 0 ? 999 : s.dist[a.y * n + a.x]) -
            (s.dist[b.y * n + b.x] < 0 ? 999 : s.dist[b.y * n + b.x]),
        );
        choice = ns[0];
      } else {
        if (e.type === 5 && e.home && Math.hypot(e.x - e.home.x, e.y - e.home.y) > 100) {
          let ht = tile(e.home);
          ns.sort((a, b) => Math.hypot(a.x - ht.x, a.y - ht.y) - Math.hypot(b.x - ht.x, b.y - ht.y));
        }
        let opts = ns.filter((q) => !e.prev || q.x !== e.prev.x || q.y !== e.prev.y);
        if (!opts.length) opts = ns;
        choice =
          e.type === 5 && e.home && Math.hypot(e.x - e.home.x, e.y - e.home.y) > 100
            ? ns[0]
            : opts[Math.floor(s.random() * opts.length)];
      }
      e.prev = c;
      e.target = choice ? center(choice) : center(c);
      if (e.alert && c.x === pt.x && c.y === pt.y) e.target = { ...p };
    }
    let dx = e.target.x - e.x,
      dy = e.target.y - e.y,
      len = Math.hypot(dx, dy);
    if (len > 0) {
      let crowded = s.enemies.some(
        (z) => z !== e && Math.hypot(z.x - e.x, z.y - e.y) < 18 && (z.x - e.x) * dx + (z.y - e.y) * dy > 0,
      );
      let step = Math.min(len, speed * dt * (crowded ? 0.75 : 1));
      let ox = e.x,
        oy = e.y;
      move(g, e, (dx / len) * step, (dy / len) * step, 9);
      e.stuck = Math.hypot(e.x - ox, e.y - oy) < 0.1 ? (e.stuck || 0) + dt : 0;
    }
    if (Math.hypot(e.x - p.x, e.y - p.y) < 25 && s.inv <= 0 && los(g, e, p)) {
      if (!s.ward && s.fuel >= 8) {
        s.ward = 10;
        s.fuel -= 8;
        s.inv = 2;
        e.stun = 2.5;
        e.alert = 0;
        emitEffect(s, 'secret', s.player);
        audio.event('secret');
        toast(t.shield);
        continue;
      }
      s.hp = Math.max(0, s.hp - 1);
      s.inv = hitGrace(s.mode);
      e.stun = 1.6;
      e.alert = 0;
      if (e.type === 6) s.fuel = Math.max(0, s.fuel - 12);
      flash();
      audio.event('hit');
      toast(t.damage);
      if (s.hp <= 0) {
        die();
        return;
      }
    }
  }
  audio.tick(
    dt,
    s.enemies.some((e) => Math.hypot(e.x - p.x, e.y - p.y) < 170 && los(g, e, p)),
  );
}
class Dungeon extends Phaser.Scene {
  constructor() {
    super('dungeon');
  }
  create() {
    scene = this;
    this.mapG = this.add.graphics().setVisible(false);
    this.actorG = this.add.graphics();
    this.cameras.main.setBackgroundColor('#100e0b');
    this.scale.on('resize', () => {
      this.resizeDark();
      if (state && screen === 'play') {
        this.follow();
        this.lighting(state.time);
      }
    });
    this.resizeDark();
    platform.init().then(async () => {
      let initial = save.updated;
      let pending = platform.loadCloud();
      let cloud = await Promise.race([pending, new Promise((r) => setTimeout(() => r(null), 2500))]);
      function acceptCloud(data) {
        let remote = normalizeSave(data);
        if (
          remote.updated > save.updated &&
          save.updated === initial &&
          ['loading', 'menu'].includes(screen)
        ) {
          save = remote;
          try {
            localStorage.setItem('torch-retro-save-v1', JSON.stringify(save));
          } catch {}
          audio.volume(save.settings.sfx, save.settings.ambient);
          if (screen === 'menu') menu();
        } else if (platform.player && (!data || save.updated > remote.updated)) platform.saveCloud(save);
      }
      if (cloud !== null) acceptCloud(cloud);
      pending.then((data) => {
        if (cloud === null || data !== cloud) acceptCloud(data);
      });
      audio.volume(save.settings.sfx, save.settings.ambient);
      let sdkLang = platform.sdk?.environment?.i18n?.lang;
      let stored = false;
      try {
        stored = ['ru', 'en'].includes(localStorage.getItem('torch-retro-lang'));
      } catch {}
      if (sdkLang && !stored) {
        setLang(sdkLang === 'ru' ? 'ru' : 'en', false);
        if (screen === 'menu') menu();
      }
      menu();
      $('loading').hidden = true;
      requestAnimationFrame(() => requestAnimationFrame(() => platform.ready()));
      sync();
    });
  }
  resizeDark() {
    this.cameras.main.setZoom(this.scale.width >= 900 ? 1.55 : this.scale.width >= 650 ? 1.25 : 1.15);
    dark.width = Math.max(1, this.scale.width);
    dark.height = Math.max(1, this.scale.height);
  }
  clear() {
    this.mapImage?.destroy();
    this.mapImage = null;
    if (this.textures.exists('retro-map')) this.textures.remove('retro-map');
    this.mapG.clear();
    this.actorG.clear();
    this.cameras.main.removeBounds();
  }
  loadLevel(s) {
    this.cameras.main.removeBounds();
    this.drawMap();
    this.drawActors(0);
    this.follow();
    this.lighting(0);
  }
  drawMap() {
    drawMap.call(this, state);
    this.mapImage?.destroy();
    if (this.textures.exists('retro-map')) this.textures.remove('retro-map');
    let size = state.level.grid.length * TILE;
    this.mapG.generateTexture('retro-map', size, size);
    this.mapImage = this.add.image(0, 0, 'retro-map').setOrigin(0).setDepth(-1);
    this.mapG.clear();
  }
  drawActors(time) {
    return drawActors.call(this, time, state, save);
  }
  follow() {
    let c = this.cameras.main,
      p = state.player;
    c.centerOn(p.x, p.y);
  }
  lighting(time) {
    return lighting.call(this, time, state, dark, ctx, save);
  }
  update(_, delta) {
    if (screen === 'menu' && visible && !platform.ad && !platform.paused && !adBusy) {
      audio.tick(Math.min(0.05, delta / 1000), false);
      return;
    }
    if (!state || screen !== 'play' || !visible || platform.paused || platform.ad || adBusy) return;
    let s = state,
      dt = Math.min(0.05, delta / 1000);
    s.time += dt;
    s.ward = Math.max(0, s.ward - dt);
    s.effects = (s.effects || []).filter((e) => s.time - e.start < e.life);
    updateClock(true);
    s.slip = Math.max(0, (s.slip || 0) - dt);
    s.inv = Math.max(0, s.inv - dt);
    let x =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) +
        joy.x,
      y =
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) -
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) +
        joy.y,
      len = Math.hypot(x, y);
    let sprint = staminaTick(
      s,
      dt,
      (running || keys.has('ShiftLeft') || keys.has('ShiftRight')) && len > 0.1,
    );
    if (!s.guided && !s.pin && s.time - s.since > 30 + s.floor * 2) {
      s.guided = true;
      toast(t.guide);
    }
    s.walking = len > 0.05;
    if (len > 0.05) {
      if (save.settings.invert) {
        x = -x;
        y = -y;
      }
      if (x) s.dir = x > 0 ? 1 : -1;
      let speed = (sprint ? 205 : 140) * (s.slip ? 0.65 : 1);
      const step = (speed * dt) / Math.max(1, len),
        p = s.player,
        g = s.level.grid;
      const oldX = p.x,
        oldY = p.y;
      move(g, p, x * step, y * step);
      // Forgive a slightly early or late turn if the neighbouring corridor is open.
      if (s.chase && p.x === oldX && p.y === oldY) {
        const cell = tile(p),
          mid = center(cell);
        if (x && !y && g[cell.y]?.[cell.x + Math.sign(x)] === 0)
          move(g, p, 0, Math.sign(mid.y - p.y) * Math.min(step, Math.abs(mid.y - p.y)));
        if (y && !x && g[cell.y + Math.sign(y)]?.[cell.x] === 0)
          move(g, p, Math.sign(mid.x - p.x) * Math.min(step, Math.abs(mid.x - p.x)), 0);
      }
    }
    s.fuel = Math.max(
      0,
      s.fuel -
        (dt * s.mode.fuel * (1 + 0.025 * Math.min(9, s.floor - 1)) * (sprint ? 1.2 : 1)) /
          (1 + (s.mode.id === 'daily' || s.mode.id === 'speed' ? 0 : (save.upgrades.fuel || 0) * 0.2)),
    );
    if (s.chase) {
      const door = center(s.level.exit);
      if (Math.hypot(s.player.x - door.x, s.player.y - door.y) < 30 && los(s.level.grid, s.player, door)) {
        finishFloor();
        return;
      }
    }
    let o = target();
    text('hint', o ? `✦ ${o.label}${matchMedia('(pointer:coarse)').matches ? '' : ' [E]'}` : '');
    if (action) {
      action = false;
      interact(o);
      if (screen !== 'play') return;
    }
    traps(s, dt);
    if (screen !== 'play') return;
    enemyTick(s, dt, sprint);
    if (screen !== 'play') return;
    this.follow();
    if (s.fuel > 0 && s.time >= (s.emberClock || 0)) {
      s.emberClock = s.time + 0.09;
      emitEffect(s, 'ember', { x: s.player.x + s.dir * 13, y: s.player.y - 17 });
    }
    guide(s);
    this.drawActors(s.time);
    this.lighting(s.time);
    if (toastTime > 0 && (toastTime -= dt) <= 0) $('toast').textContent = '';
    updateHud();
  }
}
setLang(lang, false);
platform.onChange = sync;
document.addEventListener('visibilitychange', () => {
  visible = !document.hidden;
  sync();
});
window.addEventListener('pagehide', () => {
  visible = false;
  sync();
});
window.addEventListener('pageshow', () => {
  visible = !document.hidden;
  sync();
});
window.addEventListener('blur', () => {
  visible = false;
  sync();
});
window.addEventListener('focus', () => {
  visible = !document.hidden;
  sync();
});
window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (screen === 'play' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code))
    e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape') {
    if (adBusy || platform.ad) return;
    if (['album', 'stairs'].includes(screen) && leavePage) leavePage();
    else if (screen === 'play') pause();
    else if (screen === 'pause') setScreen('play');
    else if (screen === 'confirm') {
      setScreen('play');
      pause();
    } else if (screen === 'credits') settings();
    else if (['help', 'shop', 'settings', 'ach', 'leaders'].includes(screen)) menu();
    return;
  }
  if (screen === 'play' && visible && !platform.paused && !platform.ad && !adBusy) {
    if (e.code === 'KeyL') {
      if (state.chase) toast(t.blocked);
      else stairs();
      return;
    }
    if (e.code === 'KeyC') {
      album();
      return;
    }
    keys.add(e.code);
    if (e.code === 'KeyE' || e.code === 'Space') action = true;
    if (e.code === 'KeyQ') useItem('potion');
    if (e.code === 'KeyM') useItem('map');
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
$('pause').onclick = pause;
$('quickPotion').onclick = () => useItem('potion');
$('quickMap').onclick = () => useItem('map');
let stick = $('stick');
function stickMove(e) {
  let r = stick.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2,
    d = Math.hypot(x, y),
    max = r.width * 0.34;
  joy.x = d < 6 ? 0 : x / Math.max(d, max);
  joy.y = d < 6 ? 0 : y / Math.max(d, max);
  stick.firstElementChild.style.transform = `translate(calc(-50% + ${joy.x * max}px),calc(-50% + ${joy.y * max}px))`;
}
stick.addEventListener('pointerdown', (e) => {
  if (screen !== 'play' || !visible || platform.ad || platform.paused || adBusy || joy.id !== null) return;
  joy.id = e.pointerId;
  stick.setPointerCapture(e.pointerId);
  stickMove(e);
});
stick.addEventListener('pointermove', (e) => {
  if (joy.id === e.pointerId) stickMove(e);
});
for (let k of ['pointerup', 'pointercancel', 'lostpointercapture'])
  stick.addEventListener(k, (e) => {
    if (joy.id === e.pointerId) {
      joy = { x: 0, y: 0, id: null };
      stick.firstElementChild.style.transform = 'translate(-50%,-50%)';
    }
  });
let run = $('run');
run.onpointerdown = (e) => {
  if (screen !== 'play' || !visible || platform.ad || platform.paused || adBusy || runPointer !== null)
    return;
  runPointer = e.pointerId;
  run.setPointerCapture(e.pointerId);
  running = true;
  run.classList.add('active');
};
for (let k of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave'])
  run.addEventListener(k, (e) => {
    if (runPointer !== e.pointerId) return;
    runPointer = null;
    running = false;
    run.classList.remove('active');
  });
$('use').onpointerdown = () => {
  if (screen === 'play' && visible && !platform.ad && !adBusy && !platform.paused) action = true;
};
$('world').addEventListener('contextmenu', (e) => e.preventDefault());
// Keep the underlying panel alive, including one-shot reward button state.
let leavePage = null;
function page(name, title, description) {
  const previous = screen,
    p = $('panel'),
    nodes = [...p.childNodes],
    scroll = p.scrollTop,
    outer = leavePage;
  leavePage = () => {
    leavePage = outer;
    setScreen(previous);
    p.replaceChildren(...nodes);
    p.scrollTop = scroll;
  };
  setScreen(name);
  overlay(title, description);
  p.scrollTop = 0;
  return p;
}
function block(parent, kind, cls, label) {
  const el = document.createElement(kind);
  el.className = cls;
  el.textContent = label;
  parent.append(el);
  return el;
}
// Seven rows of five hand-drawn pixels per keepsake.
const glyphs = [
  [14, 17, 29, 21, 29, 17, 14],
  [27, 10, 4, 14, 21, 17, 14],
  [14, 21, 31, 21, 31, 21, 14],
  [0, 14, 17, 31, 19, 30, 0],
  [4, 31, 21, 21, 31, 4, 14],
  [10, 4, 14, 17, 21, 17, 14],
  [0, 1, 19, 15, 4, 4, 14],
  [14, 31, 14, 10, 11, 18, 1],
  [1, 7, 15, 27, 22, 12, 16],
  [14, 21, 31, 31, 4, 14, 14],
  [4, 15, 6, 14, 27, 31, 14],
  [4, 14, 27, 14, 4, 5, 6],
  [3, 7, 13, 14, 12, 8, 16],
  [4, 14, 19, 21, 25, 14, 4],
  [31, 17, 14, 10, 14, 17, 31],
  [4, 6, 13, 20, 21, 14, 0],
  [3, 7, 14, 28, 8, 20, 0],
  [14, 4, 14, 17, 27, 31, 31],
  [0, 21, 31, 27, 31, 17, 31],
  [4, 14, 21, 14, 4, 4, 14],
  [4, 14, 31, 17, 17, 17, 14],
  [31, 21, 31, 14, 4, 4, 14],
  [1, 3, 6, 12, 24, 12, 16],
  [31, 17, 21, 21, 17, 10, 4],
  [7, 12, 24, 24, 24, 12, 7],
  [4, 4, 31, 14, 14, 27, 17],
  [0, 14, 17, 21, 17, 14, 0],
  [4, 14, 21, 21, 21, 14, 4],
  [4, 10, 4, 31, 17, 14, 31],
  [14, 19, 23, 23, 23, 19, 14],
];
function emblem(parent, id, known) {
  const icon = block(parent, 'canvas', 'emblem', '');
  icon.width = icon.height = 22;
  const g = icon.getContext('2d');
  for (let y = 0; y < 7; y++)
    for (let x = 0; x < 5; x++)
      if (glyphs[id][y] & (16 >> x)) {
        g.fillStyle = known
          ? x + y < 4
            ? '#fff5cd'
            : '#' + CLOAKS[Math.floor(id / 6)].toString(16)
          : '#615847';
        g.fillRect(6 + 2 * x, 4 + 2 * y, 2, 2);
      }
}
function album() {
  const p = page('album', t.album + ' · ' + save.relics.length + '/30', t.albumInfo);
  row(p, btn(t.back, leavePage, 'primary'));
  const wear = [];
  function equip(key) {
    save.skin = key;
    persist();
    for (const [b, k] of wear) {
      b.textContent = k === key ? '✓ ' + t.worn : t.wear;
      b.disabled = k === key;
    }
  }
  for (let i = 0; i < 5; i++) {
    const count = setCount(save, i),
      key = 'cache' + i,
      card = block(p, 'section', 'relic-set', '');
    card.style.borderLeftColor = '#' + CLOAKS[i].toString(16);
    const title = block(card, 'div', 'relic-title', '');
    block(title, 'strong', '', t.sets[i] + ' · ' + count + '/6');
    block(title, 'small', '', t.sources[i]);
    if (count === 6) {
      const b = btn(save.skin === key ? '✓ ' + t.worn : t.wear, () => equip(key));
      b.disabled = save.skin === key;
      wear.push([b, key]);
      title.append(b);
    }
    const slots = block(card, 'div', 'slots', '');
    for (let j = 0; j < 6; j++) {
      const id = i * 6 + j,
        known = save.relics.includes(id),
        slot = block(slots, 'div', known ? 'kept' : 'missing', '');
      emblem(slot, id, known);
      block(slot, 'span', '', t.relicNames[id]);
      slot.title = known ? t.relicNames[id] : t.unseen;
    }
  }
  row(
    p,
    btn(t.undoCloak, () => equip('default')),
    btn(t.back, leavePage),
  );
}
function resumeHere() {
  leavePage = null;
  setScreen('play');
  miniTime = -1;
  updateHud();
}
function transition(direction) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const node = $('world');
  node.animate?.(
    [
      { opacity: 0.38, transform: 'translateY(' + direction * 14 + 'px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 280, easing: 'ease-out' },
  );
}
function travel(f) {
  const s = state;
  if (!s || s.chase || adBusy || platform.ad || platform.paused || screen !== 'stairs') return;
  const direction = Math.sign(f - s.floor);
  if (f !== s.floor && !restoreFloor(s, f)) return;
  text('hint', '');
  resumeHere();
  scene.loadLevel(s);
  if (direction) transition(direction);
  audio.event('secret');
  toast(t.stage + ' ' + s.floor + ' · ' + t.themes[s.level.theme]);
}
async function advance() {
  const s = state;
  if (!s || s.chase || adBusy || s.countedWin || !s.countedFloor || s.floor > s.countedFloor || s.visits.has(s.countedFloor + 1)) return;
  adBusy = true;
  sync();
  try {
    if (s.countedFloor % 2 === 0 && !competitive(s.mode)) await platform.showInterstitial();
  } finally {
    adBusy = false;
    if (state === s && ['floor', 'stairs'].includes(screen)) {
      storeFloor(s);
      s.floor = s.countedFloor + 1;
      leavePage = null;
      loadFloor();
      transition(1);
    }
  }
}
function stairs() {
  const s = state;
  if (!s || s.chase || adBusy || platform.paused || platform.ad) return;
  const p = page('stairs', t.stairs, t.stairsInfo);
  row(p, btn(t.back, leavePage), btn(t.album, album));
  const grid = block(p, 'div', 'landing', '');
  const top = Math.max(s.floor, ...s.visits.keys());
  for (let f = 1; f <= Math.max(10, top); f++) {
    const current = f === s.floor,
      l = current ? s.level : s.visits.get(f)?.level;
    const fresh = !l && f === s.countedFloor + 1 && f <= s.mode.floors;
    const b = btn('', fresh ? advance : () => travel(f), current ? 'standing' : '');
    b.disabled = !l && !fresh;
    block(b, 'b', '', t.stage + ' ' + f + (current ? ' •' : f <= s.countedFloor ? ' ✓' : ''));
    if (l) {
      block(b, 'small', '', t.rooms + ' ' + l.secrets.filter((z) => z.open).length + '/2');
      block(
        b,
        'small',
        '',
        t.boxes +
          ' ' +
          l.chests.filter((z) => z.opened).length +
          '/' +
          (l.chests.filter((z) => z.kind !== 'rare').length + 2),
      );
    } else block(b, 'small', '', fresh ? t.next : '—');
    grid.append(b);
  }
  if (top === s.countedFloor && !s.countedWin && s.countedFloor >= 10 && !s.visits.has(s.countedFloor + 1))
    row(p, btn(t.next, advance, 'primary'));
  block(p, 'p', '', t.huntInfo);
  const options = s.level.secrets.map((z) => {
    const chest = s.level.chests.find((c) => c.kind === 'rare' && c.wing === z.wing);
    const b = btn(t.wings[z.wing] + (chest?.opened ? ' ✓' : ''), () => {
      s.pin = z.open ? chest : z.approach;
      s.goal = null;
      resumeHere();
      toast(t.wings[z.wing]);
    });
    b.disabled = !!chest?.opened;
    return b;
  });
  row(p, ...options);
  row(
    p,
    btn(
      s.pin ? t.cancelPin : t.explore,
      () => {
        s.pin = null;
        s.goal = null;
        resumeHere();
      },
      'primary',
    ),
  );
}

$('floor').onclick = () => {
  if (screen === 'play') {
    if (state.chase) toast(t.blocked);
    else stairs();
  }
};
$('floor').onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    e.stopPropagation();
    $('floor').click();
  }
};
game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'world',
  backgroundColor: '#100e0b',
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  scene: [Dungeon],
  audio: { noAudio: true },
  render: { antialias: false, pixelArt: true, roundPixels: true },
});
