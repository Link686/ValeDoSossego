// Vale do Sossego — simulação: aldeões, animais, cachorro e partículas
'use strict';

// Mundo que está sendo mostrado (o seu ou o de um amigo)
const W = { own: true, src: null, nodes: [], blds: [], vill: [], animals: {}, dog: null, parts: [], floats: [], clouds: [], visitors: [], cats: [] };
const wR = () => ((W.own ? S : W.src) || { R: START_R }).R;
const wCentro = () => W.blds.find(b => b.t === 'centro') || { x: C0 - 1, y: C0 - 1, l: 1 };

function setOwnWorld() {
  W.own = true; W.src = S; W.nodes = S.nodes; W.blds = S.blds;
  resetEntities(S.pop, S.names);
  syncJobs();
}
function setFriendWorld(d) {
  W.own = false; W.src = d;
  W.blds = d.b.filter(b => BUILDINGS[b[0]]).map(([t, x, y, l, c], i) => {
    const b = { id: i + 1, t, x, y, l, up: null };
    if (Array.isArray(c)) { if (c[0] >= 0 && c[0] < ROOF_OPTS.length) b.cr = c[0]; if (c[1] >= 0 && c[1] < WALL_OPTS.length) b.cw = c[1]; if (c[2]) b.fl = 1; if (c[3] >= 0 && c[3] < 4) b.vt = c[3]; }
    return b;
  });
  W.nodes = genNodes(d.seed, START_BLDS);
  resetEntities(Math.min(d.pop || 4, 60), null);
}
function resetEntities(pop, names) {
  W.vill = []; W.animals = {}; W.parts = []; W.floats = []; W.visitors = [];
  W.cats = W.own && S ? S.cats.map((_, i) => newCat(i)) : [];
  for (let i = 0; i < pop; i++) W.vill.push(newVillager(i, names ? names[i] : VNAMES[i % VNAMES.length]));
  const c = wCentro();
  W.dog = { x: c.x + 1.5, y: c.y + 3.6, tx: 0, ty: 0, wait: 1, phase: 0, dir: 1, moving: false };
  W.clouds = [];
  for (let i = 0; i < 5; i++) W.clouds.push({ x: Math.random() * MAP, y: Math.random() * MAP, s: 3 + Math.random() * 4, v: 0.15 + Math.random() * 0.2 });
  initVida();
}
const SKINS = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
const HAIRS = ['#3b2314', '#6b4423', '#d9a441', '#1f1f1f', '#a0522d'];
function newVillager(i, name) {
  const c = wCentro();
  return {
    i, name: name || 'Aldeão', job: null, site: null, node: null, farm: null,
    x: c.x + 1.5 + (Math.random() - 0.5) * 2, y: c.y + 3.4 + Math.random() * 0.8,
    tx: null, ty: null, wait: Math.random() * 2, carry: 0, carryT: null,
    phase: Math.random() * 6, dir: 1, moving: false, act: null, retry: 0,
    skin: SKINS[i % SKINS.length], hair: HAIRS[(i * 3) % HAIRS.length], girl: i % 2 === 1,
  };
}
function onVillagerBorn(i) {
  if (!W.own) return;
  W.vill.push(newVillager(i, S.names[i]));
  syncJobs();
}
function syncJobs() {
  if (!W.own) return;
  const want = { ...S.jobs };
  W.vill.forEach(v => {
    if (v.job && isKid(v.i)) { v.job = null; v.node = null; v.farm = null; } // criança não trabalha
    if (v.job) { if (want[v.job] > 0) want[v.job]--; else { v.job = null; v.node = null; v.farm = null; } }
  });
  W.vill.forEach(v => {
    if (!v.job && !isKid(v.i)) { const k = RES_KEYS.find(k => want[k] > 0); if (k) { v.job = k; want[k]--; v.node = null; v.farm = null; } }
  });
  // quem está em expedição some do mapa até voltar
  let away = expAway();
  W.vill.forEach(v => {
    const was = v.away;
    v.away = !v.job && away > 0 ? (away--, true) : false;
    if (v.away) { v.site = null; v.carry = 0; }
    if (was && !v.away) { const c = wCentro(); v.x = c.x + 1.5; v.y = c.y + 3.6; v.tx = null; }
  });
}
function assignBuilders() {
  if (!W.own) return;
  const sites = W.blds.filter(b => b.up);
  W.vill.forEach(v => { if (v.site && !sites.some(b => b.id === v.site)) v.site = null; });
  for (const b of sites) {
    if (W.vill.some(v => v.site === b.id)) continue;
    let v = W.vill.find(v => !v.job && !v.site && !v.away);
    if (!v) {
      const counts = {};
      W.vill.forEach(x => { if (x.job && !x.site) counts[x.job] = (counts[x.job] || 0) + 1; });
      const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
      v = W.vill.find(x => x.job === top && !x.site);
    }
    if (v) { v.site = b.id; v.node = null; }
  }
}

