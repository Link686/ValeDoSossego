// Vale do Sossego — horta com sementes, cozinha e receitas, feira de sábado, festa da colheita e patos no rio
'use strict';

EXTRA_STATE.pantry = {};
EXTRA_STATE.buffs = {};
EXTRA_STATE.feira = { d: '', b: {} };
EXTRA_STATE.abob = { m: '', kg: 0, done: '' };

// ======================================================
// HORTA COM SEMENTES
// ======================================================
const SEEDS = {
  alface:   { n: 'Alface',   e: '🥬', min: 6,  lv: 2, cost: 6,  y: 14, good: ['outono', 'inverno', 'primavera'], c: '#7ac24a' },
  cenoura:  { n: 'Cenoura',  e: '🥕', min: 12, lv: 2, cost: 10, y: 26, good: ['outono', 'inverno', 'primavera'], c: '#f08a24' },
  milho:    { n: 'Milho',    e: '🌽', min: 20, lv: 2, cost: 12, y: 42, good: ['verao', 'primavera'], c: '#f6d04a' },
  tomate:   { n: 'Tomate',   e: '🍅', min: 15, lv: 3, cost: 12, y: 32, good: ['verao', 'primavera'], c: '#e8463c' },
  morango:  { n: 'Morango',  e: '🍓', min: 25, lv: 4, cost: 16, y: 36, good: ['primavera', 'inverno'], c: '#e0384f' },
  abobora:  { n: 'Abóbora',  e: '🎃', min: 40, lv: 4, cost: 20, y: 70, good: ['outono', 'verao'], c: '#f39a2a' },
  girassol: { n: 'Girassol', e: '🌻', min: 30, lv: 5, cost: 15, y: 10, good: ['verao'], c: '#ffd23f', gold: 1 },
};
const PANTRY_N = {
  alface: ['Alface', '🥬'], cenoura: ['Cenoura', '🥕'], milho: ['Milho', '🌽'], tomate: ['Tomate', '🍅'], morango: ['Morango', '🍓'], abobora: ['Abóbora', '🎃'], girassol: ['Sementes de girassol', '🌻'],
  fruta: ['Frutas', '🍎'], peixe: ['Peixe', '🐟'], adubo: ['Adubo mágico', '🧪'],
};
BUILDINGS.horta = { n: 'Horta', e: '🥕', w: 2, h: 2, lv: 2, cost: { madeira: 50, comida: 20 }, t: 30, max: c => 2 + c,
  d: 'Você escolhe a semente, espera crescer e colhe: comida e ingredientes para a cozinha. Cada planta gosta de uma estação.' };
UPH.horta = 8; BLD_TOP.horta = 0; FLATP.horta = 1;

const seedOk = (k, se = seasonOf()) => SEEDS[k].good.includes(se);
const hortaSpeed = b => 1 + 0.15 * (b.l - 1);
const hortaProg = b => (b.crop ? clamp((now() - b.pt) / b.dur, 0, 1) : 0);
const hortaReady = b => b.l > 0 && b.crop && now() >= b.pt + b.dur;
const harvestFest = () => colheitaOn();
function plantSeed(b, k, adubo) {
  const P = SEEDS[k];
  if (!b || b.t !== 'horta' || b.l < 1 || b.crop) return;
  if (S.level < P.lv) { toast(`${P.e} ${P.n} libera no nível ${P.lv}`, 'bad'); return; }
  if (S.res.comida < P.cost) { toast('Falta comida para as sementes', 'bad'); return; }
  if (adubo && !(S.pantry.adubo > 0)) return;
  S.res.comida -= P.cost;
  if (adubo) S.pantry.adubo--;
  b.crop = k; b.pt = now(); b.last = k;
  b.dur = Math.round(P.min * MIN / hortaSpeed(b) * (seedOk(k) ? 1 : 2) * (adubo ? 0.5 : 1));
  burst('leaf', b.x + 1, b.y + 1, 6); sfx('pop'); touchWorld();
  toast(`🌱 ${P.e} ${P.n} plantado! Fica pronto em ${fmtT(b.dur)}`);
}
function harvestHorta(b) {
  if (!hortaReady(b)) return false;
  const P = SEEDS[b.crop], k = b.crop, f = (1 + 0.25 * (b.l - 1)) * (harvestFest() ? 1.5 : 1);
  const r = { comida: Math.round(P.y * f), xp: Math.round(3 + P.min / 5) };
  if (P.gold) r.ouro = Math.round((8 + S.level * 2) * f);
  const items = 2 + Math.floor(b.l / 2);
  grant(r);
  S.pantry[k] = (S.pantry[k] || 0) + items;
  let extra = '';
  if (k === 'abobora') {
    const kg = Math.round((3 + Math.random() * (8 + b.l * 3) + (Math.random() < 0.08 ? 10 : 0)) * 10) / 10;
    const m = dayStr().slice(0, 7);
    if (S.abob.m !== m) { S.abob.m = m; S.abob.kg = 0; }
    if (kg > S.abob.kg) { S.abob.kg = kg; extra = ` · 🏆 recorde do mês: ${kg} kg!`; } else extra = ` · ${kg} kg`;
  }
  S.stats.harvests = (S.stats.harvests || 0) + 1;
  if (S.stats.harvests === 1 && typeof diaryAdd === 'function') diaryAdd('🧺', `Primeira colheita da horta: ${P.e} ${P.n}`);
  b.crop = null; b.pt = 0; b.dur = 0;
  burst('sparkle', b.x + 1, b.y + 0.6, 12);
  addFloat(b.x + 1, b.y - 0.4, `${P.e} +${items} · ${rewardText(r)}`);
  toast(`🧺 Colheu ${P.e} ${P.n}! +${items} para a cozinha${extra}`, 'good');
  sfx('coin'); touchWorld();
  return true;
}
function hortaHTML(b) {
  if (b.l < 1) return '';
  if (b.crop) {
    const P = SEEDS[b.crop], ready = hortaReady(b);
    return `<div class="card"><div class="row"><span class="be">${P.e}</span><div class="grow1"><b>${P.n}</b> ${ready ? '· pronto para colher! 🧺' : `· cresce em ${fmtT(b.pt + b.dur - now())}`}
      <div class="bar"><i style="width:${Math.round(hortaProg(b) * 100)}%"></i></div></div>${ready ? `<button class="btn go" data-a="hortaColher" data-v="${b.id}">🧺 Colher</button>` : ''}</div>
      <small>${seedOk(b.crop) ? '🌞 Está na estação certa' : '🐢 Fora da estação: cresce na metade da velocidade'}${harvestFest() ? ' · 🎃 Festa da colheita: rende 50% a mais!' : ''}</small></div>`;
  }
  const se = seasonOf(), ad = S.pantry.adubo || 0;
  const rows = Object.keys(SEEDS).map(k => {
    const P = SEEDS[k], lock = S.level < P.lv, ok = seedOk(k, se), ms = P.min * MIN / hortaSpeed(b) * (ok ? 1 : 2);
    return `<div class="seed ${lock ? 'lock' : ''}"><span class="be">${P.e}</span><div class="grow1"><b>${P.n}</b> ${ok ? '🌞' : '🐢'}<br><small>${lock ? `🔒 nível ${P.lv}` : `${fmtT(ms)} · 🍖 ${P.cost} · rende ${P.y}${P.gold ? ' + 🪙' : ''} 🍖`}</small></div>
      ${lock ? '' : `<button class="btn small ${ok ? 'go' : ''}" data-a="hortaPlant" data-v="${b.id}" data-k="${k}">🌱</button>${ad ? `<button class="btn small" data-a="hortaPlant" data-v="${b.id}" data-k="${k}" data-ad="1" title="Com adubo: metade do tempo">🧪</button>` : ''}`}</div>`;
  }).join('');
  return `<div class="card"><b>🌱 O que plantar?</b> <small class="muted">🌞 estação certa · 🐢 fora da estação${ad ? ` · 🧪 ${ad} adubo(s)` : ''}</small>
    ${b.last && SEEDS[b.last] && S.level >= SEEDS[b.last].lv ? `<div class="actions"><button class="btn go" data-a="hortaPlant" data-v="${b.id}" data-k="${b.last}">🔁 Plantar ${SEEDS[b.last].e} de novo</button></div>` : ''}
    <div class="seeds">${rows}</div></div>`;
}

