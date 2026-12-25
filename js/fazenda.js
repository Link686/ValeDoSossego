// Vale do Sossego — animais de fazenda, rotina dos aldeões, aniversários, favores, bichinhos perdidos,
// festas brasileiras e clima raro (carregado depois do mais.js)
'use strict';

EXTRA_STATE.favor = null;
EXTRA_STATE.bff = {};
EXTRA_STATE.pascoa = { y: 0, got: [] };
EXTRA_STATE.stormSeen = '';
EXTRA_STATE.bdDone = {};

const hourNow = () => new Date().getHours();
const isNight = () => nightAlpha() > 0.3;

// ======================================================
// ANIMAIS DE FAZENDA
// ======================================================
const FARM = {
  galinheiro: { n: 'Galinheiro', e: '🐔', w: 2, h: 2, lv: 3, cost: { madeira: 90, comida: 40 }, t: 60, max: c => 1 + Math.floor(c / 3),
    item: 'ovo', min: 12, cap: 6, d: 'Galinhas soltas no quintal botam ovos para a cozinha. Toque quando tiver ovos para recolher.' },
  curral:     { n: 'Curral das vacas', e: '🐄', w: 3, h: 2, lv: 5, cost: { madeira: 180, comida: 120 }, t: 150, max: () => 1,
    item: 'leite', min: 18, cap: 5, d: 'As vacas dão leite fresquinho: queijo, pudim, canjica e muito mais na cozinha.' },
  aprisco:    { n: 'Cercado das ovelhas', e: '🐑', w: 3, h: 2, lv: 6, cost: { madeira: 160, comida: 100, pedra: 40 }, t: 160, max: () => 1,
    item: 'la', min: 25, cap: 4, d: 'As ovelhas dão lã. Com 6 novelos a vila tricota uma roupa nova para você vestir alguém.' },
};
for (const k in FARM) { const F = FARM[k]; BUILDINGS[k] = { n: F.n, e: F.e, w: F.w, h: F.h, lv: F.lv, cost: F.cost, t: F.t, max: F.max, d: F.d }; }
Object.assign(UPH, { galinheiro: 18, curral: 16, aprisco: 16 });
Object.assign(BLD_TOP, { galinheiro: 0.7, curral: 0.5, aprisco: 0.5 });
Object.assign(PANTRY_N, { ovo: ['Ovos', '🥚'], leite: ['Leite', '🥛'], la: ['Novelos de lã', '🧶'] });
Object.assign(RECIPES, {
  omelete:  { n: 'Omelete de tomate', e: '🍳', at: 'taverna', need: { ovo: 2, tomate: 1 }, buff: 'forca' },
  queijo:   { n: 'Queijo minas',      e: '🧀', at: 'padaria', need: { leite: 3 }, buff: 'saude' },
  pudim:    { n: 'Pudim de leite',    e: '🍮', at: 'padaria', need: { ovo: 2, leite: 2, ouro: 5 }, buff: 'alegria' },
  bolofuba: { n: 'Bolo de fubá',      e: '🧁', at: 'padaria', need: { milho: 2, ovo: 1, leite: 1 }, buff: 'fartura' },
  canjica:  { n: 'Canjica',           e: '🥣', at: 'taverna', need: { milho: 2, leite: 2 }, buff: 'alegria' },
  panqueca: { n: 'Panqueca',          e: '🥞', at: 'taverna', need: { ovo: 1, leite: 1, comida: 20 }, buff: 'pressa' },
});
const farmCap = b => FARM[b.t].cap + 2 * (b.l - 1);
const farmRate = b => b.l / (FARM[b.t].min * MIN); // itens por ms
function farmHave(b) {
  if (!FARM[b.t] || b.l < 1 || b.up && b.l === 0) return 0;
  if (!b.fp) b.fp = now();
  return Math.min(farmCap(b), Math.floor((now() - b.fp) * farmRate(b)));
}
function farmCollect(b) {
  const n = farmHave(b); if (n < 1) return false;
  const F = FARM[b.t];
  const full = n >= farmCap(b);
  b.fp = full ? now() : b.fp + n / farmRate(b);
  S.pantry[F.item] = (S.pantry[F.item] || 0) + n;
  gainXP(2 * n);
  S.stats.farm = (S.stats.farm || 0) + n;
  if (S.stats.farm === n && typeof diaryAdd === 'function') diaryAdd(F.e, `Primeira coleta no ${F.n.toLowerCase()}: ${PANTRY_N[F.item][1]}`);
  const D = BUILDINGS[b.t];
  burst('sparkle', b.x + D.w / 2, b.y + D.h / 2, 8);
  addFloat(b.x + D.w / 2, b.y - 0.2, `${PANTRY_N[F.item][1]} +${n}`);
  sfx('coin'); toast(`${F.e} Recolheu ${n} ${PANTRY_N[F.item][0].toLowerCase()}! Vai para a 🧺 despensa`, 'good');
  return true;
}
function knit() {
  if ((S.pantry.la || 0) < 6) { toast('Precisa de 6 novelos de lã 🧶', 'bad'); return; }
  S.pantry.la -= 6;
  if (typeof giveWear === 'function') giveWear('🧶 A vila tricotou');
  sfx('win');
}
function farmHTML(b) {
  if (!FARM[b.t] || b.l < 1) return '';
  const F = FARM[b.t], n = farmHave(b), cap = farmCap(b), next = n >= cap ? 0 : Math.ceil((1 - ((now() - b.fp) * farmRate(b)) % 1) / farmRate(b));
  return `<div class="card"><div class="row"><span class="be">${PANTRY_N[F.item][1]}</span><div class="grow1"><b>${PANTRY_N[F.item][0]}: ${n}/${cap}</b><br>
    <small>${n >= cap ? 'Cheio! Recolha para os bichos produzirem mais.' : `Próximo em ${fmtT(next)} · ${Math.round(60 / (F.min / b.l))} por hora`}</small></div>
    <button class="btn ${n ? 'go' : ''}" data-a="farmCollect" data-v="${b.id}" ${n ? '' : 'disabled'}>🧺 Recolher</button></div>
    ${b.t === 'aprisco' ? `<div class="actions"><button class="btn small ${(S.pantry.la || 0) >= 6 ? 'go' : ''}" data-a="knit">🧶 Tricotar uma roupa (6 novelos · tem ${S.pantry.la || 0})</button></div>` : ''}
    <small class="muted">Na cozinha: ${Object.keys(RECIPES).filter(k => RECIPES[k].need[F.item]).map(k => RECIPES[k].e + ' ' + RECIPES[k].n).join(', ') || 'roupas de lã'}</small></div>`;
}

