// Vale do Sossego — mundo, estado, economia e salvamento
'use strict';

const SAVE_KEY = 'valeDoSossego.save.v2';
const OLD_SAVE_KEY = 'valeDoSossego.save.v1';
const MIN = 60000, H = 3600000;
const AMP_MS = 30 * MIN, PET_MS = 2 * H, FEAST_MS = 15 * MIN;
const OFFLINE_CAP = 10 * H;
const C0 = MAP / 2; // centro do mapa

let S = null;
const pending = [];

const now = () => Date.now();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ---------- geração do mapa ----------
const START_BLDS = [
  { t: 'centro', x: C0 - 1, y: C0 - 1 },
  { t: 'casa', x: C0 + 3, y: C0 - 2 },
  { t: 'casa', x: C0 - 4, y: C0 + 2 },
];
function genNodes(seed, blds) {
  const R = mulberry32(seed);
  const nodes = [], occ = new Set();
  const blocked = (x, y) => (blds || []).some(b => {
    const D = BUILDINGS[b.t];
    return x >= b.x - 1 && x <= b.x + D.w && y >= b.y - 1 && y <= b.y + D.h;
  });
  function put(t, x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= MAP - 1 || y >= MAP - 1) return;
    if (Math.abs(x - C0) <= 3 && Math.abs(y - C0) <= 3) return;
    const k = x + ',' + y;
    if (occ.has(k) || blocked(x, y)) return;
    occ.add(k);
    nodes.push({ t, x, y, a: NODES[t].a, r: 0 });
  }
  function cluster(t, cx, cy, n, spread) {
    for (let i = 0; i < n * 2 && n > 0; i++) {
      const before = nodes.length;
      put(t, cx + (R() - 0.5) * spread * 2, cy + (R() - 0.5) * spread * 2);
      if (nodes.length > before) n--;
    }
  }
  // perto do início, garantidos
  cluster('arvore', C0 - 7, C0 - 6, 12, 2.5);
  cluster('arvore', C0 + 6, C0 + 6, 10, 2.5);
  cluster('arbusto', C0 + 5, C0 - 6, 5, 1.5);
  cluster('arbusto', C0 - 2, C0 + 7, 4, 1.4);
  cluster('pedra', C0 - 7, C0 + 5, 4, 1.2);
  cluster('ferro', C0 + 8, C0 + 0, 3, 1);
  cluster('ouro', C0 - 8, C0 + 0, 3, 1);
  // bosques extras
  cluster('arvore', C0 - 1, C0 - 9, 8, 3);
  cluster('arvore', C0 + 9, C0 - 4, 7, 2.5);
  cluster('arvore', C0 - 9, C0 + 8, 7, 2.5);
  // resto do mapa
  for (let i = 0; i < 115; i++) {
    const x = R() * MAP, y = R() * MAP, d = Math.max(Math.abs(x - C0), Math.abs(y - C0));
    if (d < 11) continue;
    const r = R();
    let t = r < 0.6 ? 'arvore' : r < 0.72 ? 'arbusto' : r < 0.8 ? 'pedra' : r < 0.91 ? 'ferro' : 'ouro';
    if (t === 'ouro' && d < 16 && R() < 0.6) t = 'pedra';
    const n = t === 'arvore' ? 10 + Math.floor(R() * 16) : 3 + Math.floor(R() * 4);
    cluster(t, x, y, n, t === 'arvore' ? 3.5 : 1.5);
  }
  return nodes;
}
// saves antigos: planta bosques novos nos lugares vazios (uma vez só)
function addForest(s) {
  const R = mulberry32((s.seed ^ 0x5eed) >>> 0), occ = new Set(s.nodes.map(n => n.x + ',' + n.y));
  const blocked = (x, y) => s.blds.some(b => { const D = BUILDINGS[b.t]; return x >= b.x - 1 && x <= b.x + D.w && y >= b.y - 1 && y <= b.y + D.h; });
  let added = 0;
  for (let i = 0; i < 70; i++) {
    const cx = R() * MAP, cy = R() * MAP, d = Math.max(Math.abs(cx - C0), Math.abs(cy - C0));
    if (d < 8) continue;
    for (let k = 0, n = 6 + Math.floor(R() * 10); k < n * 2 && n > 0; k++) {
      const x = Math.round(cx + (R() - 0.5) * 6), y = Math.round(cy + (R() - 0.5) * 6), key = x + ',' + y;
      if (x < 1 || y < 1 || x >= MAP - 1 || y >= MAP - 1 || occ.has(key) || blocked(x, y)) continue;
      if (Math.abs(x - C0) <= 3 && Math.abs(y - C0) <= 3) continue;
      occ.add(key); s.nodes.push({ t: 'arvore', x, y, a: NODES.arvore.a, r: 0 }); n--; added++;
    }
  }
  return added;
}

