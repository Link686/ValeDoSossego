// Vale do Sossego — rios, coisas da praça e construções novas (carregado depois do vidadraw.js)
'use strict';

// ======================================================
// ENFEITES: RIOS E PRAÇA
// ======================================================
const PRACA = {
  // 🌊 rios e água
  erio:       { g: 'rio', n: 'Riacho', e: '🌊', cost: { pedra: 4 }, lv: 1, link: 1, flat: 1, lg: 'rio', up: 2, agua: 1 },
  eponte:     { g: 'rio', n: 'Ponte de madeira', e: '🌉', cost: { madeira: 25 }, lv: 2, link: 1, flat: 1, lg: 'rio', up: 6 },
  epontep:    { g: 'rio', n: 'Ponte de pedra', e: '🌉', cost: { pedra: 45 }, lv: 5, link: 1, flat: 1, lg: 'rio', up: 8, deco: 2 },
  ecachoeira: { g: 'rio', n: 'Cachoeira', e: '💦', w: 2, h: 2, cost: { pedra: 90 }, lv: 3, deco: 5, up: 30, agua: 1 },
  ejuncos:    { g: 'rio', n: 'Taboas e juncos', e: '🌾', cost: { comida: 6 }, lv: 1, up: 12 },
  epier:      { g: 'rio', n: 'Píer com barquinho', e: '🛶', w: 2, cost: { madeira: 45 }, lv: 3, deco: 2, up: 8, flat: 1 },
  // 🏛️ praça
  episo:      { g: 'praca', n: 'Piso da praça', e: '⬜', cost: { pedra: 8 }, lv: 1, link: 1, flat: 1, up: 2 },
  ecanteiro:  { g: 'praca', n: 'Canteiro redondo', e: '🌼', w: 2, h: 2, cost: { pedra: 30, comida: 20 }, lv: 2, deco: 4, up: 24 },
  erelogio:   { g: 'praca', n: 'Relógio da praça', e: '🕰️', cost: { pedra: 40, ferro: 15 }, lv: 2, deco: 3, up: 44 },
  emastro:    { g: 'praca', n: 'Mastro com bandeira', e: '🚩', cost: { madeira: 20, ferro: 5 }, lv: 2, deco: 2, up: 48 },
  epombos:    { g: 'praca', n: 'Pombinhos', e: '🕊️', cost: { comida: 15 }, lv: 1, up: 8 },
  epipoca:    { g: 'praca', n: 'Carrinho de pipoca', e: '🍿', cost: { madeira: 25, comida: 20 }, lv: 2, deco: 2, up: 28 },
  esorvete:   { g: 'praca', n: 'Carrinho de sorvete', e: '🍦', cost: { madeira: 25, comida: 25 }, lv: 3, deco: 2, up: 28 },
  efeira:     { g: 'praca', n: 'Barraca de feira', e: '🍉', w: 2, cost: { madeira: 40, comida: 30 }, lv: 2, deco: 3, up: 28 },
  ebanca:     { g: 'praca', n: 'Banca de jornal', e: '📰', cost: { madeira: 35, pedra: 10 }, lv: 3, deco: 2, up: 28 },
  exadrez:    { g: 'praca', n: 'Mesa de xadrez', e: '♟️', cost: { pedra: 30 }, lv: 3, deco: 2, up: 10 },
  epalco:     { g: 'praca', n: 'Palquinho de música', e: '🎻', w: 2, h: 2, cost: { madeira: 90, ouro: 15 }, lv: 5, deco: 5, up: 34 },
};
Object.assign(DECOS, PRACA);
{
  const at = DECO_GROUPS.findIndex(g => g[0] === 'epo');
  DECO_GROUPS.splice(at < 0 ? DECO_GROUPS.length : at, 0, ['rio', '🌊 Rios e água'], ['praca', '🏛️ Praça']);
}
for (const k in PRACA) {
  const d = PRACA[k], big = (d.w || 1) * (d.h || 1) > 1;
  BUILDINGS[k] = {
    n: d.n, e: d.e, w: d.w || 1, h: d.h || 1, lv: d.lv, cost: d.cost, t: 0, cat: 'deco', deco: d.deco || 1,
    max: c => (d.link || d.g === 'rio' && !big ? 40 + 20 * c : big ? 2 + c : 6 + 3 * c),
    d: d.g === 'rio' ? (d.link ? 'Os pedaços se emendam sozinhos: desenhe o riacho do jeito que quiser. As pontes entram no meio do rio.' : 'Água para deixar a vila mais viva.') : 'Para deixar a praça cheia de vida.',
  };
  BLD_TOP[k] = d.flat ? 0 : (d.up || 14) / 16;
  UPH[k] = d.up || 14;
  if (d.flat) FLATP[k] = 1;
}