// ---------- bichos andando no cercado ----------
function farmAnims(b) {
  const D = BUILDINGS[b.t], n = b.t === 'galinheiro' ? 3 + Math.min(3, b.l - 1) : 2 + Math.min(2, Math.floor(b.l / 2)), L = [];
  const x0 = b.t === 'galinheiro' ? 0.95 : 0.35, x1 = D.w - 0.35, y0 = 0.55, y1 = D.h - 0.3;
  const t = performance.now() / 1000;
  for (let i = 0; i < n; i++) {
    const sp = b.t === 'galinheiro' ? 0.35 : 0.12, ph = hash2(b.x + i, b.y, 300) * 50;
    const fx = (Math.sin(t * sp + ph) + 1) / 2, fy = (Math.sin(t * sp * 0.7 + ph * 1.7) + 1) / 2;
    const dir = Math.cos(t * sp + ph) > 0 ? 1 : -1;
    L.push({ x: x0 + (x1 - x0) * fx, y: y0 + (y1 - y0) * fy, dir, i, eat: Math.sin(t * 1.3 + ph) > 0.4 });
  }
  return L.sort((a, b2) => a.y - b2.y);
}
function chickenHD(ctx, x, y, dir, t, i, peck) {
  const E = (ex, ey, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.fill(); };
  const pk = peck && Math.sin(t * 9 + i) > 0 ? 2 : 0, white = i % 3 !== 1;
  E(x, y + 1, 4, 1.2, 'rgba(0,0,0,.18)');
  E(x, y - 3, 4, 3.2, white ? '#f6f2ea' : '#b8743a'); E(x - dir * 3.2, y - 4.5, 1.8, 2.4, white ? '#e8e2d6' : '#9a5a2a');
  E(x + dir * 3, y - 6 + pk, 2.2, 2.2, white ? '#f6f2ea' : '#b8743a');
  ctx.fillStyle = '#e8463c'; ctx.fillRect(x + dir * 3 - 1, y - 9 + pk, 2, 1.6);
  ctx.fillStyle = '#f0a020'; ctx.fillRect(x + dir * 4.8 - (dir < 0 ? 1.6 : 0), y - 6.2 + pk, 1.8, 1);
  ctx.fillStyle = '#111'; ctx.fillRect(x + dir * 3.6 - 0.4, y - 6.8 + pk, 0.9, 0.9);
  ctx.fillStyle = '#e0a030'; ctx.fillRect(x - 1, y - 0.4, 0.8, 1.6); ctx.fillRect(x + 1, y - 0.4, 0.8, 1.6);
}
function cowHD(ctx, x, y, dir, t, i, eat) {
  const E = (ex, ey, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.fill(); };
  E(x, y + 1, 10, 2.4, 'rgba(0,0,0,.2)');
  ctx.fillStyle = '#5a4a40'; for (const lx of [-6, -3, 3, 6]) ctx.fillRect(x + lx - 0.8, y - 4, 1.8, 5);
  E(x, y - 7, 9, 5, '#f4f0e8'); E(x - 3, y - 8, 3, 2.4, '#3a3030'); E(x + 3.5, y - 5.5, 2.4, 1.8, '#3a3030');
  const hy = eat ? y - 3 : y - 9;
  E(x + dir * 9, hy, 3.4, 3, '#f4f0e8'); E(x + dir * 11, hy + 1.5, 2.2, 1.6, '#f2b0b8');
  ctx.fillStyle = '#d8c8a8'; ctx.fillRect(x + dir * 8 - 2, hy - 4.5, 1.2, 2); ctx.fillRect(x + dir * 10, hy - 4.5, 1.2, 2);
  ctx.fillStyle = '#111'; ctx.fillRect(x + dir * 9.6 - 0.5, hy - 1.4, 1, 1);
  ctx.strokeStyle = '#3a3030'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - dir * 9, y - 8); ctx.lineTo(x - dir * (10 + Math.sin(t * 2 + i)), y - 3); ctx.stroke();
  E(x - 1, y - 2.4, 2, 1.2, '#f2b0b8');
}
function sheepHD(ctx, x, y, dir, t, i, eat) {
  const E = (ex, ey, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.fill(); };
  E(x, y + 1, 8, 2, 'rgba(0,0,0,.18)');
  ctx.fillStyle = '#3a3030'; for (const lx of [-4, -2, 2, 4]) ctx.fillRect(x + lx - 0.6, y - 3, 1.4, 4);
  for (const [dx, dy, r] of [[-4, -6, 3.6], [0, -7.5, 4], [4, -6, 3.6], [-2, -4.5, 3.4], [2, -4.5, 3.4], [0, -5.5, 4]]) E(x + dx, y + dy, r, r * 0.9, i % 4 === 3 ? '#d8d0c8' : '#f8f6f0');
  const hy = eat ? y - 3.5 : y - 7.5;
  E(x + dir * 7, hy, 2.6, 2.4, '#3a3030'); E(x + dir * 6, hy - 2, 1.6, 1, '#3a3030');
  ctx.fillStyle = '#fff'; ctx.fillRect(x + dir * 7.6 - 0.4, hy - 0.8, 0.9, 0.9);
}
function drawFarmHD(ctx, type, L, px, py, pw, ph, t, b) {
  const winter = seasonOf() === 'inverno', tier = tierOf(L);
  const E = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
  // chão do cercado
  ctx.fillStyle = winter ? '#e8eef6' : type === 'galinheiro' ? '#c8b07a' : '#9cc46a';
  rr(ctx, px + 2, py + 6, pw - 4, ph - 8, 4); ctx.fill();
  if (!winter) { ctx.fillStyle = type === 'galinheiro' ? '#b89a62' : '#86b058'; for (let i = 0; i < 9; i++) E(px + 8 + hash2(i, px, 3) * (pw - 16), py + 12 + hash2(py, i, 4) * (ph - 20), 3, 1.4, ctx.fillStyle); }
  if (type === 'galinheiro') {
    // casinha das galinhas
    const hx = px + 4, hy = py + 4, hw = 26, hh = ph - 14;
    shadow(ctx, hx + hw / 2 + 3, hy + hh + 2, 14, 3);
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(hx + 2, hy + hh - 2, 2, 6); ctx.fillRect(hx + hw - 4, hy + hh - 2, 2, 6);
    ctx.fillStyle = tier >= 2 ? '#d8564a' : '#b07a44'; ctx.fillRect(hx, hy + 12, hw, hh - 12);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(hx + i * 5.2, hy + 12, 1, hh - 12); }
    ctx.fillStyle = '#2a1a10'; rr(ctx, hx + hw / 2 - 4, hy + hh - 10, 8, 9, 4); ctx.fill();
    ctx.fillStyle = '#a07040'; ctx.save(); ctx.translate(hx + hw / 2, hy + hh); ctx.rotate(0.5); ctx.fillRect(-1.5, 0, 3, 9); ctx.restore();
    ctx.fillStyle = tier >= 3 ? '#2f62a8' : '#7a3a2a'; ctx.beginPath(); ctx.moveTo(hx - 3, hy + 13); ctx.lineTo(hx + hw / 2, hy); ctx.lineTo(hx + hw + 3, hy + 13); ctx.fill();
    if (winter) { ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.moveTo(hx - 3, hy + 13); ctx.lineTo(hx + hw / 2, hy); ctx.lineTo(hx + hw + 3, hy + 13); ctx.lineTo(hx + hw / 2, hy + 6); ctx.fill(); }
    // ninho com ovos
    if (b && farmHave(b) > 0) { E(hx + hw + 6, py + ph - 9, 5, 2.4, '#d8b860'); for (let i = 0; i < Math.min(3, farmHave(b)); i++) E(hx + hw + 3.5 + i * 2.5, py + ph - 10.5, 1.4, 1.8, '#fff8ec'); }
  } else {
    // cocho e feno
    ctx.fillStyle = '#7a5230'; ctx.fillRect(px + 6, py + ph - 12, 16, 6); ctx.fillStyle = winter ? '#cfe0f0' : '#4a9fd0'; ctx.fillRect(px + 7, py + ph - 11, 14, 3);
    ctx.fillStyle = '#e2c05a'; rr(ctx, px + pw - 18, py + 8, 12, 9, 3); ctx.fill(); ctx.fillStyle = '#c8a040'; ctx.fillRect(px + pw - 18, py + 11, 12, 1.2);
    if (type === 'curral' && tier >= 1) { ctx.fillStyle = '#b8483a'; ctx.fillRect(px + 4, py + 4, 18, 12); ctx.fillStyle = '#6b2a20'; ctx.beginPath(); ctx.moveTo(px + 2, py + 5); ctx.lineTo(px + 13, py - 3); ctx.lineTo(px + 24, py + 5); ctx.fill(); ctx.fillStyle = '#f2ead8'; ctx.fillRect(px + 10, py + 8, 6, 8); }
  }
  // cerca em volta
  ctx.fillStyle = '#8a5a30';
  for (let x = px + 2; x <= px + pw - 3; x += 8) { ctx.fillRect(x, py + 4, 2, 7); ctx.fillRect(x, py + ph - 7, 2, 7); }
  for (let y = py + 4; y <= py + ph - 4; y += 8) { ctx.fillRect(px + 1, y, 2, 6); ctx.fillRect(px + pw - 3, y, 2, 6); }
  ctx.fillStyle = '#a0703f'; ctx.fillRect(px + 2, py + 6, pw - 4, 1.4); ctx.fillRect(px + 2, py + ph - 5, pw - 4, 1.4); ctx.fillRect(px + 1, py + 6, 1.4, ph - 10); ctx.fillRect(px + pw - 2.4, py + 6, 1.4, ph - 10);
  if (!b || b.l < 1) return;
  for (const a of farmAnims(b)) {
    const x = px + a.x * TS, y = py + a.y * TS;
    if (type === 'galinheiro') chickenHD(ctx, x, y, a.dir, t, a.i, a.eat); else if (type === 'curral') cowHD(ctx, x, y, a.dir, t, a.i, a.eat); else sheepHD(ctx, x, y, a.dir, t, a.i, a.eat);
  }
}
{
  const _drawBldShape = drawBldShape;
  drawBldShape = function (ctx, type, L, px, py, pw, ph, t, b) {
    if (FARM[type]) return drawFarmHD(ctx, type, L, px, py, pw, ph, t, b);
    return _drawBldShape(ctx, type, L, px, py, pw, ph, t, b);
  };
}
// ---------- pixel art ----------
function farmBaseP(b, o, coop) {
  const Y = o.Y0, bw = o.bw, bh = o.bh, sn = o.snow;
  b.rf(7, Y + 3, bw - 2, bh - 4, (x, y) => (sn ? (bay(x, y) < 0.3 ? WHITE[5] : SNOWP[4]) : coop ? (bay(x, y) < 0.3 ? DIRT[3] : DIRT[4]) : bay(x, y) < 0.25 ? GREEN[3] : GREEN[4]));
  for (let x = 6; x <= bw + 5; x += 4) { b.r(x, Y + 2, 1, 4, WOOD[2]); b.r(x, Y + bh - 4, 1, 4, WOOD[2]); }
  for (let y = Y + 2; y <= Y + bh - 2; y += 4) { b.r(6, y, 1, 3, WOOD[2]); b.r(bw + 5, y, 1, 3, WOOD[2]); }
  b.r(6, Y + 3, bw, 1, WOOD[3]); b.r(6, Y + bh - 3, bw, 1, WOOD[3]); b.r(6, Y + 3, 1, bh - 5, WOOD[3]); b.r(bw + 5, Y + 3, 1, bh - 5, WOOD[3]);
}
BLD.galinheiro = (b, o) => {
  const Y = o.Y0, T = o.tier, sn = o.snow;
  farmBaseP(b, o, true);
  b.plank(8, Y + 10, 13, 12, rampOf(T >= 2 ? '#d8564a' : '#b07a44'));
  b.rf(12, Y + 16, 5, 6, () => '#2a1a10');
  b.roof(6, Y + 2, 17, 9, T >= 3 ? BLUE : rampOf('#7a3a2a'), { ins: 2, snow: sn, gold: T >= 3 });
  b.r(9, Y + 22, 1, 3, WOOD[1]); b.r(19, Y + 22, 1, 3, WOOD[1]);
};
BLD.curral = (b, o) => {
  const Y = o.Y0, sn = o.snow, bw = o.bw;
  farmBaseP(b, o, false);
  b.r(9, Y + 22, 10, 4, WOOD[2]); b.r(10, Y + 23, 8, 2, sn ? SNOWP[4] : WATER[4]);
  b.rf(bw - 7, Y + 6, 8, 6, (x, y, i, j) => (j === 2 ? THATCH[2] : THATCH[4]));
};
BLD.aprisco = (b, o) => {
  const Y = o.Y0, sn = o.snow, bw = o.bw;
  farmBaseP(b, o, false);
  b.r(9, Y + 22, 10, 4, WOOD[2]); b.r(10, Y + 23, 8, 2, sn ? SNOWP[4] : WATER[4]);
  b.rf(bw - 7, Y + 6, 8, 6, (x, y, i, j) => (j === 2 ? THATCH[2] : THATCH[4]));
};
function chickenP(g, X, Y, dir, i, peck) {
  const w = i % 3 !== 1, c = w ? '#f6f2ea' : '#b8743a', d = w ? '#d8d2c6' : '#8a5a2a';
  pr(g, X - 2, Y - 3, 4, 3, c); pr(g, X - 2 - (dir > 0 ? 1 : -4), Y - 3, 1, 2, d);
  const hy = peck ? Y - 3 : Y - 5; pr(g, X + (dir > 0 ? 1 : -2), hy, 2, 2, c); pr(g, X + (dir > 0 ? 1 : -2), hy - 1, 1, 1, '#e8463c'); pr(g, X + (dir > 0 ? 3 : -3), hy + 1, 1, 1, '#f0a020');
  pr(g, X - 1, Y, 1, 1, '#e0a030'); pr(g, X + 1, Y, 1, 1, '#e0a030');
}
function cowP(g, X, Y, dir, i, eat) {
  pr(g, X - 5, Y - 7, 10, 5, '#f4f0e8'); pr(g, X - 3, Y - 7, 3, 2, '#3a3030'); pr(g, X + 1, Y - 4, 2, 2, '#3a3030');
  for (const lx of [-4, -2, 2, 4]) pr(g, X + lx - 1, Y - 2, 1, 2, '#5a4a40');
  const hy = eat ? Y - 4 : Y - 8, hx = dir > 0 ? X + 4 : X - 7;
  pr(g, hx, hy, 3, 3, '#f4f0e8'); pr(g, hx + (dir > 0 ? 2 : 0), hy + 2, 2, 1, '#f2b0b8'); pr(g, hx + (dir > 0 ? 1 : 1), hy, 1, 1, OUTC);
}
function sheepP(g, X, Y, dir, i, eat) {
  pr(g, X - 4, Y - 6, 8, 4, i % 4 === 3 ? '#d8d0c8' : '#f8f6f0'); pr(g, X - 3, Y - 7, 6, 1, '#f8f6f0');
  for (const lx of [-3, -1, 1, 3]) pr(g, X + lx - 1, Y - 2, 1, 2, '#3a3030');
  const hy = eat ? Y - 4 : Y - 7; pr(g, dir > 0 ? X + 3 : X - 5, hy, 2, 2, '#3a3030');
}
{
  const _drawBldP = drawBldP;
  drawBldP = function (g, b, t, lit, season, lightsP, part) {
    _drawBldP(g, b, t, lit, season, lightsP, part);
    if (part || !FARM[b.t] || b.l === 0) return;
    const X0 = b.x * PT, Y0 = b.y * PT;
    for (const a of farmAnims(b)) {
      const X = Math.round(X0 + a.x * PT), Y = Math.round(Y0 + a.y * PT);
      if (b.t === 'galinheiro') chickenP(g, X, Y, a.dir, a.i, a.eat); else if (b.t === 'curral') cowP(g, X, Y, a.dir, a.i, a.eat); else sheepP(g, X, Y, a.dir, a.i, a.eat);
    }
    if (b.t === 'galinheiro' && farmHave(b) > 0) { pr(g, X0 + 22, Y0 + 24, 5, 2, THATCH[3]); pr(g, X0 + 23, Y0 + 23, 1, 1, WHITE[5]); pr(g, X0 + 25, Y0 + 23, 1, 1, WHITE[5]); }
  };
}