// ---------- movimento ----------
function moveTo(e, tx, ty, sp, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d < 0.08) { e.moving = false; return true; }
  const step = Math.min(d, sp * dt);
  e.x += (dx / d) * step; e.y += (dy / d) * step;
  e.phase += dt * 11; e.moving = true;
  if (Math.abs(dx) > 0.02) e.dir = dx > 0 ? 1 : -1;
  return false;
}
function approachBld(v, b) {
  const D = BUILDINGS[b.t];
  let x = clamp(v.x, b.x - 0.3, b.x + D.w + 0.3), y = clamp(v.y, b.y - 0.3, b.y + D.h + 0.3);
  if (x > b.x && x < b.x + D.w && y > b.y && y < b.y + D.h) y = b.y + D.h + 0.3;
  return { x, y };
}
const inWorldTerritory = (x, y) => x >= C0 - wR() && y >= C0 - wR() && x < C0 + wR() && y < C0 + wR();

function wander(e, dt, sp, radius = 4.5) {
  if (e.wait > 0) { e.wait -= dt; e.moving = false; return; }
  if (e.tx === null) {
    const c = wCentro();
    e.tx = c.x + 1.5 + (Math.random() - 0.5) * radius * 2;
    e.ty = c.y + 1.5 + (Math.random() - 0.5) * radius * 2;
  }
  if (moveTo(e, e.tx, e.ty, sp * 0.6, dt)) { e.tx = null; e.wait = 1 + Math.random() * 4; }
}
function findTarget(v) {
  let best = null, bd = 1e9;
  for (const n of W.nodes) {
    if (n.a <= 0 || NODES[n.t].res !== v.job || !inWorldTerritory(n.x, n.y)) continue;
    const d = Math.hypot(n.x + 0.5 - v.x, n.y + 0.5 - v.y);
    if (d < bd) { bd = d; best = { node: n }; }
  }
  if (v.job === 'comida') {
    for (const b of W.blds) {
      if (b.t !== 'fazenda' || b.l < 1) continue;
      const used = W.vill.filter(x => x !== v && x.farm === b.id).length;
      if (used >= farmSlots(b)) continue;
      const d = Math.hypot(b.x + 1.5 - v.x, b.y + 1.5 - v.y) * 0.8; // prefere plantações
      if (d < bd) { bd = d; best = { farm: b }; }
    }
  }
  if (!best) return false;
  if (best.node) {
    const n = best.node, ang = Math.atan2(v.y - (n.y + 0.5), v.x - (n.x + 0.5));
    v.node = n; v.farm = null;
    v.tx = n.x + 0.5 + Math.cos(ang) * 0.65; v.ty = n.y + 0.5 + Math.sin(ang) * 0.65;
  } else {
    const b = best.farm;
    v.farm = b.id; v.node = null;
    v.tx = b.x + 0.5 + Math.random() * 2; v.ty = b.y + 0.8 + Math.random() * 1.9;
  }
  return true;
}
function dropFor(k) {
  return W.blds.filter(b => b.l > 0 && BUILDINGS[b.t].drop && BUILDINGS[b.t].drop.includes(k));
}
function goDrop(v, dt, sp) {
  if (!v.dropB || !W.blds.includes(v.dropB) || v.dropB.l < 1) {
    let best = null, bd = 1e9;
    for (const b of dropFor(v.carryT)) {
      const D = BUILDINGS[b.t], d = Math.hypot(b.x + D.w / 2 - v.x, b.y + D.h / 2 - v.y);
      if (d < bd) { bd = d; best = b; }
    }
    if (!best) return;
    v.dropB = best;
    const p = approachBld(v, best); v.dx = p.x; v.dy = p.y;
  }
  if (moveTo(v, v.dx, v.dy, sp, dt)) {
    const n = Math.floor(v.carry);
    if (W.own && n > 0) {
      const got = addRes(v.carryT, n);
      gainXP(n / 30);
      const D = BUILDINGS[v.dropB.t];
      addFloat(v.dropB.x + D.w / 2, v.dropB.y - 0.2, got > 0 ? `+${got} ${RES[v.carryT].e}` : `${RES[v.carryT].e} cheio!`);
    }
    v.carry = 0; v.carryT = null; v.dropB = null;
  }
}

