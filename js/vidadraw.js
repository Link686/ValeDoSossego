// Vale do Sossego — desenho da vida na vila (modo detalhado e pixel art)
'use strict';

let photoMode = false; // na foto da vila não aparecem plaquinhas

// ======================================================
// MODO DETALHADO
// ======================================================
function bubbleHD(ctx, x, y, txt, t, col = '#fff') {
  const by = y - Math.abs(Math.sin(t * 3)) * 2.5;
  uiLayer(ctx, ctx => {
    ctx.fillStyle = col; ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, by, 7, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2, by + 6); ctx.lineTo(x, by + 10); ctx.lineTo(x + 2.5, by + 6); ctx.fill();
    ctx.font = '8.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, by + 0.5); ctx.textBaseline = 'alphabetic';
  });
}
function villBadge(v) {
  if (!W.own || !S || photoMode) return null;
  if (S.vreq && S.vreq.i === v.i) return '💬';
  if (S.wed && (S.wed.a === v.i || S.wed.b === v.i)) return '💍';
  return null;
}
function drawVillHD(ctx, v, t) {
  if (W.own && isKid(v.i)) {
    const px = v.x * TS, py = v.y * TS;
    ctx.save(); ctx.translate(px, py); ctx.scale(0.66, 0.66); ctx.translate(-px, -py);
    drawVillager(ctx, { ...v, job: null, site: null, act: null, carry: 0, hatC: null }, t);
    ctx.restore();
  } else drawVillager(ctx, v, t);
  const bd = villBadge(v); if (bd) bubbleHD(ctx, v.x * TS, v.y * TS - 30, bd, t);
}
function drawPetHD(ctx, e, t) {
  const p = e.p, k = p.k, c = p.c, px = e.x * TS, d = e.dir || 1, mv = e.moving;
  const hop = e.hop > 0 ? Math.abs(Math.sin(e.hop * 10)) * 4 : 0;
  const bob = (mv ? Math.abs(Math.sin(e.phase)) * (k === 'coelho' ? 3 : 1.2) : 0) + hop;
  let py = e.y * TS;
  const dk = shade(c, 0.7), lt = shade(c, 1.15);
  if (k === 'papagaio') {
    const fly = mv ? 10 + Math.sin(t * 3) * 2 : 0, flap = mv ? Math.sin(t * 22) * 4 : 0;
    shadow(ctx, px, py, 3.5, 1.4, 0.15);
    py -= fly;
    ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(px - d * 1, py - 6 - flap * 0.3, 4.5, 2 + Math.abs(flap) * 0.4, -d * 0.4, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py - 5, 3.2, 4.2, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(px + d * 2, py - 9.5, 2.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(px + d * 4, py - 10); ctx.lineTo(px + d * 6, py - 9); ctx.lineTo(px + d * 4, py - 8); ctx.fill();
    ctx.fillStyle = '#e8463c'; ctx.fillRect(px - d * 2 - 1, py - 2, 2, 4);
    ctx.fillStyle = '#222'; ctx.fillRect(px + d * 2.6 - 0.5, py - 10.5, 1, 1);
    return;
  }
  shadow(ctx, px, py, k === 'tartaruga' ? 6 : 5, 1.8);
  if (k === 'coelho') {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py - 4 - bob, 5, 3.6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(px + d * 4, py - 7 - bob, 3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(px + d * 3, py - 12 - bob, 1.2, 3.5, -d * 0.2, 0, 7); ctx.ellipse(px + d * 5, py - 12 - bob, 1.2, 3.5, d * 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = '#f5b8c4'; ctx.beginPath(); ctx.ellipse(px + d * 3, py - 12 - bob, 0.5, 2.4, -d * 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - d * 5, py - 5 - bob, 1.8, 0, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.fillRect(px + d * 5 - 0.5, py - 8 - bob, 1, 1); ctx.fillStyle = '#f5a0b0'; ctx.fillRect(px + d * 6.6 - 0.5, py - 6.6 - bob, 1, 1);
  } else if (k === 'pato') {
    const w2 = mv ? Math.sin(e.phase) * 1.5 : 0;
    ctx.fillStyle = '#f2a93b'; ctx.fillRect(px - 2 + w2, py - 2, 1.5, 2); ctx.fillRect(px + 1 - w2, py - 2, 1.5, 2);
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py - 5 - bob, 5, 3.4, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px - d * 5, py - 6 - bob); ctx.lineTo(px - d * 7.5, py - 8 - bob); ctx.lineTo(px - d * 4, py - 4 - bob); ctx.fill();
    ctx.beginPath(); ctx.arc(px + d * 3.6, py - 9.5 - bob, 2.6, 0, 7); ctx.fill();
    ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(px - d * 0.5, py - 5 - bob, 3, 1.8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2a93b'; ctx.beginPath(); ctx.ellipse(px + d * 6.4, py - 9 - bob, 1.8, 0.9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.fillRect(px + d * 4.2 - 0.5, py - 10.4 - bob, 1, 1);
  } else if (k === 'porquinho') {
    ctx.fillStyle = dk; ctx.fillRect(px - 4, py - 3, 1.6, 3); ctx.fillRect(px + 2.5, py - 3, 1.6, 3);
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py - 5.5 - bob, 6, 4, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(px + d * 5, py - 7 - bob, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = lt; ctx.beginPath(); ctx.moveTo(px + d * 3.5, py - 10 - bob); ctx.lineTo(px + d * 4.5, py - 12.5 - bob); ctx.lineTo(px + d * 5.8, py - 9.8 - bob); ctx.fill();
    ctx.fillStyle = shade(c, 0.85); ctx.beginPath(); ctx.ellipse(px + d * 7.6, py - 6.6 - bob, 1.5, 1.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a3030'; ctx.fillRect(px + d * 7.6 - 0.8, py - 7 - bob, 0.6, 0.8); ctx.fillRect(px + d * 7.6 + 0.3, py - 7 - bob, 0.6, 0.8);
    ctx.fillStyle = '#222'; ctx.fillRect(px + d * 5.5 - 0.5, py - 8.5 - bob, 1, 1);
    ctx.strokeStyle = dk; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(px - d * 6.5, py - 7 - bob, 1.4, 0, 5); ctx.stroke();
  } else if (k === 'tartaruga') {
    const lg = mv ? Math.sin(e.phase * 0.6) * 1 : 0;
    ctx.fillStyle = '#9ab46a'; ctx.fillRect(px - 5 + lg, py - 2.5, 2, 2.5); ctx.fillRect(px + 3 - lg, py - 2.5, 2, 2.5);
    ctx.beginPath(); ctx.ellipse(px + d * 6.5, py - 4, 2.4, 2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py - 4, 6, 4.5, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(px - 6, py - 4, 12, 1.6);
    ctx.fillStyle = shade(c, 1.3); for (const [dx, dy] of [[-2.5, -5], [1.5, -5.5], [-0.5, -7]]) { ctx.beginPath(); ctx.arc(px + dx, py + dy, 1.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#222'; ctx.fillRect(px + d * 7.4 - 0.5, py - 4.8, 0.9, 0.9);
  } else {
    // cachorro e raposa
    const fox = k === 'raposa', wag = Math.sin(t * (fox ? 6 : 14)) * 3;
    ctx.strokeStyle = c; ctx.lineWidth = fox ? 3.5 : 2;
    ctx.beginPath(); ctx.moveTo(px - d * 5, py - 6 - bob); ctx.quadraticCurveTo(px - d * 9, py - 8 - bob, px - d * 9, py - 11 - bob + wag * 0.4); ctx.stroke();
    if (fox) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - d * 9, py - 11.5 - bob + wag * 0.4, 1.7, 0, 7); ctx.fill(); }
    ctx.fillStyle = c; rr(ctx, px - 5.5, py - 8 - bob, 11, 5.5, 3); ctx.fill();
    ctx.beginPath(); ctx.arc(px + d * 5.5, py - 9.5 - bob, 3.4, 0, 7); ctx.fill();
    if (fox) {
      ctx.beginPath(); ctx.moveTo(px + d * 3.5, py - 11.5 - bob); ctx.lineTo(px + d * 3.8, py - 15.5 - bob); ctx.lineTo(px + d * 5.5, py - 12.5 - bob); ctx.moveTo(px + d * 5.8, py - 12.6 - bob); ctx.lineTo(px + d * 7.4, py - 15.5 - bob); ctx.lineTo(px + d * 7.6, py - 11.5 - bob); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(px + d * 7, py - 8.4 - bob, 2, 1.4, 0, 0, 7); ctx.fill();
    } else { ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(px + d * 3.8, py - 11 - bob, 1.5, 2.6, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#222'; ctx.fillRect(px + d * 7.2 - 0.7, py - 10.4 - bob, 1.3, 1.3); ctx.fillRect(px + d * 8.6 - 0.6, py - 8.8 - bob, 1.3, 1.1);
    ctx.fillStyle = fox ? '#3a2a20' : c; ctx.fillRect(px - 4, py - 3, 1.6, 3); ctx.fillRect(px + 3, py - 3, 1.6, 3);
    if (!fox) { ctx.fillStyle = '#e8463c'; ctx.fillRect(px + d * 3.5 - 1.5, py - 7 - bob, 3, 1.3); }
  }
}
function drawDigHD(ctx, d) {
  const a = Math.min(1, (8 - d.life) / 2), x = d.x * TS, y = d.y * TS;
  ctx.globalAlpha = a;
  ctx.fillStyle = '#7a5636'; ctx.beginPath(); ctx.ellipse(x, y, 7, 3.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a321e'; ctx.beginPath(); ctx.ellipse(x, y + 0.5, 4.5, 2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a07448'; ctx.beginPath(); ctx.arc(x + 7, y - 1, 2.4, 0, 7); ctx.arc(x - 7, y + 1, 1.8, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
}
// itens que entram na fila de desenho (ordenados pela profundidade)
function vidaItemsHD(items, ctx, t, inView) {
  for (const e of W.pets || []) if (inView(e.x, e.y)) items.push({ y: e.y, f: () => drawPetHD(ctx, e, t) });
  for (const d of W.digs || []) items.push({ y: d.y - 1, f: () => drawDigHD(ctx, d) });
  if (W.own && S && cam.z >= 0.8 && !photoMode) for (const b of S.blds) if (isFruitTree(b.t) && b.fr != null && b.fr <= now() && inView(b.x, b.y)) items.push({ y: b.y + 1.05, f: () => bubbleHD(ctx, b.x * TS + 22, b.y * TS - 32, '🧺', t) });
}
// céu: chuva, neblina, arco-íris, estrela cadente e fogos (por cima de tudo)
function vidaSkyHD(ctx, cw, ch, t, dpr) {
  const w = weatherNow(), k = w.k, z = cam.z;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (k === 'chuva' || k === 'garoa' || k === 'nublado' || k === 'neve') {
    ctx.fillStyle = k === 'chuva' ? 'rgba(40,52,84,.2)' : k === 'garoa' ? 'rgba(60,72,100,.11)' : k === 'neve' ? 'rgba(220,230,250,.12)' : 'rgba(70,80,100,.07)';
    ctx.fillRect(0, 0, cw, ch);
  }
  if (k === 'chuva' || k === 'garoa') {
    const n = k === 'chuva' ? 160 : 60, sp = 760, len = k === 'chuva' ? 15 : 9;
    ctx.strokeStyle = k === 'chuva' ? 'rgba(190,210,240,.55)' : 'rgba(200,215,240,.4)'; ctx.lineWidth = 1.1; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const y = ((hash2(i, 4, 1) * (ch + 60) + t * sp * (0.8 + hash2(i, 5, 1) * 0.4)) % (ch + 60)) - 30, x = ((hash2(i, 3, 1) * (cw + 120) + y * 0.22) % (cw + 120)) - 60;
      ctx.moveTo(x, y); ctx.lineTo(x + len * 0.22, y + len);
    }
    ctx.stroke();
    // respingos no chão
    ctx.strokeStyle = 'rgba(220,235,255,.45)'; ctx.lineWidth = 0.8;
    for (let i = 0; i < (k === 'chuva' ? 30 : 12); i++) {
      const ph = (t * 1.6 + hash2(i, 9, 2)) % 1, x = hash2(i, Math.floor(t * 1.6 + hash2(i, 9, 2)), 3) * cw, y = hash2(Math.floor(t * 1.6 + hash2(i, 9, 2)), i, 4) * ch;
      ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.ellipse(x, y, 2 + ph * 6, 1 + ph * 2.5, 0, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  if (k === 'neblina') {
    for (let i = 0; i < 7; i++) {
      const x = ((hash2(i, 1, 7) * (cw + 600) + t * (8 + i * 3)) % (cw + 600)) - 300, y = hash2(i, 2, 7) * ch, r = 180 + hash2(i, 3, 7) * 220;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(236,240,244,.42)'); g.addColorStop(1, 'rgba(236,240,244,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  if (k === 'vento') {
    for (let i = 0; i < 16; i++) {
      const x = ((hash2(i, 6, 3) * (cw + 100) + t * (180 + i * 12)) % (cw + 100)) - 50, y = hash2(i, 7, 3) * ch + Math.sin(t * 3 + i) * 14;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 5 + i); ctx.fillStyle = i % 3 ? '#7aa84a' : '#d9a03a';
      ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 1.6, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const x = ((hash2(i, 8, 3) * (cw + 300) + t * 260) % (cw + 300)) - 150, y = hash2(i, 9, 3) * ch;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 30, y - 6, x + 50, y + 6, x + 90, y); ctx.stroke();
    }
  }
  if (w.rainbow) {
    const fade = Math.min(1, w.into / 0.05, (0.3 - w.into) / 0.08), cols = ['#ff4a4a', '#ff9a3a', '#ffe04a', '#5ad06a', '#4aa8ff', '#5a6aff', '#b06aff'];
    ctx.globalAlpha = 0.22 * Math.max(0, fade); ctx.lineWidth = Math.max(7, ch * 0.016);
    const R = Math.max(cw, ch) * 0.8, cx = cw * 0.62, cy = ch * 1.05;
    cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(cx, cy, R - i * ctx.lineWidth, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); });
    ctx.globalAlpha = 1;
  }
  // coisas do céu no mundo
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (cw / 2 - cam.x * z), dpr * (ch / 2 - cam.y * z));
  ctx.globalCompositeOperation = 'lighter';
  if (W.star) {
    const s = W.star, k2 = s.life / s.max, hx = s.x * TS, hy = s.y * TS, tx = hx - s.vx * TS * 0.35, ty = hy - s.vy * TS * 0.35;
    const g = ctx.createLinearGradient(hx, hy, tx, ty); g.addColorStop(0, `rgba(255,250,220,${1 - k2 * 0.6})`); g.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
    const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 10); hg.addColorStop(0, 'rgba(255,255,240,.95)'); hg.addColorStop(1, 'rgba(255,255,240,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, 10, 0, 7); ctx.fill();
  }
  for (const p of W.fw || []) {
    const a = 1 - p.life / p.max;
    const X = p.x * TS, Y = p.y * TS;
    ctx.strokeStyle = hexA(p.c, a * 0.55); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - p.vx * 5, Y - p.vy * 5); ctx.stroke();
    ctx.fillStyle = hexA(p.c, a * 0.35); ctx.beginPath(); ctx.arc(X, Y, 5, 0, 7); ctx.fill();
    ctx.fillStyle = hexA(p.c, a); ctx.beginPath(); ctx.arc(X, Y, 2.6, 0, 7); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}

// ---------- enfeites de época (modo detalhado) ----------
function drawEpocaHD(ctx, type, px, py, pw, ph, t, b) {
  const cx = px + pw / 2, by = py + ph - 4, winter = seasonOf() === 'inverno', na = nightAlpha();
  if (type !== 'ofolhas') shadow(ctx, cx + 3, by, pw * 0.42, 5, 0.2);
  switch (type) {
    case 'xarvore': {
      ctx.fillStyle = '#6b4526'; ctx.fillRect(cx - 2.5, by - 6, 5, 7);
      ctx.fillStyle = '#c8302e'; rr(ctx, cx - 6, by - 4, 12, 5, 1.5); ctx.fill();
      for (let i = 0; i < 4; i++) {
        const w = 14 - i * 3, yb = by - 5 - i * 8;
        ctx.fillStyle = '#1f5a32'; ctx.beginPath(); ctx.moveTo(cx - w - 1, yb + 1); ctx.lineTo(cx + w + 1, yb + 1); ctx.lineTo(cx, yb - 13); ctx.fill();
        ctx.fillStyle = '#2f7c46'; ctx.beginPath(); ctx.moveTo(cx - w, yb); ctx.lineTo(cx + w * 0.1, yb - 1); ctx.lineTo(cx, yb - 12); ctx.fill();
      }
      const cols = ['#ff4a4a', '#ffd84a', '#5ab0ff', '#ff8fd8', '#fff'];
      for (let i = 0; i < 12; i++) {
        const lx = cx + (hash2(i, 3, 5) - 0.5) * (24 - i * 1.6), ly = by - 6 - i * 2.6, on = Math.sin(t * 3 + i * 1.7) > -0.2;
        ctx.fillStyle = on ? cols[i % 5] : shade(cols[i % 5], 0.6); ctx.beginPath(); ctx.arc(lx, ly, 1.5, 0, 7); ctx.fill();
        if (on && na > 0.05 && i % 3 === 0) lights.push({ x: lx, y: ly, r: 12 });
      }
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.2 : 5; ctx.lineTo(cx + Math.cos(a) * r, by - 42 + Math.sin(a) * r); } ctx.fill();
      if (na > 0.05) lights.push({ x: cx, y: by - 42, r: 22 });
      break;
    }
    case 'xpresentes':
      for (const [dx, dy, w, h, c, r] of [[-9, 0, 10, 8, '#c8302e', '#ffd84a'], [2, 0, 9, 10, '#2f7c46', '#ff4a4a'], [-4, -8, 8, 7, '#3d6fd6', '#fff'], [7, -9, 6, 6, '#e8a040', '#c8302e']]) {
        ctx.fillStyle = c; ctx.fillRect(cx + dx, by + dy - h, w, h); ctx.fillStyle = shade(c, 1.2); ctx.fillRect(cx + dx, by + dy - h, w, 2);
        ctx.fillStyle = r; ctx.fillRect(cx + dx + w / 2 - 1, by + dy - h, 2, h); ctx.beginPath(); ctx.ellipse(cx + dx + w / 2 - 2, by + dy - h - 1, 2, 1.4, 0.5, 0, 7); ctx.ellipse(cx + dx + w / 2 + 2, by + dy - h - 1, 2, 1.4, -0.5, 0, 7); ctx.fill();
      }
      break;
    case 'xtreno':
      ctx.strokeStyle = '#d8b040'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(px + 6, by); ctx.lineTo(px + 52, by); ctx.quadraticCurveTo(px + 60, by, px + 58, by - 7); ctx.stroke();
      ctx.fillStyle = '#c8302e'; ctx.beginPath(); ctx.moveTo(px + 10, by - 4); ctx.lineTo(px + 50, by - 4); ctx.quadraticCurveTo(px + 54, by - 16, px + 46, by - 18); ctx.lineTo(px + 22, by - 18); ctx.quadraticCurveTo(px + 8, by - 20, px + 10, by - 4); ctx.fill();
      ctx.fillStyle = '#ffd84a'; ctx.fillRect(px + 12, by - 8, 36, 2);
      ctx.fillStyle = '#8a5a30'; rr(ctx, px + 22, by - 28, 18, 12, 3); ctx.fill(); ctx.fillStyle = '#2f7c46'; ctx.fillRect(px + 30, by - 28, 2.5, 12);
      ctx.fillStyle = '#3d6fd6'; ctx.fillRect(px + 14, by - 24, 8, 7); ctx.fillStyle = '#fff'; ctx.fillRect(px + 17, by - 24, 2, 7);
      break;
    case 'jfogueira': {
      ctx.fillStyle = '#6b4526';
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(cx, by - 4); ctx.rotate(-0.9 + i * 0.45); ctx.fillRect(-1.8, -14, 3.6, 16); ctx.restore(); }
      for (let i = 0; i < 3; i++) {
        const f = Math.sin(t * 9 + i * 2) * 2, hgt = 14 + i * 4 + f;
        ctx.fillStyle = ['#ffd84a', '#ff9a2a', '#e8462a'][i]; ctx.globalAlpha = 0.9 - i * 0.15;
        ctx.beginPath(); ctx.moveTo(cx - 7 + i * 2, by - 4); ctx.quadraticCurveTo(cx - 6 + f, by - hgt * 0.6, cx + f * 0.5, by - hgt); ctx.quadraticCurveTo(cx + 6 - f, by - hgt * 0.6, cx + 7 - i * 2, by - 4); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (Math.random() < 0.15) addPart('spark', cx / TS + (Math.random() - 0.5) * 0.3, (by - 14) / TS);
      lights.push({ x: cx, y: by - 10, r: 46 });
      break;
    }
    case 'jbalao':
      ctx.fillStyle = '#7a5230'; ctx.fillRect(cx - 1.2, by - 40, 2.4, 40);
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = ['#e8463c', '#ffd84a', '#3d8fd6'][i % 3]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, by - 40); ctx.lineTo(cx - 14 + i * 5.6, by - 18); ctx.stroke(); }
      { const sw = Math.sin(t * 1.5) * 2; ctx.fillStyle = '#e8463c'; ctx.beginPath(); ctx.moveTo(cx - 5 + sw, by - 46); ctx.lineTo(cx + 5 + sw, by - 46); ctx.lineTo(cx + 6 + sw, by - 54); ctx.lineTo(cx + sw, by - 60); ctx.lineTo(cx - 6 + sw, by - 54); ctx.fill();
        ctx.fillStyle = '#ffd84a'; ctx.fillRect(cx - 5 + sw, by - 52, 10, 2); ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.arc(cx + sw, by - 45, 1.6, 0, 7); ctx.fill(); if (na > 0.05) lights.push({ x: cx + sw, y: by - 50, r: 18 }); }
      break;
    case 'lcoracao':
      ctx.strokeStyle = '#d84a7a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px + 6, by); ctx.lineTo(px + 6, by - 16); ctx.moveTo(px + 26, by); ctx.lineTo(px + 26, by - 16); ctx.stroke();
      ctx.fillStyle = '#ff5c8a'; heartPath(ctx, cx, by - 30, 26); ctx.fill(); ctx.fillStyle = '#ffd0e0'; heartPath(ctx, cx, by - 27, 14); ctx.fill();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#ff8fb1'; ctx.beginPath(); ctx.arc(px + 6, by - 3 - i * 2.6, 1.4, 0, 7); ctx.arc(px + 26, by - 2 - i * 2.6, 1.4, 0, 7); ctx.fill(); }
      break;
    case 'lbaloes':
      for (let i = 0; i < 3; i++) {
        const bx = cx - 7 + i * 7 + Math.sin(t * 1.4 + i) * 1.5, byy = by - 36 + Math.abs(i - 1) * 6 + Math.sin(t * 2 + i) * 1.2;
        ctx.strokeStyle = '#8a7a70'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(cx, by - 2); ctx.quadraticCurveTo(bx, by - 14, bx, byy + 8); ctx.stroke();
        ctx.fillStyle = ['#ff5c8a', '#e8463c', '#ff9ab8'][i]; heartPath(ctx, bx, byy, 12); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(bx - 2, byy - 1, 1.2, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(cx - 2, by - 4, 4, 4);
      break;
    case 'iiglu': {
      const ix = cx, iy = by - 6;
      ctx.fillStyle = '#e6eef8'; ctx.beginPath(); ctx.ellipse(ix, iy, 24, 22, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(ix - 24, iy, 48, 4);
      ctx.strokeStyle = '#b8c8dc'; ctx.lineWidth = 0.9;
      for (let r = 1; r < 5; r++) { const yy = iy - r * 5; const hw = Math.sqrt(Math.max(0, 1 - (r * 5 / 22) ** 2)) * 24; ctx.beginPath(); ctx.moveTo(ix - hw, yy); ctx.lineTo(ix + hw, yy); ctx.stroke(); for (let k = -3; k <= 3; k++) { const xx = ix + k * 7 + (r % 2) * 3.5; if (Math.abs(xx - ix) < hw) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 5); ctx.stroke(); } } }
      ctx.fillStyle = '#d4e0ee'; ctx.beginPath(); ctx.ellipse(ix + 10, iy + 2, 9, 9, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = na > 0.05 ? '#ffcf6a' : '#3a4a60'; ctx.beginPath(); ctx.ellipse(ix + 10, iy + 3, 5, 6, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(ix + 5, iy + 3, 10, 1);
      if (na > 0.05) lights.push({ x: ix + 10, y: iy, r: 26 });
      break;
    }
    case 'pcasinha':
      ctx.fillStyle = '#7a5230'; ctx.fillRect(cx - 1.2, by - 22, 2.4, 22);
      ctx.fillStyle = '#e8c890'; ctx.fillRect(cx - 6, by - 32, 12, 10); ctx.fillStyle = '#c8302e'; ctx.beginPath(); ctx.moveTo(cx - 8, by - 31); ctx.lineTo(cx, by - 38); ctx.lineTo(cx + 8, by - 31); ctx.fill();
      ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(cx, by - 28, 2, 0, 7); ctx.fill(); ctx.fillStyle = '#7a5230'; ctx.fillRect(cx - 3, by - 24.5, 6, 1);
      { const hop = Math.abs(Math.sin(t * 4)) * 2, side = Math.sin(t * 0.5) > 0 ? 1 : -1; ctx.fillStyle = '#4a8ad8'; ctx.beginPath(); ctx.ellipse(cx + side * 4, by - 40 - hop, 2.6, 2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(cx + side * 5.6, by - 41.5 - hop, 1.6, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb03a'; ctx.fillRect(cx + side * 6.8 - (side < 0 ? 1.5 : 0), by - 41.6 - hop, 1.5, 0.9); }
      break;
    case 'ofolhas':
      for (let i = 0; i < 30; i++) { const a = hash2(i, 1, 3) * Math.PI * 2, r = Math.sqrt(hash2(i, 2, 3)) * 11; ctx.fillStyle = ['#d9622a', '#e8a032', '#b8442a', '#c8862a'][i % 4]; ctx.save(); ctx.translate(cx + Math.cos(a) * r, by - 4 + Math.sin(a) * r * 0.5 - (11 - r) * 0.5); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 3, 1.6, 0, 0, 7); ctx.fill(); ctx.restore(); }
      break;
    case 'olanterna':
      ctx.fillStyle = '#e07a1e'; ctx.beginPath(); ctx.ellipse(cx, by - 7, 9, 7.5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#b05a10'; ctx.lineWidth = 0.9; for (const dx of [-4, 0, 4]) { ctx.beginPath(); ctx.ellipse(cx + dx, by - 7, 2.5, 7.4, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#4f7a34'; ctx.fillRect(cx - 1, by - 17, 2, 4);
      ctx.fillStyle = na > 0.03 ? '#ffe08a' : '#5a2a08';
      ctx.beginPath(); ctx.moveTo(cx - 5, by - 9); ctx.lineTo(cx - 2, by - 9); ctx.lineTo(cx - 3.5, by - 12); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 2, by - 9); ctx.lineTo(cx + 5, by - 9); ctx.lineTo(cx + 3.5, by - 12); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 5, by - 5); ctx.lineTo(cx + 5, by - 5); ctx.lineTo(cx + 3, by - 2.5); ctx.lineTo(cx, by - 4); ctx.lineTo(cx - 3, by - 2.5); ctx.fill();
      if (na > 0.03) lights.push({ x: cx, y: by - 7, r: 24 });
      break;
    case 'vguarda': {
      ctx.fillStyle = '#7a5230'; ctx.fillRect(cx + 4, by - 30, 1.6, 30);
      const cols = ['#e8463c', '#fff'];
      for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[i % 2]; ctx.beginPath(); ctx.moveTo(cx + 4.8, by - 34); ctx.lineTo(cx - 12 + i * 5.6, by - 26); ctx.lineTo(cx - 6.4 + i * 5.6, by - 26); ctx.fill(); }
      ctx.fillStyle = '#3d8fd6'; ctx.beginPath(); ctx.moveTo(cx - 10, by - 1); ctx.lineTo(cx - 2, by - 1); ctx.lineTo(cx - 5, by - 10); ctx.lineTo(cx - 12, by - 12); ctx.fill();
      ctx.strokeStyle = '#c8c4bc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - 11, by); ctx.lineTo(cx - 5, by - 10); ctx.moveTo(cx - 3, by); ctx.lineTo(cx - 6, by - 6); ctx.stroke();
      break;
    }
  }
}

// ======================================================
// PIXEL ART
// ======================================================
function petSprite(k, color, frame, dir) {
  return spr(`PET:${k}:${color}:${frame}:${dir}`, () => {
    let b = new Buf(16, 14); const R = rampOf(color), lf = frame ? 1 : 0;
    if (k === 'coelho') {
      b.blob(7, 9, 4, 2.8, R, 0.4); b.r(9, 5, 4, 4, R[4]); b.r(9, 5, 4, 1, R[5]);
      b.r(9, 1 - lf, 1, 4, R[4]); b.r(11, 1 - lf, 1, 4, R[3]); b.p(9, 2 - lf, PINK[4]);
      b.p(12, 6, OUTC); b.p(13, 7, PINK[4]); b.r(3, 8, 2, 2, WHITE[5]);
      b.r(5 + lf, 11, 2, 1, R[2]); b.r(9 - lf, 11, 2, 1, R[2]);
      b.under(8, 12.5, 4.5, 1.2);
    } else if (k === 'pato') {
      b.r(6 + lf, 11, 1, 2, '#f2a93b'); b.r(8 - lf, 11, 1, 2, '#f2a93b');
      b.ell(7, 9, 4, 2.6, R[4]); b.r(5, 9, 4, 1, R[2]); b.p(2, 7, R[4]); b.p(3, 8, R[4]);
      b.r(9, 4, 3, 4, R[5]); b.r(12, 6, 2, 1, '#f2a93b'); b.p(11, 5, OUTC);
      b.under(7, 12.5, 4, 1.1);
    } else if (k === 'porquinho') {
      b.r(4 - lf, 10, 1, 2, R[1]); b.r(10 + lf, 10, 1, 2, R[1]); b.r(6 + lf, 10, 1, 2, R[2]); b.r(9 - lf, 10, 1, 2, R[2]);
      b.blob(7, 8, 5.5, 3.2, R, 0.4); b.r(11, 5, 3, 4, R[4]); b.r(13, 7, 2, 2, R[2]); b.p(13, 7, R[1]); b.p(12, 6, OUTC); b.p(11, 4, R[3]);
      b.p(1, 6, R[3]); b.p(2, 5, R[3]);
      b.under(8, 12.5, 5.5, 1.2);
    } else if (k === 'tartaruga') {
      b.r(3, 10, 2, 2, '#9ab46a'); b.r(9, 10, 2, 2, '#9ab46a'); b.r(12, 8, 3, 2, '#9ab46a'); b.p(14, 8, OUTC);
      b.ellFn(7, 9, 5.5, 4, (x, y, dx, dy) => (dy > 0.3 ? 0 : (bay(x, y) < 0.3 ? R[5] : (x + y) % 3 === 0 ? R[2] : R[3])));
      b.r(2, 9, 11, 1, R[1]);
      b.under(8, 12, 5.5, 1.1);
    } else if (k === 'papagaio') {
      b.r(6, 4, 3, 5, R[3]); b.r(6, 4, 1, 5, R[4]); b.r(7, 2, 3, 3, R[4]); b.p(10, 3, '#ffd84a'); b.p(10, 4, '#d8a83a'); b.p(9, 2, OUTC);
      b.r(5, 5 + lf, 2, 3, R[2]); b.r(6, 9, 2, 3, '#e8463c'); b.p(7, 9, '#3a8ad8');
    } else {
      const fox = k === 'raposa';
      b.r(4 - lf, 9, 1, 3, R[2]); b.r(10 + lf, 9, 1, 3, R[3]); b.r(6 + lf, 9, 1, 3, R[2]); b.r(9 - lf, 9, 1, 3, R[3]);
      b.rf(3, 6, 9, 4, (px, py, i, j) => (j === 0 ? R[4] : j === 3 ? R[2] : R[3]));
      b.rf(10, 3, 5, 4, (px, py, i, j) => (j === 0 ? R[4] : R[3])); b.r(14, 5, 2, 2, fox ? WHITE[5] : R[3]); b.p(15, 5, OUTC); b.p(13, 4, OUTC);
      if (fox) { b.p(10, 2, R[3]); b.p(10, 1, R[4]); b.p(13, 2, R[3]); b.p(13, 1, R[4]); b.r(0, 4, 3, 3, R[4]); b.p(0, 4, WHITE[5]); b.p(0, 5, WHITE[5]); b.r(9, 8, 3, 2, WHITE[5]); }
      else { b.r(10, 2, 2, 3, R[1]); b.line(3, 7, 1, 5 - lf * 2, R[3]); b.p(12, 7, '#e8463c'); }
      b.under(8, 12, 5.5, 1.3);
    }
    if (dir < 0) b = b.flipped();
    b.outline();
    return { b, ax: 8, ay: 12 };
  });
}
function pxBubble(x, y, txt, t) {
  uiLayer(null, ctx => {
    const by = y - Math.abs(Math.sin(t * 3)) * 3;
    ctx.fillStyle = '#181425'; ctx.fillRect(x - 9, by - 9, 18, 18); ctx.fillStyle = '#fff'; ctx.fillRect(x - 7.5, by - 7.5, 15, 15);
    ctx.fillRect(x - 2, by + 7.5, 4, 3); ctx.fillStyle = '#181425'; ctx.fillRect(x - 3.5, by + 9, 1.5, 3); ctx.fillRect(x + 2, by + 9, 1.5, 3);
    ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(txt, x, by + 0.5); ctx.textBaseline = 'alphabetic';
  });
}
function drawVillPx(g, v, t) {
  if (W.own && isKid(v.i)) {
    const X = Math.round(v.x * PT), Y = Math.round(v.y * PT), dir = v.dir < 0 ? -1 : 1, frame = v.moving ? Math.floor(v.phase / (Math.PI / 2)) & 3 : 0;
    const s = villSprite(v.skin, v.hair, v.girl ? '#ff9ab8' : '#7ab8f0', '#3e4a6a', !!v.girl, '', frame, dir);
    g.drawImage(s.c, Math.round(X - s.ax * 0.7), Math.round(Y - s.ay * 0.7 - (v.moving ? frame & 1 : 0)), Math.round(s.c.width * 0.7), Math.round(s.c.height * 0.7));
  } else drawVillagerP(g, v, t);
  const bd = villBadge(v); if (bd) pxBubble(v.x * TS, v.y * TS - 36, bd, t);
}
function vidaItemsP(items, g, t, inView, lightsP) {
  for (const e of W.pets || []) if (inView(e.x, e.y)) items.push({ y: e.y, f: () => {
    const P = PET_KINDS[e.p.k], X = Math.round(e.x * PT), hop = e.hop > 0 ? Math.round(Math.abs(Math.sin(e.hop * 10)) * 3) : 0;
    let Y = Math.round(e.y * PT) - hop - (e.moving && e.p.k === 'coelho' ? (Math.floor(e.phase / Math.PI) & 1) * 2 : 0);
    if (P.fly && e.moving) { pell(g, X, Math.round(e.y * PT), 3, 1, 'rgba(20,12,36,.22)'); Y -= 9 + Math.round(Math.sin(t * 3) * 1.5); }
    blit(g, petSprite(e.p.k, e.p.c, e.moving ? Math.floor((P.fly ? t * 12 : e.phase / Math.PI)) & 1 : 0, (e.dir || 1) < 0 ? -1 : 1), X, Y);
  } });
  for (const d of W.digs || []) items.push({ y: d.y - 1, f: () => {
    const X = Math.round(d.x * PT), Y = Math.round(d.y * PT);
    g.globalAlpha = Math.min(1, (8 - d.life) / 2); pell(g, X, Y, 4, 2, DIRT[2]); pell(g, X, Y, 2, 1, DIRT[0]); pr(g, X + 4, Y - 1, 2, 1, DIRT[4]); pr(g, X - 5, Y, 1, 1, DIRT[4]); g.globalAlpha = 1;
  } });
  if (W.own && S && cam.z >= 0.8 && !photoMode) for (const b of S.blds) if (isFruitTree(b.t) && b.fr != null && b.fr <= now() && inView(b.x, b.y)) items.push({ y: b.y + 1.05, f: () => pxBubble(b.x * TS + 22, b.y * TS - 40, '🧺', t) });
}
function vidaSkyP(g, ox, oy, w, h, t) {
  const W2 = weatherNow(), k = W2.k;
  if (k === 'chuva' || k === 'garoa' || k === 'nublado' || k === 'neve') {
    g.fillStyle = k === 'chuva' ? 'rgba(30,40,80,.22)' : k === 'garoa' ? 'rgba(50,60,96,.12)' : k === 'neve' ? 'rgba(220,230,250,.12)' : 'rgba(60,70,96,.08)';
    g.fillRect(ox, oy, w, h);
  }
  if (k === 'chuva' || k === 'garoa') {
    const n = k === 'chuva' ? 110 : 40;
    for (let i = 0; i < n; i++) {
      const y = oy + ((hash2(i, 4, 1) * (h + 20) + t * 300 * (0.8 + hash2(i, 5, 1) * 0.4)) % (h + 20)) - 10, x = ox + ((hash2(i, 3, 1) * (w + 40) + (y - oy) * 0.25) % (w + 40)) - 20;
      pr(g, x, y, 1, 2, '#a8c8f0'); pr(g, x + 1, y + 2, 1, 1, '#7ea4d8');
    }
    for (let i = 0; i < (k === 'chuva' ? 18 : 8); i++) {
      const fr = Math.floor(t * 3 + hash2(i, 9, 2) * 3), ph = (t * 3 + hash2(i, 9, 2) * 3) % 1, x = ox + hash2(i, fr, 3) * w, y = oy + hash2(fr, i, 4) * h;
      if (ph < 0.5) { pr(g, x - 1, y, 1, 1, '#d0e4ff'); pr(g, x + 1, y, 1, 1, '#d0e4ff'); } else { pr(g, x - 2, y, 1, 1, '#a8c8f0'); pr(g, x + 2, y, 1, 1, '#a8c8f0'); }
    }
  }
  if (k === 'neblina') for (let i = 0; i < 8; i++) {
    const x = ox + ((hash2(i, 1, 7) * (w + 300) + t * (4 + i * 1.5)) % (w + 300)) - 150, y = oy + hash2(i, 2, 7) * h, r = 60 + Math.round(hash2(i, 3, 7) * 70);
    for (const [kk, a] of [[1, 0.1], [0.7, 0.12], [0.4, 0.14]]) pell(g, x, y, Math.round(r * kk), Math.round(r * kk * 0.6), `rgba(236,240,246,${a})`);
  }
  if (k === 'vento') for (let i = 0; i < 14; i++) {
    const x = ox + ((hash2(i, 6, 3) * (w + 60) + t * (80 + i * 6)) % (w + 60)) - 30, y = oy + hash2(i, 7, 3) * h + Math.round(Math.sin(t * 3 + i) * 6);
    const f = Math.floor(t * 8 + i) & 1; pr(g, x, y, f ? 2 : 1, f ? 1 : 2, i % 3 ? GREEN[4] : '#d9a03a');
  }
  if (k === 'neve' && Math.random() < 0.6) for (let i = 0; i < 3; i++) addPart('snow', (ox + Math.random() * w) / PT, (oy + Math.random() * h * 0.5) / PT);
  if (W2.rainbow) {
    const fade = Math.max(0, Math.min(1, W2.into / 0.05, (0.3 - W2.into) / 0.08)), cols = ['#ff4a4a', '#ff9a3a', '#ffe04a', '#5ad06a', '#4aa8ff', '#5a6aff', '#b06aff'];
    g.globalAlpha = 0.25 * fade; const R = Math.max(w, h) * 0.8, cx = ox + w * 0.62, cy = oy + h * 1.05, lw = 4;
    g.lineWidth = lw; cols.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, R - i * lw, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); });
    g.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'lighter';
  if (W.star) {
    const s = W.star, hx = Math.round(s.x * PT), hy = Math.round(s.y * PT);
    for (let i = 0; i < 14; i++) { const a = 1 - i / 14; pr(g, hx - Math.round(s.vx * i * 0.9), hy - Math.round(s.vy * i * 0.9), 1, 1, `rgba(255,250,220,${a})`); }
    pr(g, hx - 1, hy, 3, 1, '#fffff0'); pr(g, hx, hy - 1, 1, 3, '#fffff0');
  }
  for (const p of W.fw || []) { const a = 1 - p.life / p.max; g.globalAlpha = a; pr(g, p.x * PT, p.y * PT, 1, 1, p.c); g.globalAlpha = a * 0.4; pr(g, p.x * PT - p.vx * 1.5, p.y * PT - p.vy * 1.5, 1, 1, p.c); }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// ---------- enfeites de época (pixel art) ----------
function pxEpoca(type) {
  return (b, o) => {
    const Y = o.Y0, bw = o.bw, bh = o.bh, cx = 6 + bw / 2, by = Y + bh - 2, lit = o.lit, sn = o.snow;
    switch (type) {
      case 'xarvore':
        b.r(cx - 1, by - 4, 3, 4, WOOD[2]); b.r(cx - 3, by - 2, 7, 2, RED[3]);
        for (let i = 0; i < 4; i++) { const w = 8 - i * 1.7, yb = by - 3 - i * 6; b.polyFn([[cx + 0.5, yb - 8], [cx + 0.5 + w, yb], [cx + 0.5 - w, yb]], (x) => (x < cx - w * 0.3 ? PINE[4] : x > cx + w * 0.3 ? PINE[2] : PINE[3])); }
        for (let i = 0; i < 10; i++) b.p(cx + Math.round((hash2(i, 3, 5) - 0.5) * (14 - i)), by - 5 - i * 2, [RED[4], GOLDR[5], BLUE[5], PINK[4], WHITE[5]][i % 5]);
        b.p(cx, by - 30, GOLDR[5]); b.p(cx - 1, by - 29, GOLDR[4]); b.p(cx + 1, by - 29, GOLDR[4]); b.p(cx, by - 28, GOLDR[4]);
        if (sn) for (let x = cx - 4; x <= cx + 4; x += 2) b.p(x, by - 10, WHITE[5]);
        if (lit) { b.meta.lights.push([cx, by - 14, 20]); b.meta.lights.push([cx, by - 29, 12]); }
        break;
      case 'xpresentes':
        for (const [dx, dy, w, h, R, r] of [[-6, 0, 6, 5, RED, GOLDR[4]], [1, 0, 6, 6, GREEN, RED[4]], [-3, -5, 5, 4, BLUE, WHITE[5]], [4, -6, 4, 4, GOLDR, RED[3]]]) {
          b.rf(cx + dx, by + dy - h, w, h, (x, y, i, j) => (j === 0 ? R[5] : i === 0 ? R[4] : R[3]));
          b.r(cx + dx + Math.floor(w / 2), by + dy - h, 1, h, r); b.p(cx + dx + Math.floor(w / 2) - 1, by + dy - h - 1, r); b.p(cx + dx + Math.floor(w / 2) + 1, by + dy - h - 1, r);
        }
        break;
      case 'xtreno':
        b.line(9, by, 33, by, GOLDR[4]); b.p(34, by - 1, GOLDR[4]); b.p(35, by - 2, GOLDR[4]); b.p(35, by - 3, GOLDR[4]);
        b.polyFn([[10, by - 2], [31, by - 2], [32, by - 9], [27, by - 11], [14, by - 11], [10, by - 8]], (x, y) => (y < by - 9 ? RED[5] : y > by - 4 ? RED[2] : RED[3]));
        b.r(11, by - 5, 20, 1, GOLDR[4]); b.rf(16, by - 17, 9, 6, (x, y, i, j) => (j === 0 ? WOOD[5] : WOOD[3])); b.r(20, by - 17, 1, 6, GREEN[3]); b.r(12, by - 15, 4, 4, BLUE[4]); b.r(13, by - 15, 1, 4, WHITE[5]);
        break;
      case 'jfogueira':
        for (const [x0, x1] of [[cx - 6, cx + 5], [cx + 6, cx - 5], [cx - 3, cx + 3]]) b.line(x0, by, x1, by - 6, WOOD[2]);
        b.meta.fire = [cx, by - 4];
        if (lit) b.meta.lights.push([cx, by - 6, 28]);
        break;
      case 'jbalao':
        b.r(cx, by - 26, 1, 26, WOOD[3]);
        for (let i = 0; i < 5; i++) b.line(cx, by - 26, cx - 8 + i * 4, by - 12, [RED[3], GOLDR[4], BLUE[4]][i % 3]);
        b.polyFn([[cx - 3, by - 29], [cx + 4, by - 29], [cx + 4, by - 33], [cx + 0.5, by - 37], [cx - 3, by - 33]], (x, y) => (y === by - 31 ? GOLDR[5] : x < cx ? RED[4] : RED[3]));
        b.p(cx, by - 28, lit ? '#ffe08a' : GOLDR[3]); if (lit) b.meta.lights.push([cx, by - 31, 12]);
        break;
      case 'lcoracao':
        b.r(8, by - 10, 1, 10, PINK[2]); b.r(19, by - 10, 1, 10, PINK[2]);
        b.ellFn(11, by - 17, 4, 3.5, () => PINK[4]); b.ellFn(17, by - 17, 4, 3.5, () => PINK[4]); b.polyFn([[7, by - 16], [21, by - 16], [14, by - 8]], () => PINK[4]);
        b.ellFn(14, by - 15, 3, 2.5, () => PINK[5]); b.p(10, by - 19, '#ffffff');
        for (let y = by - 9; y < by; y += 2) { b.p(8, y, '#ffffff'); b.p(19, y + 1, PINK[5]); }
        break;
      case 'lbaloes':
        b.r(cx - 1, by - 2, 2, 2, WOOD[3]);
        for (let i = 0; i < 3; i++) { const bx = cx - 5 + i * 5, byy = by - 24 + Math.abs(i - 1) * 4; b.line(cx, by - 2, bx, byy + 4, WHITE[2]); const R = [PINK, RED, PINK][i]; b.p(bx - 1, byy, R[4]); b.p(bx + 1, byy, R[4]); b.r(bx - 2, byy + 1, 5, 1, R[4]); b.r(bx - 1, byy + 2, 3, 1, R[3]); b.p(bx, byy + 3, R[3]); b.p(bx - 1, byy + 1, '#ffffff'); }
        break;
      case 'iiglu': {
        const icx = cx, iy = by - 3;
        b.ellFn(icx, iy, 14, 13, (x, y, dx, dy) => (dy > 0 ? 0 : ((y - iy) % 4 === 0 || ((x + (Math.floor((y - iy) / 4) & 1) * 2) % 5 === 0) ? SNOWP[3] : dx < -0.3 ? SNOWP[5] : SNOWP[4])));
        b.r(icx - 14, iy, 29, 2, SNOWP[3]);
        b.ellFn(icx + 6, iy + 1, 5, 5, (x, y, dx, dy) => (dy > 0 ? 0 : dx * dx + dy * dy < 0.45 ? (lit ? '#ffcf6a' : '#3a4a60') : SNOWP[4]));
        if (lit) b.meta.lights.push([icx + 6, iy - 1, 18]);
        break;
      }
      case 'pcasinha':
        b.r(cx, by - 14, 1, 14, WOOD[3]); b.rf(cx - 3, by - 20, 7, 6, (x, y, i) => (i === 0 ? WOOD[5] : WOOD[4])); b.polyFn([[cx - 4.5, by - 20], [cx + 0.5, by - 24], [cx + 5.5, by - 20]], () => RED[3]);
        b.p(cx, by - 18, OUTC); b.p(cx + 1, by - 18, OUTC); b.r(cx - 1, by - 16, 3, 1, WOOD[2]);
        b.meta.bird = [cx, by - 25];
        break;
      case 'ofolhas':
        for (let i = 0; i < 40; i++) { const a = hash2(i, 1, 3) * Math.PI * 2, r = Math.sqrt(hash2(i, 2, 3)) * 7; b.p(cx + Math.round(Math.cos(a) * r), by - 2 + Math.round(Math.sin(a) * r * 0.5 - (7 - r) * 0.5), ['#d9622a', '#e8a032', '#b8442a', '#c8862a'][i % 4]); }
        break;
      case 'olanterna': {
        const P = rampOf('#e07a1e');
        b.ellFn(cx, by - 4, 6, 4.5, (x) => ((x - cx) % 3 === 0 ? P[1] : x < cx ? P[4] : P[3])); b.r(cx, by - 10, 1, 2, GREEN[3]);
        const e2 = lit ? '#ffe08a' : P[0]; b.p(cx - 3, by - 5, e2); b.p(cx + 2, by - 5, e2); b.r(cx - 2, by - 2, 5, 1, e2); b.p(cx - 3, by - 3, e2); b.p(cx + 3, by - 3, e2);
        if (lit) b.meta.lights.push([cx, by - 4, 16]);
        break;
      }
      case 'vguarda':
        b.r(cx + 2, by - 18, 1, 18, WOOD[3]);
        b.polyFn([[cx + 2.5, by - 22], [cx + 11, by - 16], [cx - 6, by - 16]], (x) => ((Math.floor((x - cx + 6) / 3) & 1) ? WHITE[5] : RED[3]));
        b.polyFn([[cx - 6, by], [cx - 1, by], [cx - 3, by - 6], [cx - 8, by - 7]], (x, y) => (y < by - 3 ? BLUE[4] : BLUE[3]));
        break;
    }
    b.under(cx + 2, by + 1, bw * 0.4, 2);
  };
}
for (const k in EPOCA) BLD[k] = pxEpoca(k);
// fogueira e passarinho animados no pixel art
{
  const _decoAnimP = decoAnimP;
  decoAnimP = function (g, b, s, ox, oy, t) {
    _decoAnimP(g, b, s, ox, oy, t);
    const m = s.meta;
    if (m.fire) {
      const [x, y] = m.fire, f = Math.floor(t * 8) % 3;
      const flame = [[0, 0, 3, 2, '#e8462a'], [0, -2, 3, 2, '#ff9a2a'], [1, -4 - (f === 1 ? 1 : 0), 1, 2, '#ffd84a'], [-1 + (f === 2 ? 1 : 0), -3, 1, 2, '#ff9a2a'], [2 - (f === 0 ? 1 : 0), -3, 1, 1, '#ffd84a']];
      for (const [dx, dy, w, h, c] of flame) pr(g, ox + x - 1 + dx, oy + y + dy, w, h, c);
      if (Math.random() < 0.1) addPart('spark', b.x + 0.5, b.y + 0.2);
    }
    if (m.bird) { const hop = Math.floor(t * 4) & 1, side = Math.sin(t * 0.5) > 0 ? 1 : -1, [x, y] = m.bird; pr(g, ox + x + side * 2, oy + y - hop, 3, 2, '#4a8ad8'); pr(g, ox + x + side * 2 + (side > 0 ? 3 : -1), oy + y - hop, 1, 1, '#ffb03a'); }
  };
  const _drawDecoHD = drawDecoHD;
  drawDecoHD = function (ctx, type, px, py, pw, ph, t, b) {
    if (DECOS[type] && DECOS[type].g === 'epo') return drawEpocaHD(ctx, type, px, py, pw, ph, t, b);
    return _drawDecoHD(ctx, type, px, py, pw, ph, t, b);
  };
}
