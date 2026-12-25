// Vale do Sossego — regiões novas ao expandir: praia, montanha, pântano e bosque fundo
'use strict';

// ---------- coisas novas no estado (servem para todos os arquivos novos) ----------
const EXTRA_STATE = {};
{
  const _newState = newState;
  newState = function (...a) {
    const s = _newState(...a);
    for (const k in EXTRA_STATE) s[k] = JSON.parse(JSON.stringify(EXTRA_STATE[k]));
    return s;
  };
}
EXTRA_STATE.biomeV = 1;
EXTRA_STATE.regions = null;

// ---------- onde fica cada região ----------
const BIOMES = {
  praia:    { n: 'Praia', e: '🏖️', dir: 'a leste', d: 'Areia, coqueiros, conchinhas (🪙 ouro) e o mar' },
  montanha: { n: 'Montanha', e: '⛰️', dir: 'ao norte', d: 'Muita pedra, ferro, ouro e pinheiros com neve no topo' },
  pantano:  { n: 'Pântano', e: '🐸', dir: 'ao sul', d: 'Poças, sapinhos e cogumelos (🍖 comida)' },
  bosque:   { n: 'Bosque fundo', e: '🌲', dir: 'a oeste', d: 'Floresta bem fechada: madeira que não acaba mais' },
};
const BIO_R = 17;
function biomeInfo(x, y) { // x, y em quadradinhos (pode ter fração)
  const dx = x - C0, dy = y - C0, q = (vn01(x * 0.9 + 50, y * 0.9) - 0.5) * 6, j = (vn01(x * 2.1, y * 2.1 + 30) - 0.5) * 5;
  const ax = dx + q, ay = dy - q;
  let k;
  if (ax >= Math.abs(ay)) k = 'praia'; else if (-ay >= Math.abs(ax)) k = 'montanha'; else if (ay >= Math.abs(ax)) k = 'pantano'; else k = 'bosque';
  const d = k === 'praia' ? dx : k === 'montanha' ? -dy : k === 'pantano' ? dy : -dx;
  const s = clamp((d - BIO_R - j) / 3, 0, 1);
  return { k, s, d, sea: k === 'praia' && d > 42 + j * 0.4 };
}
const BIO_CACHE = new Map();
function biomeAt(x, y) { // região de um quadradinho inteiro (ou null)
  const key = x * 1000 + y;
  let v = BIO_CACHE.get(key);
  if (v === undefined) { const I = biomeInfo(x + 0.5, y + 0.5); v = I.sea ? 'mar' : I.s > 0.5 ? I.k : null; BIO_CACHE.set(key, v); }
  return v;
}
const isSea = (x, y) => biomeAt(x, y) === 'mar';