// ---------- estado ----------
function newState(name = 'Fazendeiro(a)', farm = 'Vale do Sossego', avatar = '👩‍🌾') {
  const t = now(), seed = (Math.random() * 2147483647) | 0;
  const blds = START_BLDS.map((b, i) => ({ id: i + 1, t: b.t, x: b.x, y: b.y, l: 1, up: null }));
  return {
    forestV: 1,
    v: 2, id: Math.random().toString(36).slice(2, 8) + t.toString(36),
    name, farm, avatar, created: t, lastSeen: t, seed,
    level: 1, xp: 0, xpf: 0,
    res: { comida: 150, madeira: 200, pedra: 60, ferro: 0, ouro: 40 },
    boost: { amp: 3, festa: 1 }, feastEnd: 0,
    R: START_R, nodes: genNodes(seed, START_BLDS), blds, nextId: blds.length + 1,
    pop: 4, names: VNAMES.slice(0, 4),
    jobs: { comida: 1, madeira: 2, pedra: 0, ferro: 0, ouro: 0 },
    trainQ: [], research: null, tech: {},
    orders: [], daily: { last: null, streak: 0 }, pet: { last: 0 },
    stats: { madeira: 0, comida: 0, minerio: 0, builds: 0, orders: 0, trained: 0, pets: 0, days: 0, visitors: 0, quests: 0, chests: 0, gifts: 0, expeditions: 0 },
    ach: {}, friends: {}, tipI: 0,
    chests: [], nextVisitor: 0, cats: [], quest: 0, questGen: null,
    love: 0, loveClaimed: 0, partner: null, gotGifts: [], anniv: '', evGift: '',
    dm: null, eatAcc: 0, hungryUntil: 0, nextMigrant: 0,
    exp: null, relics: [], wk: null, trophies: 0, medals: [0, 0, 0], shop: null,
    pets: [], vp: [], album: {}, albumGot: {}, dates: [], note: null, noteSeen: {}, hunt: null, fish: null, vreq: null, wed: null, stars: null, joyUntil: 0,
  };
}
function migrate(s) {
  const needForest = !s.forestV;
  const d = newState(s.name, s.farm, s.avatar);
  for (const k in d) if (s[k] === undefined) s[k] = d[k];
  for (const k in d.stats) if (s.stats[k] === undefined) s.stats[k] = 0;
  for (const k of ['boost', 'jobs', 'daily', 'pet', 'tech', 'ach', 'friends']) {
    if (!s[k] || typeof s[k] !== 'object') s[k] = d[k];
    for (const j in d[k]) if (s[k][j] === undefined) s[k][j] = d[k][j];
  }
  for (const k of ['chests', 'cats', 'gotGifts', 'orders', 'trainQ', 'names', 'nodes', 'relics', 'medals', 'pets', 'vp', 'dates']) if (!Array.isArray(s[k])) s[k] = d[k];
  for (const k of ['album', 'albumGot', 'noteSeen']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  s.pets = s.pets.filter(p => p && PET_KINDS[p.k]); s.dates = cleanDates(s.dates);
  if (s.exp && !(EXPEDS[s.exp.k] && Number.isFinite(s.exp.e))) s.exp = null;
  // números estragados (NaN, negativos) viram valores seguros
  const num = (v, def = 0) => (Number.isFinite(+v) && +v >= 0 ? +v : def);
  for (const k of RES_KEYS) s.res[k] = num(s.res[k]);
  for (const k of RES_KEYS) s.jobs[k] = Math.floor(num(s.jobs[k]));
  s.boost.amp = Math.floor(num(s.boost.amp)); s.boost.festa = Math.floor(num(s.boost.festa));
  s.pop = Math.max(1, Math.floor(num(s.pop, 4)));
  s.level = Math.max(1, Math.floor(num(s.level, 1))); s.xp = num(s.xp); s.xpf = num(s.xpf);
  let over = RES_KEYS.reduce((a, k) => a + s.jobs[k], 0) - s.pop;
  for (const k of RES_KEYS) while (over > 0 && s.jobs[k] > 0) { s.jobs[k]--; over--; }
  s.blds = s.blds.filter(b => b && BUILDINGS[b.t] && Number.isFinite(b.x) && Number.isFinite(b.y));
  if (!s.blds.some(b => b.t === 'centro')) s.blds.unshift(d.blds.find(b => b.t === 'centro'));
  if (!s.nodes.length) s.nodes = genNodes(s.seed, START_BLDS);
  else if (needForest) addForest(s);
  s.forestV = 1;
  while (s.names.length < s.pop) s.names.push(VNAMES[s.names.length % VNAMES.length]);
  s.nextId = Math.max(num(s.nextId, 1), ...s.blds.map(b => b.id + 1));
  return s;
}
let noSave = false; // vila de mentirinha no fundo enquanto ninguém fundou a sua
function save() {
  if (!S || noSave) return;
  S.lastSeen = now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); flashSaved(); } catch (e) { console.warn('Falha ao salvar', e); }
}
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { const s = JSON.parse(raw); if (s && s.blds) return migrate(s); }
  } catch (e) { console.warn('Save corrompido'); }
  return null;
}
function oldProfile() {
  try { const o = JSON.parse(localStorage.getItem(OLD_SAVE_KEY)); if (o && o.name) return o; } catch (e) { /* nada */ }
  return null;
}