// ---------- desenho da horta (modo detalhado) ----------
function plantHD(ctx, k, st, x, y, t, i) {
  const P = SEEDS[k], sw = Math.sin(t * 2 + i) * 0.6;
  const E = (ex, ey, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.fill(); };
  if (st === 0) { E(x, y, 3, 1.6, '#5a3a20'); E(x, y - 0.6, 0.9, 0.9, '#c8b07a'); return; }
  if (st === 1) { ctx.strokeStyle = '#5cae45'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sw, y - 3); ctx.stroke(); E(x - 1.5 + sw, y - 3.2, 1.6, 0.9, '#6cc055'); E(x + 1.5 + sw, y - 3.6, 1.6, 0.9, '#6cc055'); return; }
  const ripe = st === 3;
  switch (k) {
    case 'milho': case 'girassol': {
      const h = ripe ? 13 : 9;
      ctx.strokeStyle = '#4c9a3c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sw, y - h); ctx.stroke();
      E(x - 2.5 + sw * 0.5, y - h * 0.5, 2.6, 0.9, '#5cae45'); E(x + 2.5 + sw * 0.5, y - h * 0.65, 2.6, 0.9, '#5cae45');
      if (ripe && k === 'milho') { E(x + 1.5 + sw, y - h * 0.55, 1.4, 2.8, '#f6d04a'); E(x + 1.2 + sw, y - h * 0.4, 1.4, 1.2, '#7ac24a'); }
      if (ripe && k === 'girassol') { for (let a = 0; a < 8; a++) E(x + sw + Math.cos(a * 0.785) * 2.6, y - h + Math.sin(a * 0.785) * 2.6, 1.6, 1.6, '#ffd23f'); E(x + sw, y - h, 1.8, 1.8, '#6b4526'); }
      break;
    }
    case 'abobora':
      ctx.strokeStyle = '#4c9a3c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x, y - 3, x + 4, y - 1); ctx.stroke();
      E(x - 3, y - 2, 2.4, 1.4, '#5cae45'); E(x + 3, y - 2.5, 2.4, 1.4, '#5cae45');
      if (ripe) { E(x, y - 2.4, 4.4, 3.2, '#e0802a'); E(x - 1.5, y - 2.4, 1.6, 3, '#f39a2a'); E(x + 1.5, y - 2.4, 1.6, 3, '#f39a2a'); ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 0.5, y - 6.4, 1, 1.8); }
      else E(x, y - 1.8, 2.4, 1.8, '#9ac24a');
      break;
    case 'tomate':
      ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 9); ctx.stroke(); ctx.strokeStyle = '#8a6038'; ctx.beginPath(); ctx.moveTo(x + 1.5, y); ctx.lineTo(x + 1.5, y - 10); ctx.stroke();
      E(x - 2, y - 5, 2.4, 1.6, '#4c9a3c'); E(x + 2, y - 7.5, 2.4, 1.6, '#4c9a3c');
      if (ripe) { E(x - 1.5, y - 3.5, 1.6, 1.6, '#e8463c'); E(x + 2, y - 5.5, 1.6, 1.6, '#e8463c'); E(x - 1, y - 8, 1.4, 1.4, '#f06a4c'); }
      break;
    case 'morango':
      E(x, y - 1.5, 4, 2.2, '#3f8a3a'); E(x - 1, y - 2.4, 2.4, 1.4, '#5cae45');
      if (ripe) { for (const [dx, dy] of [[-2.5, -0.5], [2, -1], [0, 0.4]]) { ctx.fillStyle = '#e0384f'; ctx.beginPath(); ctx.moveTo(x + dx - 1.3, y + dy - 1); ctx.lineTo(x + dx + 1.3, y + dy - 1); ctx.lineTo(x + dx, y + dy + 1.4); ctx.fill(); } }
      break;
    case 'cenoura':
      for (let j = -1; j <= 1; j++) { ctx.strokeStyle = '#4c9a3c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 0.5); ctx.lineTo(x + j * 2.5 + sw, y - (ripe ? 7 : 5)); ctx.stroke(); }
      if (ripe) { ctx.fillStyle = '#f08a24'; ctx.beginPath(); ctx.moveTo(x - 1.8, y - 0.5); ctx.lineTo(x + 1.8, y - 0.5); ctx.lineTo(x, y + 2); ctx.fill(); }
      break;
    default: // alface
      E(x, y - 2, ripe ? 4 : 3, ripe ? 3 : 2.2, '#5cae45'); E(x - 0.6, y - 2.6, ripe ? 2.6 : 1.8, ripe ? 2 : 1.4, '#8ad05a');
  }
  if (ripe && Math.sin(t * 3 + i * 1.7) > 0.93) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 0.6, y - 9, 1.2, 1.2); }
}
function drawHortaHD(ctx, L, px, py, pw, ph, t, b) {
  const winter = seasonOf() === 'inverno', tier = tierOf(L);
  ctx.fillStyle = '#6e4520'; ctx.fillRect(px + 2, py + 3, pw - 4, ph - 5);
  for (let r = 0; r < 3; r++) { const y = py + 8 + r * 17; ctx.fillStyle = '#8b5a2b'; rr(ctx, px + 5, y, pw - 10, 12, 3); ctx.fill(); ctx.fillStyle = '#9c6a38'; ctx.fillRect(px + 7, y + 1, pw - 14, 1.5); }
  if (b && b.crop) {
    const pr2 = hortaProg(b), st = hortaReady(b) ? 3 : Math.min(2, Math.floor(pr2 * 3));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) plantHD(ctx, b.crop, st, px + 11 + c * 14, py + 16 + r * 17, t, r * 4 + c);
  } else if (winter) { ctx.fillStyle = 'rgba(245,250,255,.75)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(px + 10 + hash2(i, px, 5) * (pw - 20), py + 10 + hash2(py, i, 6) * (ph - 20), 8, 3.5, 0, 0, 7); ctx.fill(); } }
  // cerquinha baixa
  ctx.fillStyle = '#8a5a30';
  for (let x = px + 2; x <= px + pw - 4; x += 10) { ctx.fillRect(x, py + 1, 2, 6); ctx.fillRect(x, py + ph - 6, 2, 6); }
  ctx.fillRect(px + 2, py + 3, pw - 4, 1.5); ctx.fillRect(px + 2, py + ph - 4, pw - 4, 1.5);
  // plaquinha
  const sx = px + pw - 12, sy = py + ph - 10;
  ctx.fillStyle = '#6b4526'; ctx.fillRect(sx + 3, sy, 1.6, 9);
  ctx.fillStyle = '#e8d6b0'; rr(ctx, sx - 2, sy - 7, 12, 8, 1.5); ctx.fill();
  ctx.font = '6px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
  ctx.fillText(b && b.crop ? SEEDS[b.crop].e : '🌱', sx + 4, sy - 3); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  if (tier >= 2) { ctx.fillStyle = '#7a8a9a'; rr(ctx, px + 4, py + ph - 11, 7, 5, 1.5); ctx.fill(); ctx.fillRect(px + 10, py + ph - 10, 3, 1.2); }
}
{
  const _drawBldShape = drawBldShape;
  drawBldShape = function (ctx, type, L, px, py, pw, ph, t, b) {
    if (type === 'horta') return drawHortaHD(ctx, L, px, py, pw, ph, t, b);
    return _drawBldShape(ctx, type, L, px, py, pw, ph, t, b);
  };
}