// ---------- chão (modo detalhado) ----------
const BIO_HD = {
  praia: { c: '#e6d3a0', a: 1 }, montanha: { c: '#a29c90', a: 0.85 }, pantano: { c: '#5d6c3a', a: 0.78 }, bosque: { c: '#2f5a2a', a: 0.32 },
};
function bioPaintHD(c2, cx, cy, season) {
  const g = c2.getContext('2d'), tx0 = cx * 8, ty0 = cy * 8, winter = season === 'inverno';
  const tiles = [];
  for (let ty = ty0 - 1; ty <= ty0 + 8; ty++) for (let tx = tx0 - 1; tx <= tx0 + 8; tx++) { const I = biomeInfo(tx + 0.5, ty + 0.5); if (I.s > 0) tiles.push([tx, ty, I]); }
  if (!tiles.length) return;
  for (const [tx, ty, I] of tiles) {
    const B = BIO_HD[I.k], x = (tx - tx0 + 0.5) * TS, y = (ty - ty0 + 0.5) * TS;
    let col = B.c;
    if (I.k === 'montanha' && (I.d > 33 || winter)) col = '#eef3f8';
    if (I.k === 'pantano' && winter) col = '#6f7a5a';
    g.globalAlpha = B.a * I.s; g.fillStyle = col;
    g.beginPath(); g.arc(x, y, TS * 0.82, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  for (const [tx, ty, I] of tiles) {
    if (I.s < 0.6 || tx < tx0 || ty < ty0 || tx >= tx0 + 8 || ty >= ty0 + 8) continue;
    const x = (tx - tx0) * TS, y = (ty - ty0) * TS, h = k => hash2(tx, ty, 800 + k);
    if (I.sea) {
      g.fillStyle = '#3d8cc6'; g.fillRect(x - 1, y - 1, TS + 2, TS + 2);
      g.fillStyle = '#5aa8da'; g.fillRect(x + h(1) * 20, y + h(2) * 26, 8, 2);
      if (!biomeInfo(tx - 0.5, ty + 0.5).sea) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + 2, y + 4 + i * 8, 3, 4, 0, 0, 7); g.fill(); } }
      continue;
    }
    if (I.k === 'praia') {
      for (let i = 0; i < 3; i++) { g.fillStyle = h(i) > 0.5 ? '#f6ecd4' : '#cdb57e'; g.fillRect(x + h(i + 3) * 28, y + h(i + 6) * 28, 2, 1.5); }
      if (h(9) > 0.85) { g.fillStyle = '#f2a0a8'; g.beginPath(); g.arc(x + 16, y + 16, 2, 0, 7); g.fill(); }
    } else if (I.k === 'montanha') {
      for (let i = 0; i < 3; i++) { const r = 1.5 + h(i) * 3; g.fillStyle = '#7f796f'; g.beginPath(); g.ellipse(x + h(i + 3) * 28, y + h(i + 6) * 28 + 1, r, r * 0.7, 0, 0, 7); g.fill(); g.fillStyle = (I.d > 33 || winter) ? '#ffffff' : '#bdb6a8'; g.beginPath(); g.ellipse(x + h(i + 3) * 28 - 0.5, y + h(i + 6) * 28, r * 0.7, r * 0.45, 0, 0, 7); g.fill(); }
    } else if (I.k === 'pantano') {
      if (h(1) > 0.62) { const px = x + 6 + h(2) * 16, py = y + 8 + h(3) * 14; g.fillStyle = winter ? '#cfe0ea' : '#46665c'; g.beginPath(); g.ellipse(px, py, 9, 5, 0, 0, 7); g.fill(); g.fillStyle = winter ? '#eef6fb' : '#5f8a7c'; g.beginPath(); g.ellipse(px - 1, py - 1, 6, 3, 0, 0, 7); g.fill(); if (!winter && h(4) > 0.5) { g.fillStyle = '#5fae4a'; g.beginPath(); g.ellipse(px + 3, py + 1, 2.5, 1.6, 0, 0, 7); g.fill(); } }
      for (let i = 0; i < 3; i++) { g.strokeStyle = '#3f5a2a'; g.lineWidth = 1; const rx = x + h(i + 5) * 28, ry = y + h(i + 8) * 28; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 1, ry - 5); g.moveTo(rx + 2, ry); g.lineTo(rx + 3, ry - 4); g.stroke(); }
    } else if (I.k === 'bosque') {
      if (h(1) > 0.7) { g.fillStyle = '#6a4a2a'; g.fillRect(x + h(2) * 24, y + h(3) * 26, 5, 1.5); }
    }
  }
}
{
  const _hdChunk = hdChunk;
  hdChunk = function (cx, cy, season) { const c2 = _hdChunk(cx, cy, season); try { bioPaintHD(c2, cx, cy, season); } catch (e) { /* chão sem região */ } return c2; };
}