// ---------- consultas ----------
const bldById = id => S.blds.find(b => b.id === id);
const centro = () => S.blds.find(b => b.t === 'centro');
const cLv = () => (centro() ? centro().l : 1);
const built = t => S.blds.filter(b => b.t === t && b.l > 0);
const countType = t => S.blds.filter(b => b.t === t).length;
const maxLvType = t => built(t).reduce((m, b) => Math.max(m, b.l), 0);
const needXP = l => Math.round(120 * l * l + 50);
const techLv = k => S.tech[k] || 0;

const popCap = () => 5 + 2 * (cLv() - 1) + built('casa').reduce((a, b) => a + 3 + Math.floor((b.l - 1) / 2), 0);
const storageAt = c => 700 + 250 * c * c;
const storageCap = () => storageAt(cLv()) + built('armazem').reduce((a, b) => a + 600 * b.l, 0);
const builders = () => Math.min(5, 1 + Math.floor(cLv() / 3)) + prefExtra();
const inConstruction = () => S.blds.filter(b => b.up);
const beleza = () => S.blds.reduce((a, b) => a + (BUILDINGS[b.t].deco && b.l ? BUILDINGS[b.t].deco * b.l : 0), 0);
const feastOn = () => S.feastEnd > now();
const farmSlots = b => Math.min(6, 1 + b.l);
const carryCap = () => 10 + 3 * techLv('mochila');
const walkSpeed = () => 1.8 * (1 + 0.08 * techLv('botas')) * seasonWalk() * (1 + stableBoost()) * buffWalk();
const idleCount = () => S.pop - RES_KEYS.reduce((a, k) => a + S.jobs[k], 0) - expAway();
const orderSlots = () => Math.min(6, 2 + maxLvType('mercado'));
const villageLevelOf = blds => blds.reduce((a, b) => a + (isDeco(Array.isArray(b) ? b[0] : b.t) ? 0 : Array.isArray(b) ? b[3] : b.l), 0) - START_BLDS.length + 1;
const villageLevel = () => villageLevelOf(S.blds);
function villageTitle(vl) { let t = VILLAGE_TITLES[0][1]; for (const [n, name] of VILLAGE_TITLES) if (vl >= n) t = name; return t; }
const DROP_BONUS = { comida: 'moinho', madeira: 'serraria', pedra: 'mina', ferro: 'mina', ouro: 'mina' };
function gatherMult(res) {
  let m = 1 + 0.1 * techLv(TECH_FOR[res]) + 0.05 * maxLvType(DROP_BONUS[res]) + Math.min(0.3, beleza() / 200) + seasonBonus(res) + relicBonus(res);
  m = Math.max(0.3, m) * moodMult() * weatherMult(res);
  if (feastOn()) m *= 2;
  return m;
}
const fishK = () => (seasonOf() === 'inverno' ? 0.5 : 1);
const curralRate = () => (built('curral').reduce((a, b) => a + 6 * b.l, 0) + built('padaria').reduce((a, b) => a + 4 * b.l, 0) + built('lago').reduce((a, b) => a + 5 * b.l, 0) * fishK() + millRate()) * Math.max(0.5, 1 + seasonBonus('comida') * 0.5) * (1 + relicBonus('curral')); // comida por minuto
const trainCost = () => ({ comida: 50 + 12 * S.pop });
const trainTime = () => Math.round((40 + 8 * S.pop) / (1 + 0.1 * (cLv() - 1))) * 1000;

function inTerritory(x, y, w = 1, h = 1, R = S.R) {
  return x >= C0 - R && y >= C0 - R && x + w <= C0 + R && y + h <= C0 + R;
}

// ---------- custos ----------
// cada cópia nova do mesmo tipo custa 50% a mais (a 1ª casa é barata, a 6ª nem tanto)
const repeatMult = t => (t === 'centro' || isDeco(t) ? 1 : Math.pow(1 + 0.5 * countType(t), 1.5));
function bldCost(t, L) {
  const D = BUILDINGS[t], m = Math.pow(L, 1.9) * (L === 1 ? repeatMult(t) : 1), c = {};
  for (const k in D.cost) c[k] = Math.round(D.cost[k] * m);
  if (L >= 3 && !c.pedra) c.pedra = Math.round((D.cost.madeira || 50) * 0.3 * m);
  if (L >= 5 && !c.ouro) c.ouro = Math.round(10 * m);
  return c;
}
const bldTime = (t, L) => Math.round(BUILDINGS[t].t * 2 * Math.pow(L, 2)) * 1000;
function techCost(k) {
  const n = techLv(k) + 1, m = Math.pow(n, 1.7);
  return { comida: 60 * m, madeira: 60 * m, ferro: 25 * m, ouro: 15 * m };
}
const techTime = k => Math.round(60 * Math.pow(techLv(k) + 1, 1.8)) * 1000;
const expandK = () => (S.R - START_R) / EXP_STEP + 1;
function expandCost() {
  const m = Math.pow(expandK(), 1.7);
  return { madeira: Math.round(300 * m), pedra: Math.round(150 * m), ouro: Math.round(80 * m) };
}
const expandLevel = () => 2 + 2 * (expandK() - 1);
const ampPrice = () => 60 + 15 * S.level;
const SHOP_LIMIT = { amp: 3, festa: 2 }; // compras por dia na lojinha
const shopLeft = k => SHOP_LIMIT[k] - ((S.shop && S.shop.day === dayStr() && S.shop[k]) || 0);
const festaPrice = () => ({ comida: 150 + 20 * S.level, ouro: 30 + 5 * S.level });

