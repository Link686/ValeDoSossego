// ======================================================
// DECORAÇÕES: árvores, flores e enfeites para deixar a vila do seu jeito.
// Ficam prontas na hora, não usam construtores e dão um pouquinho de beleza.
// ======================================================
// g: grupo · s: forma da árvore · lf: folhas · fr: fruta · bl: florzinhas · fl: cores das flores
const DECOS = {
  // ---- árvores ----
  dcarvalho:   { g: 'arv', n: 'Carvalho', e: '🌳', s: 'round', lf: '#3f8a3a', cost: { madeira: 25 }, lv: 2 },
  dmacieira:   { g: 'arv', n: 'Macieira', e: '🍎', s: 'round', lf: '#4f9e44', fr: '#d8302e', cost: { madeira: 30, comida: 15 }, lv: 2 },
  dlaranjeira: { g: 'arv', n: 'Laranjeira', e: '🍊', s: 'round', lf: '#2f7a3a', fr: '#ff9a1e', cost: { madeira: 30, comida: 15 }, lv: 3 },
  dlimoeiro:   { g: 'arv', n: 'Limoeiro', e: '🍋', s: 'round', lf: '#3c8a3e', fr: '#ffe04a', cost: { madeira: 30, comida: 15 }, lv: 3 },
  dpessegueiro:{ g: 'arv', n: 'Pessegueiro', e: '🍑', s: 'round', lf: '#5a9e48', fr: '#ffa07a', cost: { madeira: 30, comida: 15 }, lv: 4 },
  dcerejeira:  { g: 'arv', n: 'Cerejeira', e: '🌸', s: 'round', lf: '#f2a0c0', bl: '#ffffff', tr: '#5a3a3a', cost: { madeira: 40, ouro: 5 }, lv: 3 },
  dipeamarelo: { g: 'arv', n: 'Ipê-amarelo', e: '💛', s: 'round', lf: '#f2c22a', bl: '#fff2a0', cost: { madeira: 40, ouro: 5 }, lv: 3 },
  diperoxo:    { g: 'arv', n: 'Ipê-roxo', e: '💜', s: 'round', lf: '#b064c8', bl: '#f0c8ff', cost: { madeira: 40, ouro: 5 }, lv: 4 },
  dipebranco:  { g: 'arv', n: 'Ipê-branco', e: '🤍', s: 'round', lf: '#eceaf2', bl: '#ffffff', cost: { madeira: 40, ouro: 8 }, lv: 5 },
  dbordo:      { g: 'arv', n: 'Bordo vermelho', e: '🍁', s: 'round', lf: '#d0402a', cost: { madeira: 40, ouro: 5 }, lv: 4 },
  dpinheiro:   { g: 'arv', n: 'Pinheiro', e: '🌲', s: 'pine', lf: '#2f6e3e', cost: { madeira: 25 }, lv: 2 },
  dpinheiroaz: { g: 'arv', n: 'Pinheiro-azul', e: '🎄', s: 'pine', lf: '#4a7a8a', cost: { madeira: 35 }, lv: 4 },
  dpalmeira:   { g: 'arv', n: 'Palmeira', e: '🌴', s: 'palm', lf: '#4f9e44', cost: { madeira: 40 }, lv: 3 },
  dcoqueiro:   { g: 'arv', n: 'Coqueiro', e: '🥥', s: 'palm', lf: '#5aa848', fr: '#7a5a2a', cost: { madeira: 45, comida: 10 }, lv: 4 },
  dsalgueiro:  { g: 'arv', n: 'Salgueiro', e: '🌿', s: 'willow', lf: '#7ab84a', cost: { madeira: 40 }, lv: 3 },
  dbetula:     { g: 'arv', n: 'Bétula', e: '🌱', s: 'birch', lf: '#9ccc5a', cost: { madeira: 35 }, lv: 3 },
  dtopiaria:   { g: 'arv', n: 'Arbusto podado', e: '🟢', s: 'topiary', lf: '#3f8a3a', cost: { madeira: 15, pedra: 10 }, lv: 2 },
  // ---- flores ----
  frosas:      { g: 'flor', n: 'Roseiras', e: '🌹', st: 'round', fl: ['#e0283c', '#ff6a80', '#ffffff'], cost: { comida: 20 }, lv: 2 },
  fgirassol:   { g: 'flor', n: 'Girassóis', e: '🌻', st: 'sun', fl: ['#ffd02a'], cost: { comida: 20 }, lv: 2 },
  ftulipas:    { g: 'flor', n: 'Tulipas', e: '🌷', st: 'tulip', fl: ['#ff5a7a', '#ffd84a', '#ffffff', '#b48cff', '#ff8a3c'], cost: { comida: 20 }, lv: 2 },
  flavanda:    { g: 'flor', n: 'Lavanda', e: '💐', st: 'spike', fl: ['#9a6ad8', '#b890f0'], cost: { comida: 20 }, lv: 3 },
  fmargarida:  { g: 'flor', n: 'Margaridas', e: '🌼', st: 'daisy', fl: ['#ffffff'], cost: { comida: 15 }, lv: 2 },
  fhortensia:  { g: 'flor', n: 'Hortênsias', e: '💠', st: 'round', fl: ['#6a8ef0', '#a8b8ff', '#d0a0f0'], cost: { comida: 25 }, lv: 3 },
  fvaso:       { g: 'flor', n: 'Vaso de flores', e: '🪴', st: 'pot', fl: ['#ff7a9a', '#ffd84a', '#ffffff'], cost: { pedra: 10, comida: 10 }, lv: 2 },
  fcanteiro:   { g: 'flor', n: 'Canteiro colorido', e: '🌈', st: 'bed', fl: ['#ff5a7a', '#ffd84a', '#9a6ad8', '#ffffff', '#ff8a3c'], cost: { madeira: 15, comida: 20 }, lv: 3 },
  // ---- enfeites ----
  ebanco:      { g: 'enf', n: 'Banco de praça', e: '🪑', cost: { madeira: 25 }, lv: 2 },
  eposte:      { g: 'enf', n: 'Poste de luz', e: '💡', cost: { madeira: 10, ferro: 8 }, lv: 3, up: 30 },
  ecerca:      { g: 'enf', n: 'Cerca de madeira', e: '🪵', cost: { madeira: 8 }, lv: 2, link: 1 },
  ecercab:     { g: 'enf', n: 'Cerca branca', e: '🤍', cost: { madeira: 12 }, lv: 3, link: 1 },
  esebe:       { g: 'enf', n: 'Cerca viva', e: '🌿', cost: { madeira: 8, comida: 6 }, lv: 3, link: 1 },
  emuro:       { g: 'enf', n: 'Muro de pedra', e: '🧱', cost: { pedra: 15 }, lv: 4, link: 1 },
  ecaminho:    { g: 'enf', n: 'Caminho de pedras', e: '🪨', cost: { pedra: 6 }, lv: 2, flat: 1, link: 1 },
  ecaminhot:   { g: 'enf', n: 'Caminho de tijolos', e: '🟫', cost: { pedra: 8, madeira: 2 }, lv: 4, flat: 1, link: 1 },
  ebica:       { g: 'enf', n: "Bica d'água", e: '🚰', cost: { pedra: 25, madeira: 10 }, lv: 1, deco: 2, up: 22, agua: 1 },
  efonte:      { g: 'enf', n: 'Fonte', e: '⛲', w: 2, h: 2, cost: { pedra: 120, ouro: 20 }, lv: 3, deco: 6, up: 26, agua: 1 },
  echafariz:   { g: 'enf', n: 'Chafariz grande', e: '⛲', w: 3, h: 3, cost: { pedra: 220, ouro: 40 }, lv: 4, deco: 10, up: 40, agua: 1 },
  elaguinho:   { g: 'enf', n: 'Laguinho de patos', e: '🦆', w: 2, h: 2, cost: { pedra: 40, comida: 30 }, lv: 4, deco: 4, flat: 1 },
  eespantalho: { g: 'enf', n: 'Espantalho', e: '🧑‍🌾', cost: { madeira: 15, comida: 10 }, lv: 2, up: 22 },
  ecarroca:    { g: 'enf', n: 'Carroça', e: '🛒', w: 2, cost: { madeira: 40 }, lv: 3 },
  efeno:       { g: 'enf', n: 'Fardos de feno', e: '🌾', cost: { comida: 15 }, lv: 2 },
  ebarris:     { g: 'enf', n: 'Barris e caixotes', e: '🛢️', cost: { madeira: 15 }, lv: 2 },
  ecorreio:    { g: 'enf', n: 'Caixa de correio', e: '📮', cost: { madeira: 10, ferro: 4 }, lv: 3 },
  eplaca:      { g: 'enf', n: 'Placa de boas-vindas', e: '🪧', cost: { madeira: 15 }, lv: 2 },
  ebalanco:    { g: 'enf', n: 'Balanço', e: '🎠', cost: { madeira: 30 }, lv: 3, up: 24 },
  emesa:       { g: 'enf', n: 'Mesa de piquenique', e: '🧺', w: 2, cost: { madeira: 35, comida: 15 }, lv: 3 },
  earco:       { g: 'enf', n: 'Arco de flores', e: '💮', cost: { madeira: 20, comida: 20 }, lv: 4, up: 28 },
  epedras:     { g: 'enf', n: 'Pedras decorativas', e: '🪨', cost: { pedra: 20 }, lv: 2 },
  ecogumelos:  { g: 'enf', n: 'Cogumelos', e: '🍄', cost: { comida: 10 }, lv: 2 },
  eaboboras:   { g: 'enf', n: 'Abóboras', e: '🎃', cost: { comida: 20 }, lv: 3 },
  eboneco:     { g: 'enf', n: 'Boneco de neve', e: '⛄', cost: { comida: 10 }, lv: 2, up: 20 },
  egato:       { g: 'enf', n: 'Estátua de gatinho', e: '🐈', cost: { pedra: 40, ouro: 10 }, lv: 5, deco: 3, up: 18 },
  erelogio:    { g: 'enf', n: 'Relógio de sol', e: '🕰️', cost: { pedra: 30, ouro: 5 }, lv: 4, deco: 2 },
  ecatavento:  { g: 'enf', n: 'Cata-vento', e: '🌀', cost: { madeira: 20, ferro: 5 }, lv: 3, up: 30 },
  ebandeiras:  { g: 'enf', n: 'Varal de bandeirinhas', e: '🎏', w: 2, cost: { madeira: 15, comida: 10 }, lv: 3, up: 24 },
  elampiao:    { g: 'enf', n: 'Lampiões de festa', e: '🏮', w: 2, cost: { madeira: 15, ouro: 5 }, lv: 4, up: 26 },
  epoco:       { g: 'enf', n: 'Cisterna de pedra', e: '🪣', cost: { pedra: 25 }, lv: 3, up: 18 },
};
const DECO_GROUPS = [['arv', '🌳 Árvores'], ['flor', '🌷 Flores'], ['enf', '✨ Enfeites']];
const DECO_UP = { arv: 34, flor: 8, enf: 14 };
const DECO_TOP = { arv: 1.4, flor: 0.2, enf: 0.45 };
for (const k in DECOS) {
  const d = DECOS[k];
  BUILDINGS[k] = {
    n: d.n, e: d.e, w: d.w || 1, h: d.h || 1, lv: d.lv, cost: d.cost, t: 0, cat: 'deco', deco: d.deco || (d.g === 'arv' ? 2 : 1),
    max: c => (d.g === 'enf' && (d.w || 1) * (d.h || 1) > 1 ? 2 + c : 10 + 6 * c),
    d: d.g === 'arv' ? 'Árvore de enfeite: não é cortada pelos lenhadores.' : d.g === 'flor' ? 'Flores para enfeitar a vila.' : 'Enfeite para deixar a vila do seu jeito.',
  };
  BLD_TOP[k] = (d.up ? d.up / 16 : DECO_TOP[d.g]) * (d.flat ? 0 : 1);
  UPH[k] = d.up || DECO_UP[d.g];
  if (d.flat) FLATP[k] = 1;
}
const isDeco = t => BUILDINGS[t] && BUILDINGS[t].cat === 'deco';