function updVillager(v, dt, t) {
  v.act = null;
  if (v.away) return;
  const sp = walkSpeed();
  if (v.site) {
    const b = W.blds.find(b => b.id === v.site);
    if (!b || !b.up) v.site = null;
    else {
      if (!v.sitePt) { const p = approachBld(v, b); v.sitePt = p; }
      if (moveTo(v, v.sitePt.x, v.sitePt.y, sp, dt)) {
        v.act = 'build';
        const D = BUILDINGS[b.t];
        v.dir = b.x + D.w / 2 > v.x ? 1 : -1;
        if (Math.random() < dt * 3) addPart('dust', v.x + v.dir * 0.3, v.y - 0.2);
      }
      return;
    }
  }
  v.sitePt = null;
  if (!W.own || !v.job) {
    if (W.own && v.carry > 0) { goDrop(v, dt, sp); return; }
    wander(v, dt, sp);
    return;
  }
  if (v.carryT && v.carryT !== v.job && v.carry > 0) { goDrop(v, dt, sp); return; }
  if (v.carry >= carryCap()) { goDrop(v, dt, sp); return; }
  const nodeOk = v.node && v.node.a > 0 && inWorldTerritory(v.node.x, v.node.y);
  const farmB = v.farm ? W.blds.find(b => b.id === v.farm && b.l > 0) : null;
  if (!nodeOk && !farmB) {
    v.node = null; v.farm = null;
    v.retry -= dt;
    if (v.retry > 0 || !findTarget(v)) {
      if (v.retry <= 0) v.retry = 3;
      if (v.carry > 0) goDrop(v, dt, sp); else wander(v, dt, sp, 3);
      return;
    }
  }
  if (moveTo(v, v.tx, v.ty, sp, dt)) {
    v.act = 'gather';
    if (v.node) {
      const n = v.node, D = NODES[n.t];
      v.dir = n.x + 0.5 > v.x ? 1 : -1;
      const take = Math.min(n.a, D.rate * gatherMult(v.job) * dt);
      n.a -= take; v.carry += take; v.carryT = v.job;
      if (n.t === 'arvore' && Math.random() < dt * 2) addPart('leaf', n.x + 0.5, n.y - 0.2);
      if ((n.t === 'pedra' || n.t === 'ferro' || n.t === 'ouro') && Math.random() < dt * 2.5) addPart('chip', n.x + 0.5, n.y + 0.3, n.t);
      if (n.a <= 0) { n.a = 0; n.r = now() + D.regrow * 1000; v.node = null; maybeChest(n); }
    } else {
      v.carry += FARM_RATE * gatherMult('comida') * dt; v.carryT = 'comida';
      if (Math.random() < dt * 0.4) { v.tx = clamp(v.tx + (Math.random() - 0.5), farmB.x + 0.4, farmB.x + 2.6); }
    }
  }
}