function has(c) { return Object.entries(c).every(([k, v]) => (S.res[k] || 0) >= v); }
function pay(c) { for (const k in c) S.res[k] -= c[k]; }
function addRes(k, n) {
  if (!n) return 0;
  const before = S.res[k];
  S.res[k] = Math.min(Math.max(storageCap(), before), before + n);
  const got = S.res[k] - before;
  if (k === 'madeira') S.stats.madeira += got;
  else if (k === 'comida') S.stats.comida += got;
  else S.stats.minerio += got;
  return got;
}
function grant(r) {
  for (const k of RES_KEYS) if (r[k]) S.res[k] += r[k]; // presentes podem passar do limite
  if (r.amp) S.boost.amp += r.amp;
  if (r.festa) S.boost.festa += r.festa;
  if (r.xp) gainXP(r.xp);
}
function rewardText(r) {
  const p = [];
  for (const k of RES_KEYS) if (r[k]) p.push(`${fmtN(r[k])} ${RES[k].e}`);
  if (r.amp) p.push(`${r.amp} ⏳`);
  if (r.festa) p.push(`${r.festa} 🎉`);
  if (r.xp) p.push(`${fmtN(r.xp)} XP`);
  return p.join(' · ');
}
const honeyRate = () => built('apiario').reduce((a, b) => a + b.l, 0) * ({ primavera: 1.4, verao: 1, outono: 0.7, inverno: 0.2 }[seasonOf()] || 1); // ouro por minuto
const schoolBonus = () => Math.min(0.6, 0.05 * maxLvType('escola'));
function gainXP(n) {
  S.xpf += n * (1 + schoolBonus());
  const whole = Math.floor(S.xpf);
  S.xpf -= whole;
  S.xp += whole;
  while (S.xp >= needXP(S.level)) {
    S.xp -= needXP(S.level);
    S.level++;
    const r = { ouro: 10 * S.level, comida: 40 * S.level, madeira: 40 * S.level, amp: 1 };
    if (S.level % 3 === 0) r.festa = 1;
    grant(r);
    pending.push({ name: 'levelUp', arg: { l: S.level, r } });
  }
}

// ---------- ocupação do mapa ----------
let occCache = null, occVer = -1, worldVer = 0;
function touchWorld() { worldVer++; }
function occGrid() {
  if (occCache && occVer === worldVer) return occCache;
  const g = new Int32Array(MAP * MAP);
  S.nodes.forEach(n => { g[n.y * MAP + n.x] = -1; });
  S.blds.forEach(b => {
    const D = BUILDINGS[b.t];
    for (let y = b.y; y < b.y + D.h; y++) for (let x = b.x; x < b.x + D.w; x++) g[y * MAP + x] = b.id;
  });
  occCache = g; occVer = worldVer;
  return g;
}
function placeBlock(t, x, y, ignoreId) {
  const D = BUILDINGS[t];
  if (!inTerritory(x, y, D.w, D.h)) return 'Fora das suas terras';
  const g = occGrid();
  for (let yy = y; yy < y + D.h; yy++) for (let xx = x; xx < x + D.w; xx++) {
    const v = g[yy * MAP + xx];
    if (v === -1) return 'Tem recurso no caminho';
    if (v && v !== ignoreId) return 'Tem construção no caminho';
  }
  return null;
}