// ---------- modo detalhado ----------
const riverDir = nb => ((nb & 2 || nb & 8) && !(nb & 1 || nb & 4) ? 'h' : 'v');
function hdRiverBase(ctx, px, py, nb, t, winter, seed) {
  const N = nb & 1, E = nb & 2, S2 = nb & 4, Wst = nb & 8;
  const rects = p => {
    const L = [[px + 5 + p, py + 5 + p, 22 - 2 * p, 22 - 2 * p]];
    if (N) L.push([px + 5 + p, py, 22 - 2 * p, 6 + p]);
    if (S2) L.push([px + 5 + p, py + 26 - p, 22 - 2 * p, 6 + p]);
    if (Wst) L.push([px, py + 5 + p, 6 + p, 22 - 2 * p]);
    if (E) L.push([px + 26 - p, py + 5 + p, 6 + p, 22 - 2 * p]);
    return L;
  };
  ctx.fillStyle = '#a88d5e'; for (const r of rects(0)) ctx.fillRect(...r);
  ctx.fillStyle = '#c4a874'; for (const r of rects(1.5)) ctx.fillRect(...r);
  const wet = !winter && typeof isRaining === 'function' && isRaining();
  ctx.fillStyle = winter ? '#bcd3ea' : '#2f7fb8'; for (const r of rects(wet ? 2 : 3)) ctx.fillRect(...r);
  ctx.fillStyle = winter ? '#e3eefa' : '#4a9fd0'; for (const r of rects(wet ? 3.5 : 5)) ctx.fillRect(...r);
  if (wet) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.7; for (let i = 0; i < 3; i++) { const k = (t * 1.3 + hash2(seed, i, 77)) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(px + 9 + hash2(i, seed, 78) * 14, py + 9 + hash2(seed, i, 79) * 14, 1 + k * 3, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1; }
  if (winter) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(px + 11, py + 12, 6, 1.5); ctx.fillRect(px + 15, py + 19, 5, 1.5); return; }
  const dir = riverDir(nb);
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 4; i++) {
    const a = (t * 10 + i * 9 + seed * 7) % 32, o = 11 + (i % 3) * 4;
    if (dir === 'v') { const y = py + a; if ((y < py + 8 && !N) || (y > py + 24 && !S2)) continue; ctx.fillRect(px + o, y, 1.2, 3); }
    else { const x = px + a; if ((x < px + 8 && !Wst) || (x > px + 24 && !E)) continue; ctx.fillRect(x, py + o, 3, 1.2); }
  }
  if (hash2(seed, 3, 61) > 0.72) { ctx.fillStyle = '#4c9a44'; ctx.beginPath(); ctx.ellipse(px + 12, py + 20, 3.5, 2.2, 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb3d1'; ctx.beginPath(); ctx.arc(px + 13, py + 19.5, 1.2, 0, 7); ctx.fill(); }
}
function hdBridge(ctx, px, py, nb, stone, winter) {
  const across = riverDir(nb) === 'v' ? 'h' : 'v'; // a ponte atravessa o rio
  ctx.save();
  if (across === 'v') { ctx.translate(px + 16, py + 16); ctx.rotate(Math.PI / 2); ctx.translate(-px - 16, -py - 16); }
  const y = py + 9, h = 14;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(px - 1, y + h, 34, 3);
  if (stone) {
    ctx.fillStyle = '#9f998e'; ctx.fillRect(px - 1, y, 34, h);
    ctx.fillStyle = '#b8b2a6'; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) ctx.fillRect(px + i * 6 - (j ? 3 : 0), y + 2 + j * 6, 5, 5);
    ctx.fillStyle = '#d3cdc0'; ctx.fillRect(px - 1, y - 3, 34, 3); ctx.fillRect(px - 1, y + h - 1, 34, 3);
    ctx.fillStyle = '#7f796e'; for (const x of [px - 1, px + 29]) { ctx.fillRect(x, y - 5, 4, 5); ctx.fillRect(x, y + h - 2, 4, 5); }
  } else {
    ctx.fillStyle = '#7a5230'; ctx.fillRect(px - 1, y, 34, h);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#b07a44' : '#a06c3a'; ctx.fillRect(px - 1 + i * 3.8, y + 1, 3.2, h - 2); }
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(px - 1, y - 2, 34, 1.6); ctx.fillRect(px - 1, y + h, 34, 1.6);
    for (const x of [px - 1, px + 10, px + 21, px + 31]) { ctx.fillRect(x, y - 5, 2, 5); ctx.fillRect(x, y + h - 2, 2, 5); }
  }
  if (winter) { ctx.fillStyle = 'rgba(245,250,255,.7)'; ctx.fillRect(px - 1, y - 3, 34, 2); }
  ctx.restore();
}
function hdPraca(ctx, type, px, py, pw, ph, t, b) {
  const winter = seasonOf() === 'inverno', cx = px + pw / 2, by = py + ph - 4, nb = b ? decoNb(b) : 0, seed = b ? b.x * 31 + b.y : 1, night = nightAlpha();
  const E = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
  if (!PRACA[type].flat) shadow(ctx, cx + 3, by, pw * 0.4, 5, 0.2);
  switch (type) {
    case 'erio': hdRiverBase(ctx, px, py, nb, t, winter, seed); break;
    case 'eponte': case 'epontep': hdRiverBase(ctx, px, py, nb, t, winter, seed); hdBridge(ctx, px, py, nb, type === 'epontep', winter); break;
    case 'episo': {
      const N = nb & 1, Ee = nb & 2, S2 = nb & 4, Wst = nb & 8, x0 = px + (Wst ? 0 : 2), y0 = py + (N ? 0 : 2), x1 = px + 32 - (Ee ? 0 : 2), y1 = py + 32 - (S2 ? 0 : 2);
      ctx.fillStyle = '#bdb3a0'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = px + i * 8, y = py + j * 8; if (x + 7 < x0 || x > x1 || y + 7 < y0 || y > y1) continue; ctx.fillStyle = (i + j) % 2 ? '#e8e1d0' : '#d6cdb8'; ctx.fillRect(Math.max(x0, x + 0.5), Math.max(y0, y + 0.5), Math.min(x1, x + 7.5) - Math.max(x0, x + 0.5), Math.min(y1, y + 7.5) - Math.max(y0, y + 0.5)); }
      if (hash2(seed, 1, 62) > 0.6) { E(px + 16, py + 16, 5, 5, '#c9a86a'); E(px + 16, py + 16, 2.5, 2.5, '#e8e1d0'); }
      if (winter) { ctx.fillStyle = 'rgba(240,246,255,.45)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
      break;
    }
    case 'ecachoeira': {
      const top = py + 6, pool = by - 9;
      E(cx, pool + 3, 28, 11, '#8f7a5a'); E(cx, pool, 26, 10, winter ? '#cfe0f0' : '#3f8fc4');
      for (const [dx, dy, r, c] of [[-20, -26, 13, '#7f796e'], [18, -28, 14, '#8f897e'], [-8, -38, 12, '#9f998e'], [10, -42, 11, '#8f897e'], [-22, -10, 9, '#9f998e'], [22, -12, 10, '#7f796e']]) { E(cx + dx, pool + dy, r, r * 0.85, c); E(cx + dx - r * 0.3, pool + dy - r * 0.35, r * 0.45, r * 0.3, 'rgba(255,255,255,.18)'); }
      ctx.fillStyle = winter ? '#e3eefa' : '#6cc0e6'; ctx.fillRect(cx - 7, top + 6, 14, pool - top - 6);
      if (!winter) {
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        for (let i = 0; i < 7; i++) { const y = top + 6 + ((t * 40 + i * 13) % (pool - top - 6)); ctx.fillRect(cx - 6 + (i % 4) * 3.5, y, 1.4, 5); }
        for (let i = 0; i < 6; i++) { const a = t * 3 + i; E(cx + Math.cos(a) * 10, pool - 1 + Math.sin(a * 1.7) * 2, 3, 1.6, 'rgba(255,255,255,.7)'); }
      }
      E(cx + 18, pool + 4, 4, 2.5, '#4c9a44'); E(cx - 20, pool + 2, 3.5, 2, '#4c9a44');
      break;
    }
    case 'ejuncos':
      for (let i = 0; i < 6; i++) {
        const x = px + 6 + i * 4 + (hash2(seed, i, 63) - 0.5) * 3, h = 14 + hash2(i, seed, 64) * 10, sw = Math.sin(t * 1.5 + i) * 1.5;
        ctx.strokeStyle = i % 2 ? '#5a9a3a' : '#4a8a30'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x, by - h / 2, x + sw, by - h); ctx.stroke();
        if (i % 2 === 0) { ctx.fillStyle = '#7a4a26'; rr(ctx, x + sw - 1.6, by - h - 1, 3.2, 7, 1.5); ctx.fill(); }
      }
      ctx.strokeStyle = '#6aaa4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 4, by); ctx.lineTo(px + 1, by - 9); ctx.moveTo(px + 28, by); ctx.lineTo(px + 31, by - 8); ctx.stroke();
      break;
    case 'epier': {
      const wy = py + 18, bob = Math.sin(t * 2) * 1;
      E(px + 22, wy, 22, 11, '#8f7a5a'); E(px + 22, wy - 1, 20, 9.5, winter ? '#cfe0f0' : '#3f8fc4');
      if (!winter) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(px + 10 + bob * 3, wy + 3, 5, 1); ctx.fillRect(px + 26 - bob * 3, wy - 5, 4, 1); }
      ctx.fillStyle = '#7a5230'; ctx.fillRect(px + 30, wy - 6, 32, 11);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#b07a44' : '#a06c3a'; ctx.fillRect(px + 30 + i * 4, wy - 5, 3.4, 9); }
      ctx.fillStyle = '#5a3a20'; for (const x of [px + 30, px + 46, px + 60]) ctx.fillRect(x, wy + 4, 2, 5);
      const bx = px + 18, byy = wy + (winter ? 0 : bob);
      E(bx, byy + 1, 11, 4.5, '#6b3e1e'); E(bx, byy - 0.5, 9.5, 3, '#a8703c'); ctx.fillStyle = '#6b3e1e'; ctx.fillRect(bx - 1, byy - 3, 2, 5);
      ctx.strokeStyle = '#d9c7a6'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(bx + 8, byy - 1); ctx.lineTo(px + 31, wy - 3); ctx.stroke();
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx - 6, byy - 4); ctx.lineTo(bx + 4, byy + 3); ctx.stroke();
      break;
    }
    case 'ecanteiro': {
      const cy = by - 18;
      E(cx, cy + 3, 27, 14, '#8f897e'); E(cx, cy, 27, 14, '#c9c4b8'); E(cx, cy, 23, 11, winter ? '#eef4fb' : '#6b4526');
      if (!winter) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; E(cx + Math.cos(a) * 17, cy + Math.sin(a) * 7.5, 2.4, 2.1, FLOWERS[(i + seed) % FLOWERS.length]); }
      shrub(ctx, cx - 6, cy - 9, 7); shrub(ctx, cx + 2, cy - 12, 8);
      if (!winter) for (let i = 0; i < 5; i++) E(cx - 6 + i * 3, cy - 14 + (i % 2) * 4, 1.6, 1.6, '#ff8fb1');
      break;
    }
    case 'erelogio': {
      const top = by - 38, d = new Date(), hA = ((d.getHours() % 12) + d.getMinutes() / 60) / 12 * Math.PI * 2, mA = d.getMinutes() / 60 * Math.PI * 2;
      ctx.fillStyle = '#25392e'; ctx.fillRect(cx - 5, by - 4, 10, 4); ctx.fillRect(cx - 3, by - 7, 6, 3); ctx.fillRect(cx - 1.6, top + 6, 3.2, by - top - 10);
      ctx.fillStyle = '#3a5a46'; ctx.fillRect(cx - 1.6, top + 6, 1.2, by - top - 10);
      E(cx, top, 9, 9, '#25392e'); E(cx, top, 7.5, 7.5, night > 0.1 ? '#fff4c8' : '#fbf8ef');
      ctx.strokeStyle = '#25392e'; ctx.lineWidth = 0.6; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * 6, top - Math.cos(a) * 6); ctx.lineTo(cx + Math.sin(a) * 7, top - Math.cos(a) * 7); ctx.stroke(); }
      ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx + Math.sin(hA) * 3.8, top - Math.cos(hA) * 3.8); ctx.stroke();
      ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx + Math.sin(mA) * 5.8, top - Math.cos(mA) * 5.8); ctx.stroke();
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx, top - 10, 1.8, 0, 7); ctx.fill();
      if (night > 0.1) lights.push({ x: cx, y: top, r: 24 });
      break;
    }
    case 'emastro': {
      const top = by - 46, w = Math.sin(t * 3 + seed) * 2;
      ctx.fillStyle = '#8f897e'; ctx.fillRect(cx - 5, by - 3, 10, 3); ctx.fillStyle = '#c9c4b8'; ctx.fillRect(cx - 1.2, top, 2.4, by - top - 3);
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx, top - 1, 1.8, 0, 7); ctx.fill();
      const fx = cx + 1.2, fy = top + 1;
      ctx.fillStyle = '#2f9a4a'; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 9, fy - 2 + w, fx + 18, fy + w); ctx.lineTo(fx + 18, fy + 12 + w); ctx.quadraticCurveTo(fx + 9, fy + 10 + w, fx, fy + 12); ctx.fill();
      ctx.fillStyle = '#f6d32a'; ctx.beginPath(); ctx.moveTo(fx + 9, fy + 1.5 + w * 0.6); ctx.lineTo(fx + 16, fy + 6 + w); ctx.lineTo(fx + 9, fy + 10.5 + w * 0.6); ctx.lineTo(fx + 2, fy + 6); ctx.fill();
      E(fx + 9, fy + 6 + w * 0.6, 2.6, 2.6, '#2f5aa8');
      break;
    }
    case 'epombos':
      for (let i = 0; i < 4; i++) {
        const x = px + 7 + i * 6 + (hash2(seed, i, 65) - 0.5) * 4, y = by - 3 - (i % 2) * 6, k = Math.sin(t * 5 + i * 1.7), peck = k > 0.6 ? 2 : 0, dir = i % 2 ? -1 : 1;
        E(x, y, 3.6, 2.4, i === 2 ? '#e8e4dc' : '#8f96a3'); E(x - dir * 2, y - 0.5, 2, 1.4, '#6f7683');
        E(x + dir * 3, y - 2.5 + peck, 1.8, 1.8, i === 2 ? '#f2efe8' : '#7f8693'); E(x + dir * 2.2, y - 1 + peck * 0.5, 1.2, 1, '#5aa08a');
        ctx.fillStyle = '#e88a5a'; ctx.fillRect(x + dir * 4.4 - (dir < 0 ? 1 : 0), y - 2.6 + peck, 1.2, 0.8);
      }
      ctx.fillStyle = '#e8c88a'; for (let i = 0; i < 5; i++) ctx.fillRect(px + 8 + hash2(seed, i, 66) * 16, by - 1 - hash2(i, seed, 67) * 4, 1, 1);
      break;
    case 'epipoca': case 'esorvete': {
      const pop = type === 'epipoca', c1 = pop ? '#d9473c' : '#8fd0e8', c2 = pop ? '#ffffff' : '#fff3f8';
      ctx.fillStyle = '#4a3520'; ctx.fillRect(cx - 11, by - 3, 22, 1.5);
      for (const wx of [cx - 7, cx + 7]) { E(wx, by - 2, 3.2, 3.2, '#3a3a3a'); E(wx, by - 2, 1.2, 1.2, '#c9c4b8'); }
      for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? c2 : c1; ctx.fillRect(cx - 11 + i * 4.4, by - 14, 4.4, 10); }
      if (pop) {
        ctx.fillStyle = 'rgba(220,240,255,.55)'; ctx.fillRect(cx - 9, by - 24, 18, 10); ctx.strokeStyle = '#d9473c'; ctx.lineWidth = 1; ctx.strokeRect(cx - 9, by - 24, 18, 10);
        for (let i = 0; i < 10; i++) { const jx = hash2(i, seed, 68), jy = (t * 1.5 + hash2(seed, i, 69)) % 1; E(cx - 7 + jx * 14, by - 15 - jy * 8, 1.4, 1.2, i % 3 ? '#fff6d8' : '#f6d06a'); }
        ctx.fillStyle = '#d9473c'; ctx.fillRect(cx - 10, by - 26, 20, 2.5);
      } else {
        ctx.fillStyle = '#e8ddc8'; ctx.fillRect(cx - 1, by - 34, 2, 20);
        for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#ffb3d1', '#fff3c8', '#b5e8f0'][i % 3]; ctx.beginPath(); ctx.moveTo(cx, by - 38); ctx.lineTo(cx - 15 + i * 5, by - 30); ctx.lineTo(cx - 10 + i * 5, by - 30); ctx.fill(); }
        for (let i = 0; i < 3; i++) { const x = cx - 6 + i * 6; ctx.fillStyle = '#d9a050'; ctx.beginPath(); ctx.moveTo(x - 1.5, by - 15); ctx.lineTo(x + 1.5, by - 15); ctx.lineTo(x, by - 11); ctx.fill(); E(x, by - 16, 2, 2, ['#ffb3d1', '#fff3c8', '#8a5a30'][i]); }
      }
      break;
    }
    case 'efeira': {
      const w = Math.sin(t * 2) * 0.6;
      ctx.fillStyle = '#6b4526'; for (const x of [px + 6, px + pw - 8]) ctx.fillRect(x, by - 26, 2, 26);
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(px + 4, by - 12, pw - 8, 4); ctx.fillStyle = '#6b4526'; ctx.fillRect(px + 4, by - 8, pw - 8, 1.5);
      const fruits = [['#e8463c', 0], ['#f39a2a', 1], ['#7ac24a', 2], ['#ffd84a', 3], ['#a85ad0', 4]];
      for (const [c, i] of fruits) for (let k = 0; k < 4; k++) E(px + 12 + i * 10 + (k % 2) * 3, by - 13 - Math.floor(k / 2) * 2.5, 2.2, 2, c);
      E(px + pw - 14, by - 15, 5, 3.5, '#3f8a3a'); ctx.fillStyle = '#e8463c'; ctx.fillRect(px + pw - 17, by - 16, 6, 1.5);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#3f9a52'; ctx.beginPath(); ctx.moveTo(px + 3 + i * (pw - 6) / 8, by - 27); ctx.lineTo(px + 3 + (i + 1) * (pw - 6) / 8, by - 27); ctx.lineTo(px + 3 + (i + 1) * (pw - 6) / 8, by - 22 + w); ctx.quadraticCurveTo(px + 3 + (i + 0.5) * (pw - 6) / 8, by - 19 + w, px + 3 + i * (pw - 6) / 8, by - 22 + w); ctx.fill(); }
      ctx.fillStyle = '#3f9a52'; ctx.beginPath(); ctx.moveTo(px + 1, by - 27); ctx.lineTo(cx, by - 34); ctx.lineTo(px + pw - 1, by - 27); ctx.fill();
      for (const x of [px + 2, px + pw - 9]) { ctx.fillStyle = '#b07a44'; ctx.fillRect(x, by - 5, 7, 5); ctx.fillStyle = '#8a5a30'; ctx.fillRect(x, by - 3, 7, 1); }
      break;
    }
    case 'ebanca': {
      ctx.fillStyle = '#2f6a4a'; ctx.fillRect(cx - 12, by - 20, 24, 20); ctx.fillStyle = '#3f8a5f'; ctx.fillRect(cx - 12, by - 20, 24, 3);
      const cols = ['#e05a4f', '#3d8fd6', '#f0b429', '#b28cff', '#6fb85c', '#ff8fb1'];
      for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[(i + seed) % 6]; ctx.fillRect(cx - 10 + (i % 3) * 7, by - 15 + Math.floor(i / 3) * 7, 6, 6); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(cx - 9 + (i % 3) * 7, by - 14 + Math.floor(i / 3) * 7, 4, 1); }
      ctx.fillStyle = '#25392e'; ctx.beginPath(); ctx.moveTo(cx - 15, by - 20); ctx.lineTo(cx, by - 28); ctx.lineTo(cx + 15, by - 20); ctx.fill();
      ctx.fillStyle = '#f2ead8'; rr(ctx, cx - 7, by - 27, 14, 4, 1); ctx.fill(); ctx.fillStyle = '#25392e'; ctx.font = 'bold 3.4px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('JORNAL', cx, by - 24); ctx.textAlign = 'left';
      break;
    }
    case 'exadrez': {
      ctx.fillStyle = '#9f998e'; ctx.fillRect(cx - 2, by - 8, 4, 8);
      E(cx, by - 9, 10, 5, '#8f897e'); E(cx, by - 10, 10, 5, '#d3cdc0');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { ctx.fillStyle = '#4a4038'; ctx.fillRect(cx - 4 + i * 2, by - 12 + j * 1.2, 2, 1.2); }
      for (const dx of [-13, 13]) { E(cx + dx, by - 3, 3.5, 2, '#8f897e'); ctx.fillStyle = '#9f998e'; ctx.fillRect(cx + dx - 1, by - 3, 2, 3); }
      ctx.fillStyle = '#fff'; ctx.fillRect(cx - 3, by - 14, 1, 2); ctx.fillStyle = '#222'; ctx.fillRect(cx + 2, by - 13, 1, 2);
      break;
    }
    case 'epalco': {
      const fy = by - 12;
      ctx.fillStyle = '#6b4526'; ctx.fillRect(px + 4, fy, pw - 8, 10); ctx.fillStyle = '#a06c3a'; ctx.fillRect(px + 4, fy - 4, pw - 8, 5);
      for (let i = 0; i < 7; i++) { ctx.fillStyle = '#8a5a30'; ctx.fillRect(px + 4 + i * (pw - 8) / 7, fy - 4, 1, 5); }
      ctx.fillStyle = '#7a1f2e'; ctx.fillRect(px + 8, fy - 36, pw - 16, 32);
      ctx.fillStyle = '#a8293c'; for (let i = 0; i < 6; i++) ctx.fillRect(px + 9 + i * (pw - 18) / 6, fy - 36, 2, 32);
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(px + 6, fy - 38, 3, 34); ctx.fillRect(px + pw - 9, fy - 38, 3, 34); ctx.fillRect(px + 6, fy - 40, pw - 12, 3);
      for (let i = 0; i < 9; i++) { const x = px + 8 + i * (pw - 16) / 8, on = night > 0.05 && (Math.floor(t * 2) + i) % 3; E(x, fy - 41 + Math.sin(i) * 1.5, 1.4, 1.4, on ? '#ffe08a' : ['#e8463c', '#ffd84a', '#6fd0ff'][i % 3]); if (on && i % 3 === 0) lights.push({ x, y: fy - 40, r: 16 }); }
      // músicos
      for (const [dx, c] of [[-10, '#3d5a8a'], [8, '#7a3a8a']]) { const x = cx + dx, bob = Math.sin(t * 4 + dx) * 0.8; ctx.fillStyle = c; rr(ctx, x - 3, fy - 13 + bob, 6, 9, 2); ctx.fill(); E(x, fy - 15 + bob, 2.6, 2.6, '#f1c9a0'); }
      ctx.strokeStyle = '#8a4a26'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - 14, fy - 8); ctx.lineTo(cx - 6, fy - 12); ctx.stroke();
      ctx.fillStyle = '#c8963c'; E(cx + 11, fy - 9, 3, 3.5, '#c8963c');
      { ctx.fillStyle = '#3f3427'; ctx.font = '7px sans-serif'; for (let i = 0; i < 2; i++) { const k = (t * 0.5 + i * 0.5) % 1; ctx.globalAlpha = 1 - k; ctx.fillText(i ? '♪' : '♫', cx - 4 + i * 8 + Math.sin(k * 6) * 2, fy - 18 - k * 14); } ctx.globalAlpha = 1; }
      break;
    }
  }
}