// ---------- animais, cachorro, partículas ----------
const ANIMAL_KINDS = ['ovelha', 'vaca', 'galinha', 'ovelha', 'galinha', 'vaca', 'ovelha', 'galinha'];
function updAnimals(dt) {
  for (const b of W.blds) {
    if (b.t !== 'curral' || b.l < 1) continue;
    const n = Math.min(2 + b.l, 8);
    let list = W.animals[b.id];
    if (!list) list = W.animals[b.id] = [];
    while (list.length < n) list.push({ kind: ANIMAL_KINDS[list.length], x: b.x + 1 + Math.random(), y: b.y + 1 + Math.random() * 0.5, tx: null, ty: null, wait: Math.random() * 3, phase: 0, dir: 1 });
    for (const a of list) {
      if (a.wait > 0) { a.wait -= dt; a.moving = false; continue; }
      if (a.tx === null) { a.tx = b.x + 0.45 + Math.random() * 2.1; a.ty = b.y + 0.9 + Math.random() * 0.8; }
      if (moveTo(a, a.tx, a.ty, a.kind === 'galinha' ? 0.8 : 0.35, dt)) { a.tx = null; a.wait = 1 + Math.random() * 5; }
    }
  }
}
function updDog(dt) {
  const d = W.dog;
  if (!d) return;
  wander(d, dt, 2.4, 7);
}
function addPart(kind, x, y, sub) {
  if (W.parts.length > 320) return;
  const p = { kind, x, y, vx: 0, vy: 0, life: 0, max: 1, sub };
  if (kind === 'smoke') { p.vx = 0.15 + Math.random() * 0.1; p.vy = -0.5; p.max = 2.6; }
  else if (kind === 'dust') { p.vx = (Math.random() - 0.5) * 0.8; p.vy = -0.4 - Math.random() * 0.3; p.max = 0.7; }
  else if (kind === 'leaf') { p.vx = (Math.random() - 0.5) * 1; p.vy = 0.3; p.max = 1.4; }
  else if (kind === 'chip') { p.vx = (Math.random() - 0.5) * 2; p.vy = -1.6; p.max = 0.6; }
  else if (kind === 'snow') { p.vx = 0.2 + Math.random() * 0.2; p.vy = 0.7 + Math.random() * 0.3; p.max = 5; }
  else if (kind === 'fall' || kind === 'petal') { p.vx = 0.4 + Math.random() * 0.3; p.vy = 0.6; p.max = 5; p.rot = Math.random() * 6; }
  else if (kind === 'heart') { p.vx = (Math.random() - 0.5) * 0.3; p.vy = -0.5; p.max = 2.5; }
  else if (kind === 'note') { p.vx = (Math.random() - 0.5) * 0.6; p.vy = -0.6; p.max = 1.8; p.sub = pick(['♪', '♫', '♬']); }
  else if (kind === 'sparkle') { p.vx = (Math.random() - 0.5) * 1.2; p.vy = -0.8 - Math.random(); p.max = 1; }
  else if (kind === 'confetti') { p.vx = (Math.random() - 0.5) * 4; p.vy = -2.5 - Math.random() * 2; p.max = 2; p.sub = pick(['#e8463c', '#f2a93b', '#6fb85c', '#3d8fd6', '#b28cff', '#ff8fb1']); p.rot = Math.random() * 6; }
  else if (kind === 'spark') { p.vx = (Math.random() - 0.5) * 1.5; p.vy = -1.2 - Math.random(); p.max = 0.5; }
  W.parts.push(p);
}
function addFloat(x, y, text) { W.floats.push({ x, y, text, life: 0 }); }
function updParts(dt) {
  W.parts = W.parts.filter(p => {
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'chip' || p.kind === 'spark' || p.kind === 'confetti') p.vy += 4 * dt;
    if (p.kind === 'confetti') { p.vx *= 0.98; if (p.vy > 0.6) p.vy = 0.6; }
    return p.life < p.max;
  });
  W.floats = W.floats.filter(f => { f.life += dt; f.y -= dt * 0.6; return f.life < 1.6; });
  for (const c of W.clouds) { c.x += c.v * dt * (weatherNow().k === 'vento' ? 4 : 1); if (c.x > MAP + 8) { c.x = -8; c.y = Math.random() * MAP; } }
}
function emitAmbient(dt) {
  for (const b of W.blds) {
    if (b.l < 1) continue;
    const D = BUILDINGS[b.t], tier = tierOf(b.l);
    if ((b.t === 'casa' && tier >= 1) || b.t === 'centro') {
      if (Math.random() < dt * 0.9) addPart('smoke', b.x + D.w * 0.72, b.y - 0.35 - tier * 0.12);
    } else if (b.t === 'padaria') {
      if (Math.random() < dt * 1.1) addPart('smoke', b.x + D.w * 0.3, b.y - 0.4);
    } else if (b.t === 'ferraria') {
      if (Math.random() < dt * 1.5) addPart('smoke', b.x + D.w * 0.75, b.y - 0.6);
      if (Math.random() < dt * 2) addPart('spark', b.x + 0.6, b.y + D.h - 0.2);
    }
  }
}
const tierOf = L => (L >= 10 ? 3 : L >= 6 ? 2 : L >= 3 ? 1 : 0);

function simStep(dt, t) {
  for (const v of W.vill) updVillager(v, dt, t);
  updAnimals(dt);
  updDog(dt);
  updVisitors(dt);
  updCats(dt);
  emitSeason(dt);
  emitAmbient(dt);
  vidaStep(dt);
  updParts(dt);
}