// ---------- construir e melhorar ----------
function buildBlock(t) {
  const D = BUILDINGS[t];
  if (S.level < D.lv) return `Libera no nível ${D.lv}`;
  if (t === 'coreto' && !S.partner) return 'Escolha seu par em 👥 Amigos primeiro 💑';
  if (countType(t) >= D.max(cLv())) return `Limite atingido (${D.max(cLv())}). Melhore o Centro da Vila`;
  if (isDeco(t) && !decoAvail(t)) return decoWhen(t);
  if (!isDeco(t) && inConstruction().length >= builders()) return 'Construtores ocupados 👷';
  if (!has(bldCost(t, 1))) return 'Recursos insuficientes';
  return null;
}
function buildAt(t, x, y) {
  const why = buildBlock(t) || placeBlock(t, x, y);
  if (why) { toast(why, 'bad'); return false; }
  pay(bldCost(t, 1));
  if (isDeco(t)) { // decoração fica pronta na hora
    S.blds.push({ id: S.nextId++, t, x, y, l: 1, up: null }); touchWorld(); gainXP(1);
    S.stats.decos = (S.stats.decos || 0) + 1;
    return true;
  }
  const dur = bldTime(t, 1);
  S.blds.push({ id: S.nextId++, t, x, y, l: 0, up: { s: now(), e: now() + dur, xp: 10 } });
  touchWorld();
  toast(`👷 Obra iniciada: ${BUILDINGS[t].n}`);
  return true;
}
function bldMaxLv(b) { return b.t === 'centro' ? 1 + Math.floor(S.level / 2) : cLv() + 1; }
function upgradeBlock(b) {
  if (b.up) return 'Já está em obra';
  if (b.t === 'coreto') return 'Cresce com o Projeto do Casal 💑';
  if (b.l + 1 > bldMaxLv(b)) return b.t === 'centro' ? `Precisa do nível ${2 * b.l} de jogador` : 'Melhore o Centro da Vila primeiro';
  if (inConstruction().length >= builders()) return 'Construtores ocupados 👷';
  if (!has(bldCost(b.t, b.l + 1))) return 'Recursos insuficientes';
  return null;
}
function upgrade(b) {
  const why = upgradeBlock(b);
  if (why) { toast(why, 'bad'); return; }
  const c = bldCost(b.t, b.l + 1);
  pay(c);
  const xp = Math.round(Object.values(c).reduce((a, v) => a + v, 0) / 12) + 5;
  b.up = { s: now(), e: now() + bldTime(b.t, b.l + 1), xp };
  toast(`👷 Melhorando ${BUILDINGS[b.t].n}`);
}
// árvores também podem mudar de lugar (dentro das suas terras)
const NODE_MOVE = {
  arvore: { e: '🌳', b: 'Mover árvore', ok: '🌳 Árvore replantada ✅' },
  arbusto: { e: '🫐', b: 'Mover arbusto', ok: '🫐 Arbusto replantado ✅' },
  pedra: { e: '🪨', b: 'Mover rochas', ok: '🪨 Rochas no lugar novo ✅' },
  ferro: { e: '⛏️', b: 'Mover veio de ferro', ok: '⛏️ Veio de ferro no lugar novo ✅' },
  ouro: { e: '✨', b: 'Mover veio de ouro', ok: '✨ Veio de ouro no lugar novo ✅' },
};
function nodeMoveBlock(n, x, y) {
  if (!inTerritory(x, y, 1, 1)) return 'Fora das suas terras';
  if (x === n.x && y === n.y) return null;
  const v = occGrid()[y * MAP + x];
  if (v === -1) return 'Já tem uma árvore ou pedra aqui';
  if (v) return 'Tem construção no caminho';
  return null;
}
function moveNode(n, x, y) {
  const why = nodeMoveBlock(n, x, y);
  if (why) { toast(why, 'bad'); return false; }
  if (n.sx == null) { n.sx = n.x; n.sy = n.y; } // guarda o jeitinho de onde nasceu
  n.x = x; n.y = y; touchWorld();
  toast((NODE_MOVE[n.t] || NODE_MOVE.arvore).ok);
  return true;
}
function removeDeco(b) {
  if (!b || !isDeco(b.t)) return;
  const c = bldCost(b.t, 1), back = {};
  for (const k in c) back[k] = Math.floor(c[k] / 2);
  S.blds.splice(S.blds.indexOf(b), 1); grant(back); touchWorld();
  toast(`Guardado! Voltou ${rewardText(back) || 'nada'}`);
}
// cores, aparência e lado das construções (não custa nada)
function setCust(b, k, v) {
  if (!b || !custOk(b.t)) return;
  if (k === 'reset') { delete b.cr; delete b.cw; delete b.vt; delete b.fl; }
  else if (k === 'fl') { if (b.fl) delete b.fl; else b.fl = 1; }
  else if (v == null || v < 0) delete b[k]; else b[k] = v;
  if (b.vt != null && b.vt >= tierOf(b.l)) delete b.vt;
  touchWorld();
}
function moveBld(b, x, y) {
  const why = placeBlock(b.t, x, y, b.id);
  if (why) { toast(why, 'bad'); return false; }
  b.x = x; b.y = y; touchWorld();
  toast('Construção movida ✅');
  return true;
}
function completeTimers() {
  const t = now(), done = [];
  S.blds.forEach(b => {
    if (b.up && b.up.e <= t) {
      b.l++; gainXP(b.up.xp); b.up = null;
      S.stats.builds++; done.push(b);
    }
  });
  if (done.length) {
    done.forEach(b => toast(`✅ ${BUILDINGS[b.t].e} ${BUILDINGS[b.t].n} ${b.l === 1 ? 'construído(a)!' : 'nível ' + b.l + '!'}`, 'good'));
    refreshOrders();
  }
  while (S.trainQ.length && S.trainQ[0].e <= t) {
    S.trainQ.shift();
    S.pop++; S.stats.trained++;
    const name = VNAMES[(S.pop - 1) % VNAMES.length] + (S.pop > VNAMES.length ? ' ' + Math.ceil(S.pop / VNAMES.length) : '');
    S.names.push(name);
    if (typeof onVillagerBorn === 'function') onVillagerBorn(S.pop - 1);
    toast(`👶 ${name} chegou à vila!`, 'good');
    gainXP(5);
  }
  if (S.research && S.research.e <= t) {
    const k = S.research.k;
    S.tech[k] = techLv(k) + 1; S.research = null;
    gainXP(20 * S.tech[k]);
    toast(`⚒️ ${TECHS[k].n} nível ${S.tech[k]}!`, 'good');
  }
  S.nodes.forEach(n => { if (n.a <= 0 && n.r && n.r <= t) { n.a = NODES[n.t].a; n.r = 0; } });
  return done;
}
function trainVillager() {
  if (S.pop + S.trainQ.length >= popCap()) { toast('Sem espaço: construa ou melhore Casas 🏠', 'bad'); return; }
  if (S.trainQ.length >= 5) { toast('Fila de treino cheia', 'bad'); return; }
  const c = trainCost();
  if (!has(c)) { toast('Comida insuficiente 🍖', 'bad'); return; }
  pay(c);
  const start = Math.max(now(), S.trainQ.length ? S.trainQ[S.trainQ.length - 1].e : 0);
  S.trainQ.push({ s: start, e: start + trainTime() });
  toast('👶 Aldeão em treinamento');
}
function startResearch(k) {
  if (S.research) { toast('Já tem uma pesquisa em andamento', 'bad'); return; }
  const fe = maxLvType('ferraria');
  if (!fe) return;
  if (techLv(k) >= fe * 2) { toast('Melhore a Ferraria para pesquisar mais', 'bad'); return; }
  const c = techCost(k);
  if (!has(c)) { toast('Recursos insuficientes', 'bad'); return; }
  pay(c);
  S.research = { k, s: now(), e: now() + techTime(k) };
  toast(`⚒️ Pesquisando ${TECHS[k].n}`);
}
function expand() {
  if (S.R >= MAX_R) { toast('Você já tem todo o vale! 🏞️'); return; }
  if (S.level < expandLevel()) { toast(`Precisa do nível ${expandLevel()}`, 'bad'); return; }
  const c = expandCost();
  if (!has(c)) { toast('Recursos insuficientes', 'bad'); return; }
  pay(c);
  S.R = Math.min(MAX_R, S.R + EXP_STEP);
  gainXP(50 * expandK());
  touchWorld();
  toast('🗺️ Novas terras conquistadas!', 'good');
}
function setJob(k, d) {
  if (d > 0 && idleCount() < 1) { toast('Nenhum aldeão livre. Treine mais no Centro da Vila', 'bad'); return; }
  if (d < 0 && S.jobs[k] < 1) return;
  S.jobs[k] += d;
  if (typeof syncJobs === 'function') syncJobs();
}
function useAmp(kind, key) {
  if (S.boost.amp < 1) { toast('Sem ampulhetas ⏳', 'bad'); return; }
  const shift = o => { o.s -= AMP_MS; o.e -= AMP_MS; };
  if (kind === 'bld') { const b = bldById(+key); if (!b || !b.up) return; shift(b.up); }
  else if (kind === 'train') { if (!S.trainQ.length) return; S.trainQ.forEach(shift); }
  else if (kind === 'research') { if (!S.research) return; shift(S.research); }
  else return;
  S.boost.amp--;
  toast('⏳ −30 minutos!');
  completeTimers();
}
function useFesta() {
  if (S.boost.festa < 1) { toast('Sem festas 🎉', 'bad'); return; }
  S.boost.festa--;
  S.feastEnd = Math.max(now(), S.feastEnd) + FEAST_MS;
  toast('🎉 Festa na vila! Todos 2× mais rápidos', 'good');
}
function buyBoost(k) {
  const c = k === 'amp' ? { ouro: ampPrice() } : festaPrice();
  if (shopLeft(k) <= 0) { toast('A lojinha esgotou isso por hoje. Volte amanhã! 🌙', 'bad'); return; }
  if (!has(c)) { toast('Recursos insuficientes', 'bad'); return; }
  if (!S.shop || S.shop.day !== dayStr()) S.shop = { day: dayStr(), amp: 0, festa: 0 };
  pay(c); S.boost[k]++; S.shop[k]++;
  toast(k === 'amp' ? '+1 ⏳' : '+1 🎉');
}
const TRADE_LOT = 100;
const ORDER_WAIT = 10 * MIN;
const BUY_LIMIT = 10; // lotes comprados por dia no mercado
const buyLeft = () => BUY_LIMIT - ((S.shop && S.shop.day === dayStr() && S.shop.buy) || 0);
const sellPrice = k => Math.round(RES[k].val * TRADE_LOT * (1 + 0.05 * (maxLvType('mercado') - 1)));
const buyPrice = k => Math.round(RES[k].val * TRADE_LOT * 2.5);
function trade(k, dir) {
  if (dir === 'sell') {
    if (S.res[k] < TRADE_LOT) { toast('Precisa de 100 para vender', 'bad'); return; }
    S.res[k] -= TRADE_LOT; S.res.ouro += sellPrice(k);
    toast(`Vendeu 100 ${RES[k].e} por ${sellPrice(k)} 🪙`);
  } else {
    if (buyLeft() <= 0) { toast('O mercado não tem mais estoque hoje. Volte amanhã! 🌙', 'bad'); return; }
    if (S.res.ouro < buyPrice(k)) { toast('Ouro insuficiente', 'bad'); return; }
    if (!S.shop || S.shop.day !== dayStr()) S.shop = { day: dayStr(), amp: 0, festa: 0 };
    S.shop.buy = (S.shop.buy || 0) + 1;
    S.res.ouro -= buyPrice(k); S.res[k] += TRADE_LOT;
    toast(`Comprou 100 ${RES[k].e}`);
  }
}