// ======================================================
// ROTINA DOS ALDEÕES: escola, brincadeira e profissão herdada
// ======================================================
{
  const _tryBaby = tryBaby;
  tryBaby = function () {
    const before = S.pop;
    _tryBaby();
    if (S.pop > before) {
      let best = -1, bt = 0;
      for (let i = 0; i < before; i++) { const P = vp(i); if ((P.lastKid || 0) > bt) { bt = P.lastKid; best = i; } }
      if (best >= 0) vp(S.pop - 1).par = [best, vp(best).sp];
    }
  };
  const _pickSpot = pickSpot;
  pickSpot = function (e) {
    if (isKid(e.i)) {
      const h = hourNow(), esc2 = W.blds.find(b => b.t === 'escola' && b.l > 0);
      if (esc2 && h >= 7 && h < 12 && !W.vill.some(v => v !== e && v.spot && v.spot.b === esc2.id && v.spot.k === 100 + e.i)) {
        return { b: esc2.id, k: 100 + e.i, act: 'school', e: pick(['📚', '✏️', '🎒']), dir: 0, x: esc2.x + 0.3 + hash2(e.i, 1, 7) * 1.4, y: esc2.y + 2.25 + hash2(e.i, 2, 7) * 0.5, until: 30 + Math.random() * 20, there: false };
      }
      if (criancasOn() && Math.random() < 0.5) return null; // no Dia das Crianças elas correm soltas com balões
    }
    return _pickSpot(e);
  };
}
function growUps() {
  for (let i = 0; i < S.pop; i++) {
    const P = vp(i);
    if (!P.kid || P.kid > now() || P.grown) continue;
    P.grown = 1;
    if (now() - P.kid > 10 * MIN) continue; // cresceu antes desta versão: sem aviso
    const par = (P.par || []).filter(j => j >= 0 && j < S.pop), pv = par.map(j => W.vill.find(v => v.i === j && v.job)).find(Boolean);
    let msg = `🎓 ${esc(S.names[i])} cresceu e já pode trabalhar!`;
    if (pv && JOBS[pv.job]) {
      const busy = Object.values(S.jobs).reduce((a, b) => a + b, 0), adults = W.vill.filter(v => !isKid(v.i)).length;
      if (busy < adults) S.jobs[pv.job] = (S.jobs[pv.job] || 0) + 1;
      msg = `🎓 ${esc(S.names[i])} cresceu e vai trabalhar com ${JOBS[pv.job].e} ${JOBS[pv.job].n.toLowerCase()}, igualzinho a ${esc(S.names[pv.i])}!`;
    }
    toast(msg, 'good');
    if (typeof diaryAdd === 'function') diaryAdd('🎓', msg.replace('🎓 ', ''));
  }
}