// ---------- pixel art ----------
function pxRiver(b, o, bridge) {
  const Y = o.Y0, nb = o.extra | 0, N = nb & 1, Ee = nb & 2, S2 = nb & 4, Wst = nb & 8, sn = o.snow;
  const inside = (x, y, p) => { const lx = x - 6, ly = y - Y; const c = lx >= 3 + p && lx < 13 - p && ly >= 3 + p && ly < 13 - p; return c || (N && lx >= 3 + p && lx < 13 - p && ly < 13 - p) || (S2 && lx >= 3 + p && lx < 13 - p && ly >= 3 + p) || (Wst && ly >= 3 + p && ly < 13 - p && lx < 13 - p) || (Ee && ly >= 3 + p && ly < 13 - p && lx >= 3 + p); };
  b.rf(6, Y, 16, 16, (x, y) => (inside(x, y, 2) ? (sn ? (bay(x, y) < 0.1 ? WHITE[5] : SNOWP[4]) : bay(x, y) < 0.07 ? WATER[5] : (x + y) % 7 === 0 ? WATER[4] : WATER[3]) : inside(x, y, 1) ? (sn ? SNOWP[3] : WATER[2]) : inside(x, y, 0) ? DIRT[4] : 0));
  if (bridge) {
    const across = riverDir(nb) === 'v' ? 'h' : 'v', stone = bridge === 2;
    if (across === 'h') { b.rf(5, Y + 4, 18, 8, (x, y, i, j) => (j === 0 || j === 7 ? (stone ? STONE[5] : WOOD[1]) : stone ? ((i + j * 3) % 4 === 0 ? STONE[3] : STONE[4]) : i % 2 ? WOOD[4] : WOOD[3])); for (const x of [5, 13, 21]) { b.r(x, Y + 2, 1, 2, stone ? STONE[2] : WOOD[1]); b.r(x, Y + 12, 1, 2, stone ? STONE[2] : WOOD[1]); } }
    else { b.rf(10, Y - 1, 8, 18, (x, y, i, j) => (i === 0 || i === 7 ? (stone ? STONE[5] : WOOD[1]) : stone ? ((j + i * 3) % 4 === 0 ? STONE[3] : STONE[4]) : j % 2 ? WOOD[4] : WOOD[3])); }
    if (sn) for (let i = 0; i < 6; i++) b.p(8 + i * 2, Y + 5 + (i % 2), WHITE[5]);
  } else if (!sn) b.meta.flow = [riverDir(nb), N, Ee, S2, Wst];
}
const PXP = {
  erio: (b, o) => pxRiver(b, o, 0),
  eponte: (b, o) => pxRiver(b, o, 1),
  epontep: (b, o) => pxRiver(b, o, 2),
  episo: (b, o) => {
    const Y = o.Y0, nb = o.extra | 0, x0 = nb & 8 ? 6 : 7, x1 = nb & 2 ? 22 : 21, y0 = nb & 1 ? Y : Y + 1, y1 = nb & 4 ? Y + 16 : Y + 15;
    b.rf(x0, y0, x1 - x0, y1 - y0, (x, y) => { const i = Math.floor((x - 6) / 4), j = Math.floor((y - Y) / 4), lx = (x - 6) % 4, ly = (y - Y) % 4; return lx === 3 || ly === 3 ? PLAST[3] : (i + j) % 2 ? PLAST[5] : PLAST[4]; });
    if (o.snow) for (let i = 0; i < 10; i++) b.p(x0 + (i * 7) % (x1 - x0), y0 + (i * 5) % (y1 - y0), WHITE[5]);
  },
  ecachoeira: (b, o) => {
    const Y = o.Y0, bw = o.bw, bh = o.bh, cx = 6 + bw / 2, pool = Y + bh - 7, sn = o.snow;
    b.ellFn(cx, pool, 14, 6, (x, y, dx, dy) => (dx * dx + dy * dy > 0.75 ? DIRT[3] : sn ? SNOWP[4] : bay(x, y) < 0.1 ? WATER[5] : WATER[3]));
    for (const [dx, dy, r] of [[-11, -14, 7], [10, -15, 8], [-4, -22, 7], [6, -24, 6], [-12, -5, 5], [12, -6, 5]]) b.ellFn(cx + dx, pool + dy, r, r * 0.85, (x, y, ex, ey) => (ey < -0.3 && ex < 0.2 ? ROCK[5] : ey > 0.4 ? ROCK[2] : ROCK[3]));
    b.rf(cx - 3, Y + 4, 7, pool - Y - 5, (x, y) => (sn ? (bay(x, y) < 0.2 ? WHITE[5] : SNOWP[4]) : bay(x, y) < 0.25 ? WATER[5] : WATER[4]));
    if (!sn) b.meta.fall = [cx - 3, Y + 4, 7, pool - Y - 5, pool];
  },
  ejuncos: (b, o) => {
    const Y = o.Y0, by = Y + 14;
    for (let i = 0; i < 5; i++) { const x = 8 + i * 3, h = 9 + (i * 5) % 6; b.r(x, by - h, 1, h, i % 2 ? GREEN[3] : GREEN[4]); if (i % 2 === 0) b.r(x, by - h - 1, 1, 3, WOOD[2]); }
    b.p(7, by - 3, GREEN[4]); b.p(21, by - 4, GREEN[4]);
  },
  epier: (b, o) => {
    const Y = o.Y0, sn = o.snow, wy = Y + 9;
    b.ellFn(17, wy, 11, 6, (x, y, dx, dy) => (dx * dx + dy * dy > 0.78 ? DIRT[3] : sn ? SNOWP[4] : bay(x, y) < 0.08 ? WATER[5] : WATER[3]));
    b.rf(22, wy - 3, 16, 6, (x, y, i, j) => (j === 0 ? WOOD[5] : j === 5 ? WOOD[1] : i % 2 ? WOOD[4] : WOOD[3])); b.r(24, wy + 3, 1, 3, WOOD[1]); b.r(36, wy + 3, 1, 3, WOOD[1]);
    b.ellFn(15, wy, 6, 2.5, (x, y, dx, dy) => (dy > 0.2 ? WOOD[1] : dy > -0.4 ? WOOD[2] : WOOD[4])); b.r(15, wy - 2, 1, 3, WOOD[1]);
  },
  ecanteiro: (b, o) => {
    const Y = o.Y0, bw = o.bw, bh = o.bh, cx = 6 + bw / 2, cy = Y + bh - 9, sn = o.snow;
    b.ellFn(cx, cy, 14, 7, (x, y, dx, dy) => (dx * dx + dy * dy > 0.7 ? (dy < 0 ? STONE[5] : STONE[3]) : sn ? SNOWP[4] : bay(x, y) < 0.5 ? DIRT[2] : DIRT[3]));
    if (!sn) for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; b.p(Math.round(cx + Math.cos(a) * 9), Math.round(cy + Math.sin(a) * 4), [PINK[4], GOLDR[4], WHITE[5], RED[4]][i % 4]); }
    b.blob(cx - 3, cy - 5, 5, 4, GREEN); b.blob(cx + 2, cy - 7, 5, 4, GREEN, 1);
    if (!sn) { b.p(cx - 3, cy - 8, PINK[4]); b.p(cx + 3, cy - 10, PINK[4]); b.p(cx, cy - 6, PINK[5]); }
  },
  erelogio: (b, o) => {
    const Y = o.Y0, cx = 14, by = Y + 14, top = by - 34;
    b.r(cx - 3, by - 2, 6, 2, '#25392e'); b.r(cx - 1, top + 4, 2, by - top - 6, '#25392e'); b.p(cx - 1, top + 6, '#3a5a46');
    b.ell(cx, top, 5, 5, '#25392e'); b.ell(cx, top, 4, 4, PLAST[6] || WHITE[5]); b.p(cx, top, OUTC); b.p(cx, top - 1, OUTC); b.p(cx, top - 2, OUTC); b.p(cx + 1, top, OUTC); b.p(cx, top - 6, GOLDR[4]);
    if (o.lit) b.meta.lights.push([cx, top, 16]);
  },
  emastro: (b, o) => { const Y = o.Y0, by = Y + 14; b.r(10, by - 2, 7, 2, STONE[3]); b.r(13, by - 40, 1, 38, STONE[5]); b.p(13, by - 41, GOLDR[4]); b.meta.bflag = [14, by - 40]; },
  epombos: (b, o) => { b.meta.birds = [14, o.Y0 + 12]; },
  epipoca: (b, o) => pxCart(b, o, true),
  esorvete: (b, o) => pxCart(b, o, false),
  efeira: (b, o) => {
    const Y = o.Y0, by = Y + 14, w = o.bw;
    b.r(8, by - 16, 1, 16, WOOD[2]); b.r(w + 3, by - 16, 1, 16, WOOD[2]);
    b.rf(8, by - 8, w - 4, 3, (x, y, i, j) => (j === 0 ? WOOD[4] : WOOD[2]));
    for (let i = 0; i < 10; i++) b.p(10 + i * 2, by - 9, [RED[4], GOLDR[4], GREEN[4], '#ffd84a', '#a85ad0'][i % 5]);
    for (let i = 0; i < 9; i++) b.p(11 + i * 2, by - 10, [RED[3], GOLDR[3], GREEN[3], '#e0b030', '#8a4ab0'][i % 5]);
    b.rf(6, by - 20, w + 1, 5, (x, y, i, j) => (j === 4 && i % 3 === 2 ? 0 : Math.floor(i / 3) % 2 ? WHITE[5] : GREEN[4]));
    b.crate(9, by, 4); b.crate(w - 1, by, 4);
  },
  ebanca: (b, o) => {
    const Y = o.Y0, by = Y + 14;
    b.rf(7, by - 13, 14, 13, (x, y, i, j) => (j === 0 ? GREEN[4] : i === 0 || i === 13 ? GREEN[1] : GREEN[2]));
    for (let i = 0; i < 6; i++) b.r(8 + (i % 3) * 4, by - 10 + Math.floor(i / 3) * 4, 3, 3, [RED[4], BLUE[4], GOLDR[4], PINK[4], GREEN[5], WHITE[5]][i]);
    b.rf(5, by - 17, 18, 4, (x, y, i, j) => (j === 0 ? GREEN[1] : j === 3 ? GREEN[1] : GREEN[2])); b.r(10, by - 16, 8, 2, PLAST[5]);
  },
  exadrez: (b, o) => {
    const Y = o.Y0, by = Y + 14;
    b.r(13, by - 5, 2, 5, STONE[3]); b.ellFn(14, by - 6, 6, 3, (x, y, dx, dy) => (dy > 0.5 ? STONE[3] : (x + y) % 2 ? STONE[6] : STONE[1]));
    b.r(6, by - 3, 3, 2, STONE[4]); b.r(19, by - 3, 3, 2, STONE[4]);
  },
  epalco: (b, o) => {
    const Y = o.Y0, bw = o.bw, bh = o.bh, by = Y + bh - 2;
    b.rf(8, by - 8, bw - 4, 7, (x, y, i, j) => (j === 0 ? WOOD[5] : j === 1 ? WOOD[4] : i % 4 === 0 ? WOOD[1] : WOOD[2]));
    b.rf(10, by - 30, bw - 8, 22, (x, y, i) => (i % 4 === 0 ? RED[2] : RED[3]));
    b.r(9, by - 32, 2, 24, WOOD[1]); b.r(bw + 1, by - 32, 2, 24, WOOD[1]); b.r(9, by - 33, bw - 6, 2, WOOD[1]);
    for (let i = 0; i < 8; i++) b.p(11 + i * 3, by - 34, [RED[4], GOLDR[4], BLUE[4]][i % 3]);
    b.r(15, by - 15, 4, 7, BLUE[3]); b.r(15, by - 17, 4, 2, PLAST[4]); b.r(bw - 5, by - 15, 4, 7, '#7a3a8a'); b.r(bw - 5, by - 17, 4, 2, PLAST[4]);
    b.line(13, by - 10, 18, by - 13, WOOD[2]); b.r(bw - 2, by - 12, 2, 3, GOLDR[3]);
    if (o.lit) { b.meta.lights.push([14, by - 34, 14]); b.meta.lights.push([bw - 2, by - 34, 14]); }
    b.meta.notes = [6 + bw / 2, by - 20];
  },
};
function pxCart(b, o, pop) {
  const Y = o.Y0, by = Y + 14, c1 = pop ? RED : BLUE;
  b.r(7, by - 2, 14, 1, WOOD[1]); b.ell(9, by - 1, 2, 2, OUTC); b.ell(19, by - 1, 2, 2, OUTC);
  b.rf(7, by - 9, 14, 7, (x, y, i, j) => (j === 0 ? (pop ? RED[4] : BLUE[5]) : Math.floor(i / 3) % 2 ? WHITE[5] : pop ? c1[3] : '#8fd0e8'));
  if (pop) { b.rf(8, by - 15, 12, 6, (x, y, i, j) => (i === 0 || i === 11 || j === 0 ? RED[3] : (i * 3 + j * 5) % 4 === 0 ? '#f6d06a' : '#fff6d8')); b.r(7, by - 16, 14, 1, RED[4]); }
  else { b.r(13, by - 22, 1, 13, PLAST[5]); b.rf(6, by - 25, 16, 4, (x, y, i, j) => (j === 3 && i % 2 ? 0 : [PINK[4], '#fff3c8', '#b5e8f0'][Math.floor(i / 3) % 3])); for (let i = 0; i < 3; i++) { b.p(9 + i * 4, by - 10, THATCH[3]); b.p(9 + i * 4, by - 11, [PINK[4], WHITE[5], WOOD[3]][i]); } }
}
for (const k in PXP) BLD[k] = PXP[k];