// ---------- chão (pixel art) ----------
const BIO_PX = {
  praia: ['#c9b27a', '#dcc68e', '#ead7a4', '#f4e6be'],
  montanha: ['#77716a', '#8c867c', '#a29b8f', '#b6afa2'],
  neve: ['#c8d4e4', '#dde6f0', '#eef3f8', '#ffffff'],
  pantano: ['#3e4a28', '#4c5a30', '#5a6a38', '#6a7a44'],
  poca: ['#36524e', '#44625c', '#557a70'],
  mar: ['#22588a', '#2f6fa6', '#3480b4', '#5cb0da'],
};
function bioPaintPx(cv2, cx, cy, season) {
  const N = CHK, X0 = cx * N, Y0 = cy * N, g = cv2.getContext('2d');
  // olha os 4 cantos primeiro: se o pedaço não tem região nenhuma, nem mexe
  let any = false;
  for (let j = 0; j <= 8 && !any; j++) for (let i = 0; i <= 8 && !any; i++) if (biomeInfo((X0 + i * 16) / PT, (Y0 + j * 16) / PT).s > 0) any = true;
  if (!any) return;
  const img = g.getImageData(0, 0, N, N), d = new Uint32Array(img.data.buffer), winter = season === 'inverno';
  const pal = {}; for (const k in BIO_PX) pal[k] = BIO_PX[k].map(C);
  const G = GROUND[season].map ? GROUND[season].map(C) : null;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = X0 + x, Y = Y0 + y, I = biomeInfo(X / PT, Y / PT);
    if (I.s <= 0 || bay(X, Y) > I.s) continue;
    const n = 0.6 * vn(X, Y, 30, 811) + 0.4 * vn(X, Y, 9, 812) + (bay(X, Y) - 0.5) * 0.12, t = n < 0.4 ? 0 : n < 0.55 ? 1 : n < 0.7 ? 2 : 3;
    let c;
    if (I.sea) { const w = (Math.floor(X / 3) + Math.floor(Y / 6)) % 9 === 0 ? 3 : t < 2 ? 1 : 2; c = pal.mar[w]; }
    else if (I.k === 'praia') c = pal.praia[t];
    else if (I.k === 'montanha') c = (I.d > 33 || winter) ? pal.neve[t] : pal.montanha[t];
    else if (I.k === 'pantano') { const p = vn(X, Y, 20, 813); c = p > 0.68 ? (winter ? pal.neve[2] : pal.poca[p > 0.74 ? 2 : p > 0.7 ? 1 : 0]) : pal.pantano[t]; }
    else if (I.k === 'bosque') { if (!G) continue; c = G[Math.max(1, t)]; }
    d[y * N + x] = c;
  }
  g.putImageData(img, 0, 0);
}
{
  const _genChunk = genChunk;
  genChunk = function (cx, cy, season) { const c = _genChunk(cx, cy, season); try { bioPaintPx(c, cx, cy, season); } catch (e) { /* chão sem região */ } return c; };
}