// ======================================================
// ANIVERSÁRIO DOS ALDEÕES
// ======================================================
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function bday(i) { const d = new Date(2001, 0, 1 + (hashStr(S.id + ':bd:' + i) >>> 0) % 365); return { d: d.getDate(), m: d.getMonth() }; }
const bdayTxt = i => { const b = bday(i); return `${b.d} de ${MESES[b.m]}`; };
const isBday = i => { const b = bday(i), n = new Date(); return b.d === n.getDate() && b.m === n.getMonth(); };
const bdaysToday = () => (S ? [...Array(S.pop).keys()].filter(isBday) : []);
const favDish = i => { const L = Object.keys(RECIPES); return L[(hashStr(S.id + ':fav:' + i) >>> 0) % L.length]; };
{
  const _giveDish = giveDish;
  giveDish = function (k, i) {
    const had = S.pantry[k];
    _giveDish(k, i);
    if (!(had > S.pantry[k]) || !isBday(i)) return;
    const P = vp(i), y = new Date().getFullYear();
    if (S.bdDone[i] === y) return;
    S.bdDone[i] = y;
    const fav = favDish(i) === k;
    P.h = Math.min(10, (P.h || 0) + (fav ? 3 : 1));
    grant({ xp: fav ? 30 : 12 });
    burst('confetti', wCentro().x + 1.5, wCentro().y + 2, 24);
    toast(fav ? `🎂 Era o prato favorito! ${esc(S.names[i])} ficou radiante: amizade em dobro e mais um pouco 💗💗` : `🎂 Presente de aniversário! ${esc(S.names[i])} ganhou amizade em dobro 💗`, 'good');
    if (typeof diaryAdd === 'function') diaryAdd('🎂', `Aniversário de ${S.names[i]} com ${RECIPES[k].e} ${RECIPES[k].n} de presente`);
  };
}

// ======================================================
// FAVORES ENTRE ALDEÕES
// ======================================================
const FAVORS = {
  telhado: { e: '🔨', t: (a, b) => `A casa de ${b} está com goteira! Me ajuda com material para a gente consertar?`, need: L => ({ madeira: 40 + L * 10, pedra: 20 + L * 5 }) },
  flores:  { e: '💐', t: (a, b) => `Quero fazer uma surpresa para ${b}. Me arruma umas flores?`, need: L => ({ comida: 30 + L * 5 }) },
  sopa:    { e: '🍲', t: (a, b) => `${b} está gripado(a)... Você leva uma comidinha da despensa?`, dish: 1 },
  gato:    { e: '🐈', t: (a, b) => `O gatinho de ${b} sumiu! Me ajuda a procurar pela vila? (toque nele quando achar)`, cat: 1 },
  carta:   { e: '💌', t: (a, b) => `Leva esta cartinha para ${b}? (abra ${b} em 👥 Aldeões ou toque nele(a) na vila)`, letter: 1 },
};
function newFavor() {
  const adults = [...Array(S.pop).keys()].filter(i => !isKid(i));
  if (adults.length < 3) return;
  const a = pick(adults); let b = a; while (b === a) b = pick(adults);
  const k = pick(Object.keys(FAVORS)), F = FAVORS[k], f = { a, b, k, e: now() + 50 * MIN };
  if (F.need) f.need = F.need(S.level);
  if (F.cat) {
    const c = wCentro();
    for (let tries = 0; tries < 40; tries++) {
      const x = c.x + Math.round((Math.random() - 0.5) * 22), y = c.y + Math.round((Math.random() - 0.5) * 22);
      if (inTerritory(x, y, 1, 1) && !placeBlock('ebanco', x, y)) { f.cat = { x: x + 0.5, y: y + 0.6 }; break; }
    }
    if (!f.cat) return;
  }
  S.favor = f;
  toast(`🤝 ${esc(S.names[a])} quer pedir um favor! Toque em 🤝 Favor`);
}
function favorCan(f) {
  const F = FAVORS[f.k];
  if (F.need) return has(f.need);
  if (F.dish) return Object.keys(RECIPES).some(k => S.pantry[k] > 0);
  return false;
}
function favorDone(viaCat) {
  const f = S.favor; if (!f) return;
  const F = FAVORS[f.k];
  if (F.cat && !viaCat) return;
  if (F.need) { if (!has(f.need)) { toast('Recursos insuficientes', 'bad'); return; } pay(f.need); }
  if (F.dish) { const k = Object.keys(RECIPES).find(k => S.pantry[k] > 0); if (!k) { toast('A despensa não tem nenhum prato pronto', 'bad'); return; } S.pantry[k]--; }
  S.favor = null; S.nextFavor = now() + rnd(30, 60) * MIN;
  const r = { ouro: 30 + S.level * 5, xp: 25 };
  grant(r);
  for (const i of [f.a, f.b]) { const P = vp(i); P.h = Math.min(10, (P.h || 0) + 1); const v = W.vill.find(x => x.i === i); if (v) burst('heart', v.x, v.y - 0.8, 6); }
  const novo = S.bff[f.a] !== f.b;
  S.bff[f.a] = f.b; S.bff[f.b] = f.a;
  sfx('love');
  toast(`🤝 Favor feito! ${esc(S.names[f.a])} e ${esc(S.names[f.b])} ${novo ? 'agora são melhores amigos' : 'ficaram ainda mais amigos'} 💛 ${rewardText(r)}`, 'good');
  closeModal();
}
function favorHTML(i) {
  const f = S.favor; if (!f || (f.a !== i && !(f.b === i && FAVORS[f.k].letter))) return '';
  const F = FAVORS[f.k];
  if (f.b === i && F.letter) return `<div class="card req"><b>💌 Uma carta de ${esc(S.names[f.a])}!</b><div class="actions"><button class="btn go" data-a="favorLetter">💌 Entregar a carta</button></div></div>`;
  const can = favorCan(f);
  return `<div class="card req"><b>🤝 Favor</b><div class="letter">“${esc(F.t(S.names[f.a], S.names[f.b]))}”</div>
    <small>Desiste em ${fmtT(f.e - now())} · ${esc(S.names[f.a])} e ${esc(S.names[f.b])} ficam amigos, e você ganha amizade dos dois</small>
    ${F.need ? `<div>${costChips(f.need)}</div>` : ''}
    <div class="actions">${F.need || F.dish ? `<button class="btn ${can ? 'go' : ''}" data-a="favorDo" ${can ? '' : 'disabled'}>${F.e} Ajudar</button>` : F.cat ? `<button class="btn" data-a="favorFind">🔎 Mostrar onde procurar</button>` : ''}</div></div>`;
}
function catHD(ctx, x, y, t) {
  const px = x * TS, py = y * TS, E = (ex, ey, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.fill(); };
  E(px, py + 1, 6, 1.6, 'rgba(0,0,0,.2)'); E(px, py - 3, 5, 3.4, '#f0a040'); E(px + 4, py - 7, 3.2, 3, '#f0a040');
  ctx.fillStyle = '#f0a040'; ctx.beginPath(); ctx.moveTo(px + 2, py - 9); ctx.lineTo(px + 2.6, py - 12); ctx.lineTo(px + 4, py - 9.5); ctx.moveTo(px + 4.5, py - 9.5); ctx.lineTo(px + 6, py - 12); ctx.lineTo(px + 6.4, py - 9); ctx.fill();
  ctx.strokeStyle = '#f0a040'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px - 4, py - 3); ctx.quadraticCurveTo(px - 8, py - 6 + Math.sin(t * 3) * 2, px - 6, py - 10); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.fillRect(px + 3, py - 7.5, 0.9, 0.9); ctx.fillRect(px + 5.2, py - 7.5, 0.9, 0.9);
}