// ---------- desenho da horta (pixel art) ----------
BLD.horta = (b, o) => {
  const Y = o.Y0, bw = o.bw, sn = o.snow;
  b.rf(7, Y + 1, bw - 2, 30, (x, y) => (bay(x, y) < 0.3 ? DIRT[1] : DIRT[2]));
  for (let r = 0; r < 3; r++) b.rf(8, Y + 3 + r * 9, bw - 4, 6, (x, y, i, j) => (j === 0 ? DIRT[4] : sn && (i * 3 + j) % 5 === 0 ? WHITE[5] : bay(x, y) < 0.4 ? DIRT[2] : DIRT[3]));
  for (let x = 7; x <= bw + 4; x += 5) { b.r(x, Y, 1, 3, WOOD[2]); b.r(x, Y + 29, 1, 3, WOOD[2]); }
  b.r(7, Y + 1, bw - 2, 1, WOOD[3]); b.r(7, Y + 30, bw - 2, 1, WOOD[3]);
  b.r(bw - 1, Y + 24, 1, 5, WOOD[1]); b.r(bw - 3, Y + 21, 6, 4, PLAST[5]);
};
const PCOL = { alface: [GREEN[4], GREEN[5]], cenoura: [GREEN[3], '#f08a24'], milho: [GREEN[3], '#f6d04a'], tomate: [GREEN[3], '#e8463c'], morango: [GREEN[2], '#e0384f'], abobora: [GREEN[3], '#f39a2a'], girassol: [GREEN[3], '#ffd23f'] };
function plantP(g, k, st, X, Y) {
  const [L, F] = PCOL[k];
  if (st === 0) { pr(g, X, Y, 2, 1, DIRT[1]); return; }
  if (st === 1) { pr(g, X, Y - 1, 1, 1, GREEN[4]); pr(g, X - 1, Y - 2, 1, 1, GREEN[5]); pr(g, X + 1, Y - 2, 1, 1, GREEN[5]); return; }
  const ripe = st === 3;
  if (k === 'milho' || k === 'girassol') { const h = ripe ? 7 : 5; pr(g, X, Y - h, 1, h, L); pr(g, X - 1, Y - 3, 1, 1, GREEN[5]); pr(g, X + 1, Y - 4, 1, 1, GREEN[5]); if (ripe) { if (k === 'milho') pr(g, X + 1, Y - 5, 1, 2, F); else { pr(g, X - 1, Y - h - 1, 3, 3, F); pr(g, X, Y - h, 1, 1, WOOD[2]); } } return; }
  if (k === 'abobora') { pr(g, X - 2, Y - 1, 5, 1, L); if (ripe) { pr(g, X - 1, Y - 3, 4, 3, F); pr(g, X, Y - 4, 1, 1, WOOD[1]); pr(g, X - 1, Y - 3, 1, 1, '#ffc060'); } else pr(g, X, Y - 2, 2, 1, GREEN[4]); return; }
  if (k === 'tomate') { pr(g, X, Y - 5, 1, 5, L); pr(g, X + 1, Y - 6, 1, 6, WOOD[2]); if (ripe) { pr(g, X - 1, Y - 3, 1, 1, F); pr(g, X + 1, Y - 4, 1, 1, F); pr(g, X - 1, Y - 5, 1, 1, F); } else pr(g, X - 1, Y - 3, 1, 1, GREEN[5]); return; }
  if (k === 'cenoura') { pr(g, X - 1, Y - 3, 1, 2, L); pr(g, X, Y - 4, 1, 3, L); pr(g, X + 1, Y - 3, 1, 2, L); if (ripe) pr(g, X - 1, Y - 1, 3, 1, F); return; }
  if (k === 'morango') { pr(g, X - 2, Y - 2, 5, 2, L); if (ripe) { pr(g, X - 2, Y - 1, 1, 1, F); pr(g, X + 1, Y - 2, 1, 1, F); pr(g, X + 2, Y, 1, 1, F); } return; }
  pr(g, X - 1, Y - 2, 3, 2, ripe ? GREEN[4] : GREEN[3]); if (ripe) pr(g, X, Y - 3, 1, 1, GREEN[5]);
}
{
  const _drawBldP = drawBldP;
  drawBldP = function (g, b, t, lit, season, lightsP, part) {
    _drawBldP(g, b, t, lit, season, lightsP, part);
    if (part || b.t !== 'horta' || b.l === 0 || !b.crop) return;
    const st = hortaReady(b) ? 3 : Math.min(2, Math.floor(hortaProg(b) * 3)), X = b.x * PT, Y = b.y * PT;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) plantP(g, b.crop, st, X + 4 + c * 7, Y + 7 + r * 9);
    if (st === 3 && Math.sin(t * 3 + b.x) > 0.9) pr(g, X + 16, Y + 2, 1, 1, '#ffffff');
  };
}