// vizinhos iguais (cercas, muros e caminhos se emendam sozinhos)
let NBmap = null, NBsrc = null, NBver = -1;
function decoNb(b) {
  if (NBsrc !== W.blds || NBver !== worldVer || !NBmap) {
    NBmap = new Map(); for (const o of W.blds) if (isDeco(o.t)) NBmap.set(o.x + ',' + o.y, o.t);
    NBsrc = W.blds; NBver = worldVer;
  }
  const lg = t => (t && DECOS[t] && DECOS[t].lg) || t, me = lg(b.t);
  const same = (dx, dy) => lg(NBmap.get((b.x + dx) + ',' + (b.y + dy))) === me;
  return (same(0, -1) ? 1 : 0) | (same(1, 0) ? 2 : 0) | (same(0, 1) ? 4 : 0) | (same(-1, 0) ? 8 : 0);
}
const decoExtra = b => (DECOS[b.t].link ? decoNb(b) : Math.floor(hash2(b.x, b.y, 55) * 4) + (DECOS[b.t].fr && typeof fruitRipe === 'function' && !fruitRipe(b) ? 8 : 0));

// ======================================================
// MODO DETALHADO
// ======================================================
function hdTree(ctx, X, gy, d, t, seed, winter, ripe = true) {
  const L = d.lf, sway = Math.sin(t * 1.3 + seed * 7) * 1.2, s = 0.95 + hash2(seed, 1, 3) * 0.12;
  shadow(ctx, X + 4, gy + 2, 14 * s, 5 * s, 0.24);
  if (d.s === 'palm') {
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X, gy); ctx.quadraticCurveTo(X + 7, gy - 22, X + 4 + sway, gy - 40); ctx.stroke();
    ctx.strokeStyle = '#6a4a26'; ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) { const y = gy - i * 5; ctx.beginPath(); ctx.moveTo(X - 1 + i * 0.6, y); ctx.lineTo(X + 4 + i * 0.6, y - 1); ctx.stroke(); }
    const tx = X + 4 + sway, ty = gy - 40;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.55, l = 18 + (i % 2) * 3;
      const ex = tx + Math.cos(a) * l * 1.2, ey = ty + Math.sin(a) * l * 0.55 + 8;
      ctx.strokeStyle = shade(L, 0.7); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + ex) / 2, ty - 10, ex, ey); ctx.stroke();
      ctx.strokeStyle = winter ? '#e8f0f8' : shade(L, 1.15); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + ex) / 2, ty - 10, ex, ey); ctx.stroke();
    }
    if (d.fr && ripe) { ctx.fillStyle = d.fr; for (const dx of [-3, 2, 0]) { ctx.beginPath(); ctx.arc(tx + dx, ty + 3 + Math.abs(dx), 2.6, 0, 7); ctx.fill(); } }
    return;
  }
  // tronco
  const trunkC = d.s === 'birch' ? '#ecebe4' : d.tr || '#6e4526';
  ctx.fillStyle = shade(trunkC, 0.75); ctx.beginPath(); ctx.moveTo(X - 3.5, gy + 1); ctx.lineTo(X - 2.4, gy - 14); ctx.lineTo(X + 2.4, gy - 14); ctx.lineTo(X + 3.5, gy + 1); ctx.fill();
  ctx.fillStyle = trunkC; ctx.fillRect(X - 2.2, gy - 13, 2.6, 13);
  if (d.s === 'birch') { ctx.fillStyle = '#3a3438'; for (let i = 0; i < 5; i++) ctx.fillRect(X - 2.4 + (i % 2) * 2.2, gy - 12 + i * 2.6, 2, 0.9); }
  if (d.s === 'pine') {
    for (let i = 0; i < 4; i++) {
      const w = (14 - i * 3) * s, yb = gy - 6 - i * 7.5 * s, hx = X + sway * (i + 1) * 0.3;
      ctx.fillStyle = shade(L, 0.5); ctx.beginPath(); ctx.moveTo(X - w - 1.5, yb + 1.5); ctx.lineTo(X + w + 1.5, yb + 1.5); ctx.lineTo(hx, yb - 15 * s - 1.5); ctx.fill();
      ctx.fillStyle = L; ctx.beginPath(); ctx.moveTo(X - w, yb); ctx.lineTo(X + w, yb); ctx.lineTo(hx, yb - 15 * s); ctx.fill();
      ctx.fillStyle = shade(L, 1.2); ctx.beginPath(); ctx.moveTo(X - w, yb); ctx.lineTo(X - w * 0.1, yb - 1); ctx.lineTo(hx, yb - 15 * s); ctx.fill();
      if (winter) { ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.moveTo(hx - w * 0.45, yb - 8 * s); ctx.quadraticCurveTo(hx, yb - 6.5 * s, hx + w * 0.4, yb - 8 * s); ctx.lineTo(hx, yb - 15 * s); ctx.fill(); }
    }
    return;
  }
  let B;
  if (d.s === 'topiary') B = [[0, -9, 9], [0, -22, 7]];
  else if (d.s === 'birch') B = [[0, -22, 9], [-6, -17, 6], [6, -18, 6], [0, -30, 6]];
  else B = [[0, -22, 12], [-8, -18, 8.5], [8, -19, 8.5], [-5, -28, 7.5], [5, -28, 7.5], [0, -16, 9]];
  if (d.s === 'topiary') { ctx.fillStyle = '#b5653e'; rr(ctx, X - 7, gy - 6, 14, 7, 2); ctx.fill(); ctx.fillStyle = '#8a4528'; ctx.fillRect(X - 7, gy - 6, 14, 2); }
  const ring = (grow, col, k = 1, ox = 0, oy = 0) => { ctx.fillStyle = col; ctx.beginPath(); for (const [dx, dy, r] of B) { const cx = X + dx * s + sway + ox * r, cy = gy + dy * s + oy * r; ctx.moveTo(cx + r * s * k + grow, cy); ctx.arc(cx, cy, r * s * k + grow, 0, 7); } ctx.fill(); };
  ring(1.6, shade(L, 0.42)); ring(0, shade(L, 0.82)); ring(0, L, 0.72, -0.22, -0.25); ring(0, shade(L, 1.3), 0.32, -0.4, -0.45);
  if (d.s === 'willow') {
    ctx.strokeStyle = shade(L, 0.9); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = 0; i < 11; i++) { const x = X - 16 + i * 3.2 + sway, y0 = gy - 22 + Math.abs(i - 5) * 0.8; ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + Math.sin(t + i) * 1.5, y0 + 10, x + Math.sin(t * 1.2 + i) * 2, y0 + 18 - Math.abs(i - 5)); ctx.stroke(); }
  }
  if (winter && d.s !== 'topiary') { ctx.fillStyle = '#f4f8ff'; for (const [dx, dy, r] of B) if (dy < -20) { ctx.beginPath(); ctx.ellipse(X + dx * s + sway - 1, gy + dy * s - r * 0.55, r * 0.75, r * 0.32, 0, 0, 7); ctx.fill(); } }
  if (d.bl) for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 3 ? d.bl : shade(L, 1.4); ctx.beginPath(); ctx.arc(X + (hash2(seed + i, 2, 41) - 0.5) * 26 * s + sway, gy - 22 + (hash2(seed, i, 43) - 0.5) * 18 * s, 1.6, 0, 7); ctx.fill(); }
  if (d.fr) for (let i = 0; i < (ripe ? 6 : 3); i++) {
    const ax = X + (hash2(i, seed, 8) - 0.5) * 22 * s + sway, ay = gy - 20 + (hash2(seed, i, 9) - 0.4) * 14 * s;
    if (!ripe) { ctx.fillStyle = '#9ccc4a'; ctx.beginPath(); ctx.arc(ax, ay, 1.4, 0, 7); ctx.fill(); continue; }
    ctx.fillStyle = d.fr; ctx.beginPath(); ctx.arc(ax, ay, 2.4, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(ax - 1.2, ay - 1.4, 1, 1);
  }
  if (d.bl && d.s === 'round' && !winter) for (let i = 0; i < 4; i++) { ctx.fillStyle = hexA(d.lf, 0.8); ctx.beginPath(); ctx.ellipse(X - 10 + i * 7, gy + 3 + (i % 2), 1.8, 1, 0.4, 0, 7); ctx.fill(); }
}
function hdFlowers(ctx, px, py, d, t, seed) {
  const cx = px + 16, cy = py + 18;
  if (d.st === 'pot') {
    ctx.fillStyle = '#b5653e'; ctx.beginPath(); ctx.moveTo(cx - 8, cy - 2); ctx.lineTo(cx + 8, cy - 2); ctx.lineTo(cx + 6, cy + 10); ctx.lineTo(cx - 6, cy + 10); ctx.fill();
    ctx.fillStyle = '#d0845a'; ctx.fillRect(cx - 9, cy - 4, 18, 3);
    ctx.fillStyle = '#3f8a3a'; ctx.beginPath(); ctx.arc(cx, cy - 7, 8, 0, 7); ctx.fill();
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed, r = 5; ctx.fillStyle = d.fl[i % d.fl.length]; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy - 8 + Math.sin(a) * r * 0.7, 2.4, 0, 7); ctx.fill(); }
    return;
  }
  if (d.st === 'bed') { ctx.fillStyle = '#7a4a2a'; rr(ctx, px + 2, py + 6, 28, 22, 4); ctx.fill(); ctx.fillStyle = '#5a3a22'; rr(ctx, px + 4, py + 8, 24, 18, 3); ctx.fill(); }
  else { ctx.fillStyle = 'rgba(60,110,40,.35)'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 14, 8, 0, 0, 7); ctx.fill(); }
  const n = d.st === 'bed' ? 12 : 8;
  for (let i = 0; i < n; i++) {
    const fx = px + 6 + hash2(i, seed, 61) * 20, fy = py + 9 + hash2(seed, i, 62) * 15, bob = Math.sin(t * 2 + i) * 0.5, col = d.fl[i % d.fl.length];
    ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(fx, fy + 6); ctx.lineTo(fx, fy + bob); ctx.stroke();
    if (d.st === 'sun') { ctx.fillStyle = col; for (let p = 0; p < 8; p++) { ctx.beginPath(); ctx.arc(fx + Math.cos(p * 0.785) * 2.6, fy - 4 + bob + Math.sin(p * 0.785) * 2.6, 1.6, 0, 7); ctx.fill(); } ctx.fillStyle = '#6a3a1a'; ctx.beginPath(); ctx.arc(fx, fy - 4 + bob, 1.8, 0, 7); ctx.fill(); ctx.strokeStyle = '#3f8a3a'; ctx.beginPath(); ctx.moveTo(fx, fy + 6); ctx.lineTo(fx, fy - 3); ctx.stroke(); }
    else if (d.st === 'tulip') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx - 2.4, fy - 1 + bob); ctx.lineTo(fx - 2.4, fy - 4.5 + bob); ctx.lineTo(fx - 1, fy - 3 + bob); ctx.lineTo(fx, fy - 5 + bob); ctx.lineTo(fx + 1, fy - 3 + bob); ctx.lineTo(fx + 2.4, fy - 4.5 + bob); ctx.lineTo(fx + 2.4, fy - 1 + bob); ctx.quadraticCurveTo(fx, fy + 1 + bob, fx - 2.4, fy - 1 + bob); ctx.fill(); ctx.fillStyle = '#4f9e44'; ctx.beginPath(); ctx.ellipse(fx + 2, fy + 3, 2.4, 0.9, -0.6, 0, 7); ctx.fill(); }
    else if (d.st === 'spike') { for (let k = 0; k < 4; k++) { ctx.fillStyle = d.fl[k % 2]; ctx.beginPath(); ctx.ellipse(fx, fy - k * 2 + bob, 1.3, 1.1, 0, 0, 7); ctx.fill(); } }
    else if (d.st === 'daisy') { ctx.fillStyle = col; for (let p = 0; p < 6; p++) { ctx.beginPath(); ctx.ellipse(fx + Math.cos(p * 1.05) * 2.2, fy + bob + Math.sin(p * 1.05) * 2.2, 1.5, 0.9, p * 1.05, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(fx, fy + bob, 1.2, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = shade(col, 0.75); ctx.beginPath(); ctx.arc(fx + 0.6, fy + bob + 0.6, 2.8, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(fx, fy + bob, 2.4, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(fx - 1, fy - 1 + bob, 1, 1); }
  }
}
// pedaço de cerca/muro emendando com os vizinhos
function hdLink(ctx, type, px, py, nb, season) {
  const cx = px + 16, cy = py + 20, N = nb & 1, E = nb & 2, S2 = nb & 4, Wst = nb & 8;
  if (type === 'ecaminho' || type === 'ecaminhot') {
    const brick = type === 'ecaminhot';
    ctx.fillStyle = brick ? '#9a5a3a' : '#8a8478'; rr(ctx, px + (Wst ? 0 : 3), py + (N ? 0 : 3), 32 - (Wst ? 0 : 3) - (E ? 0 : 3), 32 - (N ? 0 : 3) - (S2 ? 0 : 3), 5); ctx.fill();
    if (brick) { for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = (r + c) % 2 ? '#c87a52' : '#b86a44'; ctx.fillRect(px + 2 + c * 10 + (r % 2) * 5 - 2, py + 2 + r * 7.5, 9, 6.5); } }
    else for (let i = 0; i < 6; i++) { const x = px + 5 + hash2(i, px, 3) * 20, y = py + 5 + hash2(py, i, 4) * 20; ctx.fillStyle = ['#c9c4b8', '#b3ada2', '#d8d4ca'][i % 3]; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 4, hash2(i, 1, 5), 0, 7); ctx.fill(); }
    if (season === 'inverno') { ctx.fillStyle = 'rgba(240,246,255,.45)'; ctx.fillRect(px + 2, py + 2, 28, 28); }
    return;
  }
  if (type === 'esebe') {
    ctx.fillStyle = '#2f6e32'; rr(ctx, px + (Wst ? -1 : 4), cy - 12, 32 - (Wst ? -1 : 4) - (E ? -1 : 4), 15, 6); ctx.fill();
    if (N) ctx.fillRect(cx - 7, py - 2, 14, 16); if (S2) ctx.fillRect(cx - 7, cy, 14, 13);
    ctx.fillStyle = '#4c9a44'; rr(ctx, px + (Wst ? 0 : 6), cy - 12, 30 - (Wst ? 0 : 6) - (E ? -2 : 6) + 2, 7, 4); ctx.fill();
    if (season === 'inverno') { ctx.fillStyle = '#f4f8ff'; ctx.fillRect(px + (Wst ? 0 : 6), cy - 13, 32 - (Wst ? 0 : 6) - (E ? 0 : 6), 3); }
    return;
  }
  if (type === 'emuro') {
    const x0 = Wst ? px : cx - 7, x1 = E ? px + 32 : cx + 7;
    bricks(ctx, x0, cy - 10, x1 - x0, 12, '#7f7a72', '#a7a196', 6, 3);
    if (N) bricks(ctx, cx - 7, py - 2, 14, 18, '#7f7a72', '#a7a196', 6, 3);
    if (S2) bricks(ctx, cx - 7, cy, 14, 13, '#7f7a72', '#a7a196', 6, 3);
    ctx.fillStyle = '#c9c4b8'; ctx.fillRect(x0, cy - 12, x1 - x0, 2.5);
    return;
  }
  const white = type === 'ecercab', post = white ? '#f2f0ea' : '#7a5230', rail = white ? '#e2ded4' : '#a0703f';
  ctx.fillStyle = rail;
  const x0 = Wst ? px : cx, x1 = E ? px + 32 : cx;
  if (x1 > x0) { ctx.fillRect(x0, cy - 9, x1 - x0, 2.2); ctx.fillRect(x0, cy - 4, x1 - x0, 2.2); }
  if (N) { ctx.fillRect(cx - 1.1, py - 4, 2.2, cy - py); }
  if (S2) { ctx.fillRect(cx - 1.1, cy, 2.2, 14); }
  ctx.fillStyle = post; ctx.fillRect(cx - 2, cy - 13, 4, 14);
  if (white) { ctx.beginPath(); ctx.moveTo(cx - 2, cy - 13); ctx.lineTo(cx, cy - 16); ctx.lineTo(cx + 2, cy - 13); ctx.fill(); }
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.8; ctx.strokeRect(cx - 2, cy - 13, 4, 14);
  if (!nb) { ctx.fillStyle = rail; ctx.fillRect(cx - 10, cy - 9, 20, 2.2); ctx.fillRect(cx - 10, cy - 4, 20, 2.2); ctx.fillStyle = post; ctx.fillRect(cx - 11, cy - 11, 3, 12); ctx.fillRect(cx + 8, cy - 11, 3, 12); }
  if (season === 'inverno') { ctx.fillStyle = '#f4f8ff'; ctx.fillRect(cx - 2.5, cy - 14, 5, 2); }
}
function drawDecoHD(ctx, type, px, py, pw, ph, t, b) {
  const d = DECOS[type], season = seasonOf(), winter = season === 'inverno', seed = b ? b.x * 31 + b.y : 1;
  if (d.g === 'arv') { hdTree(ctx, px + 16, py + 26, d, t, seed, winter, b && typeof fruitRipe === 'function' ? fruitRipe(b) : true); return; }
  if (d.g === 'flor') { hdFlowers(ctx, px, py, d, t, seed); return; }
  if (d.link) { hdLink(ctx, type, px, py, b ? decoNb(b) : 0, season); return; }
  const cx = px + pw / 2, by = py + ph - 4;
  if (!d.flat) shadow(ctx, cx + 3, by, pw * 0.42, 5, 0.2);
  switch (type) {
    case 'ebanco':
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(px + 5, by - 8, 2.5, 8); ctx.fillRect(px + 24.5, by - 8, 2.5, 8);
      ctx.fillStyle = '#a0703f'; for (let i = 0; i < 2; i++) ctx.fillRect(px + 3, by - 9 + i * 3, 26, 2.4);
      ctx.fillStyle = '#b8824a'; for (let i = 0; i < 2; i++) ctx.fillRect(px + 3, by - 20 + i * 4, 26, 3);
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(px + 5, by - 20, 2, 12); ctx.fillRect(px + 25, by - 20, 2, 12); break;
    case 'eposte': {
      ctx.fillStyle = '#2f3038'; ctx.fillRect(cx - 1.5, by - 40, 3, 40); ctx.fillRect(cx - 4, by - 2, 8, 3);
      const on = nightAlpha() > 0.05;
      ctx.fillStyle = '#2f3038'; ctx.beginPath(); ctx.moveTo(cx - 6, by - 40); ctx.lineTo(cx + 6, by - 40); ctx.lineTo(cx, by - 46); ctx.fill();
      ctx.fillStyle = on ? '#ffe08a' : '#f3e6b0'; ctx.fillRect(cx - 4, by - 40, 8, 8); ctx.strokeStyle = '#2f3038'; ctx.strokeRect(cx - 4, by - 40, 8, 8);
      if (on) lights.push({ x: cx, y: by - 36, r: 44 }); break;
    }
    case 'efonte': {
      const fy = by - 10, wv = Math.sin(t * 3);
      ctx.fillStyle = '#9f998e'; ctx.beginPath(); ctx.ellipse(cx, fy + 2, 28, 15, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9c4b8'; ctx.beginPath(); ctx.ellipse(cx, fy, 28, 15, 0, 0, 7); ctx.fill();
      ctx.fillStyle = winter ? '#dbe8f4' : '#5cb0da'; ctx.beginPath(); ctx.ellipse(cx, fy, 23, 11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#b3ada2'; ctx.fillRect(cx - 3, fy - 22, 6, 22); ctx.beginPath(); ctx.ellipse(cx, fy - 22, 10, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9c4b8'; ctx.fillRect(cx - 1.5, fy - 32, 3, 10); ctx.beginPath(); ctx.arc(cx, fy - 33, 3, 0, 7); ctx.fill();
      if (!winter) { ctx.strokeStyle = 'rgba(200,236,255,.9)'; ctx.lineWidth = 1.4; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, fy - 34); ctx.quadraticCurveTo(cx + s2 * 9, fy - 40 + wv, cx + s2 * 14, fy - 4); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 4; i++) ctx.fillRect(cx - 14 + i * 9 + wv * 2, fy + 2 + (i % 2) * 3, 4, 1.2); }
      break;
    }
    case 'ebica': {
      const water = winter ? '#dbe8f4' : '#5cb0da';
      ctx.fillStyle = '#8f897e'; rr(ctx, cx - 12, by - 9, 24, 9, 3); ctx.fill();
      ctx.fillStyle = '#c9c4b8'; rr(ctx, cx - 12, by - 12, 24, 7, 3); ctx.fill();
      ctx.fillStyle = water; rr(ctx, cx - 10, by - 11, 20, 4, 2); ctx.fill();
      ctx.fillStyle = '#a8a296'; ctx.fillRect(cx + 3, by - 31, 8, 21); ctx.fillStyle = '#c9c4b8'; ctx.fillRect(cx + 3, by - 31, 3, 21);
      ctx.fillStyle = '#8f897e'; ctx.fillRect(cx + 2, by - 33, 10, 3); ctx.fillStyle = '#6fb85c'; ctx.beginPath(); ctx.arc(cx + 11, by - 12, 3, 0, 7); ctx.fill();
      ctx.fillStyle = '#b07a3c'; ctx.fillRect(cx - 3, by - 26, 7, 2.5);
      if (!winter) {
        const w = Math.sin(t * 9);
        ctx.strokeStyle = 'rgba(190,232,255,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 3, by - 24.5); ctx.quadraticCurveTo(cx - 5 + w * 0.4, by - 19, cx - 5, by - 10); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(cx - 9 + w * 1.5, by - 10, 2, 1); ctx.fillRect(cx - 3 - w * 1.5, by - 9, 2, 1);
      } else { ctx.fillStyle = '#eef6ff'; ctx.fillRect(cx - 4, by - 24, 2, 6); }
      break;
    }
    case 'echafariz': {
      const fy = by - 20, water = winter ? '#dbe8f4' : '#5cb0da', E = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
      E(cx, fy + 5, 44, 22, '#8f897e'); E(cx, fy, 44, 22, '#d3cdc0'); E(cx, fy, 38, 18, water);
      if (!winter) for (let i = 0; i < 3; i++) { const r = (t * 0.5 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - r) * 0.5})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx, fy + 1, 10 + r * 26, 4 + r * 12, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#b3ada2'; ctx.fillRect(cx - 4, fy - 27, 8, 27); ctx.fillStyle = '#cfc9bc'; ctx.fillRect(cx - 4, fy - 27, 3, 27);
      E(cx, fy - 27, 19, 7, '#bdb7aa'); E(cx, fy - 28, 19, 7, '#d3cdc0'); E(cx, fy - 28.5, 15, 4.8, water);
      ctx.fillStyle = '#b3ada2'; ctx.fillRect(cx - 2.5, fy - 45, 5, 17);
      E(cx, fy - 45, 10, 3.8, '#d3cdc0'); E(cx, fy - 45.5, 7.5, 2.5, water); E(cx, fy - 50, 3, 3, '#d3cdc0'); E(cx - 1, fy - 51, 1, 1, '#fff');
      if (!winter) {
        const wv = Math.sin(t * 4);
        ctx.strokeStyle = 'rgba(200,238,255,.9)'; ctx.lineWidth = 1.5;
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(cx, fy - 53); ctx.quadraticCurveTo(cx + s * 7, fy - 60 + wv, cx + s * 9, fy - 46); ctx.stroke();
          for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx + s * (14 + k * 2), fy - 27); ctx.quadraticCurveTo(cx + s * (18 + k * 2), fy - 22, cx + s * (20 + k * 3), fy - 2); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(cx + s * 9, fy - 45); ctx.lineTo(cx + s * 11, fy - 30); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        for (let i = 0; i < 6; i++) { const a = t * 2 + i, x = cx + Math.cos(a) * 26, y = fy + Math.sin(a) * 9; ctx.fillRect(x, y, 2, 1); }
      }
      if (nightAlpha() > 0.15) lights.push({ x: cx, y: fy - 20, r: 40 });
      break;
    }
    case 'elaguinho': {
      const ly = py + ph / 2 + 2;
      ctx.fillStyle = '#8f7a5a'; ctx.beginPath(); ctx.ellipse(cx, ly + 2, 29, 21, 0, 0, 7); ctx.fill();
      const wg = ctx.createRadialGradient(cx - 6, ly - 4, 2, cx, ly, 28); if (winter) { wg.addColorStop(0, '#f2f7ff'); wg.addColorStop(1, '#a9c4e0'); } else { wg.addColorStop(0, '#8fd6f2'); wg.addColorStop(1, '#2f7fb8'); }
      ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(cx, ly, 26, 18, 0, 0, 7); ctx.fill();
      if (!winter) for (let i = 0; i < 2; i++) {
        const a = t * 0.4 + i * 3, dx = cx + Math.cos(a) * 12, dy = ly + Math.sin(a) * 7, dir = Math.sin(a) > 0 ? -1 : 1;
        ctx.fillStyle = i ? '#ffffff' : '#f4e2a0'; ctx.beginPath(); ctx.ellipse(dx, dy, 5, 3.2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(dx + dir * 4, dy - 3, 2.4, 0, 7); ctx.fill();
        ctx.fillStyle = '#f0a020'; ctx.fillRect(dx + dir * 6 - (dir < 0 ? 2 : 0), dy - 3.4, 2, 1.2);
      }
      ctx.fillStyle = '#4c9a44'; for (const [dx, dy] of [[-20, 8], [18, -10], [-14, -12]]) { ctx.beginPath(); ctx.ellipse(cx + dx, ly + dy, 3.5, 2.2, 0.4, 0, 7); ctx.fill(); }
      break;
    }
    case 'eespantalho': {
      const sw = Math.sin(t * 1.2) * 1.5;
      ctx.fillStyle = '#7a5230'; ctx.fillRect(cx - 1.5, by - 30, 3, 30); ctx.fillRect(cx - 13, by - 24, 26, 2.5);
      ctx.fillStyle = '#c0503a'; ctx.fillRect(cx - 7, by - 25, 14, 12); ctx.fillStyle = '#e3c16f'; ctx.fillRect(cx - 15 + sw, by - 23, 4, 3); ctx.fillRect(cx + 11 + sw, by - 23, 4, 3);
      ctx.fillStyle = '#f0d8a0'; ctx.beginPath(); ctx.arc(cx, by - 30, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a6a2a'; ctx.beginPath(); ctx.ellipse(cx, by - 34, 9, 2.5, 0, 0, 7); ctx.fill(); ctx.fillRect(cx - 4.5, by - 40, 9, 6);
      ctx.fillStyle = '#2a1a10'; ctx.fillRect(cx - 2.5, by - 31, 1.2, 1.2); ctx.fillRect(cx + 1.3, by - 31, 1.2, 1.2); break;
    }
    case 'ecarroca': {
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(px + 8, by - 18, 44, 10); ctx.fillStyle = '#a87240'; ctx.fillRect(px + 8, by - 18, 44, 3);
      ctx.fillStyle = '#e3c16f'; rr(ctx, px + 12, by - 26, 18, 9, 3); ctx.fill(); ctx.fillStyle = '#e8463c'; ctx.beginPath(); ctx.arc(px + 36, by - 21, 3, 0, 7); ctx.arc(px + 42, by - 22, 3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 52, by - 12); ctx.lineTo(px + 62, by - 6); ctx.stroke();
      for (const wx of [px + 16, px + 44]) { ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(wx, by - 6, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#b07a48'; ctx.beginPath(); ctx.arc(wx, by - 6, 2, 0, 7); ctx.fill(); }
      break;
    }
    case 'efeno': hay(ctx, px + 4, by); hay(ctx, px + 16, by + 1); hay(ctx, px + 10, by - 6); break;
    case 'ebarris': barrel(ctx, px + 5, by); barrel(ctx, px + 13, by + 1); crate(ctx, px + 20, by, 8); barrel(ctx, px + 9, by - 8); break;
    case 'ecorreio':
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(cx - 1.5, by - 16, 3, 16);
      ctx.fillStyle = '#3d6fd6'; rr(ctx, cx - 7, by - 26, 14, 10, 5); ctx.fill(); ctx.fillStyle = '#2a4a9a'; ctx.fillRect(cx - 7, by - 19, 14, 3);
      ctx.fillStyle = '#e8463c'; ctx.fillRect(cx + 6, by - 30, 1.5, 8); ctx.fillRect(cx + 6, by - 30, 5, 3); break;
    case 'eplaca':
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(px + 7, by - 18, 2.5, 18); ctx.fillRect(px + 23, by - 18, 2.5, 18);
      ctx.fillStyle = '#c8925a'; rr(ctx, px + 3, by - 26, 26, 12, 2); ctx.fill(); ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#5a3a22'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BEM-VINDOS', cx, by - 18); ctx.textAlign = 'left';
      ctx.fillStyle = '#e75480'; heartPath(ctx, cx, by - 15, 4); ctx.fill(); break;
    case 'ebalanco': {
      const s2 = Math.sin(t * 2) * 3;
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px + 3, by); ctx.lineTo(px + 8, by - 34); ctx.lineTo(px + 24, by - 34); ctx.lineTo(px + 29, by); ctx.stroke();
      ctx.strokeStyle = '#d8d0c0'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(px + 11, by - 34); ctx.lineTo(px + 11 + s2, by - 10); ctx.moveTo(px + 21, by - 34); ctx.lineTo(px + 21 + s2, by - 10); ctx.stroke();
      ctx.fillStyle = '#c8302e'; ctx.fillRect(px + 9 + s2, by - 11, 14, 3); break;
    }
    case 'emesa':
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(px + 8, by - 8, 48, 3); ctx.fillRect(px + 8, by - 2, 48, 3);
      ctx.fillStyle = '#a87240'; ctx.fillRect(px + 10, by - 16, 44, 5);
      ctx.fillStyle = '#e8463c'; ctx.fillRect(px + 14, by - 17, 36, 2); for (let i = 0; i < 9; i++) if (i % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(px + 14 + i * 4, by - 17, 4, 2); }
      ctx.fillStyle = '#c9a05a'; rr(ctx, px + 24, by - 24, 12, 7, 2); ctx.fill(); ctx.strokeStyle = '#8a6a2a'; ctx.beginPath(); ctx.arc(px + 30, by - 24, 5, Math.PI, 0); ctx.stroke(); break;
    case 'earco':
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px + 5, by); ctx.lineTo(px + 5, by - 26); ctx.arc(cx, by - 26, 11, Math.PI, 0); ctx.lineTo(px + 27, by); ctx.stroke();
      for (let i = 0; i < 14; i++) { const a = Math.PI + (i / 13) * Math.PI; ctx.fillStyle = i % 3 === 0 ? '#3f8a3a' : ['#ff7a9a', '#ffffff', '#ffd84a'][i % 3]; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 11, by - 26 + Math.sin(a) * 11, 2.6, 0, 7); ctx.fill(); }
      for (let i = 0; i < 4; i++) { ctx.fillStyle = '#ff7a9a'; ctx.beginPath(); ctx.arc(px + 5, by - 6 - i * 6, 1.8, 0, 7); ctx.arc(px + 27, by - 4 - i * 6, 1.8, 0, 7); ctx.fill(); } break;
    case 'epedras':
      for (const [dx, dy, r] of [[-6, -2, 7], [5, 0, 5], [0, -7, 4.5]]) { ctx.fillStyle = '#6e6a62'; ctx.beginPath(); ctx.ellipse(cx + dx, by + dy, r, r * 0.75, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#a7a196'; ctx.beginPath(); ctx.ellipse(cx + dx - 1, by + dy - 1.5, r * 0.7, r * 0.45, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#4f9e44'; ctx.fillRect(cx + 8, by - 3, 2, 4); break;
    case 'ecogumelos':
      for (const [dx, dy, s2, c] of [[-6, 0, 1, '#d8302e'], [5, -2, 0.8, '#e8a040'], [0, 3, 0.6, '#d8302e']]) {
        ctx.fillStyle = '#f2ead8'; ctx.fillRect(cx + dx - 1.5 * s2, by + dy - 6 * s2, 3 * s2, 6 * s2);
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx + dx, by + dy - 6 * s2, 6 * s2, 4 * s2, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + dx - 2 * s2, by + dy - 8 * s2, 1 * s2, 0, 7); ctx.arc(cx + dx + 2 * s2, by + dy - 7.5 * s2, 0.9 * s2, 0, 7); ctx.fill();
      } break;
    case 'eaboboras':
      for (const [dx, dy, r] of [[-6, 0, 6], [6, 1, 5], [0, -5, 4.5]]) { ctx.fillStyle = '#e07a1e'; ctx.beginPath(); ctx.ellipse(cx + dx, by + dy - r * 0.6, r, r * 0.75, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#b05a10'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(cx + dx, by + dy - r * 1.3); ctx.lineTo(cx + dx, by + dy); ctx.stroke(); ctx.fillStyle = '#4f7a34'; ctx.fillRect(cx + dx - 0.8, by + dy - r * 1.45, 1.6, 2.5); }
      if (nightAlpha() > 0.1) { ctx.fillStyle = '#ffe08a'; ctx.fillRect(cx - 8, by - 5, 1.6, 1.6); ctx.fillRect(cx - 5, by - 5, 1.6, 1.6); lights.push({ x: cx - 6, y: by - 4, r: 16 }); } break;
    case 'eboneco':
      ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.arc(cx, by - 6, 8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(cx, by - 18, 6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(120,140,180,.35)'; ctx.beginPath(); ctx.arc(cx + 3, by - 4, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a2030'; ctx.fillRect(cx - 2.5, by - 20, 1.4, 1.4); ctx.fillRect(cx + 1.2, by - 20, 1.4, 1.4); ctx.fillRect(cx - 5, by - 30, 10, 6); ctx.fillRect(cx - 7, by - 25, 14, 1.6);
      ctx.fillStyle = '#ff8a3c'; ctx.beginPath(); ctx.moveTo(cx, by - 18); ctx.lineTo(cx + 5, by - 17); ctx.lineTo(cx, by - 16.4); ctx.fill();
      ctx.fillStyle = '#e8463c'; ctx.fillRect(cx - 6, by - 13, 12, 2.5); ctx.fillRect(cx + 2, by - 12, 3, 6); break;
    case 'egato':
      bricks(ctx, cx - 9, by - 8, 18, 8, '#7f7a72', '#a7a196', 6, 3);
      ctx.fillStyle = '#c8c4bc'; ctx.beginPath(); ctx.ellipse(cx, by - 14, 6, 6.5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(cx, by - 23, 4.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 4, by - 25); ctx.lineTo(cx - 3, by - 30); ctx.lineTo(cx - 1, by - 26); ctx.moveTo(cx + 4, by - 25); ctx.lineTo(cx + 3, by - 30); ctx.lineTo(cx + 1, by - 26); ctx.fill();
      ctx.strokeStyle = '#c8c4bc'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx + 5, by - 10); ctx.quadraticCurveTo(cx + 11, by - 14, cx + 8, by - 20); ctx.stroke();
      ctx.fillStyle = '#8a857c'; ctx.fillRect(cx - 2, by - 24, 1.2, 1.2); ctx.fillRect(cx + 1, by - 24, 1.2, 1.2); break;
    case 'erelogio':
      ctx.fillStyle = '#9f998e'; ctx.fillRect(cx - 4, by - 10, 8, 10); ctx.fillStyle = '#c9c4b8'; ctx.beginPath(); ctx.ellipse(cx, by - 11, 11, 5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6a655c'; ctx.lineWidth = 0.6; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 7, by - 11 + Math.sin(a) * 3); ctx.lineTo(cx + Math.cos(a) * 9.5, by - 11 + Math.sin(a) * 4.2); ctx.stroke(); }
      ctx.fillStyle = '#5a5248'; ctx.beginPath(); ctx.moveTo(cx, by - 11); ctx.lineTo(cx, by - 18); ctx.lineTo(cx + 5, by - 11); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5; const sa = (new Date().getHours() / 24) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx, by - 11); ctx.lineTo(cx + Math.cos(sa) * 8, by - 11 + Math.sin(sa) * 3.5); ctx.stroke(); break;
    case 'ecatavento': {
      ctx.fillStyle = '#7a5230'; ctx.fillRect(cx - 1.2, by - 34, 2.4, 34);
      const a0 = t * 3;
      for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2; ctx.fillStyle = ['#e8463c', '#ffd84a', '#3d8fd6', '#6fb85c'][i]; ctx.beginPath(); ctx.moveTo(cx, by - 36); ctx.lineTo(cx + Math.cos(a) * 9, by - 36 + Math.sin(a) * 9); ctx.lineTo(cx + Math.cos(a + 0.7) * 6, by - 36 + Math.sin(a + 0.7) * 6); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, by - 36, 1.5, 0, 7); ctx.fill(); break;
    }
    case 'ebandeiras': case 'elampiao': {
      const lamp = type === 'elampiao';
      ctx.fillStyle = '#7a5230'; ctx.fillRect(px + 4, by - 30, 2.5, 30); ctx.fillRect(px + pw - 6.5, by - 30, 2.5, 30);
      ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(px + 5, by - 29); ctx.quadraticCurveTo(cx, by - 18, px + pw - 5, by - 29); ctx.stroke();
      const n = lamp ? 5 : 9;
      for (let i = 1; i < n; i++) {
        const f = i / n, x = px + 5 + (pw - 10) * f, y = by - 29 + Math.sin(f * Math.PI) * 9;
        if (lamp) { const on = nightAlpha() > 0.05; ctx.fillStyle = ['#e8463c', '#ffb03a', '#e8463c', '#ffd84a'][i % 4]; rr(ctx, x - 3, y, 6, 7, 3); ctx.fill(); if (on) { ctx.fillStyle = 'rgba(255,240,170,.8)'; ctx.fillRect(x - 1, y + 2, 2, 3); lights.push({ x, y: y + 4, r: 14 }); } }
        else { ctx.fillStyle = ['#e8463c', '#ffd84a', '#3d8fd6', '#6fb85c', '#e75480'][i % 5]; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.lineTo(x + Math.sin(t * 3 + i), y + 7); ctx.fill(); }
      }
      break;
    }
    case 'epoco':
      ctx.fillStyle = '#7f7a72'; ctx.beginPath(); ctx.ellipse(cx, by - 4, 10, 6, 0, 0, 7); ctx.fill();
      bricks(ctx, cx - 10, by - 14, 20, 10, '#857f74', '#aaa395', 5, 3);
      ctx.fillStyle = winter ? '#dbe8f4' : '#3480b4'; ctx.beginPath(); ctx.ellipse(cx, by - 14, 8, 3.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(cx + 5, by - 20, 6, 6); ctx.fillStyle = '#5a5a5a'; ctx.fillRect(cx + 5, by - 18, 6, 1); break;
  }
}

// ======================================================
// PIXEL ART
// ======================================================
function pxTree(b, d, o) {
  const X = 14, gy = o.Y0 + 13, R = rampOf(d.lf), sn = o.snow, v = (o.extra | 0) & 3, green = (o.extra | 0) & 8;
  if (d.s === 'palm') {
    for (let i = 0; i < 20; i++) { const x = X + Math.round(Math.sin(i / 20 * 1.4) * 3); b.p(x, gy - i, i % 3 ? WOOD[3] : WOOD[2]); b.p(x + 1, gy - i, WOOD[4]); }
    const tx = X + 3, ty = gy - 20;
    for (const [dx, dy] of [[-9, 4], [-7, -2], [0, -5], [7, -2], [9, 4], [-4, 6], [5, 6]]) b.line(tx, ty, tx + dx, ty + dy, sn ? WHITE[4] : R[3]);
    for (const [dx, dy] of [[-8, 3], [-6, -1], [6, -1], [8, 3]]) b.p(tx + dx, ty + dy + 1, R[2]);
    if (d.fr && !green) { b.r(tx - 1, ty + 1, 2, 2, d.fr); b.p(tx + 1, ty + 2, d.fr); }
    b.under(X + 2, gy + 1, 6, 2); return;
  }
  const trunk = d.s === 'birch' ? ['#3a3438', '#8a8a86', '#cfcdc4', '#ecebe4', '#ffffff', '#ffffff'] : d.tr ? rampOf(d.tr) : WOOD;
  b.rf(X - 1, gy - 9, 3, 10, (px, py, i) => (d.s === 'birch' && hh(px, py, 5) < 0.25 ? '#3a3438' : trunk[i === 0 ? 4 : i === 2 ? 2 : 3]));
  if (d.s === 'pine') {
    for (let i = 0; i < 4; i++) {
      const w = 9 - i * 1.8, yb = gy - 4 - i * 5, ht = 8;
      b.polyFn([[X + 0.5, yb - ht], [X + 0.5 + w, yb], [X + 0.5 - w, yb]], (x, y) => { const u = (x + 0.5 - X) / w; let k = u < -0.25 ? 4 : u < 0.2 ? 3 : 2; if (yb - y < 2) k -= 1; return R[Math.max(1, k)]; });
      if (sn) for (let x = Math.round(X - w * 0.6); x < X + w * 0.5; x++) b.p(x, Math.round(yb - ht + Math.abs(x + 0.5 - X) / w * ht) + 1, WHITE[5]);
    }
    b.under(X + 2, gy + 1, 7, 2); return;
  }
  const top = gy - 14;
  let blobs = [[0, 0, 8, 7], [-6, 3, 5, 4.5], [6, 3, 5, 4.5], [-3, -4, 5, 4.5], [4, -4, 5, 4.5], [0, 5, 6, 4]];
  if (d.s === 'topiary') { blobs = [[0, 8, 6, 5.5], [0, -1, 4.5, 4]]; b.rf(X - 5, gy - 3, 11, 4, (px, py, i, j) => (j === 0 ? '#d0845a' : '#a5552f')); }
  if (d.s === 'birch') blobs = [[0, -2, 6, 6], [-4, 2, 4, 4], [4, 2, 4, 4], [0, -7, 4, 3.5]];
  for (const [dx, dy, rx, ry] of blobs) b.blob(X + dx, top + dy, rx, ry, R, dy > 3 ? -0.6 : 0.2);
  if (d.s === 'willow') for (let i = 0; i < 9; i++) { const x = X - 8 + i * 2; for (let y = top + 2; y < top + 13 - Math.abs(i - 4); y++) b.p(x, y, (y + i) % 3 ? R[2] : R[3]); }
  for (let k = 0; k < 18; k++) { const x = X + Math.round((hh(k, v, 3) - 0.5) * 16), y = top + Math.round((hh(v, k, 4) - 0.5) * 12); if (b.get(x, y)) b.p(x, y, R[5]); }
  if (d.bl) for (let k = 0; k < 14; k++) { const x = X + Math.round((hh(k, v, 6) - 0.5) * 16), y = top + Math.round((hh(v, k, 7) - 0.5) * 12); if (b.get(x, y)) b.p(x, y, d.bl); }
  if (d.fr) for (let k = 0; k < (green ? 3 : 5); k++) { const x = X + Math.round((hh(k, v, 8) - 0.5) * 13), y = top + 1 + Math.round((hh(v, k, 9) - 0.4) * 9); if (green) { if (b.get(x, y)) b.p(x, y, '#9ccc4a'); continue; } if (b.get(x, y)) { b.p(x, y, d.fr); b.p(x + 1, y, tone(d.fr, -0.3)); b.p(x, y + 1, tone(d.fr, -0.3)); } }
  if (sn && d.s !== 'topiary') for (let x = 0; x < b.w; x++) for (let y = 0; y < b.h; y++) { if (b.get(x, y)) { if (y < gy - 6) { b.p(x, y, WHITE[5]); if (hh(x, y, 2) < 0.5) b.p(x, y + 1, WHITE[4]); } break; } }
  b.under(X + 2, gy + 1, 7, 2);
}
function pxFlowers(b, d, o) {
  const Y = o.Y0, v = o.extra | 0, cols = d.fl;
  if (d.st === 'pot') {
    b.polyFn([[9, Y + 8], [19, Y + 8], [18, Y + 15], [10, Y + 15]], (x) => (x < 12 ? '#d0845a' : x > 16 ? '#8a4528' : '#b5653e')); b.r(8, Y + 7, 12, 2, '#d0845a');
    b.blob(14, Y + 4, 5, 4, LEAF.verao, 0.2);
    for (let i = 0; i < 6; i++) b.p(11 + (i * 5 + v) % 7, Y + 1 + (i * 3) % 6, cols[i % cols.length]);
    b.under(15, Y + 15, 6, 1.6); return;
  }
  if (d.st === 'bed') b.rf(7, Y + 3, 15, 12, (x, y, i, j) => (i === 0 || j === 0 || i === 14 || j === 11 ? WOOD[3] : j === 1 ? WOOD[1] : DIRT[1]));
  const n = d.st === 'bed' ? 10 : 7;
  for (let i = 0; i < n; i++) {
    const x = 8 + Math.floor(hh(i, v, 61) * 12), y = Y + 5 + Math.floor(hh(v, i, 62) * 8), c = cols[i % cols.length];
    b.p(x, y + 1, GREEN[3]); b.p(x, y + 2, GREEN[2]);
    if (d.st === 'sun') { b.p(x, y - 1, c); b.p(x - 1, y, c); b.p(x + 1, y, c); b.p(x, y + 1, c); b.p(x, y, '#6a3a1a'); b.p(x, y + 2, GREEN[3]); b.p(x, y + 3, GREEN[2]); }
    else if (d.st === 'spike') { b.p(x, y, c); b.p(x, y - 1, cols[1 % cols.length]); b.p(x, y - 2, c); }
    else if (d.st === 'tulip') { b.p(x, y, c); b.p(x - 1, y - 1, c); b.p(x + 1, y - 1, c); b.p(x - 1, y, tone(c, -0.2)); }
    else if (d.st === 'daisy') { b.p(x, y, '#ffd84a'); b.p(x - 1, y, c); b.p(x + 1, y, c); b.p(x, y - 1, c); }
    else { b.p(x, y, c); b.p(x + 1, y, tone(c, -0.25)); b.p(x, y - 1, tone(c, 0.3)); b.p(x + 1, y - 1, c); }
  }
}
function pxLink(b, type, o) {
  const Y = o.Y0, nb = o.extra | 0, N = nb & 1, E = nb & 2, S2 = nb & 4, Wst = nb & 8, cx = 14, cy = Y + 10;
  if (type === 'ecaminho' || type === 'ecaminhot') {
    const brick = type === 'ecaminhot', x0 = Wst ? 6 : 7, x1 = E ? 22 : 21, y0 = N ? Y : Y + 1, y1 = S2 ? Y + 16 : Y + 15;
    b.rf(x0, y0, x1 - x0, y1 - y0, (x, y) => {
      if (brick) { const row = Math.floor((y - Y) / 3), off = (row & 1) * 2, lx = (x - 6 + off) % 5; return y % 3 === 2 || lx === 0 ? '#7a3a22' : hh(Math.floor((x + off) / 5), row, 3) < 0.5 ? '#c87a52' : '#b86a44'; }
      const row = Math.floor((y - Y) / 4), off = (row & 1) * 2, lx = (x - 6 + off) % 5, ly = (y - Y) % 4;
      if (ly === 3 || lx === 0) return DIRT[2];
      const v = hh(Math.floor((x - 6 + off) / 5), row, 11);
      return ly === 0 && lx < 3 ? STONE[6] : v < 0.35 ? STONE[4] : v < 0.7 ? STONE[5] : ROCK[4];
    });
    if (o.snow) for (let i = 0; i < 12; i++) b.p(x0 + (i * 7) % (x1 - x0), y0 + (i * 5) % (y1 - y0), WHITE[5]);
    return;
  }
  if (type === 'esebe') {
    const x0 = Wst ? 6 : 8, x1 = E ? 22 : 20;
    b.rf(x0, cy - 6, x1 - x0, 7, (x, y, i, j) => (j < 2 ? (o.snow ? WHITE[5] : GREEN[5]) : j > 5 ? GREEN[1] : bay(x, y) < 0.3 ? GREEN[3] : GREEN[4]));
    if (N) b.rf(cx - 3, Y - 2, 7, 10, (x, y) => (bay(x, y) < 0.3 ? GREEN[3] : GREEN[4]));
    if (S2) b.rf(cx - 3, cy, 7, 8, (x, y) => (bay(x, y) < 0.3 ? GREEN[2] : GREEN[3]));
    return;
  }
  if (type === 'emuro') {
    const x0 = Wst ? 6 : 10, x1 = E ? 22 : 18;
    b.stone(x0, cy - 6, x1 - x0, 7, STONE, 4); b.r(x0, cy - 7, x1 - x0, 1, o.snow ? WHITE[5] : STONE[6]);
    if (N) b.stone(cx - 3, Y - 2, 7, 10, STONE, 4); if (S2) b.stone(cx - 3, cy, 7, 8, STONE, 4);
    return;
  }
  const white = type === 'ecercab', P = white ? WHITE : WOOD, rail = white ? WHITE[4] : WOOD[4], rail2 = white ? WHITE[3] : WOOD[2];
  const x0 = Wst ? 6 : cx, x1 = E ? 22 : cx + 1;
  for (let x = x0; x < x1; x++) { b.p(x, cy - 5, rail); b.p(x, cy - 4, rail2); b.p(x, cy - 2, rail); b.p(x, cy - 1, rail2); }
  if (N) for (let y = Y - 1; y < cy - 5; y++) b.p(cx, y, rail);
  if (S2) for (let y = cy; y < Y + 16; y++) b.p(cx, y, rail);
  b.r(cx - 1, cy - 7, 2, 8, P[3]); b.p(cx - 1, cy - 7, P[5]); if (white) b.p(cx - 1, cy - 8, P[5]);
  if (!nb) { for (let x = 9; x < 20; x++) { b.p(x, cy - 5, rail); b.p(x, cy - 2, rail); } b.r(8, cy - 6, 2, 7, P[3]); b.r(19, cy - 6, 2, 7, P[3]); }
  if (o.snow) b.r(cx - 1, cy - 8, 2, 1, WHITE[5]);
}
function pxDeco(type) {
  const d = DECOS[type];
  return (b, o) => {
    if (d.g === 'arv') return pxTree(b, d, o);
    if (d.g === 'flor') return pxFlowers(b, d, o);
    if (d.link) return pxLink(b, type, o);
    const Y = o.Y0, bw = o.bw, bh = o.bh, cx = 6 + bw / 2, by = Y + bh - 2, sn = o.snow, lit = o.lit;
    switch (type) {
      case 'ebanco': b.r(8, by - 5, 12, 2, WOOD[4]); b.r(8, by - 4, 12, 1, WOOD[2]); b.r(8, by - 10, 12, 2, WOOD[4]); b.r(8, by - 8, 12, 1, WOOD[3]); b.r(9, by - 10, 1, 10, STONE[1]); b.r(18, by - 10, 1, 10, STONE[1]); break;
      case 'eposte': b.r(cx - 1, by - 24, 2, 24, STONE[1]); b.r(cx - 2, by - 1, 4, 1, STONE[2]); b.r(cx - 3, by - 28, 6, 4, lit ? '#ffe08a' : GOLDR[3]); b.r(cx - 3, by - 29, 6, 1, STONE[1]); b.p(cx - 1, by - 30, STONE[1]); b.p(cx, by - 30, STONE[1]); if (lit) b.meta.lights.push([cx, by - 26, 22]); break;
      case 'efonte':
        b.ellFn(cx, by - 6, 15, 8, (x, y, dx, dy) => (dx * dx + dy * dy > 0.7 ? (dy < 0 ? STONE[5] : STONE[3]) : sn ? WHITE[4] : bay(x, y) < 0.1 ? WATER[5] : WATER[3]));
        b.r(cx - 1, by - 20, 3, 14, STONE[4]); b.p(cx - 1, by - 20, STONE[5]); b.ell(cx + 0.5, by - 20, 5, 2, STONE[4]); b.r(cx, by - 26, 1, 6, STONE[5]);
        if (!sn) { b.p(cx - 3, by - 24, WATER[5]); b.p(cx + 4, by - 24, WATER[5]); b.p(cx - 5, by - 21, WATER[4]); b.p(cx + 6, by - 21, WATER[4]); }
        b.meta.sparkle = [cx, by - 8]; break;
      case 'ebica':
        b.rf(cx - 7, by - 6, 14, 5, (x, y, i, j) => (j === 0 ? STONE[5] : j === 4 ? STONE[1] : i === 0 || i === 13 ? STONE[3] : j === 1 ? (sn ? WHITE[4] : WATER[4]) : STONE[3]));
        b.rf(cx + 2, by - 19, 5, 13, (x, y, i, j) => (i === 0 ? STONE[5] : i === 4 ? STONE[2] : STONE[3])); b.r(cx + 1, by - 20, 7, 1, STONE[2]);
        b.r(cx - 2, by - 16, 4, 1, WOOD[3]); b.p(cx + 7, by - 7, GREEN[4]); b.p(cx + 8, by - 8, GREEN[3]);
        if (sn) b.r(cx - 2, by - 15, 1, 4, WHITE[5]);
        b.meta.drip = [cx - 2, by - 15, by - 5]; break;
      case 'echafariz': {
        const fy = by - 10;
        b.ellFn(cx, fy, 22, 11, (x, y, dx, dy) => (dx * dx + dy * dy > 0.8 ? (dy < 0 ? STONE[5] : STONE[3]) : sn ? WHITE[4] : bay(x, y) < 0.08 ? WATER[5] : WATER[3]));
        b.r(cx - 2, fy - 16, 4, 16, STONE[4]); b.r(cx - 2, fy - 16, 1, 16, STONE[5]);
        b.ellFn(cx, fy - 16, 10, 4, (x, y, dx, dy) => (dx * dx + dy * dy > 0.55 ? STONE[5] : sn ? WHITE[4] : WATER[4]));
        b.r(cx - 1, fy - 27, 2, 11, STONE[4]);
        b.ellFn(cx, fy - 27, 5, 2, (x, y, dx, dy) => (dx * dx + dy * dy > 0.45 ? STONE[5] : sn ? WHITE[4] : WATER[4]));
        b.r(cx - 1, fy - 31, 2, 3, STONE[5]);
        b.meta.jets = [cx, fy]; b.meta.sparkle = [cx, fy + 3]; break;
      }
      case 'elaguinho':
        b.ellFn(cx, Y + 16, 15, 11, (x, y, dx, dy) => (dx * dx + dy * dy > 0.82 ? DIRT[3] : sn ? (bay(x, y) < 0.08 ? WHITE[5] : SNOWP[4]) : bay(x, y) < 0.06 ? WATER[5] : WATER[3]));
        if (!sn) { b.r(cx - 4, Y + 14, 4, 2, WHITE[5]); b.p(cx - 5, Y + 13, WHITE[5]); b.p(cx - 6, Y + 13, GOLDR[3]); b.r(cx + 4, Y + 19, 4, 2, THATCH[5]); b.p(cx + 8, Y + 18, THATCH[5]); b.p(cx + 9, Y + 18, GOLDR[3]); }
        b.ell(cx - 11, Y + 20, 2, 1.2, GREEN[4]); b.ell(cx + 10, Y + 10, 2, 1.2, GREEN[4]); break;
      case 'eespantalho': b.r(cx, by - 20, 1, 20, WOOD[3]); b.r(cx - 7, by - 15, 15, 1, WOOD[3]); b.r(cx - 3, by - 15, 7, 7, RED[3]); b.r(cx - 3, by - 15, 1, 7, RED[4]); b.ell(cx + 0.5, by - 18, 3, 3, PLAST[4]); b.r(cx - 4, by - 22, 9, 1, THATCH[2]); b.r(cx - 2, by - 25, 5, 3, THATCH[3]); b.p(cx - 1, by - 18, OUTC); b.p(cx + 1, by - 18, OUTC); b.p(cx - 8, by - 15, THATCH[4]); b.p(cx + 8, by - 15, THATCH[4]); break;
      case 'ecarroca': b.rf(9, by - 12, 22, 6, (x, y, i, j) => (j === 0 ? WOOD[5] : j === 5 ? WOOD[2] : WOOD[3])); b.hay(11, by - 12, 9, 4); b.r(23, by - 14, 2, 2, RED[3]); b.r(26, by - 14, 2, 2, RED[4]); b.line(31, by - 8, 36, by - 4, WOOD[2]); for (const wx of [13, 27]) { b.ell(wx, by - 4, 3.5, 3.5, WOOD[1]); b.ell(wx, by - 4, 1.2, 1.2, WOOD[4]); } break;
      case 'efeno': b.hay(8, by, 7, 5); b.hay(15, by + 1, 7, 5); b.hay(11, by - 5, 7, 5); break;
      case 'ebarris': b.barrel(8, by); b.barrel(13, by + 1); b.crate(18, by, 5); b.barrel(10, by - 6); break;
      case 'ecorreio': b.r(cx, by - 10, 1, 10, WOOD[2]); b.rf(cx - 4, by - 16, 9, 6, (x, y, i, j) => (j === 0 && (i === 0 || i === 8) ? 0 : j === 0 ? BLUE[5] : i === 0 ? BLUE[4] : j === 5 ? BLUE[1] : BLUE[3])); b.r(cx + 4, by - 19, 1, 5, RED[3]); b.r(cx + 4, by - 19, 3, 2, RED[4]); break;
      case 'eplaca': b.r(9, by - 10, 1, 10, WOOD[2]); b.r(18, by - 10, 1, 10, WOOD[2]); b.rf(7, by - 16, 14, 7, (x, y, i, j) => (j === 0 ? WOOD[5] : j === 6 ? WOOD[2] : WOOD[4])); b.r(9, by - 14, 10, 1, WOOD[1]); b.p(13, by - 12, PINK[4]); b.p(14, by - 12, PINK[4]); b.p(13, by - 11, PINK[3]); break;
      case 'ebalanco': b.line(7, by, 9, by - 20, WOOD[3]); b.line(21, by, 19, by - 20, WOOD[3]); b.r(9, by - 20, 11, 1, WOOD[4]); b.r(11, by - 19, 1, 12, WHITE[3]); b.r(17, by - 19, 1, 12, WHITE[3]); b.r(10, by - 7, 9, 2, RED[3]); b.r(10, by - 7, 9, 1, RED[4]); break;
      case 'emesa': b.r(9, by - 9, 26, 3, WOOD[4]); b.r(9, by - 7, 26, 1, WOOD[2]); for (let i = 0; i < 13; i++) b.p(10 + i * 2, by - 9, i % 2 ? WHITE[5] : RED[3]); b.r(8, by - 4, 28, 2, WOOD[3]); b.r(11, by - 6, 1, 6, WOOD[2]); b.r(32, by - 6, 1, 6, WOOD[2]); b.r(19, by - 13, 6, 4, THATCH[3]); b.r(19, by - 13, 6, 1, THATCH[5]); break;
      case 'earco': b.r(8, by - 18, 1, 18, WOOD[3]); b.r(19, by - 18, 1, 18, WOOD[3]); for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI, x = 14 + Math.cos(a) * 6, y = by - 18 + Math.sin(a) * 6; b.p(x, y, i % 3 ? GREEN[4] : PINK[4]); b.p(x, y - 1, i % 2 ? '#ffffff' : PINK[5]); } for (let y = by - 16; y < by; y += 3) { b.p(8, y, PINK[4]); b.p(19, y + 1, '#ffffff'); } break;
      case 'epedras': b.blob(11, by - 3, 4, 3, ROCK, 0.3); b.blob(17, by - 2, 3, 2.5, ROCK, 0.3); b.blob(14, by - 6, 2.5, 2, ROCK, 0.5); b.p(20, by - 3, GREEN[4]); break;
      case 'ecogumelos': for (const [x, y, r, c] of [[10, by - 1, 3, RED], [17, by - 2, 2.5, rampOf('#e8a040')], [14, by + 1, 2, RED]]) { b.r(x - 1, y - 3, 2, 3, PLAST[5]); b.ellFn(x, y - 3, r, r * 0.7, (px, py) => (py > y - 3 ? 0 : px < x ? c[4] : c[3])); b.p(x - 1, y - 4, '#ffffff'); } break;
      case 'eaboboras': for (const [x, y, r] of [[10, by - 2, 3.5], [17, by - 1, 3], [14, by - 5, 2.5]]) { b.ellFn(x, y, r, r * 0.8, (px) => ((px - x) % 2 === 0 ? '#b05a10' : px < x ? '#f0902a' : '#e07a1e')); b.p(x, y - r, GREEN[3]); } if (lit) { b.p(9, by - 2, '#ffe08a'); b.p(11, by - 2, '#ffe08a'); b.meta.lights.push([10, by - 2, 10]); } break;
      case 'eboneco': b.ell(cx, by - 4, 5, 4.5, WHITE[5]); b.ell(cx, by - 11, 3.5, 3.5, WHITE[5]); b.p(cx + 1, by - 2, SNOWP[3]); b.p(cx - 1, by - 12, OUTC); b.p(cx + 1, by - 12, OUTC); b.p(cx + 2, by - 11, '#ff8a3c'); b.r(cx - 3, by - 8, 7, 1, RED[3]); b.r(cx - 2, by - 17, 5, 3, OUTC); b.r(cx - 3, by - 14, 7, 1, OUTC); break;
      case 'egato': b.stone(9, by - 4, 11, 4, STONE, 4); b.ell(cx, by - 8, 3.5, 4, STONE[4]); b.ell(cx, by - 13, 3, 3, STONE[4]); b.p(cx - 2, by - 16, STONE[4]); b.p(cx + 2, by - 16, STONE[4]); b.p(cx - 1, by - 13, STONE[2]); b.p(cx + 1, by - 13, STONE[2]); b.line(cx + 3, by - 6, cx + 5, by - 10, STONE[3]); b.p(cx - 2, by - 9, STONE[5]); break;
      case 'erelogio': b.r(cx - 2, by - 6, 4, 6, STONE[3]); b.ell(cx, by - 7, 6, 2.5, STONE[5]); b.line(cx, by - 7, cx, by - 11, STONE[2]); b.line(cx, by - 11, cx + 3, by - 7, STONE[2]); break;
      case 'ecatavento': b.r(cx, by - 22, 1, 22, WOOD[3]); b.meta.pinwheel = [cx, by - 23]; break;
      case 'ebandeiras': case 'elampiao': {
        const lamp = type === 'elampiao';
        b.r(8, by - 20, 1, 20, WOOD[3]); b.r(o.bw + 3, by - 20, 1, 20, WOOD[3]);
        for (let i = 0; i <= 24; i++) { const f = i / 24, x = 9 + (o.bw - 6) * f, y = by - 20 + Math.sin(f * Math.PI) * 5; b.p(x, y, WOOD[1]); }
        for (let i = 1; i < (lamp ? 5 : 8); i++) {
          const f = i / (lamp ? 5 : 8), x = 9 + (o.bw - 6) * f, y = by - 19 + Math.sin(f * Math.PI) * 5;
          if (lamp) { b.r(x - 1, y, 3, 4, lit ? '#ffe08a' : [RED[3], GOLDR[3]][i % 2]); b.p(x, y, [RED[2], GOLDR[2]][i % 2]); if (lit) b.meta.lights.push([x, y + 2, 9]); }
          else { const c = [RED[3], GOLDR[4], BLUE[4], GREEN[4], PINK[4]][i % 5]; b.r(x - 1, y, 3, 1, c); b.p(x, y + 1, c); b.p(x, y + 2, c); }
        }
        break;
      }
      case 'epoco': b.ell(cx, by - 2, 6, 3, STONE[2]); b.stone(cx - 6, by - 8, 12, 6, STONE, 4); b.ell(cx, by - 8, 5, 2, sn ? WHITE[4] : WATER[2]); b.r(cx + 3, by - 12, 4, 4, WOOD[3]); b.r(cx + 3, by - 12, 4, 1, WOOD[4]); break;
    }
    if (!d.flat) b.under(cx + 2, by + 1, bw * 0.4, 2);
  };
}
for (const k in DECOS) BLD[k] = pxDeco(k);
// partes animadas do pixel art
function decoAnimP(g, b, s, ox, oy, t) {
  const m = s.meta;
  if (m.pinwheel) {
    const [x, y] = m.pinwheel, a = Math.floor(t * 6) % 2, cols = ['#e8463c', '#ffd84a', '#3d8fd6', '#6fb85c'];
    const arms = a ? [[0, -3], [3, 0], [0, 3], [-3, 0]] : [[2, -2], [2, 2], [-2, 2], [-2, -2]];
    arms.forEach(([dx, dy], i) => { pr(g, ox + x + dx, oy + y + dy, 2, 2, cols[i]); });
    pr(g, ox + x, oy + y, 1, 1, '#ffffff');
  }
  if (m.drip && seasonOf() !== 'inverno') { const [x, y0, y1] = m.drip, f = Math.floor(t * 12); for (let y = y0; y < y1; y++) pr(g, ox + x, oy + y, 1, 1, (y + f) % 3 ? '#9fdcff' : '#ffffff'); }
  if (m.jets && seasonOf() !== 'inverno') {
    const [cx, fy] = m.jets, f = Math.floor(t * 10);
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
      const q = k / 6;
      pr(g, ox + Math.round(cx + s * 8 * q), oy + Math.round(fy - 31 - 3 * Math.sin(Math.PI * q) + 14 * q * q), 1, 1, (k + f) % 7 === 0 ? '#ffffff' : '#9fdcff');
      pr(g, ox + Math.round(cx + s * (10 + 6 * q)), oy + Math.round(fy - 16 + 13 * q * q), 1, 1, (k + f) % 7 === 3 ? '#ffffff' : '#9fdcff');
    }
  }
  if (m.sparkle && seasonOf() !== 'inverno') { const f = Math.floor(t * 4) % 3; pr(g, ox + m.sparkle[0] - 6 + f * 5, oy + m.sparkle[1] - (f % 2), 1, 1, '#ffffff'); }
}

// ======================================================
// PERSONALIZAÇÃO DAS CONSTRUÇÕES
// ======================================================
const ROOF_OPTS = ['#b5463c', '#2f62a8', '#3f7a4a', '#7a4a9a', '#d0608a', '#d8a23a', '#c0703a', '#8f5634', '#2a8a8a', '#5d6170', '#33303a'];
const WALL_OPTS = ['#f1e6cc', '#f7f4ee', '#efd38a', '#f0c4c8', '#c4d8ec', '#cfe3bf', '#d8c8ec', '#d98a5a', '#c9965c', '#c8c4bc'];
const LOOK_N = ['Simples', 'Charmosa', 'Caprichada', 'Luxuosa'];
const LOOK_LV = [1, 3, 6, 10];
const custOk = t => t !== 'coreto' && !isDeco(t);
// nível usado só para o desenho (a aparência escolhida nunca passa do nível de verdade)
const visLevel = b => (b.vt != null && b.vt < tierOf(b.l) ? LOOK_LV[b.vt] : b.l);
const custKey = b => (b.cr != null || b.cw != null || b.fl ? `${b.cr ?? ''}.${b.cw ?? ''}.${b.fl ? 1 : 0}` : '');
// troca as cores do sprite de pixel art: telhados e paredes pelas cores escolhidas
const ROOF_SRC = () => [RED, BLUE, SLATE, rampOf('#c0703a'), rampOf('#7a4a2a'), rampOf('#4a6a52')];
function recolorBuf(b, cr, cw) {
  const map = new Map();
  if (cr != null) { const T = rampOf(ROOF_OPTS[cr]); for (const R of ROOF_SRC()) R.forEach((c, i) => map.set(C(c), C(T[Math.min(5, i)]))); }
  if (cw != null) { const T = rampOf(WALL_OPTS[cw]); for (const R of [PLAST, WHITE]) R.forEach((c, i) => map.set(C(c), C(T[Math.max(0, Math.min(5, i - 1))]))); }
  if (!map.size) return;
  const d = b.d; for (let i = 0; i < d.length; i++) { const v = map.get(d[i]); if (v !== undefined) d[i] = v; }
}
function flipMeta(m, W2) {
  const fx = x => W2 - 1 - x;
  m.lights = m.lights.map(([x, y, r]) => [fx(x), y, r]);
  m.flags = m.flags.map(([x, y, c]) => [fx(x) - 6, y, c]);
  if (m.glow) m.glow = [W2 - m.glow[0] - m.glow[2], m.glow[1], m.glow[2], m.glow[3]];
  for (const k of ['saw', 'bees', 'pinwheel', 'sparkle']) if (m[k]) m[k] = [fx(m[k][0]), ...m[k].slice(1)];
  if (m.sails) m.sails = [fx(m.sails[0]), ...m.sails.slice(1)];
}