// ---------- pedidos ----------
function genOrder() {
  const pool = ['comida', 'madeira'];
  if (S.level >= 2) pool.push('pedra');
  if (S.level >= 3) pool.push('ferro');
  const n = Math.min(pool.length, rnd(1, S.level >= 4 ? 3 : 2));
  const items = {};
  let value = 0;
  [...pool].sort(() => Math.random() - 0.5).slice(0, n).forEach(k => {
    const q = Math.round((40 + S.level * 25) * (0.6 + Math.random() * 0.8) / 10) * 10;
    items[k] = q; value += q * RES[k].val;
  });
  const o = { who: pick(CUSTOMERS), items, ouro: Math.round(value * 0.45 * (1 + 0.005 * villageLevel())) + 5, xp: Math.round(value * 0.4) + 5 };
  const r = Math.random();
  if (r < 0.12) o.bonus = { amp: 1 }; else if (r < 0.18) o.bonus = { festa: 1 };
  return o;
}
function refreshOrders() {
  const n = orderSlots();
  while (S.orders.length < n) S.orders.push({ wait: now() + S.orders.length * 3000 });
  S.orders.forEach((o, i) => { if (o.wait && o.wait <= now()) S.orders[i] = genOrder(); });
}
function deliver(i) {
  const o = S.orders[i];
  if (!o || o.wait) return;
  if (!has(o.items)) { toast('Faltam recursos para este pedido', 'bad'); return; }
  pay(o.items);
  const r = { ouro: o.ouro, xp: o.xp, ...(o.bonus || {}) };
  grant(r);
  S.stats.orders++;
  S.orders[i] = { wait: now() + ORDER_WAIT };
  toast(`${o.who.split(' ')[0]} Obrigado! ${rewardText(r)}`, 'good');
}
function discard(i) { S.orders[i] = { wait: now() + 3 * MIN }; toast('Outro cliente logo aparece 🚶'); }