// ======================================================
// COZINHA E RECEITAS
// ======================================================
const BUFFS = {
  fartura: { n: 'Fartura', e: '🍖', ms: 30 * MIN, res: { comida: 0.2 }, d: '🍖 Comida +20%' },
  forca:   { n: 'Força',   e: '💪', ms: 30 * MIN, res: { madeira: 0.2, pedra: 0.2 }, d: '🪵 Madeira e 🪨 pedra +20%' },
  brilho:  { n: 'Brilho',  e: '✨', ms: 30 * MIN, res: { ouro: 0.2, ferro: 0.2 }, d: '🪙 Ouro e 🔩 ferro +20%' },
  alegria: { n: 'Alegria', e: '😄', ms: 60 * MIN, fel: 12, d: '😄 Felicidade +12' },
  saude:   { n: 'Saúde',   e: '💚', ms: 60 * MIN, sat: 12, d: '👍 Satisfação +12' },
  pressa:  { n: 'Disposição', e: '🏃', ms: 30 * MIN, walk: 0.15, d: '🏃 Aldeões 15% mais rápidos' },
};
const RECIPES = {
  pao:     { n: 'Pão de milho',      e: '🍞', at: 'padaria', need: { milho: 2, comida: 20 }, buff: 'fartura' },
  bolo:    { n: 'Bolo de cenoura',   e: '🍰', at: 'padaria', need: { cenoura: 2, comida: 30, ouro: 5 }, buff: 'alegria' },
  torta:   { n: 'Torta de abóbora',  e: '🥧', at: 'padaria', need: { abobora: 1, comida: 40 }, buff: 'forca' },
  geleia:  { n: 'Geleia de frutas',  e: '🍯', at: 'padaria', need: { fruta: 2, morango: 1 }, buff: 'brilho' },
  suco:    { n: 'Suco de morango',   e: '🧃', at: 'taverna', need: { morango: 2 }, buff: 'alegria' },
  salada:  { n: 'Salada fresquinha', e: '🥗', at: 'taverna', need: { alface: 2, tomate: 1 }, buff: 'saude' },
  sopa:    { n: 'Sopa de legumes',   e: '🍲', at: 'taverna', need: { cenoura: 1, alface: 1, comida: 15 }, buff: 'pressa' },
  pamonha: { n: 'Pamonha',           e: '🌽', at: 'taverna', need: { milho: 3 }, buff: 'fartura' },
  peixada: { n: 'Peixe assado',      e: '🍤', at: 'taverna', need: { peixe: 1, tomate: 1 }, buff: 'forca' },
  pipoca:  { n: 'Pipoca doce',       e: '🍿', at: 'padaria', need: { milho: 1, girassol: 1 }, buff: 'alegria' },
};
const hasNeed = need => Object.keys(need).every(k => (RES[k] ? S.res[k] : S.pantry[k] || 0) >= need[k]);
const needTxt = need => Object.keys(need).map(k => { const have = RES[k] ? S.res[k] : S.pantry[k] || 0, ok = have >= need[k]; return `<span class="${ok ? '' : 'bad'}">${RES[k] ? RES[k].e : PANTRY_N[k][1]} ${need[k]}</span>`; }).join(' ');
function cook(k) {
  const R = RECIPES[k];
  if (!R || !hasNeed(R.need)) { toast('Faltam ingredientes', 'bad'); return; }
  for (const n in R.need) { if (RES[n]) S.res[n] -= R.need[n]; else S.pantry[n] -= R.need[n]; }
  S.pantry[k] = (S.pantry[k] || 0) + 1;
  S.stats.cooked = (S.stats.cooked || 0) + 1;
  if (S.stats.cooked === 1 && typeof diaryAdd === 'function') diaryAdd('🍳', `Primeira receita da cozinha: ${R.e} ${R.n}`);
  gainXP(4); sfx('good');
  toast(`🍳 ${R.e} ${R.n} pronto! Sirva para a vila ou dê de presente para um aldeão`, 'good');
}
function serveDish(k) {
  const R = RECIPES[k];
  if (!R || !(S.pantry[k] > 0)) return;
  S.pantry[k]--;
  const B = BUFFS[R.buff], cur = Math.max(now(), S.buffs[R.buff] || 0);
  S.buffs[R.buff] = Math.min(now() + 3 * H, cur + B.ms);
  burst('confetti', C0 + 0.5, C0 + 1, 18); sfx('win');
  toast(`😋 A vila comeu ${R.e} ${R.n}! ${B.d} por ${fmtT(S.buffs[R.buff] - now())}`, 'good');
}
function giveDish(k, i) {
  const R = RECIPES[k];
  if (!R || !(S.pantry[k] > 0) || i == null || i >= S.pop) return;
  S.pantry[k]--;
  const P = vp(i); P.h = Math.min(10, (P.h || 0) + 1);
  const v = W.vill.find(x => x.i === i); if (v) burst('heart', v.x, v.y - 0.8, 6);
  sfx('love'); toast(`💗 ${esc(S.names[i])} amou o(a) ${R.e} ${R.n}! Mais amizade com você`, 'good');
}
const buffOn = k => (S && S.buffs && S.buffs[k] > now());
const buffRes = res => { let v = 0; for (const k in BUFFS) if (BUFFS[k].res && BUFFS[k].res[res] && buffOn(k)) v += BUFFS[k].res[res]; return v; };
function buffWalk() { return S && buffOn('pressa') ? 1 + BUFFS.pressa.walk : 1; }
{
  const _gatherMult = gatherMult;
  gatherMult = function (res) { return _gatherMult(res) * (1 + buffRes(res)); };
  const _vidaMood = vidaMood;
  vidaMood = function (sat, fel) {
    _vidaMood(sat, fel);
    for (const k in BUFFS) if (buffOn(k)) { const B = BUFFS[k]; if (B.fel) fel.push({ e: B.e, n: `Comidinha gostosa (${B.n})`, v: B.fel }); if (B.sat) sat.push({ e: B.e, n: `Comidinha saudável (${B.n})`, v: B.sat }); }
    if (colheitaOn()) fel.push({ e: '🎃', n: 'Festa da colheita', v: 10 });
    if (feiraOn()) fel.push({ e: '🧺', n: 'Feira de sábado na praça', v: 6 });
  };
  const _harvestFruit = harvestFruit;
  harvestFruit = function (b) { const ok = _harvestFruit(b); if (ok) S.pantry.fruta = (S.pantry.fruta || 0) + 1; return ok; };
}
function kitchenHTML(b) {
  if (b.l < 1) return '';
  const list = Object.keys(RECIPES).filter(k => RECIPES[k].at === b.t);
  const rows = list.map(k => { const R = RECIPES[k], ok = hasNeed(R.need); return `<div class="seed"><span class="be">${R.e}</span><div class="grow1"><b>${R.n}</b>${S.pantry[k] ? ` <small>(tem ${S.pantry[k]})</small>` : ''}<br><small>${needTxt(R.need)} → ${BUFFS[R.buff].d}</small></div><button class="btn small ${ok ? 'go' : ''}" data-a="cook" data-v="${k}" ${ok ? '' : 'disabled'}>🍳</button></div>`; }).join('');
  return `<div class="card"><b>🍳 Cozinha</b> <small class="muted">ingredientes vêm da 🥕 horta, das 🍎 árvores frutíferas e da 🎣 pescaria</small><div class="seeds">${rows}</div>
    <div class="actions"><button class="btn small" data-a="open" data-v="despensa">🧺 Ver a despensa</button></div></div>`;
}
function pantryHTML() {
  const ing = Object.keys(PANTRY_N).filter(k => S.pantry[k] > 0).map(k => `<span class="chip">${PANTRY_N[k][1]} ${PANTRY_N[k][0]} <b>${S.pantry[k]}</b></span>`).join('') || '<small class="muted">Vazia. Plante na 🥕 Horta!</small>';
  const dishes = Object.keys(RECIPES).filter(k => S.pantry[k] > 0).map(k => { const R = RECIPES[k]; return `<div class="seed"><span class="be">${R.e}</span><div class="grow1"><b>${R.n}</b> ×${S.pantry[k]}<br><small>${BUFFS[R.buff].d} por ${fmtT(BUFFS[R.buff].ms)}</small></div><button class="btn small go" data-a="serveDish" data-v="${k}">😋 Servir</button></div>`; }).join('');
  const act = Object.keys(BUFFS).filter(buffOn).map(k => `<span class="chip">${BUFFS[k].e} ${BUFFS[k].d} · ${fmtT(S.buffs[k] - now())}</span>`).join('');
  return `<h3>🧺 Despensa</h3>${act ? `<div class="card"><b>Agora na vila</b><div class="chips">${act}</div></div>` : ''}
    <div class="card"><b>Ingredientes</b><div class="chips">${ing}</div></div>
    <div class="card"><b>Pratos prontos</b>${dishes || '<br><small class="muted">Cozinhe na 🥖 Padaria ou na 🍺 Taverna. Também dá para dar um prato de presente para um aldeão (toque nele).</small>'}</div>`;
}
// peixe da pescaria também vai para a despensa
if (typeof keepFish === 'function') {
  const _keepFish = keepFish;
  keepFish = function (c) { const r = _keepFish(c); S.pantry.peixe = (S.pantry.peixe || 0) + 1; return r; };
}