// ---------- recursos novos ----------
NODES.concha = { n: 'Conchinhas', res: 'ouro', a: 120, regrow: 15 * 60, rate: 0.12 };
NODES.cogumelo = { n: 'Cogumelos', res: 'comida', a: 90, regrow: 6 * 60, rate: 0.45 };
NODE_MOVE.concha = { e: '🐚', b: 'Mover conchinhas', ok: '🐚 Conchinhas no lugar novo ✅' };
NODE_MOVE.cogumelo = { e: '🍄', b: 'Mover cogumelos', ok: '🍄 Cogumelos replantados ✅' };
function addBiomeNodes(nodes, seed, blds) {
  const R = mulberry32((seed ^ 0xb10e5) >>> 0), occ = new Set(nodes.map(n => n.x + ',' + n.y));
  const blocked = (x, y) => (blds || []).some(b => { const D = BUILDINGS[b.t]; return D && x >= b.x - 1 && x <= b.x + D.w && y >= b.y - 1 && y <= b.y + D.h; });
  const put = (t, x, y, want) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= MAP - 1 || y >= MAP - 1) return false;
    const k = x + ',' + y;
    if (occ.has(k) || blocked(x, y) || biomeAt(x, y) !== want) return false;
    occ.add(k); nodes.push({ t, x, y, a: NODES[t].a, r: 0 }); return true;
  };
  const cluster = (t, cx, cy, n, spread, want) => { for (let i = 0; i < n * 3 && n > 0; i++) if (put(t, cx + (R() - 0.5) * spread * 2, cy + (R() - 0.5) * spread * 2, want)) n--; };
  for (let i = 0; i < 320; i++) {
    const x = Math.floor(R() * MAP), y = Math.floor(R() * MAP), b = biomeAt(x, y), r = R();
    if (!b || b === 'mar') continue;
    if (b === 'praia') { if (r < 0.5) cluster('concha', x, y, 3, 1.2, b); else if (r < 0.72) cluster('arvore', x, y, 1 + Math.floor(R() * 2), 2.5, b); else if (r < 0.8) cluster('pedra', x, y, 2, 1, b); }
    else if (b === 'montanha') { if (r < 0.34) cluster('pedra', x, y, 4, 1.3, b); else if (r < 0.58) cluster('ferro', x, y, 3, 1.1, b); else if (r < 0.7) cluster('ouro', x, y, 3, 1, b); else cluster('arvore', x, y, 5, 2.2, b); }
    else if (b === 'pantano') { if (r < 0.45) cluster('cogumelo', x, y, 3, 1.3, b); else if (r < 0.65) cluster('arbusto', x, y, 3, 1.3, b); else cluster('arvore', x, y, 4, 2.4, b); }
    else if (b === 'bosque' && r < 0.45) cluster('arvore', x, y, 8, 2.6, b);
  }
  return nodes;
}
{
  const _genNodes = genNodes;
  genNodes = function (seed, blds) { return addBiomeNodes(_genNodes(seed, blds), seed, blds); };
  const _migrate = migrate;
  migrate = function (s) { const need = s && !s.biomeV; const r = _migrate(s); if (need && r) { addBiomeNodes(r.nodes, r.seed, r.blds); r.biomeV = 1; } return r; };
  const _placeBlock = placeBlock;
  placeBlock = function (t, x, y, ignoreId) {
    const D = BUILDINGS[t];
    if (D) for (let yy = y; yy < y + D.h; yy++) for (let xx = x; xx < x + D.w; xx++) if (isSea(xx, yy)) return 'Isso é o mar 🌊';
    return _placeBlock(t, x, y, ignoreId);
  };
  const _nodeMoveBlock = nodeMoveBlock;
  nodeMoveBlock = function (n, x, y) { if (isSea(x, y)) return 'Isso é o mar 🌊'; return _nodeMoveBlock(n, x, y); };
  const _decoTrees = decoTrees;
  const KEEP = { praia: 0.12, montanha: 0.55, pantano: 0.6 };
  decoTrees = function (x0, y0, x1, y1) { return _decoTrees(x0, y0, x1, y1).filter(n => { const b = biomeAt(n.x, n.y); return b !== 'mar' && (!KEEP[b] || hash2(n.x, n.y, 880) < KEEP[b]); }); };
}
// árvore da montanha é sempre pinheiro: procura um "jeitinho" que dá pinheiro
const PINE_SX = new Map();
function pineNode(n) {
  const sx = n.sx ?? n.x, sy = n.sy ?? n.y, key = sx * 1000 + sy;
  let a = PINE_SX.get(key);
  if (a === undefined) { a = sx; for (let k = 1; k < 60; k++) if (hash2(sx + k * 97, sy, 21) > 0.62) { a = sx + k * 97; break; } PINE_SX.set(key, a); }
  return { ...n, sx: a, sy };
}
const treeBiome = n => biomeAt(n.sx ?? n.x, n.sy ?? n.y);