// ======================================================
// BICHINHOS PERDIDOS PARA ADOTAR
// ======================================================
function spawnStray() {
  const kinds = Object.keys(PET_KINDS).filter(k => !PET_KINDS[k].fly), k = pick(kinds), P = PET_KINDS[k], c = wCentro();
  const a = Math.random() * 6.28, r = 7 + Math.random() * 5;
  W.stray = { p: { k, c: pick(P.cols), n: '' }, x: c.x + 1.5 + Math.cos(a) * r, y: c.y + 1.5 + Math.sin(a) * r * 0.7, tx: null, ty: null, wait: 1, phase: 0, dir: 1, moving: false, hop: 0, until: now() + 12 * MIN };
  toast(`${P.e} Apareceu um ${P.n.toLowerCase()} perdido na vila! Toque nele para adotar`);
}
function adoptStray() {
  const e = W.stray; if (!e) return;
  if (S.pets.length >= petCap()) { toast(`Cabem ${petCap()} bichinhos por enquanto (mais a cada 3 níveis)`, 'bad'); return; }
  const P = PET_KINDS[e.p.k], used = new Set(S.pets.map(p => p.n)), name = PET_NAMES.find(n => !used.has(n)) || pick(PET_NAMES);
  const p = { k: e.p.k, n: name, c: e.p.c, fav: -1, love: 2, last: 0, id: Math.random().toString(36).slice(2, 7) };
  S.pets.push(p); const ent = newPetEnt(p); ent.x = e.x; ent.y = e.y; W.pets.push(ent);
  W.stray = null; albumAdd('p', p.k); gainXP(15); sfx('love'); burst('heart', ent.x, ent.y - 0.6, 8);
  toast(`${P.e} ${name} foi adotado(a) de graça! Escolha um aldeão favorito em 🐾 Bichinhos`, 'good');
  if (typeof diaryAdd === 'function') diaryAdd(P.e, `${name}, um(a) ${P.n.toLowerCase()} perdido(a), foi adotado(a) pela vila`);
}