// ---------- diário, Caramelo, conquistas ----------
function dayStr(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function yesterdayStr() { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); }
const dailyAvail = () => S.daily.last !== dayStr();
const petReady = () => now() - S.pet.last >= PET_MS;
function claimDaily() {
  if (!dailyAvail()) return;
  S.daily.streak = S.daily.last === yesterdayStr() ? S.daily.streak + 1 : 1;
  S.daily.last = dayStr(); S.stats.days++;
  const base = DAILY[(S.daily.streak - 1) % 7], f = 1 + S.level * 0.15, r = {};
  for (const k in base) r[k] = RES[k] ? Math.round(base[k] * f) : base[k];
  grant(r);
  openModal('message', { t: `🎁 Dia ${S.daily.streak} seguido!`, m: `Você ganhou ${rewardText(r)}.<br><small>Volte amanhã para continuar a sequência.</small>` });
}
function petDog() {
  if (!petReady()) { toast('O Caramelo está tirando uma soneca 💤'); return; }
  S.pet.last = now(); S.stats.pets++;
  const roll = Math.random(), r = { xp: 5 + S.level * 2 };
  if (roll < 0.12) r.amp = 1;
  else if (roll < 0.2) r.festa = 1;
  else r[pick(['comida', 'madeira', 'pedra', 'ouro'])] = 20 + S.level * 15;
  grant(r);
  toast(`🐕 Au au! O Caramelo trouxe ${rewardText(r)}`, 'good');
}
const achTh = (a, k) => (k < ACH_TIERS.length ? ACH_TIERS[k] : Math.round(ACH_TIERS[ACH_TIERS.length - 1] * Math.pow(2.5, k - ACH_TIERS.length + 1))) * (ACH_SCALE[a.id] || 1);
const achReward = k => ({ ouro: Math.round(20 * Math.pow(k + 1, 1.5)), amp: 1 + Math.floor(k / 3) });
const achClaimable = a => (S.stats[a.id] || 0) >= achTh(a, S.ach[a.id] || 0);
function claimAch(id) {
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (!a || !achClaimable(a)) return;
  const k = S.ach[id] || 0;
  S.ach[id] = k + 1;
  const r = achReward(k);
  grant(r);
  toast(`🏆 ${a.n} ${k + 1}! ${rewardText(r)}`, 'good');
}

// ---------- tempo fora ----------
function offlineRate(k) {
  const base = k === 'comida' ? 0.33 : NODES[Object.keys(NODES).find(n => NODES[n].res === k)].rate;
  return base * gatherMult(k) * 0.35; // longe do jogo rende menos que jogando
}
function applyOffline(ms) {
  ms = Math.min(ms, OFFLINE_CAP);
  const sec = ms / 1000, gains = {};
  const feastLeft = Math.max(0, S.feastEnd - (now() - ms));
  for (const k of RES_KEYS) {
    const n = S.jobs[k]; if (!n) continue;
    let rate = offlineRate(k);
    if (feastOn()) rate /= 2;
    const boosted = Math.min(sec, feastLeft / 1000);
    gains[k] = Math.floor(n * rate * (sec + boosted));
  }
  gains.comida = (gains.comida || 0) + Math.floor((curralRate() * sec) / 60);
  gains.ouro = (gains.ouro || 0) + Math.floor((honeyRate() * sec) / 60);
  const got = {};
  for (const k in gains) { const g = addRes(k, gains[k]); if (g > 0) got[k] = g; }
  gainXP(Object.values(got).reduce((a, v) => a + v, 0) / 30);
  const eaten = offlineEat(sec);
  if (eaten && got.comida) got.comida = Math.max(0, got.comida - eaten);
  if (got.comida === 0) delete got.comida;
  return got;
}