// ---------- desenho dos recursos (modo detalhado) ----------
function drawPalmHD(ctx, n, t) {
  const px = (n.x + 0.5) * TS, py = (n.y + 0.5) * TS + 8, h = hash2(n.sx ?? n.x, n.sy ?? n.y, 90), lean = (h - 0.5) * 16, s = 0.85 + h * 0.3, sway = Math.sin(t * 1.2 + n.x) * 1.5;
  shadow(ctx, px + 8, py + 1, 14 * s, 4.5 * s, 0.22);
  const tx = px + lean, ty = py - 34 * s;
  for (let i = 0; i < 7; i++) {
    const k0 = i / 7, k1 = (i + 1) / 7, x0 = px + lean * k0 * k0, y0 = py - 34 * s * k0, x1 = px + lean * k1 * k1, y1 = py - 34 * s * k1;
    ctx.strokeStyle = i % 2 ? '#8a6038' : '#a0744a'; ctx.lineWidth = 4.2 - k0 * 1.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  const fronds = [[-1, 0.15], [-0.55, -0.35], [0, -0.55], [0.55, -0.35], [1, 0.15], [-0.8, 0.45], [0.8, 0.45]];
  for (const [fx, fy] of fronds) {
    const ex = tx + fx * 20 * s + sway, ey = ty + fy * 14 * s + 6;
    ctx.strokeStyle = '#1f5a2a'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + ex) / 2 + sway, ty + fy * 6 - 8, ex, ey); ctx.stroke();
    ctx.strokeStyle = '#4c9a3c'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + ex) / 2 + sway, ty + fy * 6 - 8, ex, ey); ctx.stroke();
  }
  ctx.fillStyle = '#6b4526'; for (const [dx, dy] of [[-2, 2], [2, 3], [0, 4]]) { ctx.beginPath(); ctx.arc(tx + dx, ty + dy, 2.2, 0, 7); ctx.fill(); }
}
function drawShellsHD(ctx, n, t) {
  const px = (n.x + 0.5) * TS, py = (n.y + 0.5) * TS, f = n.a / NODES.concha.a, cnt = n.a > 0 ? 2 + Math.ceil(f * 3) : 0;
  for (let i = 0; i < cnt; i++) {
    const x = px + (hash2((n.sx ?? n.x) + i, n.sy ?? n.y, 91) - 0.5) * 20, y = py + 2 + (hash2(n.sx ?? n.x, (n.sy ?? n.y) + i, 92) - 0.5) * 14, c = ['#f6c2c8', '#fff4e8', '#f5b46a', '#e9a0c8'][i % 4];
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x + 1, y + 2, 4, 1.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + 1.5); ctx.arc(x, y + 1.5, 4.5, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,70,60,.45)'; ctx.lineWidth = 0.6; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, y + 1.5); ctx.lineTo(x + k * 1.8, y - 2.4); ctx.stroke(); }
  }
  if (n.a > 0 && hash2(n.sx ?? n.x, n.sy ?? n.y, 93) > 0.5) { // estrela-do-mar
    const x = px + 6, y = py + 6; ctx.fillStyle = '#f08a5a'; ctx.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 1.6 : 4; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.fill();
  }
  if (n.a <= 0) { ctx.fillStyle = '#f6ecd4'; ctx.fillRect(px - 3, py + 3, 2, 1); ctx.fillRect(px + 2, py + 5, 2, 1); }
  else if (Math.sin(t * 2 + n.x * 3) > 0.96) { ctx.fillStyle = '#fff'; ctx.fillRect(px - 1, py - 3, 2, 2); }
}
function drawShroomHD(ctx, n, t) {
  const px = (n.x + 0.5) * TS, py = (n.y + 0.5) * TS + 6, f = n.a / NODES.cogumelo.a, cnt = n.a > 0 ? 1 + Math.ceil(f * 4) : 0;
  shadow(ctx, px, py + 1, 10, 3, 0.18);
  for (let i = 0; i < cnt; i++) {
    const x = px + (hash2((n.sx ?? n.x) + i, n.sy ?? n.y, 94) - 0.5) * 18, y = py - (hash2(n.sx ?? n.x, (n.sy ?? n.y) + i, 95)) * 6, s = 0.7 + hash2(i, n.x, 96) * 0.6, red = (i + n.x) % 3 !== 0;
    ctx.fillStyle = '#f2ead8'; ctx.fillRect(x - 1.5 * s, y - 6 * s, 3 * s, 6 * s);
    ctx.fillStyle = red ? '#d9473c' : '#a8703c'; ctx.beginPath(); ctx.ellipse(x, y - 6 * s, 5 * s, 3.6 * s, 0, Math.PI, 0); ctx.fill();
    if (red) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 2 * s, y - 7.5 * s, 0.9 * s, 0, 7); ctx.arc(x + 1.5 * s, y - 8 * s, 0.8 * s, 0, 7); ctx.fill(); }
  }
  if (n.a <= 0) { ctx.fillStyle = '#c9b89a'; ctx.fillRect(px - 3, py - 2, 2, 2); ctx.fillRect(px + 2, py - 1, 2, 2); }
}
{
  const _drawNode = drawNode;
  drawNode = function (ctx, n, t, season) {
    if (n.t === 'concha') return drawShellsHD(ctx, n, t);
    if (n.t === 'cogumelo') return drawShroomHD(ctx, n, t);
    if (n.t === 'arvore' && n.a > 0) { const b = treeBiome(n); if (b === 'praia') return drawPalmHD(ctx, n, t); if (b === 'montanha') return _drawNode(ctx, pineNode(n), t, season); }
    return _drawNode(ctx, n, t, season);
  };
}