// ======================================================
// FEIRA DE SÁBADO
// ======================================================
const feiraOn = () => new Date().getDay() === 6;
function feiraOffers() {
  const L = S.level, R = mulberry32(hashStr(dayStr() + S.id) >>> 0), o = [];
  const res = ['madeira', 'pedra', 'comida'][Math.floor(R() * 3)], q = 250 + L * 50;
  o.push({ id: 'res', e: RES[res].e, n: `${RES[res].n} fresquinha da feira`, give: { ouro: Math.round(q * RES[res].val * 0.9) }, get: { [res]: q } });
  o.push({ id: 'adubo', e: '🧪', n: 'Adubo mágico ×3 (horta cresce na metade do tempo)', give: { ouro: 20 + L * 3 }, pan: { adubo: 3 } });
  const seeds = Object.keys(SEEDS).filter(k => S.level >= SEEDS[k].lv), a = seeds[Math.floor(R() * seeds.length)], b = seeds[Math.floor(R() * seeds.length)];
  o.push({ id: 'ing', e: `${SEEDS[a].e}${SEEDS[b].e}`, n: `Cestinha de ${SEEDS[a].n.toLowerCase()} e ${SEEDS[b].n.toLowerCase()}`, give: { comida: 60 + L * 8 }, pan: a === b ? { [a]: 6 } : { [a]: 3, [b]: 3 } });
  o.push({ id: 'fruta', e: '🍎', n: 'Saco de frutas ×4', give: { comida: 40 + L * 6 }, pan: { fruta: 4 } });
  o.push({ id: 'roupa', e: '👒', n: 'Roupa da costureira (peça surpresa)', give: { ouro: 40 + L * 4 }, wear: 1 });
  if (R() < 0.6) o.push({ id: 'amp', e: '⏳', n: 'Ampulheta com desconto', give: { ouro: Math.round(ampPrice() * 0.5) }, get: { amp: 1 } });
  return o;
}
function feiraBuy(id) {
  if (!feiraOn()) return;
  const d = dayStr(); if (S.feira.d !== d) S.feira = { d, b: {} };
  if (S.feira.b[id]) return;
  const o = feiraOffers().find(x => x.id === id); if (!o) return;
  if (!has(o.give)) { toast('Recursos insuficientes', 'bad'); return; }
  pay(o.give); S.feira.b[id] = 1;
  if (o.get) grant(o.get);
  if (o.pan) for (const k in o.pan) S.pantry[k] = (S.pantry[k] || 0) + o.pan[k];
  if (o.wear && typeof giveWear === 'function') giveWear('🧵 A costureira fez');
  sfx('coin'); toast(`🧺 Comprou: ${o.e} ${o.n}`, 'good');
}
function feiraHTML() {
  if (!feiraOn()) return '<h3>🧺 Feira de sábado</h3><div class="card center">A feira só abre aos sábados. Volte no sábado! 🗓️</div>';
  const d = dayStr(), bought = S.feira.d === d ? S.feira.b : {};
  const rows = feiraOffers().map(o => {
    const got = o.get ? rewardText(o.get) : o.pan ? Object.keys(o.pan).map(k => `${PANTRY_N[k][1]} ${o.pan[k]}`).join(' ') : '👒 1';
    return `<div class="seed"><span class="be">${o.e}</span><div class="grow1"><b>${o.n}</b><br><small>${costChips(o.give)} → ${got}</small></div>
      <button class="btn small ${bought[o.id] ? '' : 'go'}" data-a="feiraBuy" data-v="${o.id}" ${bought[o.id] ? 'disabled' : ''}>${bought[o.id] ? '✅' : 'Comprar'}</button></div>`;
  }).join('');
  return `<h3>🧺 Feira de sábado</h3><p class="center"><small>Barraquinhas na praça o dia todo. Cada oferta pode ser comprada uma vez hoje, e hoje aparecem mais visitantes na vila!</small></p>${rows}`;
}