// animações do pixel art
{
  const _decoAnimP = decoAnimP;
  decoAnimP = function (g, b, s, ox, oy, t) {
    _decoAnimP(g, b, s, ox, oy, t);
    const m = s.meta;
    if (m.flow) {
      const [dir, N, Ee, S2, Wst] = m.flow, f = Math.floor(t * 8);
      for (let i = 0; i < 3; i++) {
        const a = (f + i * 5 + b.x * 3 + b.y * 7) % 16, o = 10 + i * 3;
        if (dir === 'v') { if ((a < 4 && !N) || (a > 11 && !S2)) continue; pr(g, ox + o, oy + s.ay - (UPH[b.t] || 2) + (UPH[b.t] || 2) + a, 1, 2, '#a8e2f6'); }
        else { if ((a < 4 && !Wst) || (a > 11 && !Ee)) continue; pr(g, ox + 6 + a, oy + (UPH[b.t] || 2) + o - 4, 2, 1, '#a8e2f6'); }
      }
    }
    if (m.flow && typeof isRaining === 'function' && isRaining()) { const f = Math.floor(t * 5); for (let i = 0; i < 2; i++) { const h = (f + i * 7 + b.x * 5 + b.y * 3) % 23; if (h < 6) pr(g, b.x * PT + 4 + (h * 5) % 9, b.y * PT + 4 + (h * 3) % 8, 2 + (h & 1), 1, 'rgba(255,255,255,.6)'); } }
    if (m.fall) { const [x, y, w, h, pool] = m.fall, f = Math.floor(t * 14); for (let i = 0; i < w; i += 2) for (let k = 0; k < 3; k++) pr(g, ox + x + i, oy + y + ((f + i * 3 + k * 6) % h), 1, 2, '#ffffff'); for (let i = 0; i < 5; i++) pr(g, ox + x - 4 + ((f + i * 4) % (w + 8)), oy + pool - 1 + (i % 2), 2, 1, '#ffffff'); }
    if (m.bflag) { const [x, y] = m.bflag, f = Math.floor(t * 4 + b.x) & 1; for (let i = 0; i < 9; i++) { const dy = (f ? [0, 0, 1, 1, 1, 0, 0, 0, 1] : [0, 1, 1, 0, 0, 0, 1, 1, 0])[i]; for (let j = 0; j < 6; j++) { const d = Math.abs(i - 4) / 4 + Math.abs(j - 2.5) / 2.5; pr(g, ox + x + i, oy + y + dy + j, 1, 1, i >= 3 && i <= 5 && j >= 2 && j <= 3 ? '#2f5aa8' : d < 1 ? '#f6d32a' : '#2f9a4a'); } } }
    if (m.birds) { const [x, y] = m.birds; for (let i = 0; i < 4; i++) { const peck = Math.sin(t * 5 + i * 1.7) > 0.6 ? 1 : 0, bx = ox + x - 7 + i * 4, byy = oy + y - (i % 2) * 3; pr(g, bx, byy, 3, 2, i === 2 ? '#e8e4dc' : '#8f96a3'); pr(g, bx + (i % 2 ? -1 : 3), byy - 1 + peck, 1, 1, '#5aa08a'); pr(g, bx + 1, byy + 2, 1, 1, '#e88a5a'); } }
    if (m.notes) { const [x, y] = m.notes, k = (t * 0.6) % 1; pr(g, ox + x - 3 + Math.round(Math.sin(k * 6) * 2), oy + y - Math.round(k * 10), 1, 3, OUTC); pr(g, ox + x - 4 + Math.round(Math.sin(k * 6) * 2), oy + y + 2 - Math.round(k * 10), 2, 1, OUTC); }
  };
  const _drawDecoHD = drawDecoHD;
  drawDecoHD = function (ctx, type, px, py, pw, ph, t, b) {
    if (PRACA[type]) return hdPraca(ctx, type, px, py, pw, ph, t, b);
    return _drawDecoHD(ctx, type, px, py, pw, ph, t, b);
  };
}