// ---------- desenho dos recursos (pixel art) ----------
function palmSprite(v) {
  return spr('palm:' + v, () => {
    const b = new Buf(30, 38), lean = v === 0 ? -4 : v === 1 ? 0 : 4;
    for (let i = 0; i < 24; i++) { const k = i / 24, x = 15 + Math.round(lean * k * k), y = 36 - i; b.r(x - 1, y, 3, 1, i % 4 < 2 ? WOOD[3] : WOOD[2]); b.p(x + 1, y, WOOD[1]); }
    const tx = 15 + lean, ty = 12;
    for (const [dx, dy] of [[-12, 4], [-9, -3], [-2, -8], [7, -6], [12, 3], [-7, 8], [8, 8]]) {
      const n = Math.max(Math.abs(dx), Math.abs(dy));
      for (let s = 0; s <= n; s++) { const x = Math.round(tx + dx * s / n), y = Math.round(ty + dy * s / n + Math.pow(s / n, 2) * 3); b.p(x, y, GREEN[3]); b.p(x, y - 1, GREEN[5]); if (s % 2) b.p(x, y + 1, GREEN[2]); }
    }
    b.r(tx - 2, ty + 1, 2, 2, WOOD[2]); b.r(tx + 1, ty + 2, 2, 2, WOOD[1]);
    b.outline(); b.under(16, 36, 7, 2);
    return { b, ax: 15, ay: 36 };
  });
}
function shellSprite(cnt, star) {
  return spr(`shell:${cnt}:${star}`, () => {
    const b = new Buf(20, 12), cols = [PINK[4], WHITE[5], GOLDR[4], PINK[5]], pos = [[4, 6], [11, 4], [15, 8], [8, 9], [13, 10]];
    for (let i = 0; i < cnt; i++) { const [x, y] = pos[i], c = cols[i % 4]; b.r(x - 1, y - 1, 3, 2, c); b.p(x, y - 2, c); b.p(x, y + 1, rampOf(c)[2]); }
    if (star) { b.p(17, 3, '#f08a5a'); b.r(16, 4, 3, 1, '#f08a5a'); b.p(16, 5, '#f08a5a'); b.p(18, 5, '#f08a5a'); }
    if (!cnt) { b.p(6, 7, WHITE[5]); b.p(12, 8, WHITE[4]); }
    b.outline(); return { b, ax: 10, ay: 8 };
  });
}
function shroomSprite(cnt) {
  return spr('shroom:' + cnt, () => {
    const b = new Buf(20, 14), pos = [[5, 11, 1], [12, 12, 0], [9, 8, 1], [15, 9, 1], [3, 7, 0]];
    for (let i = 0; i < cnt; i++) {
      const [x, y, red] = pos[i], C1 = red ? RED : rampOf('#a8703c');
      b.r(x, y - 3, 1, 3, WHITE[5]); b.r(x - 2, y - 5, 5, 2, C1[3]); b.r(x - 1, y - 6, 3, 1, C1[4]);
      if (red) { b.p(x - 1, y - 5, WHITE[5]); b.p(x + 1, y - 6, WHITE[5]); }
    }
    if (!cnt) { b.p(8, 11, WHITE[3]); b.p(12, 12, WHITE[3]); }
    b.outline(); b.under(10, 12, 7, 1.6); return { b, ax: 10, ay: 12 };
  });
}
{
  const _drawTreeP = drawTreeP;
  drawTreeP = function (g, n, t, season) {
    if (n.a > 0) {
      const b = treeBiome(n);
      if (b === 'praia') { const X = Math.round((n.x + 0.5) * PT), Y = Math.round((n.y + 0.5) * PT) + 6; blit(g, palmSprite(Math.floor(hash2(n.sx ?? n.x, n.sy ?? n.y, 90) * 3)), X, Y); return; }
      if (b === 'montanha') return _drawTreeP(g, pineNode(n), t, season);
    }
    return _drawTreeP(g, n, t, season);
  };
  const _drawRockP = drawRockP;
  drawRockP = function (g, n, t, season) {
    const X = Math.round((n.x + 0.5) * PT), Y = Math.round((n.y + 0.5) * PT) + 5;
    if (n.t === 'concha') { blit(g, shellSprite(n.a > 0 ? 2 + Math.ceil((n.a / NODES.concha.a) * 3) : 0, hash2(n.sx ?? n.x, n.sy ?? n.y, 93) > 0.5 && n.a > 0 ? 1 : 0), X, Y); return; }
    if (n.t === 'cogumelo') { blit(g, shroomSprite(n.a > 0 ? 1 + Math.ceil((n.a / NODES.cogumelo.a) * 4) : 0), X, Y); return; }
    return _drawRockP(g, n, t, season);
  };
}