// ======================================================
// FESTA DA COLHEITA (dias 20 a 22 de todo mês)
// ======================================================
const colheitaOn = () => { const d = new Date().getDate(); return d >= 20 && d <= 22; };
function rivals() {
  const m = dayStr().slice(0, 7), R = mulberry32(hashStr(m + 'abobora') >>> 0), L = Math.min(30, S.level);
  return [['👵 Dona Cida', 6 + R() * 6 + L * 0.15], ['🪓 Seu Tonhão', 5 + R() * 8 + L * 0.2], ['🧑‍🎨 Bia', 4 + R() * 7 + L * 0.12]].map(([n, kg]) => ({ n, kg: Math.round(kg * 10) / 10 }));
}
function enterContest() {
  const m = dayStr().slice(0, 7);
  if (!colheitaOn() || S.abob.done === m || S.abob.m !== m || !S.abob.kg) return;
  S.abob.done = m;
  const list = [...rivals(), { n: `${S.avatar} ${S.name}`, kg: S.abob.kg, me: true }].sort((a, b) => b.kg - a.kg), pos = list.findIndex(x => x.me) + 1, L = S.level;
  const r = pos === 1 ? { ouro: 150 + L * 20, amp: 2, xp: 60 } : pos === 2 ? { ouro: 80 + L * 10, amp: 1, xp: 35 } : pos === 3 ? { ouro: 40 + L * 6, xp: 20 } : { comida: 80 + L * 10, xp: 10 };
  grant(r);
  if (pos === 1 && typeof giveWear === 'function') giveWear('🏆 Prêmio do concurso:', 'abobora');
  if (typeof diaryAdd === 'function') diaryAdd('🎃', `Concurso da maior abóbora: ${pos}º lugar com ${S.abob.kg} kg`);
  burst('confetti', C0 + 0.5, C0 + 1, 40); sfx(pos <= 3 ? 'win' : 'good');
  openModal('message', { t: '🎃 Concurso da maior abóbora', m: `${list.map((x, i) => `${['🥇', '🥈', '🥉', '4º'][i]} ${esc(x.n)}: <b>${x.kg} kg</b>`).join('<br>')}<br><br>Prêmio: ${rewardText(r)}` });
}
function colheitaHTML() {
  const m = dayStr().slice(0, 7), mine = S.abob.m === m ? S.abob.kg : 0, done = S.abob.done === m;
  const list = rivals().map(x => `<div class="row"><span>${esc(x.n)}</span><b>${x.kg} kg</b></div>`).join('');
  return `<h3>🎃 Festa da colheita</h3><p class="center"><small>Todo mês, dos dias 20 a 22. A 🥕 horta rende 50% a mais e a vila fica mais feliz.</small></p>
    <div class="card"><b>🏆 Concurso da maior abóbora</b><br><small>Colha abóboras na 🥕 Horta durante o mês: a maior entra no concurso.</small>${list}
      <div class="row"><span>${esc(S.avatar)} Sua maior abóbora</span><b>${mine ? mine + ' kg' : '—'}</b></div>
      <div class="actions">${done ? '<small>✅ Você já participou este mês</small>' : `<button class="btn go" data-a="enterContest" ${colheitaOn() && mine ? '' : 'disabled'}>🎃 Inscrever minha abóbora</button>`}</div>
      ${!colheitaOn() ? '<small class="muted">As inscrições abrem no dia 20.</small>' : !mine ? '<small class="muted">Você ainda não colheu nenhuma abóbora este mês (leva 40 min para crescer).</small>' : ''}</div>`;
}