// ======================================================
// FESTAS BRASILEIRAS
// ======================================================
function easter(y) { // computus de Meeus
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da);
}
const dayDiff = (a, b) => Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
const carnavalOn = () => { const n = new Date(), d = dayDiff(n, easter(n.getFullYear())); return d >= -51 && d <= -46; };
const pascoaOn = () => { const n = new Date(), d = dayDiff(n, easter(n.getFullYear())); return d >= -3 && d <= 1; };
const criancasOn = () => { const n = new Date(); return n.getMonth() === 9 && n.getDate() === 12; };
const juninaOn = () => { const n = new Date(), m = n.getMonth() + 1; return m === 6 || (m === 7 && n.getDate() <= 15); };
Object.assign(EVENTS, {
  carnaval: { n: 'Carnaval', e: '🎭', gift: { ouro: 150, festa: 2, comida: 200 }, m: 'É Carnaval! Tem bloquinho dando volta na praça, confete e serpentina 🎉' },
  pascoa:   { n: 'Páscoa', e: '🐣', gift: { ouro: 120, comida: 300, amp: 1 }, m: 'Feliz Páscoa! O coelhinho escondeu 10 ovinhos pela vila: toque neles para achar 🥚' },
  criancas: { n: 'Dia das Crianças', e: '🎈', gift: { ouro: 100, festa: 1, amp: 1 }, m: 'Feliz Dia das Crianças! A criançada ganhou balões e brinca a vila inteira 🎈' },
});
{
  const _eventToday = eventToday;
  eventToday = function () {
    const r = _eventToday(); if (r) return r;
    if (carnavalOn()) return 'carnaval';
    if (pascoaOn()) return 'pascoa';
    if (criancasOn()) return 'criancas';
    return null;
  };
}
// ovinhos de Páscoa
function eggSpots() {
  const c = wCentro(), R = mulberry32(hashStr(S.id + ':ovos:' + new Date().getFullYear()) >>> 0), L = [], g = occGrid();
  for (let tries = 0; tries < 400 && L.length < 10; tries++) {
    const x = c.x + 1 + Math.round((R() - 0.5) * 24), y = c.y + 1 + Math.round((R() - 0.5) * 20);
    if (!inTerritory(x, y, 1, 1) || g[y * MAP + x] || L.some(p => Math.abs(p.x - x) + Math.abs(p.y - y) < 3)) continue;
    L.push({ x, y, c: ['#ff8fb1', '#8fd0ff', '#ffd84a', '#b28cff', '#7ad08a'][L.length % 5] });
  }
  return L;
}
let eggCache = null, eggCacheK = '';
function eggsLeft() {
  if (!pascoaOn() || !S) return [];
  const y = new Date().getFullYear(); if (S.pascoa.y !== y) S.pascoa = { y, got: [] };
  const k = y + ':' + S.R; if (eggCacheK !== k) { eggCache = eggSpots(); eggCacheK = k; }
  return eggCache.map((e, i) => ({ ...e, i })).filter(e => !S.pascoa.got.includes(e.i));
}
function findEgg(e) {
  S.pascoa.got.push(e.i);
  const n = S.pascoa.got.length, r = n >= 10 ? { ouro: 200 + S.level * 20, amp: 2, xp: 50 } : { ouro: 10 + S.level * 2, xp: 5 };
  grant(r); burst('confetti', e.x + 0.5, e.y + 0.5, 12); sfx(n >= 10 ? 'win' : 'coin');
  toast(n >= 10 ? `🐣 Achou todos os 10 ovinhos! O coelhinho deixou um presentão: ${rewardText(r)}` : `🥚 Ovinho ${n}/10! ${rewardText(r)}`, 'good');
  if (n >= 10) { if (typeof giveWear === 'function') giveWear('🐰 Presente do coelhinho:'); if (typeof diaryAdd === 'function') diaryAdd('🐣', 'Caça aos ovos de Páscoa completa: 10 de 10!'); }
}
// bloquinho e quadrilha: aldeões dançando em roda
function rodaSpot() { const sp = stallSpots(); const c = wCentro(); return sp[1] || sp[0] || { x: c.x + 1, y: c.y + 4 }; }
{
  const _wander = wander;
  wander = function (e, dt, sp, radius) {
    if (W.own && W.vill.includes(e) && !e.away && !isKid(e.i) && !e.spot) {
      const bloco = carnavalOn() && e.i % 3 !== 2, quad = juninaOn() && isNight() && e.i % 2 === 0;
      if (bloco || quad) {
        const c = wCentro(), t = performance.now() / 1000;
        let cx, cy, rx, ry, a;
        if (bloco) { cx = c.x + 1.5; cy = c.y + 1.8; rx = 3.4; ry = 2.6; a = t * 0.18 + e.i * 0.55; }
        else { const f = rodaSpot(); cx = f.x + 0.5; cy = f.y + 0.6; rx = 1.6; ry = 1.1; a = -t * 0.35 + e.i * 0.9; }
        const tx = cx + Math.cos(a) * rx, ty = cy + Math.sin(a) * ry, d = Math.hypot(tx - e.x, ty - e.y);
        if (d > 0.08) moveTo(e, tx, ty, sp * (d > 2 ? 1 : 0.6), dt); else e.moving = false;
        e.act = 'dance'; e.party = bloco ? '🎭' : '🔥';
        if (Math.random() < dt * 0.8) addPart('note', e.x, e.y - 0.9);
        return;
      }
    }
    if (e.party) e.party = null;
    return _wander(e, dt, sp, radius);
  };
  const _villBadge = villBadge;
  villBadge = function (v) {
    const b = _villBadge(v); if (b) return b;
    if (photoMode) return null;
    if (v.party) return (performance.now() / 1000 + v.i) % 5 < 2 ? v.party : null;
    if (criancasOn() && isKid(v.i)) return '🎈';
    if (W.own && S && isBday(v.i)) return (performance.now() / 1000 + v.i) % 6 < 3 ? '🎂' : null;
    if (W.own && S && S.favor && S.favor.a === v.i) return '🤝';
    return null;
  };
}
// fogueira, bolo de aniversário, ovinhos, gato sumido e bichinho perdido
function bonfireHD(ctx, x, y, t) {
  const px = x * TS + 16, py = y * TS + 22, E = (ex, ey, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.fill(); };
  E(px, py + 2, 13, 4, 'rgba(0,0,0,.25)');
  ctx.fillStyle = '#6b4526'; for (const a of [-0.5, 0.5, 0]) { ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.fillRect(-11, -2, 22, 4); ctx.restore(); }
  for (let i = 0; i < 3; i++) {
    const f = Math.sin(t * 9 + i * 2) * 2, h = 16 - i * 4;
    ctx.fillStyle = ['#e8462a', '#f6902a', '#ffd84a'][i];
    ctx.beginPath(); ctx.moveTo(px - 8 + i * 2.5, py - 1); ctx.quadraticCurveTo(px - 4 + f, py - h * 0.6, px + f * 0.6, py - h - 4); ctx.quadraticCurveTo(px + 4 - f, py - h * 0.6, px + 8 - i * 2.5, py - 1); ctx.fill();
  }
  const g = ctx.createRadialGradient(px, py - 6, 0, px, py - 6, 46); g.addColorStop(0, 'rgba(255,180,80,.35)'); g.addColorStop(1, 'rgba(255,180,80,0)'); ctx.fillStyle = g; ctx.fillRect(px - 46, py - 52, 92, 92);
  // bandeirinhas
  const cols = ['#e8463c', '#ffd84a', '#3d8fd6', '#5cae45', '#ff8fb1'];
  for (let i = 0; i < 9; i++) { const bx = px - 40 + i * 10, by = py - 34 + Math.sin(i / 8 * Math.PI) * 5; ctx.fillStyle = cols[i % 5]; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 7, by); ctx.lineTo(bx + 3.5, by + 6); ctx.fill(); }
  ctx.strokeStyle = 'rgba(80,60,40,.6)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(px - 42, py - 35); ctx.quadraticCurveTo(px, py - 24, px + 50, py - 35); ctx.stroke();
}
function cakeHD(ctx, x, y, t) {
  const px = x * TS + 16, py = y * TS + 24;
  shadow(ctx, px + 2, py + 2, 13, 3);
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(px - 10, py - 8, 2, 9); ctx.fillRect(px + 8, py - 8, 2, 9);
  ctx.fillStyle = '#fff8ec'; ctx.fillRect(px - 13, py - 11, 26, 4); ctx.fillStyle = '#ff8fb1'; for (let i = 0; i < 6; i++) ctx.fillRect(px - 13 + i * 4.4, py - 8, 2.2, 1.4);
  ctx.fillStyle = '#c07a4a'; rr(ctx, px - 7, py - 19, 14, 8, 2); ctx.fill(); ctx.fillStyle = '#fff0f6'; rr(ctx, px - 7, py - 20, 14, 3.5, 1.5); ctx.fill();
  ctx.fillStyle = '#e8463c'; for (let i = 0; i < 3; i++) ctx.fillRect(px - 4 + i * 4, py - 24, 1.2, 4);
  ctx.fillStyle = '#ffd84a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(px - 3.4 + i * 4, py - 25.5 + Math.sin(t * 12 + i) * 0.4, 0.9, 1.5, 0, 0, 7); ctx.fill(); }
  for (const [dx, c] of [[-16, '#ff8fb1'], [16, '#8fd0ff'], [-19, '#ffd84a']]) { const by = py - 36 + Math.sin(t * 1.6 + dx) * 2; ctx.strokeStyle = 'rgba(80,80,80,.6)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(px + dx, by + 6); ctx.lineTo(px + dx * 0.6, py - 10); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px + dx, by, 4, 5, 0, 0, 7); ctx.fill(); }
}
function eggHD(ctx, e, t) {
  const px = e.x * TS + 16, py = e.y * TS + 22 + Math.sin(t * 2 + e.i) * 0.5;
  shadow(ctx, px, py + 3, 5, 1.6);
  ctx.fillStyle = e.c; ctx.beginPath(); ctx.ellipse(px, py - 2, 4, 5.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(px - 3.6, py - 2.5, 7.2, 1.2); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(px - 2, py - 5.5, 1.2, 1.2);
}
{
  const _vidaItemsHD = vidaItemsHD;
  vidaItemsHD = function (items, ctx, t, inView) {
    _vidaItemsHD(items, ctx, t, inView);
    if (!W.own || !S) return;
    if (juninaOn()) { const f = rodaSpot(); if (inView(f.x, f.y)) items.push({ y: f.y + 0.9, f: () => bonfireHD(ctx, f.x, f.y, t) }); }
    if (bdaysToday().length) { const sp = stallSpots(), c = sp[2] || sp[0]; if (c && inView(c.x, c.y)) items.push({ y: c.y + 0.9, f: () => cakeHD(ctx, c.x, c.y, t) }); }
    for (const e of eggsLeft()) if (inView(e.x, e.y)) items.push({ y: e.y + 0.8, f: () => eggHD(ctx, e, t) });
    const f = S.favor; if (f && f.cat && inView(f.cat.x, f.cat.y)) items.push({ y: f.cat.y, f: () => catHD(ctx, f.cat.x, f.cat.y, t) });
    if (W.stray && inView(W.stray.x, W.stray.y)) items.push({ y: W.stray.y, f: () => { drawPetHD(ctx, W.stray, t); if (cam.z >= 0.7 && !photoMode) bubbleHD(ctx, W.stray.x * TS, W.stray.y * TS - 22, '❔', t); } });
    if (cam.z >= 0.8 && !photoMode) for (const b of S.blds) if (FARM[b.t] && b.l > 0 && farmHave(b) >= Math.max(1, Math.floor(farmCap(b) / 2)) && inView(b.x, b.y)) { const D = BUILDINGS[b.t]; items.push({ y: b.y + D.h + 0.05, f: () => bubbleHD(ctx, (b.x + D.w / 2) * TS, b.y * TS - 6, PANTRY_N[FARM[b.t].item][1], t) }); }
    if (cam.z >= 0.8 && !photoMode) for (const b of S.blds) if (b.broken && inView(b.x, b.y)) items.push({ y: b.y + 1.05, f: () => bubbleHD(ctx, b.x * TS + 16, b.y * TS - 6, '🔨', t) });
  };
  const _vidaItemsP = vidaItemsP;
  vidaItemsP = function (items, g, t, inView, lightsP) {
    _vidaItemsP(items, g, t, inView, lightsP);
    if (!W.own || !S) return;
    if (juninaOn()) { const f = rodaSpot(); if (inView(f.x, f.y)) items.push({ y: f.y + 0.9, f: () => {
      const X = f.x * PT + 8, Y = f.y * PT + 12, k = Math.floor(t * 8) & 1;
      pr(g, X - 6, Y, 12, 2, WOOD[1]); pr(g, X - 4, Y - 2, 8, 2, WOOD[2]);
      pr(g, X - 3, Y - 5 - k, 6, 4, '#e8462a'); pr(g, X - 2, Y - 8 + k, 4, 4, '#f6902a'); pr(g, X - 1, Y - 10 - k, 2, 3, '#ffd84a');
      for (let i = 0; i < 8; i++) pr(g, X - 20 + i * 5, Y - 20 + Math.round(Math.sin(i / 7 * Math.PI) * 3), 3, 2, ['#e8463c', '#ffd84a', '#3d8fd6', '#5cae45'][i % 4]);
      if (lightsP) lightsP.push([X, Y - 4, 30]);
    } }); }
    if (bdaysToday().length) { const sp = stallSpots(), c = sp[2] || sp[0]; if (c && inView(c.x, c.y)) items.push({ y: c.y + 0.9, f: () => {
      const X = c.x * PT + 8, Y = c.y * PT + 12;
      pr(g, X - 7, Y - 6, 14, 2, WHITE[5]); pr(g, X - 6, Y - 4, 1, 5, WOOD[1]); pr(g, X + 5, Y - 4, 1, 5, WOOD[1]);
      pr(g, X - 4, Y - 11, 8, 5, '#c07a4a'); pr(g, X - 4, Y - 12, 8, 2, '#fff0f6'); pr(g, X - 2, Y - 14, 1, 2, '#e8463c'); pr(g, X + 1, Y - 14, 1, 2, '#e8463c'); pr(g, X - 2, Y - 15, 1, 1, GOLDR[4]); pr(g, X + 1, Y - 15, 1, 1, GOLDR[4]);
      pr(g, X - 10, Y - 22 + Math.round(Math.sin(t * 1.6) * 1), 3, 4, '#ff8fb1'); pr(g, X + 8, Y - 21, 3, 4, '#8fd0ff');
    } }); }
    for (const e of eggsLeft()) if (inView(e.x, e.y)) items.push({ y: e.y + 0.8, f: () => { const X = e.x * PT + 8, Y = e.y * PT + 11; pr(g, X - 2, Y - 4, 4, 5, e.c); pr(g, X - 1, Y - 5, 2, 1, e.c); pr(g, X - 2, Y - 2, 4, 1, WHITE[5]); } });
    const f = S.favor; if (f && f.cat && inView(f.cat.x, f.cat.y)) items.push({ y: f.cat.y, f: () => { const X = Math.round(f.cat.x * PT), Y = Math.round(f.cat.y * PT); pr(g, X - 3, Y - 3, 6, 3, '#f0a040'); pr(g, X + 2, Y - 6, 3, 3, '#f0a040'); pr(g, X + 2, Y - 7, 1, 1, '#f0a040'); pr(g, X + 4, Y - 7, 1, 1, '#f0a040'); pr(g, X - 4, Y - 6, 1, 3, '#f0a040'); pr(g, X + 3, Y - 5, 1, 1, OUTC); } });
    if (W.stray && inView(W.stray.x, W.stray.y)) items.push({ y: W.stray.y, f: () => { const e = W.stray; blit(g, petSprite(e.p.k, e.p.c, e.moving ? Math.floor(e.phase / Math.PI) & 1 : 0, (e.dir || 1) < 0 ? -1 : 1), Math.round(e.x * PT), Math.round(e.y * PT)); } });
    if (cam.z >= 0.8 && !photoMode) for (const b of S.blds) if (FARM[b.t] && b.l > 0 && farmHave(b) >= Math.max(1, Math.floor(farmCap(b) / 2)) && inView(b.x, b.y)) { const D = BUILDINGS[b.t]; items.push({ y: b.y + D.h + 0.05, f: () => pxBubble((b.x + D.w / 2) * TS, b.y * TS - 10, PANTRY_N[FARM[b.t].item][1], t) }); }
    if (cam.z >= 0.8 && !photoMode) for (const b of S.blds) if (b.broken && inView(b.x, b.y)) items.push({ y: b.y + 1.05, f: () => pxBubble(b.x * TS + 16, b.y * TS - 10, '🔨', t) });
  };
}

// ======================================================
// CLIMA RARO: tempestade, neblina de manhã e confete de Carnaval
// ======================================================
const stormOn = () => { const w = weatherNow(); return w.k === 'chuva' && hash2(Math.floor(now() / W_SLOT), 9, 77) < 0.35; };
const fogMorning = () => { const h = hourNow(), k = weatherNow().k; return h >= 5 && h < 9 && k !== 'chuva' && k !== 'neblina' && hash2(hashStr(dayStr()) & 0xffff, 3, 91) < 0.4; };
{
  const pg = ALBUM_PAGES.find(p => p.id === 'c');
  if (pg) { const _it = pg.items; pg.items = () => [..._it(), { id: 'tempestade', n: 'Tempestade', e: '⛈️', x: 'Às vezes, na chuva forte' }, { id: 'nevoeiro', n: 'Neblina da manhã', e: '🌁', x: 'Bem cedinho, das 5h às 9h' }]; }
}
let flash = 0, nextFlash = 0;
function stormStep(dt) {
  if (!W.own || !S) return;
  if (stormOn()) {
    const slot = String(Math.floor(now() / W_SLOT));
    if (S.stormSeen !== slot) {
      S.stormSeen = slot;
      albumAdd('c', 'tempestade');
      const fences = S.blds.filter(b => (b.t === 'ecerca' || b.t === 'ecercab') && !b.broken);
      const n = Math.min(fences.length, rnd(1, 3));
      for (let i = 0; i < n; i++) pick(fences).broken = 1;
      if (n) toast(`⛈️ Tempestade! O vento derrubou ${n} pedaço(s) de cerca. Toque no 🔨 para consertar`, 'bad');
    }
    nextFlash -= dt;
    if (nextFlash <= 0) { nextFlash = 4 + Math.random() * 9; flash = 1; setTimeout(() => sfx('boom'), 300 + Math.random() * 900); }
  }
  if (flash > 0) flash = Math.max(0, flash - dt * 2.5);
  if (fogMorning()) albumAdd2('c', 'nevoeiro');
}
function fixFence(b) {
  if (!has({ madeira: 5 })) { toast('Precisa de 5 🪵 para consertar', 'bad'); return; }
  pay({ madeira: 5 }); b.broken = 0; burst('sparkle', b.x + 0.5, b.y + 0.5, 6); sfx('pop'); toast('🔨 Cerca consertada!', 'good');
}
function confettiOverlay(ctx, w, h, t, px) {
  const cols = ['#ff5c8a', '#ffd84a', '#6fd0ff', '#b28cff', '#7dff9a', '#ff8a3c'];
  for (let i = 0; i < 40; i++) {
    const x = (hash2(i, 1, 5) * w + Math.sin(t + i) * 20 + w) % w, y = ((hash2(i, 2, 5) * h + t * (30 + i % 5 * 8)) % (h + 10)) - 5;
    ctx.fillStyle = cols[i % 6]; if (px) ctx.fillRect(Math.round(x), Math.round(y), 1, 1 + (i & 1)); else { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.fillRect(-2, -1, 4, 2); ctx.restore(); }
  }
}
{
  const _vidaSkyHD = vidaSkyHD;
  vidaSkyHD = function (ctx, cw2, ch2, t, dpr2) {
    _vidaSkyHD(ctx, cw2, ch2, t, dpr2);
    ctx.setTransform(dpr2, 0, 0, dpr2, 0, 0);
    if (fogMorning()) { ctx.fillStyle = 'rgba(232,236,240,.28)'; ctx.fillRect(0, 0, cw2, ch2); for (let i = 0; i < 6; i++) { const x = ((hash2(i, 4, 9) * (cw2 + 500) + t * (6 + i * 2)) % (cw2 + 500)) - 250, y = hash2(i, 5, 9) * ch2, r = 200 + hash2(i, 6, 9) * 200; const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(240,242,246,.4)'); gr.addColorStop(1, 'rgba(240,242,246,0)'); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); } }
    if (stormOn()) { ctx.fillStyle = 'rgba(20,24,40,.16)'; ctx.fillRect(0, 0, cw2, ch2); }
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.55})`; ctx.fillRect(0, 0, cw2, ch2); }
    if (W.own && carnavalOn() && !photoMode) confettiOverlay(ctx, cw2, ch2, t, false);
  };
  const _vidaSkyP = vidaSkyP;
  vidaSkyP = function (g, ox, oy, w, h, t) {
    _vidaSkyP(g, ox, oy, w, h, t);
    if (fogMorning()) { g.fillStyle = 'rgba(232,236,240,.32)'; g.fillRect(ox, oy, w, h); }
    if (stormOn()) { g.fillStyle = 'rgba(20,24,40,.18)'; g.fillRect(ox, oy, w, h); }
    if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 0.55})`; g.fillRect(ox, oy, w, h); }
    if (W.own && carnavalOn() && !photoMode) { g.save(); g.translate(ox, oy); confettiOverlay(g, w, h, t, true); g.restore(); }
  };
}

// ======================================================
// LIGAÇÕES COM O JOGO
// ======================================================
{
  const _initVida = initVida;
  initVida = function () { _initVida(); W.stray = null; };
  const _vidaStep = vidaStep;
  vidaStep = function (dt) {
    _vidaStep(dt);
    try { stormStep(dt); } catch (e) { /* tanto faz */ }
    const e = W.stray;
    if (e) { e.phase += dt * 6; wander(e, dt, PET_KINDS[e.p.k].sp, 5); if (now() > e.until) { W.stray = null; } }
  };
  const _vidaTick = vidaTick;
  vidaTick = function () {
    _vidaTick();
    if (!W.own || !S || noSave) return;
    growUps();
    const f = S.favor;
    if (f && (now() > f.e || f.a >= S.pop || f.b >= S.pop)) { if (now() > f.e) toast(`🤝 ${esc(S.names[f.a] || '')} resolveu o favor sozinho(a). Fica para a próxima!`); S.favor = null; S.nextFavor = now() + 20 * MIN; }
    if (!S.favor && S.level >= 3 && now() > (S.nextFavor || 0)) { S.nextFavor = now() + rnd(25, 50) * MIN; if (S.nextFavor) newFavor(); }
    if (!W.stray && S.level >= 2 && now() > (S.nextStray || 0)) { S.nextStray = now() + rnd(45, 90) * MIN; if (S.pets.length < petCap()) spawnStray(); }
    for (const i of bdaysToday()) { const k = 'bdT' + new Date().getFullYear(); const P = vp(i); if (P[k]) continue; P[k] = 1; toast(`🎂 Hoje é aniversário de ${esc(S.names[i])}! Dê de presente o prato favorito para amizade em dobro`, 'good'); }
  };
  const _vidaMood = vidaMood;
  vidaMood = function (sat, fel) {
    _vidaMood(sat, fel);
    const bd = bdaysToday(); if (bd.length) fel.push({ e: '🎂', n: `Aniversário de ${bd.map(i => S.names[i]).join(', ')}`, v: 5 });
    if (carnavalOn()) fel.push({ e: '🎭', n: 'Carnaval', v: 10 });
    if (pascoaOn()) fel.push({ e: '🐣', n: 'Páscoa', v: 6 });
    if (criancasOn()) fel.push({ e: '🎈', n: 'Dia das Crianças', v: 8 });
    const br = S.blds.filter(b => b.broken).length; if (br) fel.push({ e: '🔨', n: 'Cerca quebrada pela tempestade', v: -Math.min(6, br * 2) });
    const bff = Object.keys(S.bff).length / 2; if (bff >= 1) sat.push({ e: '🤝', n: 'Vizinhos amigos', v: Math.min(8, Math.round(bff * 2)) });
  };
  const _tapVidaFirst = tapVidaFirst;
  tapVidaFirst = function (w, sx, sy) {
    if (_tapVidaFirst(w, sx, sy)) return true;
    if (!W.own || !S) return false;
    const tx = w.x / TS, ty = w.y / TS;
    const egg = eggsLeft().find(e => Math.abs(tx - (e.x + 0.5)) < 0.7 && Math.abs(ty - (e.y + 0.5)) < 0.8);
    if (egg) { findEgg(egg); return true; }
    const f = S.favor; if (f && f.cat && Math.hypot(tx - f.cat.x, ty - f.cat.y + 0.2) < 0.8) { burst('heart', f.cat.x, f.cat.y - 0.5, 8); favorDone(true); return true; }
    if (W.stray && Math.hypot(tx - W.stray.x, ty - W.stray.y + 0.2) < 0.8) { openModal('message', { t: `${PET_KINDS[W.stray.p.k].e} Bichinho perdido`, m: `Um(a) ${PET_KINDS[W.stray.p.k].n.toLowerCase()} apareceu sozinho(a) na vila, com fome e frio. Quer adotar? É de graça! <div class="actions center"><button class="btn go" data-a="adoptStray">💗 Adotar</button></div>` }); return true; }
    return false;
  };
  const _tapVidaHit = tapVidaHit;
  tapVidaHit = function (h) {
    if (h.kind === 'bld' && W.own) {
      const b = h.ref;
      if (FARM[b.t] && farmHave(b) > 0) { farmCollect(b); renderHUD(); return true; }
      if (b.broken) { fixFence(b); renderHUD(); return true; }
    }
    return _tapVidaHit(h);
  };
  const _bldExtra = bldExtra;
  bldExtra = function (b) {
    let h = _bldExtra(b);
    if (FARM[b.t]) h = farmHTML(b) + h;
    if (b.t === 'escola' && b.l > 0) { const kids = [...Array(S.pop).keys()].filter(isKid); h = `<div class="card"><b>🎒 Criançada</b><br><small>${kids.length ? `${kids.map(i => esc(S.names[i])).join(', ')} ${hourNow() >= 7 && hourNow() < 12 ? 'estão na aula agora 📚' : 'vêm para a aula das 7h ao meio-dia e brincam à tarde'}` : 'Nenhuma criança na vila ainda. Os casais têm bebês!'}</small></div>` + h; }
    if (b.broken) h = `<div class="card row"><span class="be">🔨</span><div class="grow1"><b>Quebrou na tempestade</b></div><button class="btn go" data-a="fixFence" data-v="${b.id}">Consertar (5 🪵)</button></div>` + h;
    return h;
  };
  const _aldeao = VMODALS.aldeao;
  VMODALS.aldeao = function (i) {
    let h = _aldeao(i); if (!h || i >= S.pop) return h;
    const P = vp(i), fav = RECIPES[favDish(i)], bf = S.bff[i];
    let extra = `<div class="card"><small>🎂 Aniversário: <b>${bdayTxt(i)}</b>${isBday(i) ? ' · <b>é hoje!</b> 🎉' : ''} · prato favorito: ${fav.e} ${fav.n}`;
    if (bf != null && bf < S.pop) extra += `<br>🤝 Melhor amigo(a): <b>${esc(S.names[bf])}</b>`;
    if (P.par) extra += `<br>👨‍👩‍👧 Filho(a) de ${P.par.filter(j => j >= 0 && j < S.pop).map(j => esc(S.names[j])).join(' e ')}`;
    if (isKid(i)) extra += `<br>${hourNow() >= 7 && hourNow() < 12 ? '📚 Hora da escola' : '🪀 Hora de brincar'}`;
    extra += '</small></div>';
    return h.replace('<div class="card"><label class="mini">Mudar o nome', favorHTML(i) + extra + '<div class="card"><label class="mini">Mudar o nome');
  };
  const _upcoming = upcoming;
  upcoming = function () {
    const L = _upcoming(), t = now(), lim = t + 6 * H;
    for (const b of S.blds) if (FARM[b.t] && b.l > 0) { const left = farmCap(b) - farmHave(b); if (left > 0) { const at = (b.fp || t) + farmCap(b) / farmRate(b); if (at > t && at < lim) L.push({ at, m: `${FARM[b.t].e} O ${FARM[b.t].n.toLowerCase()} está cheio!` }); } }
    for (const b of S.blds) if (b.t === 'horta' && b.crop && b.pt + b.dur > t && b.pt + b.dur < lim) L.push({ at: b.pt + b.dur, m: `🥕 ${SEEDS[b.crop].e} ${SEEDS[b.crop].n} pronto para colher na horta!` });
    return L.sort((a, b) => a.at - b.at).slice(0, 24);
  };
}
Object.assign(VACTIONS, {
  farmCollect: id => { const b = S.blds.find(x => x.id === +id || x.id === id); if (b && farmCollect(b)) renderModal(true); },
  knit: () => { knit(); renderModal(true); },
  favorDo: () => favorDone(),
  favorLetter: () => favorDone(),
  favorFind: () => { const f = S.favor; if (f && f.cat) { closeModal(); const a = Math.random() * 6.28; focusOn(f.cat.x + Math.cos(a) * 3, f.cat.y + Math.sin(a) * 2); toast('🔎 Ele foi visto por aqui... procure com calma!'); } },
  adoptStray: () => { adoptStray(); closeModal(); },
  fixFence: id => { const b = S.blds.find(x => x.id === +id || x.id === id); if (b) { fixFence(b); renderModal(true); } },
});
// carta: entregar abre o aldeão B
{
  const _favorCan = favorCan;
  favorCan = f => (FAVORS[f.k].letter ? true : _favorCan(f));
}