// ---------- ondinhas do mar ----------
function seaWavesHD(ctx, x0, y0, x1, y1, t) {
  if (x1 < C0 + 38) return;
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(MAP - 1, y1); y++) for (let x = Math.max(C0 + 38, Math.floor(x0)); x <= Math.min(MAP + 4, x1); x++) {
    if (!isSea(x, y) && x < MAP) continue;
    const h = hash2(x, y, 870), k = (t * 0.35 + h) % 1;
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.6;
    ctx.fillRect(x * TS + h * 18 - k * 6, y * TS + 8 + hash2(y, x, 871) * 16, 8, 1.5);
  }
  ctx.globalAlpha = 1;
}
function seaWavesP(g, x0, y0, x1, y1, t) {
  if (x1 < C0 + 38) return;
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(MAP - 1, y1); y++) for (let x = Math.max(C0 + 38, Math.floor(x0)); x <= Math.min(MAP + 4, x1); x++) {
    if (!isSea(x, y) && x < MAP) continue;
    const h = hash2(x, y, 870), k = (t * 0.35 + h) % 1;
    if (k > 0.6) continue;
    pr(g, Math.round(x * PT + h * 9 - k * 4), Math.round(y * PT + 4 + hash2(y, x, 871) * 8), 4, 1, '#a8e2f6');
  }
}

// ---------- descobrir regiões ao expandir ----------
function regionsReached(R) {
  const out = [], probe = { praia: [C0 + R - 1, C0], montanha: [C0, C0 - R], pantano: [C0, C0 + R - 1], bosque: [C0 - R, C0] };
  for (const k in probe) { const [x, y] = probe[k]; if (biomeAt(x, y) === k || (k === 'praia' && isSea(x, y))) out.push(k); }
  return out;
}
function checkRegions(silent) {
  if (!S) return;
  if (!S.regions) { S.regions = {}; silent = true; }
  for (const k of regionsReached(S.R)) {
    if (S.regions[k]) continue;
    S.regions[k] = 1;
    if (silent) continue;
    const B = BIOMES[k];
    toast(`${B.e} Você chegou na região nova: ${B.n}! ${B.d}`, 'good');
    if (typeof diaryAdd === 'function') diaryAdd(B.e, `Chegamos na região nova: ${B.n} ${B.dir}`);
  }
}
{
  const _expand = expand;
  expand = function () { const r0 = S.R; _expand(); if (S.R > r0) { BIO_CACHE.clear(); checkRegions(false); } };
}