// barraquinhas na praça (feira e festa)
function stallSpots() {
  const c = wCentro(), g = W.own ? occGrid() : null, out = [];
  for (const [dx, dy] of [[-3, 4], [4, 4], [-3, -1], [5, 1], [1, 5]]) {
    const x = c.x + dx, y = c.y + dy;
    if (!inWorldTerritory(x, y)) continue;
    if (g && g[y * MAP + x]) continue;
    if (!g && W.blds.some(b => { const D = BUILDINGS[b.t]; return x >= b.x && x < b.x + D.w && y >= b.y && y < b.y + D.h; })) continue;
    out.push({ x, y }); if (out.length >= 3) break;
  }
  return out;
}
function drawStallHD(ctx, x, y, i, t, pumpkin) {
  const px = x * TS, py = y * TS, cols = [['#e05a4f', '#fff'], ['#3d8fd6', '#fff'], ['#f0b429', '#fff']][i % 3];
  shadow(ctx, px + 18, py + 28, 16, 4);
  if (pumpkin) {
    ctx.fillStyle = '#e2c05a'; rr(ctx, px + 2, py + 16, 28, 12, 3); ctx.fill(); ctx.fillStyle = '#c8a040'; ctx.fillRect(px + 2, py + 21, 28, 1.5);
    for (const [dx, dy, r] of [[9, 14, 6], [21, 15, 5], [15, 9, 5]]) { ctx.fillStyle = '#e0802a'; ctx.beginPath(); ctx.ellipse(px + dx, py + dy, r, r * 0.75, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5a3a20'; ctx.fillRect(px + dx - 0.6, py + dy - r * 0.75 - 2, 1.2, 2.5); }
    return;
  }
  ctx.fillStyle = '#6b4526'; ctx.fillRect(px + 3, py + 4, 2, 24); ctx.fillRect(px + 27, py + 4, 2, 24);
  ctx.fillStyle = '#a06c3a'; ctx.fillRect(px + 1, py + 17, 30, 5);
  const goods = [['#e8463c', '#7ac24a', '#ffd84a'], ['#f39a2a', '#a85ad0', '#e8463c'], ['#f6d04a', '#5cae45', '#ff8fb1']][i % 3];
  for (let k = 0; k < 6; k++) { ctx.fillStyle = goods[k % 3]; ctx.beginPath(); ctx.arc(px + 6 + k * 4, py + 16 - (k % 2), 2, 0, 7); ctx.fill(); }
  const w = Math.sin(t * 2 + i) * 0.7;
  for (let k = 0; k < 6; k++) { ctx.fillStyle = cols[k % 2]; ctx.beginPath(); ctx.moveTo(px + k * 5.3, py + 2); ctx.lineTo(px + (k + 1) * 5.3, py + 2); ctx.lineTo(px + (k + 1) * 5.3, py + 7 + w); ctx.lineTo(px + k * 5.3, py + 7 + w); ctx.fill(); }
  ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.moveTo(px - 1, py + 2); ctx.lineTo(px + 16, py - 4); ctx.lineTo(px + 33, py + 2); ctx.fill();
}
function drawStallP(g, x, y, i, t, pumpkin) {
  const X = x * PT, Y = y * PT, C1 = [RED, BLUE, GOLDR][i % 3];
  if (pumpkin) { pr(g, X + 1, Y + 9, 14, 5, THATCH[3]); pr(g, X + 1, Y + 11, 14, 1, THATCH[2]); for (const [dx, dy] of [[3, 6], [9, 7], [6, 3]]) { pr(g, X + dx, Y + dy, 4, 3, '#e0802a'); pr(g, X + dx + 1, Y + dy - 1, 1, 1, WOOD[1]); } return; }
  pr(g, X + 1, Y + 2, 1, 12, WOOD[1]); pr(g, X + 14, Y + 2, 1, 12, WOOD[1]); pr(g, X, Y + 9, 16, 3, WOOD[3]);
  for (let k = 0; k < 6; k++) pr(g, X + 2 + k * 2, Y + 8, 1, 1, [RED[4], GREEN[4], GOLDR[4]][k % 3]);
  for (let k = 0; k < 8; k++) pr(g, X + k * 2, Y, 2, 3 + (k % 2), k % 2 ? WHITE[5] : C1[3]);
}

// ======================================================
// PATOS NO RIACHO E PEIXES PULANDO
// ======================================================
const WATER_T = new Set(['erio', 'eponte', 'epontep']);
let duckSig = '';
function waterSpots() {
  const L = [];
  for (const b of W.blds) {
    if (WATER_T.has(b.t)) L.push({ x: b.x + 0.5, y: b.y + 0.5, r: 0.2, b });
    else if ((b.t === 'lago' || b.t === 'elaguinho') && b.l > 0) { const D = BUILDINGS[b.t]; L.push({ x: b.x + D.w / 2, y: b.y + D.h / 2 + (b.t === 'lago' ? 0.2 : 0), r: Math.min(D.w, D.h) * 0.25, b, lake: 1 }); }
  }
  return L;
}
function updDucks(dt) {
  const spots = waterSpots(), sig = spots.length + ':' + W.blds.length;
  if (!W.ducks || sig !== duckSig) {
    duckSig = sig;
    const river = spots.filter(s => !s.lake).length, lakes = spots.filter(s => s.lake).length, want = Math.min(10, Math.floor(river / 5) + lakes);
    W.ducks = (W.ducks || []).filter(d => spots.includes(d.at) || spots.some(s => s.b === d.at.b)).slice(0, want);
    for (const d of W.ducks) { const s = spots.find(s => s.b === d.at.b); if (s) d.at = s; }
    while (W.ducks.length < want && spots.length) { const s = pick(spots); W.ducks.push({ x: s.x, y: s.y, at: s, tx: s.x, ty: s.y, wait: Math.random() * 3, dir: 1, phase: Math.random() * 6, kids: Math.random() < 0.35 ? rnd(1, 3) : 0 }); }
  }
  for (const d of W.ducks) {
    d.phase += dt;
    if (d.wait > 0) { d.wait -= dt; continue; }
    const dx = d.tx - d.x, dy = d.ty - d.y, dist = Math.hypot(dx, dy);
    if (dist < 0.05) {
      d.wait = 1 + Math.random() * 4;
      const near = d.at.lake ? [d.at] : spots.filter(s => !s.lake && Math.abs(s.x - d.at.x) + Math.abs(s.y - d.at.y) <= 1.01);
      const s = near.length ? pick(near) : d.at; d.at = s;
      const a = Math.random() * 6.28, r = Math.random() * s.r; d.tx = s.x + Math.cos(a) * r; d.ty = s.y + Math.sin(a) * r * 0.6;
      continue;
    }
    const st = Math.min(dist, 0.45 * dt); d.x += dx / dist * st; d.y += dy / dist * st; if (Math.abs(dx) > 0.01) d.dir = dx > 0 ? 1 : -1;
  }
}
{
  const _initVida = initVida;
  initVida = function () { _initVida(); W.ducks = null; duckSig = ''; };
  const _vidaStep = vidaStep;
  vidaStep = function (dt) { _vidaStep(dt); try { updDucks(dt); } catch (e) { W.ducks = []; } };
}
function duckHD(ctx, x, y, dir, t, kid) {
  const px = x * TS, py = y * TS + Math.sin(t * 3 + x) * 0.4, s = kid ? 0.55 : 1;
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(px, py + 2 * s, 7 * s, 2 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = kid ? '#ffd84a' : '#8a6a4a'; ctx.beginPath(); ctx.ellipse(px, py, 5.5 * s, 3 * s, 0, 0, 7); ctx.fill();
  if (!kid) { ctx.fillStyle = '#6a4a2e'; ctx.beginPath(); ctx.ellipse(px - dir * 1.5, py - 0.5, 3, 1.6, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = kid ? '#ffe070' : '#2f7a4a'; ctx.beginPath(); ctx.arc(px + dir * 4 * s, py - 3 * s, 2.3 * s, 0, 7); ctx.fill();
  if (!kid) { ctx.fillStyle = '#fff'; ctx.fillRect(px + dir * 3.4 - 1.2, py - 1.4, 2.4, 0.8); }
  ctx.fillStyle = '#f08a24'; ctx.fillRect(px + dir * (5.6 * s) - (dir < 0 ? 2 * s : 0), py - 3.2 * s, 2 * s, 1 * s);
  ctx.fillStyle = '#111'; ctx.fillRect(px + dir * 4.6 * s - 0.4, py - 3.8 * s, 0.8, 0.8);
}
function duckP(g, x, y, dir, kid) {
  const X = Math.round(x * PT), Y = Math.round(y * PT);
  if (kid) { pr(g, X - 1, Y - 1, 3, 2, '#ffd84a'); pr(g, X + (dir > 0 ? 1 : -2), Y - 2, 1, 1, '#ffe070'); return; }
  pr(g, X - 4, Y + 1, 8, 1, 'rgba(255,255,255,.4)');
  pr(g, X - 3, Y - 2, 6, 3, '#8a6a4a'); pr(g, X - 2, Y - 2, 3, 1, '#a88a6a');
  pr(g, X + (dir > 0 ? 2 : -4), Y - 4, 2, 2, '#2f7a4a'); pr(g, X + (dir > 0 ? 4 : -5), Y - 3, 1, 1, '#f08a24');
}
function fishJumps(cb, x0, y0, x1, y1, t) {
  for (const b of W.blds) {
    if (!WATER_T.has(b.t) && b.t !== 'lago' && b.t !== 'elaguinho') continue;
    if (b.x < x0 - 2 || b.x > x1 + 2 || b.y < y0 - 2 || b.y > y1 + 2) continue;
    const per = 14 + hash2(b.x, b.y, 640) * 18, k = ((t + hash2(b.y, b.x, 641) * per) % per) / 0.9;
    if (k > 1) continue;
    const D = BUILDINGS[b.t];
    cb(b.x + D.w / 2 + (k - 0.5) * 0.7, b.y + D.h / 2 - Math.sin(k * Math.PI) * 0.6, k);
  }
}
{
  const _vidaItemsHD = vidaItemsHD;
  vidaItemsHD = function (items, ctx, t, inView) {
    _vidaItemsHD(items, ctx, t, inView);
    const a = screenToWorld(0, 0), z = screenToWorld(cw, ch), x0 = a.x / TS, y0 = a.y / TS, x1 = z.x / TS, y1 = z.y / TS;
    items.push({ y: -1e9, f: () => seaWavesHD(ctx, x0, y0, x1, y1, t) });
    for (const d of W.ducks || []) if (inView(d.x, d.y)) items.push({ y: d.y + 0.3, f: () => { duckHD(ctx, d.x, d.y, d.dir, t); for (let i = 1; i <= d.kids; i++) duckHD(ctx, d.x - d.dir * i * 0.35, d.y + Math.sin(t * 2 + i) * 0.03, d.dir, t, 1); } });
    items.push({ y: 1e9 - 1, f: () => fishJumps((fx, fy, k) => {
      ctx.save(); ctx.translate(fx * TS, fy * TS); ctx.rotate((k - 0.5) * 2.2); ctx.fillStyle = '#c8d4e4'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 1.8, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-3.5, 0); ctx.lineTo(-6.5, -2); ctx.lineTo(-6.5, 2); ctx.fill(); ctx.restore();
      if (k > 0.85 || k < 0.1) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(fx * TS, fy * TS + 10, 3, 0, 7); ctx.fill(); }
    }, x0, y0, x1, y1, t) });
    if (feiraOn() || colheitaOn()) { const sp = stallSpots(); sp.forEach((s, i) => { if (inView(s.x, s.y)) items.push({ y: s.y + 0.9, f: () => drawStallHD(ctx, s.x, s.y, i, t, !feiraOn() || (colheitaOn() && i === 2)) }); }); }
  };
  const _vidaItemsP = vidaItemsP;
  vidaItemsP = function (items, g, t, inView, lightsP) {
    _vidaItemsP(items, g, t, inView, lightsP);
    const a = screenToWorld(0, 0), z = screenToWorld(cw, ch), x0 = a.x / TS, y0 = a.y / TS, x1 = z.x / TS, y1 = z.y / TS;
    items.push({ y: -1e9, f: () => seaWavesP(g, x0, y0, x1, y1, t) });
    for (const d of W.ducks || []) if (inView(d.x, d.y)) items.push({ y: d.y + 0.3, f: () => { duckP(g, d.x, d.y, d.dir); for (let i = 1; i <= d.kids; i++) duckP(g, d.x - d.dir * i * 0.35, d.y, d.dir, 1); } });
    items.push({ y: 1e9 - 1, f: () => fishJumps((fx, fy, k) => { const X = Math.round(fx * PT), Y = Math.round(fy * PT); pr(g, X - 2, Y, 4, 1, '#c8d4e4'); pr(g, X + (k < 0.5 ? -3 : 2), Y - 1, 1, 1, '#c8d4e4'); if (k > 0.85 || k < 0.1) pr(g, X - 1, Y + 5, 3, 1, '#ffffff'); }, x0, y0, x1, y1, t) });
    if (feiraOn() || colheitaOn()) { const sp = stallSpots(); sp.forEach((s, i) => { if (inView(s.x, s.y)) items.push({ y: s.y + 0.9, f: () => drawStallP(g, s.x, s.y, i, t, !feiraOn() || (colheitaOn() && i === 2)) }); }); }
  };
}