// ======================================================
// CONSTRUÇÕES NOVAS
// ======================================================
const NEWB = {
  moinhoagua: { n: "Moinho d'água", e: '💧', w: 2, h: 2, lv: 4, cost: { madeira: 160, pedra: 80 }, t: 150, max: c => 1 + Math.floor(c / 4),
                d: 'A roda gira com a água do riacho e o moinho mói farinha: faz comida sozinho, até com o jogo fechado. No inverno a água congela e rende metade.' },
  estabulo:   { n: 'Estábulo', e: '🐴', w: 3, h: 2, lv: 5, cost: { madeira: 200, comida: 120 }, t: 200, max: () => 1,
                d: 'Cavalos ajudam a levar as coisas: os aldeões andam mais rápido (+3% por nível, até +30%).' },
  prefeitura: { n: 'Prefeitura', e: '🏛️', w: 3, h: 2, lv: 6, cost: { madeira: 250, pedra: 250, ouro: 100 }, t: 300, max: () => 1, deco: 3,
                d: 'O prefeito organiza as obras: +1 construtor, e mais um quando chegar ao nível 5.' },
  teatro:     { n: 'Teatro', e: '🎭', w: 3, h: 2, lv: 8, cost: { madeira: 260, pedra: 200, ouro: 120 }, t: 320, max: () => 1, deco: 4,
                d: 'Peças, palhaços e música toda noite: a vila fica muito mais feliz.' },
};
Object.assign(BUILDINGS, NEWB);
Object.assign(UPH, { moinhoagua: 26, estabulo: 24, prefeitura: 40, teatro: 34 });
Object.assign(BLD_TOP, { moinhoagua: 1.1, estabulo: 0.9, prefeitura: 1.9, teatro: 1.4 });
const prefExtra = () => { const L = maxLvType('prefeitura'); return (L >= 1 ? 1 : 0) + (L >= 5 ? 1 : 0); };
const stableBoost = () => Math.min(0.3, 0.03 * maxLvType('estabulo'));
const millRate = () => built('moinhoagua').reduce((a, b) => a + 4 * b.l, 0) * (seasonOf() === 'inverno' ? 0.5 : 1);