// ---------- amigos ----------
function b64e(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = ''; bytes.forEach(b => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64d(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
}
function snapshot() {
  return {
    id: S.id, n: S.name, f: S.farm, a: S.avatar, l: S.level, seed: S.seed, R: S.R, pop: S.pop,
    b: S.blds.filter(b => b.l > 0).map(b => (b.cr != null || b.cw != null || b.fl || b.vt != null ? [b.t, b.x, b.y, b.l, [b.cr ?? -1, b.cw ?? -1, b.fl ? 1 : 0, b.vt ?? -1]] : [b.t, b.x, b.y, b.l])),
    st: { b: S.stats.builds, o: S.stats.orders }, lv: S.love, par: S.partner, t: now(),
    wk: { id: ensureWeek().id, t: ensureWeek().t, sc: weekScore() }, tr: S.trophies || 0, rl: (S.relics || []).length,
    m: S.note || undefined, ds: S.dates && S.dates.length ? S.dates : undefined, pt: S.pets.length ? S.pets.map(p => [p.k, p.c, p.n]) : undefined,
  };
}
const myCode = () => b64e(JSON.stringify(snapshot()));
const myLink = () => location.href.split('#')[0] + '#vila=' + myCode();
function parseCode(text) {
  text = (text || '').trim();
  const m = text.match(/vila=([A-Za-z0-9_-]+)/);
  if (m) text = m[1];
  try {
    const d = JSON.parse(b64d(text));
    if (d && d.id && d.n && Array.isArray(d.b) && Number.isFinite(+d.seed)) {
      // limpa o que veio de fora para não quebrar o jogo
      d.id = String(d.id).slice(0, 40); d.n = String(d.n).slice(0, 20); d.f = String(d.f || 'Vila').slice(0, 28); d.a = String(d.a || '🧑‍🌾').slice(0, 8);
      d.seed = +d.seed >>> 0; d.l = Math.max(1, Math.floor(+d.l || 1)); d.pop = clamp(Math.floor(+d.pop || 4), 1, 300);
      d.R = clamp(Math.floor(+d.R || START_R), START_R, MAX_R); d.lv = Math.max(0, +d.lv || 0); d.t = +d.t || now();
      d.wk = d.wk && typeof d.wk.id === 'string' ? { id: d.wk.id.slice(0, 10), t: String(d.wk.t || ''), sc: Math.max(0, +d.wk.sc || 0) } : null;
      d.tr = Math.max(0, Math.floor(+d.tr || 0)); d.rl = clamp(Math.floor(+d.rl || 0), 0, 99);
      d.m = d.m && typeof d.m.m === 'string' ? { m: d.m.m.slice(0, 140), t: +d.m.t || 0 } : null;
      d.ds = cleanDates(d.ds);
      d.pt = Array.isArray(d.pt) ? d.pt.filter(p => Array.isArray(p) && PET_KINDS[p[0]] && /^#[0-9a-f]{6}$/i.test(p[1])).slice(0, 10).map(p => [p[0], p[1], String(p[2] || '').slice(0, 16)]) : [];
      d.b = d.b.filter(b => Array.isArray(b) && BUILDINGS[b[0]] && [1, 2, 3].every(i => Number.isFinite(+b[i])))
        .map(b => { const o = [b[0], clamp(Math.floor(+b[1]), 0, MAP - 4), clamp(Math.floor(+b[2]), 0, MAP - 4), clamp(Math.floor(+b[3]), 1, 999)]; if (Array.isArray(b[4])) o.push(b[4].slice(0, 4).map(v => Math.floor(+v || 0))); return o; }).slice(0, 1500);
      return d;
    }
  } catch (e) { /* inválido */ }
  return null;
}
function addFriend(d) {
  if (!d) { toast('Código inválido 😕', 'bad'); return false; }
  if (d.id === S.id) { toast('Esse é o código da sua própria vila 😄'); return false; }
  const prev = S.friends[d.id];
  S.friends[d.id] = { d, added: prev ? prev.added : now(), gift: prev ? prev.gift : null };
  checkNote(d);
  toast(prev ? `Vila de ${esc(d.n)} atualizada!` : `${esc(d.n)} agora é seu amigo(a)! 💛`, 'good');
  return true;
}
function friendGift(id) {
  const f = S.friends[id];
  if (!f || f.gift === dayStr()) return;
  f.gift = dayStr();
  const r = { comida: 30 + S.level * 10, madeira: 30 + S.level * 10, xp: 10 };
  grant(r);
  toast(`💛 Você ajudou ${esc(f.d.n)} e ganhou ${rewardText(r)}`, 'good');
}

// ---------- backup ----------
const exportText = () => b64e(JSON.stringify(S));
function importText(text) {
  text = (text || '').trim();
  let s = null;
  try { s = JSON.parse(text); } catch (e) { try { s = JSON.parse(b64d(text)); } catch (e2) { s = null; } }
  if (!s || !s.blds || !s.res) { toast('Backup inválido 😕', 'bad'); return false; }
  noSave = false; S = migrate(s); save();
  location.replace(location.pathname + location.search);
  return true;
}