// ---------- modo detalhado ----------
{
  const _drawBldShape = drawBldShape;
  drawBldShape = function (ctx, type, L, px, py, pw, ph, t, b) {
    if (!NEWB[type]) return _drawBldShape(ctx, type, L, px, py, pw, ph, t, b);
    const tier = tierOf(L), trim = tier >= 3 ? GOLD : null, night = nightAlpha(), winter = seasonOf() === 'inverno';
    const E = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
    shadow(ctx, px + pw / 2 + 5, py + ph - 3, pw * 0.56, ph * 0.17);
    switch (type) {
      case 'moinhoagua': {
        ctx.fillStyle = '#a88d5e'; ctx.fillRect(px - 2, py + ph - 13, pw * 0.5, 12); ctx.fillStyle = winter ? '#cfe0f0' : '#3f8fc4'; ctx.fillRect(px - 2, py + ph - 11, pw * 0.5, 8);
        if (tier >= 1) bricks(ctx, px + 22, py + ph * 0.62, pw - 26, ph * 0.38 - 4, '#857f74', '#aaa395', 6, 3);
        wallFace(ctx, px + 22, py + ph * 0.38, pw - 26, tier >= 1 ? ph * 0.24 : ph * 0.62 - 4, tier, '#e2d2b0');
        doorFancy(ctx, px + 38, py + ph - 20, 9, 15, '#7a4a26'); windowFancy(ctx, px + 50, py + ph * 0.45, 8, tier);
        hipRoof(ctx, px + 18, py + ph * 0.04, pw - 18, ph * 0.42, tier >= 3 ? '#2f62a8' : '#8a5a3a', trim);
        // calha
        ctx.fillStyle = '#6b4526'; ctx.fillRect(px - 2, py + ph * 0.3, 18, 4);
        if (!winter) { ctx.fillStyle = 'rgba(160,220,255,.9)'; ctx.fillRect(px + 12, py + ph * 0.3 + 3, 3, 8); }
        // roda
        const wx = px + 13, wy = py + ph - 20, R = 15, a = winter ? 0.4 : t * 1.4;
        ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(wx, wy, R, 0, 7); ctx.stroke();
        ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(wx, wy, R - 5, 0, 7); ctx.stroke();
        for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4; ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(q) * R, wy + Math.sin(q) * R); ctx.stroke();
          ctx.fillStyle = '#a06c3a'; ctx.save(); ctx.translate(wx + Math.cos(q) * R, wy + Math.sin(q) * R); ctx.rotate(q); ctx.fillRect(-1, -3, 5, 6); ctx.restore(); }
        E(wx, wy, 3, 3, '#3a2a18');
        if (!winter) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) ctx.fillRect(wx - 12 + ((t * 20 + i * 7) % 24), py + ph - 10 + (i % 2) * 2, 3, 1.2); }
        sack(ctx, px + pw - 10, py + ph - 1); if (tier >= 2) sack(ctx, px + pw - 16, py + ph);
        break;
      }
      case 'estabulo': {
        const wx = px + 4, ww = pw - 30, wy = py + ph * 0.34, wh = ph * 0.66 - 4;
        wallFace(ctx, wx, wy, ww, wh, tier, tier >= 2 ? '#c8564a' : '#b8483a');
        ctx.fillStyle = '#f2ead8'; ctx.fillRect(wx, wy, 2, wh); ctx.fillRect(wx + ww - 2, wy, 2, wh);
        // portão de celeiro
        const dx = wx + ww / 2 - 11, dy = py + ph - 26;
        ctx.fillStyle = '#6b2a20'; ctx.fillRect(dx, dy, 22, 22); ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 1.6; ctx.strokeRect(dx, dy, 22, 22);
        ctx.beginPath(); ctx.moveTo(dx, dy + 11); ctx.lineTo(dx + 22, dy + 11); ctx.moveTo(dx, dy + 11); ctx.lineTo(dx + 11, dy + 22); ctx.moveTo(dx + 22, dy + 11); ctx.lineTo(dx + 11, dy + 22); ctx.stroke();
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(dx + 2, dy + 2, 18, 8);
        // cavalo espiando
        const hb = Math.sin(t * 1.3) * 1.2; E(dx + 11, dy + 6 + hb, 4, 5, '#8a5a30'); E(dx + 11, dy + 10 + hb, 3, 2.5, '#6b4526'); ctx.fillStyle = '#3a2a18'; ctx.fillRect(dx + 8, dy + 1 + hb, 6, 2); E(dx + 9.5, dy + 5 + hb, 0.8, 0.8, '#111'); E(dx + 12.5, dy + 5 + hb, 0.8, 0.8, '#111');
        hipRoof(ctx, px + 1, py + ph * 0.02, pw - 26, ph * 0.4, tier >= 3 ? '#2f62a8' : '#6b3a2a', trim);
        ctx.fillStyle = '#f2ead8'; ctx.beginPath(); ctx.arc(wx + ww / 2, py + ph * 0.22, 3.5, 0, 7); ctx.fill(); ctx.fillStyle = '#6b2a20'; ctx.beginPath(); ctx.arc(wx + ww / 2, py + ph * 0.22, 2, 0, 7); ctx.fill();
        // cercadinho e cavalo
        const fx = px + pw - 26, fy = py + ph * 0.45;
        ctx.fillStyle = winter ? '#eef4fb' : '#c8b47a'; ctx.fillRect(fx, fy, 24, ph * 0.55 - 4);
        ctx.fillStyle = '#7a5230'; for (const y of [fy + 2, fy + 8]) ctx.fillRect(fx - 1, y, 26, 1.6); for (const x of [fx - 1, fx + 11, fx + 23]) ctx.fillRect(x, fy, 2, ph * 0.55 - 4);
        const hx = fx + 12 + Math.sin(t * 0.4) * 5, hy = py + ph - 8, dir = Math.cos(t * 0.4) > 0 ? 1 : -1;
        E(hx, hy - 6, 6.5, 3.6, '#a8703c'); for (const lx of [-4, -2, 2, 4]) { ctx.fillStyle = '#7a4a26'; ctx.fillRect(hx + lx, hy - 3, 1.2, 4); }
        ctx.fillStyle = '#a8703c'; ctx.save(); ctx.translate(hx + dir * 5, hy - 8); ctx.rotate(dir * -0.6); ctx.fillRect(-1.5, -6, 3.5, 7); ctx.restore(); E(hx + dir * 8, hy - 13, 2.6, 1.8, '#a8703c');
        ctx.fillStyle = '#4a2a14'; ctx.fillRect(hx - dir * 7, hy - 7, 1.5, 5);
        // feno
        ctx.fillStyle = '#e2c05a'; rr(ctx, px + 1, py + ph - 8, 9, 6, 2); ctx.fill(); ctx.fillStyle = '#c8a040'; ctx.fillRect(px + 1, py + ph - 6, 9, 1);
        if (tier >= 1) { ctx.fillStyle = '#e2c05a'; rr(ctx, px + 4, py + ph - 13, 8, 5, 2); ctx.fill(); }
        break;
      }
      case 'prefeitura': {
        const wx = px + 6, ww = pw - 12, wy = py + ph * 0.34, wh = ph * 0.66 - 7;
        ctx.fillStyle = '#9f998e'; ctx.fillRect(px + 26, py + ph - 7, pw - 52, 3); ctx.fillStyle = '#b8b2a6'; ctx.fillRect(px + 22, py + ph - 4, pw - 44, 3);
        wallFace(ctx, wx, wy, ww, wh, tier, tier >= 2 ? '#f6eedc' : '#e8dcc0');
        windowFancy(ctx, wx + 4, wy + 7, 9, tier); windowFancy(ctx, wx + ww - 13, wy + 7, 9, tier);
        hipRoof(ctx, px + 2, py + ph * 0.04, pw - 4, ph * 0.34, tier >= 3 ? '#2f62a8' : '#8a3a2a', trim);
        // pórtico com colunas
        const cx = px + pw / 2, pl = cx - 20, pr2 = cx + 20, ty = wy - 2;
        ctx.fillStyle = '#efe8d8'; ctx.fillRect(pl - 2, ty, pr2 - pl + 4, 4);
        ctx.fillStyle = '#e8e1d0'; ctx.beginPath(); ctx.moveTo(pl - 4, ty); ctx.lineTo(cx, ty - 12); ctx.lineTo(pr2 + 4, ty); ctx.fill(); ctx.strokeStyle = '#c9c0aa'; ctx.lineWidth = 1; ctx.stroke();
        if (tier >= 1) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx, ty - 5, 2.2, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#5a4030'; ctx.fillRect(cx - 5, py + ph - 21, 10, 14);
        for (let i = 0; i < 5; i++) { const x = pl + i * 10 - 1.5; ctx.fillStyle = '#fbf8f0'; ctx.fillRect(x, ty + 4, 3.5, py + ph - 7 - ty - 4); ctx.fillStyle = '#d8d0bd'; ctx.fillRect(x + 2.5, ty + 4, 1, py + ph - 7 - ty - 4); ctx.fillStyle = '#e8e1d0'; ctx.fillRect(x - 1, ty + 4, 5.5, 1.5); }
        // cúpula e bandeira
        if (tier >= 2) { E(cx, py + ph * 0.04 - 2, 9, 9, tier >= 3 ? '#2f62a8' : '#5a8a7a'); ctx.fillStyle = '#efe8d8'; ctx.fillRect(cx - 10, py + ph * 0.04 - 2, 20, 4); }
        flag(ctx, cx, py + ph * 0.04 - (tier >= 2 ? 10 : 2), t, '#2f9a4a', 14);
        if (tier >= 1) { shrub(ctx, px + 3, py + ph - 6, 4); shrub(ctx, px + pw - 7, py + ph - 6, 4); }
        if (night > 0.05) { lights.push({ x: cx, y: py + ph - 14, r: 26 }); }
        break;
      }
      case 'teatro': {
        const wx = px + 5, ww = pw - 10, wy = py + ph * 0.3, wh = ph * 0.7 - 5;
        wallFace(ctx, wx, wy, ww, wh, tier, tier >= 2 ? '#f2d6c0' : '#e0b896');
        hipRoof(ctx, px + 2, py + ph * 0.0, pw - 4, ph * 0.34, tier >= 3 ? '#2f62a8' : '#6a3a8a', trim);
        const cx = px + pw / 2, ay = py + ph - 5;
        // arco com cortina
        ctx.fillStyle = '#efe0c8'; ctx.beginPath(); ctx.moveTo(cx - 15, ay); ctx.lineTo(cx - 15, ay - 18); ctx.arc(cx, ay - 18, 15, Math.PI, 0); ctx.lineTo(cx + 15, ay); ctx.fill();
        ctx.fillStyle = '#8a1f2e'; ctx.beginPath(); ctx.moveTo(cx - 12, ay); ctx.lineTo(cx - 12, ay - 18); ctx.arc(cx, ay - 18, 12, Math.PI, 0); ctx.lineTo(cx + 12, ay); ctx.fill();
        ctx.fillStyle = '#b8293c'; for (let i = 0; i < 6; i++) ctx.fillRect(cx - 11 + i * 4, ay - 26, 1.4, 26);
        ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.moveTo(cx - 4, ay); ctx.quadraticCurveTo(cx, ay - 16, cx + 4, ay); ctx.fill();
        // máscaras
        E(cx - 6, wy - 1, 4.5, 5, '#fff6d8'); E(cx + 6, wy - 1, 4.5, 5, '#ffd84a');
        ctx.strokeStyle = '#3f3427'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(cx - 6, wy, 2.4, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 6, wy + 3, 2.4, Math.PI + 0.2, -0.2); ctx.stroke();
        for (const x of [cx - 8, cx - 4, cx + 4, cx + 8]) E(x, wy - 2.5, 0.8, 0.8, '#3f3427');
        // cartazes e luzinhas
        ctx.fillStyle = '#3d8fd6'; ctx.fillRect(wx + 4, wy + 8, 10, 14); ctx.fillStyle = '#ffd84a'; ctx.fillRect(wx + 6, wy + 10, 6, 4);
        ctx.fillStyle = '#e05a4f'; ctx.fillRect(wx + ww - 14, wy + 8, 10, 14); ctx.fillStyle = '#fff'; ctx.fillRect(wx + ww - 12, wy + 10, 6, 4);
        for (let i = 0; i < 11; i++) { const x = cx - 17 + i * 3.4, on = (Math.floor(t * 3) + i) % 2, lit2 = night > 0.05; E(x, wy + 4 - Math.sin((i / 10) * Math.PI) * 3, 1.3, 1.3, lit2 && on ? '#ffe08a' : '#c9a86a'); }
        if (night > 0.05) { lights.push({ x: cx, y: ay - 10, r: 34 }); }
        if (tier >= 2) { flag(ctx, wx + 3, wy - 2, t, '#b28cff', 12); flag(ctx, wx + ww - 3, wy - 2, t, '#ffb3d1', 12); }
        break;
      }
    }
  };
}

// ---------- pixel art ----------
BLD.moinhoagua = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit, sn = o.snow;
  b.rf(4, Y + 26, 18, 5, (x, y, i, j) => (j === 0 ? DIRT[3] : sn ? SNOWP[4] : bay(x, y) < 0.1 ? WATER[5] : WATER[3]));
  if (T >= 1) b.stone(17, Y + 22, 20, 8);
  b.plaster(17, Y + 12, 20, T >= 1 ? 10 : 18, { braces: T === 1, R: T >= 2 ? WHITE : PLAST });
  b.door(25, Y + 20, 5, 9, rampOf('#7a4a26')); b.win(32, Y + 15, { lit, w: 3, h: 3 });
  b.roof(14, Y - 4, 25, 17, T >= 3 ? BLUE : rampOf('#8a5a3a'), { ins: 3, snow: sn, gold: T >= 3 });
  b.r(4, Y + 8, 10, 2, WOOD[2]);
  b.meta.wheel = [11, Y + 21, 8, sn ? 1 : 0];
};
BLD.estabulo = (b, o) => {
  const T = o.tier, Y = o.Y0, sn = o.snow;
  b.plank(7, Y + 11, 30, 19, rampOf(T >= 2 ? '#c8564a' : '#b8483a'));
  b.rf(16, Y + 17, 12, 13, (x, y, i, j) => (i === 0 || i === 11 || j === 0 || j === 12 || i === j || i === 11 - j ? WHITE[5] : rampOf('#6b2a20')[2]));
  b.rf(18, Y + 18, 8, 4, () => '#20140c'); b.r(20, Y + 18, 4, 4, rampOf('#8a5a30')[3]); b.p(21, Y + 19, OUTC); b.p(23, Y + 19, OUTC);
  b.roof(4, Y - 5, 36, 17, T >= 3 ? BLUE : rampOf('#6b3a2a'), { ins: 4, snow: sn, gold: T >= 3 });
  b.rf(38, Y + 18, 13, 12, (x, y, i, j) => (sn ? SNOWP[4] : bay(x, y) < 0.4 ? THATCH[3] : THATCH[4]));
  for (const y of [Y + 19, Y + 23]) b.r(37, y, 15, 1, WOOD[2]); for (const x of [37, 44, 51]) b.r(x, Y + 18, 1, 12, WOOD[1]);
  b.hay(1, Y + 31, 6, 4); if (T >= 1) b.hay(3, Y + 27, 5, 4);
  b.meta.horse = [44, Y + 28];
};
BLD.prefeitura = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit, sn = o.snow, cx = 6 + 24;
  b.plaster(8, Y + 14, 44, 16, { R: WHITE });
  b.win(11, Y + 18, { lit, box: T >= 2 ? 1 : 0 }); b.win(45, Y + 18, { lit, box: T >= 2 ? 1 : 0 });
  b.roof(5, Y - 2, 50, 16, T >= 3 ? BLUE : rampOf('#8a3a2a'), { ins: 5, snow: sn, gold: T >= 3 });
  b.poly([[cx - 12, Y + 13], [cx, Y + 5], [cx + 12, Y + 13]], WHITE[5]); b.r(cx - 12, Y + 13, 25, 2, WHITE[4]);
  for (let i = 0; i < 5; i++) { b.r(cx - 11 + i * 5, Y + 15, 2, 14, WHITE[5]); b.p(cx - 10 + i * 5, Y + 15, WHITE[3]); }
  b.r(cx - 2, Y + 21, 5, 8, rampOf('#5a4030')[2]); b.r(cx - 14, Y + 29, 29, 1, STONE[4]); b.r(cx - 16, Y + 30, 33, 1, STONE[3]);
  if (T >= 1) b.p(cx, Y + 9, GOLDR[4]);
  if (T >= 2) { b.ellFn(cx, Y - 2, 6, 5, (x, y, dx, dy) => (dy > 0.2 ? WHITE[4] : T >= 3 ? BLUE[3] : GREEN[3])); }
  b.flag(cx, Y - (T >= 2 ? 15 : 9), '#2f9a4a');
  if (lit) b.meta.lights.push([cx, Y + 24, 18]);
};
BLD.teatro = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit, sn = o.snow, cx = 6 + 24;
  b.plaster(7, Y + 10, 46, 20, { R: rampOf(T >= 2 ? '#f2d6c0' : '#e0b896') });
  b.roof(4, Y - 6, 52, 16, T >= 3 ? BLUE : rampOf('#6a3a8a'), { ins: 5, snow: sn, gold: T >= 3 });
  b.rf(cx - 8, Y + 16, 17, 14, (x, y, i, j) => (j < 2 && (i < 2 || i > 14) ? 0 : i === 0 || i === 16 || j === 0 ? PLAST[5] : i % 3 === 0 ? RED[2] : RED[3]));
  b.r(cx - 1, Y + 24, 3, 6, OUTC);
  b.ell(cx - 4, Y + 12, 2.5, 2.5, PLAST[6] || WHITE[5]); b.ell(cx + 4, Y + 12, 2.5, 2.5, GOLDR[4]); b.p(cx - 5, Y + 12, OUTC); b.p(cx - 3, Y + 12, OUTC); b.p(cx + 3, Y + 12, OUTC); b.p(cx + 5, Y + 12, OUTC);
  b.r(10, Y + 16, 6, 9, BLUE[3]); b.r(11, Y + 18, 4, 2, GOLDR[4]); b.r(44, Y + 16, 6, 9, RED[3]); b.r(45, Y + 18, 4, 2, WHITE[5]);
  if (T >= 2) { b.flag(9, Y + 3, '#b28cff'); b.flag(50, Y + 3, '#ffb3d1'); }
  b.meta.bulbs = [cx - 9, Y + 15, 19];
  if (lit) b.meta.lights.push([cx, Y + 24, 22]);
};
{
  const _drawBldP = drawBldP;
  drawBldP = function (g, b, t, lit, season, lightsP, part) {
    _drawBldP(g, b, t, lit, season, lightsP, part);
    if (part || !NEWB[b.t] || b.l === 0) return;
    const D = BUILDINGS[b.t], vl = visLevel(b), tier = tierOf(vl), snow = season === 'inverno', cu = custKey(b) ? b : null;
    const s = bldSprite(b.t, tier, vl, lit, snow, '', '', cu), ox = b.x * PT - s.ax, oy = b.y * PT - s.ay, m = s.meta;
    if (m.wheel) {
      const [cx, cy, R, frozen] = m.wheel, a = frozen ? 0.4 : t * 1.4;
      for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4; for (let r = 1; r <= R; r++) pr(g, ox + cx + Math.round(Math.cos(q) * r), oy + cy + Math.round(Math.sin(q) * r), 1, 1, r === R ? WOOD[4] : WOOD[2]); }
      pr(g, ox + cx - 1, oy + cy - 1, 2, 2, WOOD[1]);
      if (!frozen) { const f = Math.floor(t * 10); for (let i = 0; i < 4; i++) pr(g, ox + cx - 6 + ((f + i * 3) % 12), oy + cy + R - 1 + (i % 2), 1, 1, '#ffffff'); pr(g, ox + cx + 1, oy + cy - R - 6 + (f % 5), 1, 2, '#a8e2f6'); }
    }
    if (m.horse) {
      const [hx0, hy] = m.horse, hx = ox + hx0 + Math.round(Math.sin(t * 0.4) * 3), dir = Math.cos(t * 0.4) > 0 ? 1 : -1, C = rampOf('#a8703c');
      pr(g, hx - 3, oy + hy - 4, 7, 3, C[3]); pr(g, hx - 3, oy + hy - 4, 7, 1, C[4]);
      for (const lx of [-3, -1, 2, 3]) pr(g, hx + lx, oy + hy - 1, 1, 2, C[1]);
      pr(g, hx + (dir > 0 ? 3 : -4), oy + hy - 7, 2, 4, C[3]); pr(g, hx + (dir > 0 ? 4 : -6), oy + hy - 8, 3, 2, C[3]); pr(g, hx + (dir > 0 ? -4 : 4), oy + hy - 4, 1, 3, C[1]);
    }
    if (m.bulbs) { const [x, y, n] = m.bulbs, f = Math.floor(t * 3), night = nightAlpha() > 0.05; for (let i = 0; i < n; i += 2) pr(g, ox + x + i, oy + y, 1, 1, night && (i / 2 + f) % 2 ? '#ffe08a' : GOLDR[2]); }
  };
}
