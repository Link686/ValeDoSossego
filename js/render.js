// Vale do Sossego — desenho do mapa (canvas)
'use strict';

const cam = { x: C0 * TS + TS / 2, y: C0 * TS + TS, z: 1 };
const ZMIN = 0.45, ZMAX = 2.6;
let selected = null;   // { kind:'bld'|'node', ref }
let ghost = null;      // { t, x, y, moveId, ok }
let lights = [];       // janelas acesas à noite

const GRASS_BY = {
  verao:     ['#86c46f', '#84c26d', '#88c671', '#83c16c', '#85c36e'],
  outono:    ['#a3b85f', '#9fb55c', '#a6bb62', '#9db35a', '#a1b75e'],
  inverno:   ['#a9c4a0', '#a6c19d', '#abc6a3', '#a4bf9b', '#a8c39f'],
  primavera: ['#7fca6e', '#7dc86c', '#81cc70', '#7cc76b', '#80cb6f'],
};
let GRASS = GRASS_BY.verao;
// no pixel art a grama é de uma cor só (a paleta transforma tons parecidos em xadrez)
const PIXEL_GRASS = { verao: Array(5).fill('#7fbf55'), outono: Array(5).fill('#a9b75a'), inverno: Array(5).fill('#b4c7a4'), primavera: Array(5).fill('#7fbf55') };
const FLOWERS = ['#ffffff', '#ffd84a', '#ff8fb1', '#b28cff', '#ff7a5c'];

function nightAlpha() {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  if (h >= 20 || h < 5) return 0.42;
  if (h >= 18) return ((h - 18) / 2) * 0.42;
  if (h < 7) return ((7 - h) / 2) * 0.42;
  return 0;
}

function drawWorld(ctx, cw, ch, t, dpr) {
  const z = cam.z, season = seasonOf(), ev = W.own && S ? eventToday() : null;
  GRASS = GFX === 'pixel' ? PIXEL_GRASS[season] : GRASS_BY[season];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#3d6b35';
  ctx.fillRect(0, 0, cw, ch);
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (cw / 2 - cam.x * z), dpr * (ch / 2 - cam.y * z));

  const vx0 = cam.x - cw / 2 / z, vy0 = cam.y - ch / 2 / z, vx1 = cam.x + cw / 2 / z, vy1 = cam.y + ch / 2 / z;
  const x0 = Math.max(0, Math.floor(vx0 / TS) - 1), y0 = Math.max(0, Math.floor(vy0 / TS) - 1);
  const x1 = Math.min(MAP - 1, Math.ceil(vx1 / TS) + 1), y1 = Math.min(MAP - 1, Math.ceil(vy1 / TS) + 2);

  // terreno
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const h = hash2(x, y, 7);
    ctx.fillStyle = GRASS[Math.floor(h * GRASS.length)];
    ctx.fillRect(x * TS, y * TS, TS + 0.5, TS + 0.5);
  }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const h = hash2(x, y, 13);
    if (h < 0.14) {
      const px = x * TS + hash2(x, y, 3) * 24 + 4, py = y * TS + hash2(x, y, 5) * 24 + 6;
      ctx.strokeStyle = '#5f9e4d'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 2, py - 5); ctx.moveTo(px + 2, py); ctx.lineTo(px + 2, py - 6); ctx.moveTo(px + 4, py); ctx.lineTo(px + 6, py - 4); ctx.stroke();
    } else if (h < 0.17) {
      const px = x * TS + hash2(x, y, 9) * 24 + 4, py = y * TS + hash2(x, y, 11) * 24 + 4;
      ctx.fillStyle = FLOWERS[Math.floor(hash2(x, y, 17) * FLOWERS.length)];
      ctx.beginPath(); ctx.arc(px, py, 2, 0, 7); ctx.arc(px + 5, py + 3, 1.6, 0, 7); ctx.fill();
    }
  }
  // praça de terra em volta do centro
  const c = wCentro();
  ctx.fillStyle = 'rgba(196, 160, 110, .55)';
  ctx.beginPath(); ctx.ellipse((c.x + 1.5) * TS, (c.y + 2) * TS, (3 + c.l * 0.15) * TS, (2.4 + c.l * 0.1) * TS, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(176, 140, 95, .35)';
  ctx.beginPath(); ctx.ellipse((c.x + 1.5) * TS, (c.y + 2.2) * TS, 2 * TS, 1.5 * TS, 0, 0, 7); ctx.fill();

  // sombras das nuvens
  ctx.fillStyle = 'rgba(30, 60, 30, .07)';
  for (const cl of W.clouds) { ctx.beginPath(); ctx.ellipse(cl.x * TS, cl.y * TS, cl.s * TS, cl.s * TS * 0.55, 0, 0, 7); ctx.fill(); }

  // objetos ordenados pela profundidade (y)
  const items = [];
  const inView = (x, y, m = 3) => x >= x0 - m && x <= x1 + m && y >= y0 - m && y <= y1 + m;
  for (const n of W.nodes) if (inView(n.x, n.y)) items.push({ y: n.y + 0.9, f: () => drawNode(ctx, n, t, season) });
  for (const b of W.blds) {
    const D = BUILDINGS[b.t];
    const flat = b.l > 0 && (b.t === 'curral' || b.t === 'fazenda' || b.t === 'jardim');
    if (inView(b.x, b.y, 4)) items.push({ y: flat ? b.y + 0.2 : b.y + D.h, f: () => drawBld(ctx, b, t) });
  }
  for (const v of W.vill) if (!v.away && inView(v.x, v.y)) items.push({ y: v.y, f: () => drawVillager(ctx, v, t) });
  for (const id in W.animals) for (const a of W.animals[id]) items.push({ y: a.y, f: () => drawAnimal(ctx, a, t) });
  if (W.dog) items.push({ y: W.dog.y, f: () => drawDog(ctx, W.dog, t) });
  for (const v of W.visitors) items.push({ y: v.y, f: () => drawVisitor(ctx, v, t) });
  for (const k of W.cats) if (inView(k.x, k.y)) items.push({ y: k.y, f: () => drawCat(ctx, k, t) });
  if (W.own && S) for (const ch of S.chests) items.push({ y: ch.y, f: () => drawChest(ctx, ch, t) });
  if (ev === 'natal') items.push({ y: c.y + 4.6, f: () => drawXmasTree(ctx, c.x + 4.3, c.y + 4.6, t) });
  if (ev === 'junina') items.push({ y: c.y + 4.4, f: () => drawBonfire(ctx, c.x + 1.5, c.y + 4.4, t) });
  items.sort((a, b) => a.y - b.y);
  lights = [];
  const na = nightAlpha();
  for (const it of items) it.f();

  // bandeirinhas / enfeites do evento
  if (ev === 'junina' || ev === 'aniversario' || ev === 'namorados' || ev === 'natal') {
    const kind = ev === 'junina' ? 'junina' : ev === 'natal' ? 'junina' : 'love';
    const x0 = (c.x - 1.2) * TS, x1 = (c.x + 4.2) * TS, y0 = (c.y + 3.2) * TS;
    drawFlagLine(ctx, x0, y0, (c.x + 1.5) * TS, y0 + 10, t, kind);
    drawFlagLine(ctx, (c.x + 1.5) * TS, y0 + 10, x1, y0, t, kind);
  }

  // partículas
  for (const p of W.parts) drawPart(ctx, p);

  // fora do território: mais escuro
  const R = wR(), a0 = (C0 - R) * TS, a1 = (C0 + R) * TS, full = MAP * TS;
  ctx.fillStyle = 'rgba(25, 45, 25, .42)';
  ctx.fillRect(-400, -400, full + 800, a0 + 400);
  ctx.fillRect(-400, a1, full + 800, full - a1 + 400);
  ctx.fillRect(-400, a0, a0 + 400, a1 - a0);
  ctx.fillRect(a1, a0, full - a1 + 400, a1 - a0);
  ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(255, 250, 220, .75)'; ctx.lineWidth = 2;
  ctx.strokeRect(a0, a0, a1 - a0, a1 - a0); ctx.setLineDash([]);

  // fantasma de construção
  if (ghost) drawGhost(ctx, t);

  // seleção
  if (selected && selected.kind === 'bld' && W.blds.includes(selected.ref)) {
    const b = selected.ref, D = BUILDINGS[b.t];
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
    ctx.strokeRect(b.x * TS - 2, b.y * TS - 2, D.w * TS + 4, D.h * TS + 4); ctx.setLineDash([]);
  }

  // textos flutuantes
  uiLayer(ctx, ctx => {
    ctx.textAlign = 'center'; ctx.font = `bold 12px ${uiFont()}`;
    for (const f of W.floats) {
      ctx.globalAlpha = 1 - f.life / 1.6;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillText(f.text, f.x * TS + 1, f.y * TS + 1);
      ctx.fillStyle = '#fff'; ctx.fillText(f.text, f.x * TS, f.y * TS);
    }
    ctx.globalAlpha = 1;
  });

  // noite
  if (na > 0) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = `rgba(20, 28, 80, ${na})`;
    ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (cw / 2 - cam.x * z), dpr * (ch / 2 - cam.y * z));
    ctx.globalCompositeOperation = 'lighter';
    for (const l of lights) {
      const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      g.addColorStop(0, `rgba(255, 200, 90, ${na * 0.9})`); g.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

// ---------- utilidades de desenho ----------
function shadow(ctx, x, y, rx, ry, a = 0.22) {
  ctx.fillStyle = `rgba(0,0,0,${a})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = clamp(Math.round(r * f), 0, 255); g = clamp(Math.round(g * f), 0, 255); b = clamp(Math.round(b * f), 0, 255);
  return `rgb(${r},${g},${b})`;
}
function walls(ctx, x, y, w, h, color, tier) {
  ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = shade(color.startsWith('#') ? color : '#cccccc', 0.82); ctx.fillRect(x, y + h - 3, w, 3);
  if (tier === 0) { // tábuas
    ctx.strokeStyle = 'rgba(80,50,20,.25)'; ctx.lineWidth = 1;
    for (let i = x + 5; i < x + w; i += 6) { ctx.beginPath(); ctx.moveTo(i, y); ctx.lineTo(i, y + h); ctx.stroke(); }
  } else { // base de pedra
    ctx.fillStyle = '#9b9892'; ctx.fillRect(x, y + h - 6, w, 6);
    ctx.fillStyle = '#86837d';
    for (let i = x + 2; i < x + w - 3; i += 7) ctx.fillRect(i, y + h - 5, 5, 2);
  }
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function roof(ctx, x, y, w, h, color, trim) {
  ctx.fillStyle = shade(color, 1.12); ctx.fillRect(x, y, w, h * 0.5);
  ctx.fillStyle = shade(color, 0.85); ctx.fillRect(x, y + h * 0.5, w, h * 0.5);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
  for (let i = y + 4; i < y + h; i += 5) { ctx.beginPath(); ctx.moveTo(x, i); ctx.lineTo(x + w, i); ctx.stroke(); }
  ctx.strokeStyle = shade(color, 0.6); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.5); ctx.lineTo(x + w, y + h * 0.5); ctx.stroke();
  ctx.strokeStyle = trim || 'rgba(0,0,0,.35)'; ctx.lineWidth = trim ? 2 : 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function door(ctx, x, y, w, h) {
  ctx.fillStyle = '#5a3a1e'; rr(ctx, x, y, w, h, 3); ctx.fill();
  ctx.fillStyle = '#e8c35a'; ctx.fillRect(x + w - 3, y + h / 2, 1.5, 1.5);
}
function windowAt(ctx, x, y, s) {
  const na = nightAlpha();
  ctx.fillStyle = na > 0.1 ? '#ffd877' : '#bfe3f2'; ctx.fillRect(x, y, s, s);
  ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
  ctx.beginPath(); ctx.moveTo(x + s / 2, y); ctx.lineTo(x + s / 2, y + s); ctx.stroke();
  if (na > 0.1) lights.push({ x: x + s / 2, y: y + s / 2, r: 18 });
}
function flag(ctx, x, y, t, color, hgt = 18) {
  ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - hgt); ctx.stroke();
  const w = Math.sin(t * 4 + x) * 2;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x, y - hgt); ctx.quadraticCurveTo(x + 6, y - hgt - 2 + w, x + 12, y - hgt + 1 + w);
  ctx.lineTo(x + 12, y - hgt + 7 + w); ctx.quadraticCurveTo(x + 6, y - hgt + 5 + w, x, y - hgt + 7); ctx.fill();
}

// ---------- recursos ----------
function drawNode(ctx, n, t, season) {
  const px = (n.x + 0.5) * TS, py = (n.y + 0.5) * TS, D = NODES[n.t], f = n.a / D.a;
  if (n.t === 'arvore') {
    if (n.a <= 0) {
      shadow(ctx, px, py + 6, 7, 3);
      ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.ellipse(px, py + 4, 6, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9965a'; ctx.beginPath(); ctx.ellipse(px, py + 3, 4.5, 2.8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6fb85c'; ctx.beginPath(); ctx.arc(px + 6, py + 2, 2.5, 0, 7); ctx.fill();
      return;
    }
    const s = 0.75 + 0.25 * f, sway = Math.sin(t * 1.4 + n.x * 0.7 + n.y) * 1.4, pine = hash2(n.x, n.y, 21) > 0.62;
    shadow(ctx, px + 3, py + 9, 13 * s, 5 * s);
    ctx.fillStyle = '#7a5230'; ctx.fillRect(px - 3, py - 2, 6, 12);
    if (pine) {
      const cols = ['#2f6e3a', '#3a8045', '#46924f'];
      for (let i = 0; i < 3; i++) {
        const w = (14 - i * 3.5) * s, yb = py + 2 - i * 8 * s;
        ctx.fillStyle = cols[i];
        ctx.beginPath(); ctx.moveTo(px - w + sway * i * 0.4, yb); ctx.lineTo(px + w + sway * i * 0.4, yb); ctx.lineTo(px + sway * (i + 1) * 0.5, yb - 14 * s); ctx.fill();
        if (season === 'inverno') { ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.moveTo(px - w * 0.35 + sway * i * 0.45, yb - 9 * s); ctx.lineTo(px + w * 0.35 + sway * i * 0.45, yb - 9 * s); ctx.lineTo(px + sway * (i + 1) * 0.5, yb - 14 * s); ctx.fill(); }
      }
    } else {
      const TC = season === 'outono' ? (hash2(n.x, n.y, 31) > 0.5 ? ['#c4692c', '#d98236', '#eba04a'] : ['#b8862a', '#cf9e36', '#e2b94a'])
        : season === 'inverno' ? ['#4f7f4c', '#5c8e57', '#6f9e68'] : ['#3e8a3a', '#4c9d43', '#62b552'];
      ctx.fillStyle = TC[0]; ctx.beginPath(); ctx.arc(px + sway, py - 10 * s, 13 * s, 0, 7); ctx.fill();
      ctx.fillStyle = TC[1]; ctx.beginPath(); ctx.arc(px - 6 * s + sway, py - 8 * s, 9 * s, 0, 7); ctx.arc(px + 6 * s + sway, py - 9 * s, 9 * s, 0, 7); ctx.fill();
      ctx.fillStyle = TC[2]; ctx.beginPath(); ctx.arc(px - 3 * s + sway, py - 16 * s, 6 * s, 0, 7); ctx.fill();
      if (season === 'inverno') { ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.ellipse(px - 2 * s + sway, py - 19 * s, 8 * s, 3.5 * s, 0, 0, 7); ctx.ellipse(px + 7 * s + sway, py - 14 * s, 4 * s, 2 * s, 0, 0, 7); ctx.fill(); }
      if (season === 'primavera' && hash2(n.x, n.y, 4) > 0.45) for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#ffc4dc' : '#fff0f6'; ctx.beginPath(); ctx.arc(px + (hash2(n.x + i, n.y, 41) - 0.5) * 22 * s + sway, py - 10 * s + (hash2(n.x, n.y + i, 43) - 0.6) * 18 * s, 2, 0, 7); ctx.fill(); }
      if (hash2(n.x, n.y, 4) > 0.75) { ctx.fillStyle = '#e8463c'; ctx.beginPath(); ctx.arc(px + 5 + sway, py - 8, 2, 0, 7); ctx.arc(px - 6 + sway, py - 13, 2, 0, 7); ctx.fill(); }
    }
  } else if (n.t === 'arbusto') {
    shadow(ctx, px, py + 7, 11, 4);
    ctx.fillStyle = n.a > 0 ? '#4b9a42' : '#7ea76a';
    ctx.beginPath(); ctx.arc(px - 5, py + 1, 7, 0, 7); ctx.arc(px + 5, py + 1, 7, 0, 7); ctx.arc(px, py - 4, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#5db152'; ctx.beginPath(); ctx.arc(px - 2, py - 6, 4, 0, 7); ctx.fill();
    const berries = Math.ceil(f * 7);
    for (let i = 0; i < berries; i++) {
      const bx = px + (hash2(n.x * 7 + i, n.y, 2) - 0.5) * 18, by = py + (hash2(n.x, n.y * 7 + i, 3) - 0.5) * 12 - 2;
      ctx.fillStyle = i % 3 === 0 ? '#7b3fb5' : '#e0384f';
      ctx.beginPath(); ctx.arc(bx, by, 2.2, 0, 7); ctx.fill();
    }
  } else {
    const base = { pedra: '#a7a49e', ferro: '#6d717b', ouro: '#9e9078' }[n.t];
    if (n.a <= 0) {
      ctx.fillStyle = shade(base, 0.9);
      ctx.beginPath(); ctx.arc(px - 5, py + 5, 3, 0, 7); ctx.arc(px + 4, py + 6, 2.5, 0, 7); ctx.arc(px, py + 2, 2, 0, 7); ctx.fill();
      return;
    }
    const s = 0.65 + 0.35 * f;
    shadow(ctx, px, py + 8, 14 * s, 5 * s);
    ctx.fillStyle = shade(base, 0.8);
    ctx.beginPath(); ctx.moveTo(px - 14 * s, py + 7); ctx.lineTo(px - 10 * s, py - 6 * s); ctx.lineTo(px - 1, py - 12 * s); ctx.lineTo(px + 9 * s, py - 7 * s); ctx.lineTo(px + 14 * s, py + 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.moveTo(px - 10 * s, py + 3); ctx.lineTo(px - 7 * s, py - 6 * s); ctx.lineTo(px - 1, py - 10 * s); ctx.lineTo(px + 6 * s, py - 6 * s); ctx.lineTo(px + 3 * s, py + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(base, 1.2);
    ctx.beginPath(); ctx.moveTo(px - 6 * s, py - 5 * s); ctx.lineTo(px - 1, py - 9 * s); ctx.lineTo(px + 3 * s, py - 6 * s); ctx.closePath(); ctx.fill();
    if (n.t !== 'pedra') {
      const col = n.t === 'ferro' ? '#d07a44' : '#ffd84a';
      for (let i = 0; i < 6; i++) {
        const sx = px + (hash2(n.x + i, n.y, 8) - 0.5) * 20 * s, sy = py + (hash2(n.x, n.y + i, 9) - 0.6) * 14 * s;
        ctx.globalAlpha = n.t === 'ouro' ? 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7) : 1;
        ctx.fillStyle = col; ctx.fillRect(sx, sy, 2.5, 2.5);
      }
      ctx.globalAlpha = 1;
    }
  }
}

// ---------- construções ----------
function bldBox(b) { const D = BUILDINGS[b.t]; return { px: b.x * TS, py: b.y * TS, pw: D.w * TS, ph: D.h * TS, D }; }

function drawBld(ctx, b, t) {
  const { px, py, pw, ph } = bldBox(b);
  if (b.l === 0) { drawSite(ctx, b, t); return; }
  drawBldShape(ctx, b.t, b.l, px, py, pw, ph, t, b);
  if (b.up) drawUpgradeOverlay(ctx, b, t);
  if (W.own && cam.z >= 0.6 && b.t !== 'jardim') {
    const bx = px + pw - 8, by = py - (b.t === 'torre' ? ph * 0.95 : b.t === 'moinho' ? ph * 0.3 : ph * 0.14);
    uiLayer(ctx, ctx => {
      ctx.font = `bold 8px ${uiFont()}`;
      const txt = `Nível ${b.l}`, tw = ctx.measureText(txt).width + 8;
      if (GFX === 'pixel') { ctx.fillStyle = '#181425'; ctx.fillRect(bx - tw / 2 - 1.5, by - 7.5, tw + 3, 15); ctx.fillStyle = '#feae34'; ctx.fillRect(bx - tw / 2, by - 6, tw, 12); ctx.fillStyle = '#fee761'; ctx.fillRect(bx - tw / 2, by - 6, tw, 2); }
      else { ctx.fillStyle = '#f1c04b'; rr(ctx, bx - tw / 2, by - 6, tw, 12, 6); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.fillStyle = '#3f3427'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, bx, by + 0.5); ctx.textBaseline = 'alphabetic';
    });
  }
}

const ROOF_C = ['#8f5634', '#b5463c', '#a83232', '#2f62a8'];
const WALL_C = ['#c9965c', '#e2d6bd', '#f1e6cc', '#f7eedb'];
const GOLD = '#e2b007';

// telhado de quatro águas visto de cima/frente, com telhas
function hipRoof(ctx, x, y, w, h, color, trim) {
  const o = 4, r = Math.min(w * 0.22, h * 0.55), ry = y + h * 0.32;
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(x, y + h, w, 4);
  ctx.fillStyle = shade(color, 1.22);
  ctx.beginPath(); ctx.moveTo(x - o + 3, y); ctx.lineTo(x + w + o - 3, y); ctx.lineTo(x + w - r, ry); ctx.lineTo(x + r, ry); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(color, 0.74);
  ctx.beginPath(); ctx.moveTo(x - o + 3, y); ctx.lineTo(x + r, ry); ctx.lineTo(x - o, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(color, 0.88);
  ctx.beginPath(); ctx.moveTo(x + w + o - 3, y); ctx.lineTo(x + w - r, ry); ctx.lineTo(x + w + o, y + h); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x + r, ry); ctx.lineTo(x + w - r, ry); ctx.lineTo(x + w + o, y + h); ctx.lineTo(x - o, y + h); ctx.closePath();
  const g = ctx.createLinearGradient(0, ry, 0, y + h); g.addColorStop(0, shade(color, 1.06)); g.addColorStop(1, shade(color, 0.84));
  ctx.fillStyle = g; ctx.fill(); ctx.clip();
  ctx.strokeStyle = shade(color, 0.66); ctx.lineWidth = 1;
  let row = 0;
  for (let yy = ry + 4; yy < y + h + 4; yy += 4.5, row++) {
    ctx.beginPath();
    for (let xx = x - o + (row % 2 ? 3 : 0); xx < x + w + o; xx += 6) { ctx.moveTo(xx, yy); ctx.arc(xx + 3, yy, 3, Math.PI, 0, true); }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x - o, ry, w + 2 * o, 3);
  ctx.restore();
  ctx.strokeStyle = shade(color, 0.5); ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x + r, ry); ctx.lineTo(x + w - r, ry); ctx.stroke();
  ctx.strokeStyle = trim || shade(color, 0.58); ctx.lineWidth = trim ? 2.5 : 1.5;
  ctx.beginPath(); ctx.moveTo(x - o, y + h); ctx.lineTo(x + w + o, y + h); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - o + 3, y); ctx.lineTo(x + w + o - 3, y); ctx.lineTo(x + w + o, y + h); ctx.lineTo(x - o, y + h); ctx.closePath(); ctx.stroke();
  if (trim) { ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(x + r, ry, 2.2, 0, 7); ctx.arc(x + w - r, ry, 2.2, 0, 7); ctx.fill(); }
}
function bricks(ctx, x, y, w, h, base, brick, bw = 6, bh = 3.5) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = brick;
  let r = 0;
  for (let yy = y + 0.5; yy < y + h - 0.5; yy += bh + 1, r++) {
    for (let xx = x + (r % 2 ? -bw / 2 : 0); xx < x + w; xx += bw + 1) {
      const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + bw);
      if (x1 > x0) ctx.fillRect(x0, yy, x1 - x0, Math.min(bh, y + h - yy));
    }
  }
}
// parede da frente: madeira (0), pedra+reboco (1), enxaimel (2), enxaimel nobre (3)
function wallFace(ctx, x, y, w, h, tier, base) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(base, 1.05)); g.addColorStop(1, shade(base, 0.86));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (tier === 0) {
    ctx.strokeStyle = 'rgba(90,55,25,.35)'; ctx.lineWidth = 1;
    for (let yy = y + 4; yy < y + h; yy += 4) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
    ctx.fillStyle = 'rgba(90,55,25,.2)';
    for (let yy = y + 1; yy < y + h; yy += 8) ctx.fillRect(x + ((yy * 7) % (w - 6)), yy, 2, 2);
    ctx.fillStyle = '#6b4526'; ctx.fillRect(x, y, 3, h); ctx.fillRect(x + w - 3, y, 3, h);
  } else if (tier === 1) {
    const sh = Math.min(h * 0.45, 13);
    bricks(ctx, x, y + h - sh, w, sh, '#857f74', '#aaa395');
    ctx.fillStyle = '#6b4526'; ctx.fillRect(x, y, 2.5, h - sh); ctx.fillRect(x + w - 2.5, y, 2.5, h - sh); ctx.fillRect(x, y + h - sh - 2, w, 2);
  } else {
    bricks(ctx, x, y + h - 5, w, 5, '#857f74', '#aaa395', 5, 1.5);
    const beam = tier >= 3 ? '#4a2f18' : '#5a3a22';
    ctx.strokeStyle = beam; ctx.lineWidth = 2.2;
    ctx.strokeRect(x + 1.1, y + 1.1, w - 2.2, h - 7.2);
    const n = Math.max(2, Math.round(w / 20));
    ctx.beginPath();
    for (let i = 1; i < n; i++) { const xx = x + (w * i) / n; ctx.moveTo(xx, y + 1); ctx.lineTo(xx, y + h - 6); }
    ctx.moveTo(x, y + (h - 6) * 0.42); ctx.lineTo(x + w, y + (h - 6) * 0.42);
    ctx.moveTo(x + 1, y + h - 6); ctx.lineTo(x + w / n, y + (h - 6) * 0.42);
    ctx.moveTo(x + w - 1, y + h - 6); ctx.lineTo(x + w - w / n, y + (h - 6) * 0.42);
    ctx.stroke();
    if (tier >= 3) { ctx.fillStyle = GOLD; ctx.fillRect(x, y, w, 1.5); }
  }
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function windowFancy(ctx, x, y, s, tier) {
  const na = nightAlpha();
  if (tier >= 1) { ctx.fillStyle = tier >= 3 ? '#2f62a8' : tier === 2 ? '#3f7a3a' : '#7a5230'; ctx.fillRect(x - 3, y, 2.5, s); ctx.fillRect(x + s + 0.5, y, 2.5, s); }
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 1, y - 1, s + 2, s + 2);
  if (na > 0.1) { ctx.fillStyle = '#ffd877'; lights.push({ x: x + s / 2, y: y + s / 2, r: 18 }); }
  else { const g = ctx.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#d8f0fa'); g.addColorStop(1, '#7fb6d6'); ctx.fillStyle = g; }
  ctx.fillRect(x, y, s, s);
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x + s / 2 - 0.5, y, 1, s); ctx.fillRect(x, y + s / 2 - 0.5, s, 1);
  if (na <= 0.1) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x + 1, y + 1, 1.5, 1.5); }
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x - 2, y + s, s + 4, 1.8);
  if (tier >= 2) {
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(x - 1, y + s + 1.5, s + 2, 3);
    ctx.fillStyle = '#5aa64a'; ctx.fillRect(x - 1, y + s + 0.5, s + 2, 1.5);
    const fc = ['#ff8fb1', '#ffd84a', '#ff7a5c'];
    for (let i = 0; i < 3; i++) { ctx.fillStyle = fc[i]; ctx.beginPath(); ctx.arc(x + 1 + i * (s - 2) / 2, y + s + 0.5, 1.3, 0, 7); ctx.fill(); }
  }
}
function doorFancy(ctx, x, y, w, h, color = '#7a4a26') {
  ctx.fillStyle = '#3f2814';
  ctx.beginPath(); ctx.moveTo(x - 1.5, y + h); ctx.lineTo(x - 1.5, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2 + 1.5, Math.PI, 0); ctx.lineTo(x + w + 1.5, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1;
  for (let xx = x + 3; xx < x + w; xx += 3) { ctx.beginPath(); ctx.moveTo(xx, y + 2); ctx.lineTo(xx, y + h); ctx.stroke(); }
  ctx.fillStyle = '#f1c04b'; ctx.beginPath(); ctx.arc(x + w - 2.5, y + h * 0.6, 1, 0, 7); ctx.fill();
  ctx.fillStyle = '#b8b0a2'; ctx.fillRect(x - 3, y + h, w + 6, 2.5);
}
function chimney(ctx, x, y, w, h) {
  bricks(ctx, x, y, w, h, '#7a4a3a', '#a65e48', 4, 2.5);
  ctx.fillStyle = '#4a4a4a'; ctx.fillRect(x - 1.5, y - 2, w + 3, 3);
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function lantern(ctx, x, y, t) {
  ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 14); ctx.lineTo(x + 3, y - 14); ctx.stroke();
  ctx.fillStyle = nightAlpha() > 0.1 ? '#ffe08a' : '#f3e6b0'; ctx.fillRect(x + 1.5, y - 14, 4, 5);
  ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 0.8; ctx.strokeRect(x + 1.5, y - 14, 4, 5);
  if (nightAlpha() > 0.1) lights.push({ x: x + 3.5, y: y - 11.5, r: 22 });
}
function barrel(ctx, x, y) {
  ctx.fillStyle = '#8a5a30'; rr(ctx, x, y - 8, 7, 9, 2.5); ctx.fill();
  ctx.fillStyle = '#5a5a5a'; ctx.fillRect(x, y - 6, 7, 1); ctx.fillRect(x, y - 2, 7, 1);
  ctx.fillStyle = '#a87240'; ctx.beginPath(); ctx.ellipse(x + 3.5, y - 8, 3.5, 1.4, 0, 0, 7); ctx.fill();
}
function crate(ctx, x, y, s = 8) {
  ctx.fillStyle = '#c8964f'; ctx.fillRect(x, y - s, s, s);
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y - s + 0.5, s - 1, s - 1);
  ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.moveTo(x + s, y - s); ctx.lineTo(x, y); ctx.stroke();
}
function sack(ctx, x, y) {
  ctx.fillStyle = '#e3d3a8'; ctx.beginPath(); ctx.ellipse(x + 3.5, y - 3.5, 4, 4.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c9b78a'; ctx.fillRect(x + 2.5, y - 9, 2, 2);
}
function hay(ctx, x, y) {
  ctx.fillStyle = '#e3c16f'; rr(ctx, x, y - 7, 11, 7, 2); ctx.fill();
  ctx.strokeStyle = '#c9a04a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 3, y - 7); ctx.lineTo(x + 3, y); ctx.moveTo(x + 8, y - 7); ctx.lineTo(x + 8, y); ctx.stroke();
}
function shrub(ctx, x, y, r) {
  ctx.fillStyle = '#3f8a3a'; ctx.beginPath(); ctx.arc(x, y - r * 0.6, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#5aa64a'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.9, r * 0.55, 0, 7); ctx.fill();
}
function fence(ctx, x, y, w, h, posts = 10) {
  ctx.strokeStyle = '#a0703f'; ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y + 2, w, h - 2); ctx.strokeRect(x, y + 5, w, h - 8);
  ctx.fillStyle = '#7a5230';
  for (let i = x; i <= x + w + 0.1; i += posts) { ctx.fillRect(i - 1.5, y, 3, 7); ctx.fillRect(i - 1.5, y + h - 6, 3, 7); }
  for (let j = y + posts; j < y + h - 4; j += posts) { ctx.fillRect(x - 1.5, j - 3, 3, 7); ctx.fillRect(x + w - 1.5, j - 3, 3, 7); }
}
function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.8, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.35);
  ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.35);
  ctx.closePath();
}
function cone(ctx, x, y, w, hgt, color) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, shade(color, 0.75)); g.addColorStop(0.45, shade(color, 1.15)); g.addColorStop(1, shade(color, 0.7));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w / 2, y - hgt); ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x + w / 2, y + 4, x, y); ctx.fill();
  ctx.strokeStyle = shade(color, 0.6); ctx.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) { const f = i / 4; ctx.beginPath(); ctx.moveTo(x + w / 2 - (w / 2) * f, y - hgt + hgt * f); ctx.lineTo(x + w / 2 + (w / 2) * f, y - hgt + hgt * f); ctx.stroke(); }
}
function tower(ctx, x, y, w, h, roofC, tier, t, flagC) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#948d81'); g.addColorStop(0.5, '#ddd6c9'); g.addColorStop(1, '#9a9387');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  for (let yy = y + 5, r = 0; yy < y + h; yy += 5, r++) { ctx.fillRect(x, yy, w, 0.8); for (let xx = x + (r % 2 ? 2 : 5); xx < x + w; xx += 6) ctx.fillRect(xx, yy - 5, 0.8, 5); }
  ctx.fillStyle = '#3a2a1a'; rr(ctx, x + w / 2 - 1.5, y + h * 0.3, 3, 7, 1.5); ctx.fill();
  if (nightAlpha() > 0.1) { ctx.fillStyle = '#ffd877'; ctx.fillRect(x + w / 2 - 1, y + h * 0.3 + 1, 2, 5); lights.push({ x: x + w / 2, y: y + h * 0.3 + 3, r: 14 }); }
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (tier >= 1) {
    cone(ctx, x - 3, y + 2, w + 6, w * 1.15 + tier * 2, roofC);
    if (tier >= 3) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + w / 2, y + 2 - w * 1.15 - tier * 2, 2.5, 0, 7); ctx.fill(); }
    if (flagC) flag(ctx, x + w / 2, y + 2 - w * 1.15 - tier * 2, t, flagC, 10);
  } else {
    ctx.fillStyle = '#c9c2b5';
    for (let xx = x; xx < x + w; xx += 5) ctx.fillRect(xx, y - 4, 3, 4);
  }
}

function drawBldShape(ctx, type, L, px, py, pw, ph, t, b) {
  const tier = tierOf(L), wallC = WALL_C[tier], roofC = ROOF_C[tier], trim = tier >= 3 ? GOLD : null;
  shadow(ctx, px + pw / 2 + 5, py + ph - 3, pw * 0.56, ph * 0.17);
  switch (type) {
    case 'casa': {
      const wx = px + 5, ww = pw - 10, wy = py + ph * 0.44, wh = ph * 0.56 - 4;
      if (tier >= 1) chimney(ctx, px + pw * 0.64, py - 9 - tier * 3, 8, 22 + tier * 3);
      wallFace(ctx, wx, wy, ww, wh, tier, wallC);
      doorFancy(ctx, px + pw / 2 - 5, py + ph - 20, 10, 16);
      windowFancy(ctx, wx + 6, wy + 6, 8, tier);
      windowFancy(ctx, wx + ww - 14, wy + 6, 8, tier);
      hipRoof(ctx, px + 3, py - ph * 0.1 - tier * 2, pw - 6, ph * 0.54 + tier * 2, roofC, trim);
      if (tier >= 1) barrel(ctx, px + 1, py + ph - 3);
      if (tier >= 2) { shrub(ctx, px + pw - 4, py + ph - 2, 4.5); }
      if (tier >= 3) lantern(ctx, px + pw / 2 + 9, py + ph - 3, t);
      break;
    }
    case 'centro': {
      if (tier === 0) {
        const wx = px + 12, ww = pw - 24, wy = py + ph * 0.38, wh = ph * 0.62 - 5;
        wallFace(ctx, wx, wy, ww, wh, 0, '#c08a52');
        doorFancy(ctx, px + pw / 2 - 8, py + ph - 27, 16, 22);
        windowFancy(ctx, wx + 6, wy + 9, 9, 0); windowFancy(ctx, wx + ww - 15, wy + 9, 9, 0);
        hipRoof(ctx, px + 8, py - ph * 0.04, pw - 16, ph * 0.48, '#8f5634', null);
        ctx.fillStyle = '#9a6b3d';
        for (const sx of [px, px + pw - 12]) for (let i = sx; i < sx + 12; i += 4) {
          ctx.beginPath(); ctx.moveTo(i, py + ph - 2); ctx.lineTo(i, py + ph * 0.5); ctx.lineTo(i + 2, py + ph * 0.45); ctx.lineTo(i + 4, py + ph * 0.5); ctx.lineTo(i + 4, py + ph - 2); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.6; ctx.stroke();
        }
        flag(ctx, px + pw / 2, py - ph * 0.04 + 4, t, '#e75480', 22);
        barrel(ctx, px + 14, py + ph - 2);
      } else {
        const wx = px + 14, ww = pw - 28, wy = py + ph * 0.32, wh = ph * 0.68 - 5;
        wallFace(ctx, wx, wy, ww, wh, Math.max(1, tier), tier >= 2 ? '#efe4cc' : '#ddd2bb');
        doorFancy(ctx, px + pw / 2 - 8, py + ph - 29, 16, 24, '#6a3a1e');
        windowFancy(ctx, wx + 5, wy + 8, 9, tier); windowFancy(ctx, wx + ww - 14, wy + 8, 9, tier);
        if (tier >= 2) { ctx.fillStyle = '#e75480'; ctx.fillRect(px + pw / 2 - 4, wy + 3, 8, 12); ctx.fillStyle = '#fff'; heartPath(ctx, px + pw / 2, wy + 5, 6); ctx.fill(); }
        hipRoof(ctx, px + 10, py - ph * 0.12 - tier * 4, pw - 20, ph * 0.46 + tier * 4, roofC, trim);
        if (tier >= 2) { // relógio
          const cx = px + pw / 2, cy = py - ph * 0.12 - tier * 4 + ph * 0.18;
          ctx.fillStyle = '#f7eedb'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
          ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1; ctx.stroke();
          const hr = new Date().getHours() % 12, mi = new Date().getMinutes();
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hr / 6 * Math.PI) * 2.8, cy - Math.cos(hr / 6 * Math.PI) * 2.8);
          ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(mi / 30 * Math.PI) * 4, cy - Math.cos(mi / 30 * Math.PI) * 4); ctx.stroke();
        }
        const th = ph * 0.78 + tier * 4, tw = 15 + tier;
        tower(ctx, px + 1, py + ph - 4 - th, tw, th, roofC, tier, t, tier >= 2 ? '#e75480' : null);
        tower(ctx, px + pw - 1 - tw, py + ph - 4 - th, tw, th, roofC, tier, t, tier >= 2 ? '#e75480' : null);
        if (tier < 2) flag(ctx, px + pw / 2, py - ph * 0.12 - tier * 4 + 4, t, '#e75480', 22 + tier * 3);
        else flag(ctx, px + pw / 2, py - ph * 0.12 - tier * 4 + 4, t, tier >= 3 ? GOLD : '#e75480', 18);
        ctx.fillStyle = '#b8b0a2'; ctx.fillRect(px + pw / 2 - 12, py + ph - 4, 24, 3);
        if (tier >= 2) { lantern(ctx, px + pw / 2 - 14, py + ph - 3, t); lantern(ctx, px + pw / 2 + 11, py + ph - 3, t); }
      }
      break;
    }
    case 'fazenda': {
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(px + 3, py + 3, pw - 6, ph - 6);
      const rows = Math.floor((ph - 10) / 9);
      for (let r = 0; r < rows; r++) {
        const ry = py + 8 + r * 9;
        ctx.fillStyle = '#6e4520'; ctx.fillRect(px + 5, ry + 3, pw - 10, 2.5);
        ctx.fillStyle = '#9c6a38'; ctx.fillRect(px + 5, ry + 1, pw - 10, 1);
        const g = ((Math.sin(t * 0.25 + r * 1.3 + px) + 1) / 2) * (seasonOf() === 'inverno' ? 0.35 : 1);
        for (let cx = px + 8; cx < px + pw - 6; cx += 6) {
          const hgt = 3 + g * 5, sw = Math.sin(t * 2 + cx * 0.3) * 0.8;
          ctx.strokeStyle = g > 0.7 ? '#d9b44a' : '#5cae45'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(cx, ry + 3); ctx.lineTo(cx + sw, ry + 3 - hgt); ctx.moveTo(cx, ry + 2); ctx.lineTo(cx - 2 + sw, ry - hgt * 0.5); ctx.stroke();
          if (g > 0.7) { ctx.fillStyle = '#f0d270'; ctx.beginPath(); ctx.ellipse(cx + sw, ry + 2 - hgt, 1.5, 2.5, 0, 0, 7); ctx.fill(); }
        }
      }
      if (seasonOf() === 'inverno') {
        ctx.fillStyle = 'rgba(245, 250, 255, .72)';
        for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(px + 10 + hash2(i, px, 5) * (pw - 20), py + 10 + hash2(py, i, 6) * (ph - 20), 9, 4, 0, 0, 7); ctx.fill(); }
      }
      fence(ctx, px + 2, py + 1, pw - 4, ph - 3, 12);
      if (tier >= 1) {
        const sx = px + pw - 16, sy = py + 14;
        ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx, sy + 14); ctx.lineTo(sx, sy - 4); ctx.moveTo(sx - 7, sy + 2 + Math.sin(t * 2)); ctx.lineTo(sx + 7, sy + 2 - Math.sin(t * 2)); ctx.stroke();
        ctx.fillStyle = '#e3c16f'; ctx.beginPath(); ctx.arc(sx, sy - 6, 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(sx, sy - 9, 6, 1.5, 0, 0, 7); ctx.fill(); ctx.fillRect(sx - 3, sy - 13, 6, 4);
        ctx.fillStyle = '#b5463c'; ctx.fillRect(sx - 4, sy - 1, 8, 7);
      }
      if (tier >= 2) { barrel(ctx, px + 4, py + ph - 3); sack(ctx, px + 12, py + ph - 3); }
      break;
    }
    case 'serraria': {
      ctx.fillStyle = '#a8794b'; ctx.fillRect(px + 2, py + ph * 0.3, pw - 4, ph * 0.7 - 2);
      ctx.strokeStyle = 'rgba(80,50,20,.35)'; ctx.lineWidth = 1;
      for (let i = py + ph * 0.3 + 5; i < py + ph; i += 5) { ctx.beginPath(); ctx.moveTo(px + 2, i); ctx.lineTo(px + pw - 2, i); ctx.stroke(); }
      ctx.fillStyle = '#5a3a22';
      for (const x of [px + 5, px + pw - 8]) ctx.fillRect(x, py + ph * 0.2, 3, ph * 0.55);
      ctx.fillStyle = '#e8d6a8'; ctx.beginPath(); ctx.ellipse(px + pw - 12, py + ph - 5, 6, 2.5, 0, 0, 7); ctx.fill();
      hipRoof(ctx, px + 1, py - 4, pw - 2, ph * 0.36, tier >= 2 ? '#7d4a30' : '#6e5a3e', trim);
      const n = 3 + Math.min(tier, 3) * 1;
      for (let i = 0; i < n; i++) {
        const row = i < 3 ? 0 : 1, col = row ? i - 3 : i;
        const lx = px + 9 + col * 8 + row * 4, ly = py + ph - 7 - row * 7;
        ctx.fillStyle = '#7a4a26'; ctx.beginPath(); ctx.arc(lx, ly, 4.3, 0, 7); ctx.fill();
        ctx.fillStyle = '#e0b47a'; ctx.beginPath(); ctx.arc(lx, ly, 3, 0, 7); ctx.fill();
        ctx.strokeStyle = '#b8864a'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(lx, ly, 1.6, 0, 7); ctx.stroke();
      }
      const sx = px + pw - 14, sy = py + ph - 17, a = t * (3 + tier);
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(sx - 9, sy + 6, 18, 3);
      ctx.fillStyle = '#d3d8df'; ctx.beginPath(); ctx.arc(sx, sy, 7, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7a808a'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(sx + Math.cos(a + i * 0.785) * 4, sy + Math.sin(a + i * 0.785) * 4); ctx.lineTo(sx + Math.cos(a + i * 0.785 + 0.2) * 7.5, sy + Math.sin(a + i * 0.785 + 0.2) * 7.5); ctx.stroke(); }
      ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, 7); ctx.fill();
      if (tier >= 2) lantern(ctx, px + 4, py + ph - 2, t);
      break;
    }
    case 'moinho': {
      const top = py - ph * 0.02, bot = py + ph - 3;
      const g = ctx.createLinearGradient(px + 12, 0, px + pw - 12, 0);
      const base = tier ? '#efe6d4' : '#d9c3a0';
      g.addColorStop(0, shade(base, 0.82)); g.addColorStop(0.5, shade(base, 1.06)); g.addColorStop(1, shade(base, 0.8));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(px + 10, bot); ctx.lineTo(px + pw - 10, bot); ctx.lineTo(px + pw - 17, top); ctx.lineTo(px + 17, top); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 0.8;
      for (let yy = top + 6; yy < bot; yy += 6) { ctx.beginPath(); ctx.moveTo(px + 10, yy); ctx.lineTo(px + pw - 10, yy); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px + 10, bot); ctx.lineTo(px + pw - 10, bot); ctx.lineTo(px + pw - 17, top); ctx.lineTo(px + 17, top); ctx.closePath(); ctx.stroke();
      if (tier >= 1) bricks(ctx, px + 10, bot - 7, pw - 20, 7, '#857f74', '#aaa395', 5, 2);
      doorFancy(ctx, px + pw / 2 - 4, py + ph - 16, 8, 12);
      windowFancy(ctx, px + pw / 2 - 3, top + 10, 6, Math.min(tier, 1));
      cone(ctx, px + 13, top + 3, pw - 26, 16, ROOF_C[tier]);
      const hx = px + pw / 2, hy = top + 5, a = t * (0.9 + tier * 0.25), len = pw * 0.56;
      for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(a + i * Math.PI / 2);
        ctx.fillStyle = '#5a3a22'; ctx.fillRect(-1, 0, 2, len);
        ctx.fillStyle = tier >= 2 ? 'rgba(255,240,245,.95)' : 'rgba(250,245,230,.92)'; ctx.fillRect(1.5, len * 0.22, 7, len * 0.76);
        ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 0.6;
        for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(1.5, len * 0.22 + k * len * 0.19); ctx.lineTo(8.5, len * 0.22 + k * len * 0.19); ctx.stroke(); }
        ctx.strokeRect(1.5, len * 0.22, 7, len * 0.76);
        ctx.restore();
      }
      ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(hx, hy, 3, 0, 7); ctx.fill();
      sack(ctx, px + 2, py + ph - 2); sack(ctx, px + pw - 10, py + ph - 2);
      if (tier >= 2) sack(ctx, px + 7, py + ph - 1);
      break;
    }
    case 'mina': {
      const g = ctx.createLinearGradient(0, py, 0, py + ph);
      g.addColorStop(0, '#a9a59d'); g.addColorStop(1, '#7c7870');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(px + 1, py + ph - 3); ctx.quadraticCurveTo(px + 2, py + ph * 0.25, px + pw * 0.35, py + ph * 0.12);
      ctx.quadraticCurveTo(px + pw * 0.7, py - ph * 0.05, px + pw - 2, py + ph * 0.4); ctx.lineTo(px + pw - 1, py + ph - 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(px + pw * 0.4, py + ph * 0.25, 10, 4, -0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#5f5b54'; ctx.beginPath(); ctx.arc(px + pw * 0.8, py + ph * 0.55, 4, 0, 7); ctx.arc(px + pw * 0.2, py + ph * 0.5, 3, 0, 7); ctx.fill();
      const ex = px + pw * 0.3, ew = pw * 0.36, ey = py + ph * 0.42;
      ctx.fillStyle = '#1e1a16'; ctx.beginPath(); ctx.moveTo(ex, py + ph - 3); ctx.lineTo(ex, ey + 6); ctx.quadraticCurveTo(ex + ew / 2, ey - 4, ex + ew, ey + 6); ctx.lineTo(ex + ew, py + ph - 3); ctx.fill();
      ctx.fillStyle = '#7a5230'; ctx.fillRect(ex - 3, ey + 2, 3, py + ph - ey - 5); ctx.fillRect(ex + ew, ey + 2, 3, py + ph - ey - 5); ctx.fillRect(ex - 4, ey, ew + 8, 3.5);
      ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(ex + 4, py + ph - 3); ctx.lineTo(ex + 1, py + ph + 4); ctx.moveTo(ex + ew - 4, py + ph - 3); ctx.lineTo(ex + ew - 1, py + ph + 4); ctx.stroke();
      const cx = px + pw * 0.62, cy = py + ph - 9;
      ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 16, cy); ctx.lineTo(cx + 14, cy + 7); ctx.lineTo(cx + 2, cy + 7); ctx.fill();
      ctx.fillStyle = tier >= 2 ? '#ffd84a' : '#9a9a9a'; ctx.beginPath(); ctx.arc(cx + 5, cy, 3, 0, 7); ctx.arc(cx + 10, cy - 1, 3.2, 0, 7); ctx.fill();
      if (tier >= 1) { ctx.fillStyle = '#d07a44'; ctx.beginPath(); ctx.arc(cx + 13, cy + 0.5, 2.2, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(cx + 4, cy + 8, 2.3, 0, 7); ctx.arc(cx + 12, cy + 8, 2.3, 0, 7); ctx.fill();
      lantern(ctx, ex - 6, py + ph - 3, t);
      if (tier >= 2) { ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + pw - 6, py + ph - 3); ctx.lineTo(px + pw - 6, py + 6); ctx.lineTo(px + pw - 18, py + 6); ctx.stroke(); ctx.strokeStyle = '#999'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(px + pw - 18, py + 6); ctx.lineTo(px + pw - 18, py + 16 + Math.sin(t) * 3); ctx.stroke(); }
      break;
    }
    case 'armazem': {
      const wx = px + 3, ww = pw - 6, wy = py + ph * 0.36, wh = ph * 0.64 - 4, wc = tier >= 2 ? '#a8382f' : '#b8443a';
      ctx.fillStyle = wc; ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
      for (let x = wx + 4; x < wx + ww; x += 4) { ctx.beginPath(); ctx.moveTo(x, wy); ctx.lineTo(x, wy + wh); ctx.stroke(); }
      ctx.strokeStyle = '#f2e6c9'; ctx.lineWidth = 2; ctx.strokeRect(wx + 1, wy + 1, ww - 2, wh - 2);
      const dx = px + pw / 2 - 10, dy = py + ph - 26;
      ctx.fillStyle = '#6a2a20'; ctx.fillRect(dx, dy, 20, 22);
      ctx.strokeStyle = '#f2e6c9'; ctx.lineWidth = 1.6; ctx.strokeRect(dx, dy, 20, 22);
      ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + 10, dy + 22); ctx.lineTo(dx + 20, dy); ctx.moveTo(dx, dy + 22); ctx.lineTo(dx + 10, dy); ctx.lineTo(dx + 20, dy + 22); ctx.moveTo(dx + 10, dy); ctx.lineTo(dx + 10, dy + 22); ctx.stroke();
      hipRoof(ctx, px, py - ph * 0.1, pw, ph * 0.5, tier >= 3 ? '#3f5a7a' : '#5d6152', trim);
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(px + pw / 2 - 5, py + ph * 0.06, 10, 8);
      ctx.fillStyle = '#e3c16f'; ctx.fillRect(px + pw / 2 - 4, py + ph * 0.06 + 4, 8, 4);
      crate(ctx, px + 1, py + ph - 2); if (tier >= 1) crate(ctx, px + pw - 10, py + ph - 2);
      if (tier >= 2) { crate(ctx, px + 2, py + ph - 10, 7); hay(ctx, px + pw - 13, py + ph - 10); }
      if (tier >= 3) lantern(ctx, dx - 4, py + ph - 3, t);
      break;
    }
    case 'curral': {
      ctx.fillStyle = '#9fd789'; ctx.fillRect(px + 3, py + 3, pw - 6, ph - 6);
      ctx.fillStyle = '#8cc877';
      for (let i = 0; i < 10; i++) ctx.fillRect(px + 6 + hash2(i, px, 1) * (pw - 14), py + 8 + hash2(py, i, 2) * (ph - 14), 3, 1.5);
      ctx.fillStyle = '#c9a56d'; ctx.fillRect(px + 4, py + 6, 22, 14);
      ctx.fillStyle = '#5a3a22'; rr(ctx, px + 10, py + 11, 9, 9, 3); ctx.fill();
      hipRoof(ctx, px + 2, py - 4, 26, 12, '#9b5a33', null);
      hay(ctx, px + 30, py + 16);
      ctx.fillStyle = '#7ab8e0'; ctx.fillRect(px + pw - 22, py + ph - 14, 16, 6);
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 1.5; ctx.strokeRect(px + pw - 22, py + ph - 14, 16, 6);
      fence(ctx, px + 2, py + 1, pw - 4, ph - 3, 10);
      break;
    }
    case 'mercado': {
      const stalls = 2 + Math.min(tier, 2), sw = (pw - 4) / stalls;
      const cols = [['#e05a4f', '#fff6e8'], ['#3d8fd6', '#fff6e8'], ['#f0b429', '#fff6e8'], ['#6fb85c', '#fff6e8']];
      for (let i = 0; i < stalls; i++) {
        const sx = px + 2 + i * sw;
        ctx.fillStyle = '#5a3a22'; ctx.fillRect(sx + 2, py + ph * 0.18, 2, ph * 0.5); ctx.fillRect(sx + sw - 4, py + ph * 0.18, 2, ph * 0.5);
        const cg = ctx.createLinearGradient(0, py + ph * 0.52, 0, py + ph - 3);
        cg.addColorStop(0, '#b07a48'); cg.addColorStop(1, '#8a5a30');
        ctx.fillStyle = cg; ctx.fillRect(sx + 1, py + ph * 0.55, sw - 2, ph * 0.45 - 3);
        ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1;
        for (let x = sx + 4; x < sx + sw - 1; x += 4) { ctx.beginPath(); ctx.moveTo(x, py + ph * 0.6); ctx.lineTo(x, py + ph - 3); ctx.stroke(); }
        for (let k = 0; k < 3; k++) {
          const bx = sx + 4 + k * (sw - 8) / 3, by = py + ph * 0.55;
          ctx.fillStyle = '#c8964f'; ctx.beginPath(); ctx.ellipse(bx + 2.5, by, 4, 2, 0, 0, 7); ctx.fill();
          ctx.fillStyle = ['#e8463c', '#f2a93b', '#6fb85c', '#b28cff', '#ffd84a'][(i * 3 + k) % 5];
          ctx.beginPath(); ctx.arc(bx + 1.5, by - 1.5, 1.8, 0, 7); ctx.arc(bx + 3.5, by - 2, 1.8, 0, 7); ctx.fill();
        }
        const stripes = 4, stw = (sw - 1) / stripes, ay = py + ph * 0.06, ah = ph * 0.22;
        for (let k = 0; k < stripes; k++) { ctx.fillStyle = cols[i % 4][k % 2]; ctx.fillRect(sx + 0.5 + k * stw, ay, stw, ah); }
        for (let k = 0; k < stripes; k++) { ctx.fillStyle = cols[i % 4][k % 2]; ctx.beginPath(); ctx.arc(sx + 0.5 + k * stw + stw / 2, ay + ah, stw / 2, 0, Math.PI); ctx.fill(); }
        ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(sx + 0.5, ay + ah * 0.6, sw - 1, ah * 0.4);
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.strokeRect(sx + 0.5, ay, sw - 1, ah);
      }
      if (tier >= 1) { barrel(ctx, px + 1, py + ph); crate(ctx, px + pw - 9, py + ph, 7); }
      if (tier >= 3) lantern(ctx, px + pw / 2, py + ph - 1, t);
      break;
    }
    case 'ferraria': {
      chimney(ctx, px + pw * 0.66, py - ph * 0.36, 10, ph * 0.5);
      const wx = px + 3, ww = pw - 6, wy = py + ph * 0.4, wh = ph * 0.6 - 4;
      bricks(ctx, wx, wy, ww, wh, '#6e6e72', '#8e8e93', 6, 3.5);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);
      const glow = 0.6 + 0.4 * Math.sin(t * 7) * Math.sin(t * 3.1);
      ctx.fillStyle = '#2a1a10'; rr(ctx, px + 7, py + ph - 21, 16, 18, 6); ctx.fill();
      const fg = ctx.createRadialGradient(px + 15, py + ph - 8, 1, px + 15, py + ph - 8, 10);
      fg.addColorStop(0, `rgba(255,240,150,${0.9 * glow + 0.1})`); fg.addColorStop(0.5, `rgba(255,140,40,${0.8 * glow})`); fg.addColorStop(1, 'rgba(120,30,10,0)');
      ctx.fillStyle = fg; rr(ctx, px + 8, py + ph - 20, 14, 17, 5); ctx.fill();
      if (nightAlpha() > 0.05) lights.push({ x: px + 15, y: py + ph - 10, r: 30 });
      hipRoof(ctx, px, py - ph * 0.06, pw, ph * 0.46, '#4a4d55', trim);
      ctx.fillStyle = '#2f2f33'; ctx.fillRect(px + pw - 20, py + ph - 9, 13, 3.5); ctx.fillRect(px + pw - 17, py + ph - 6, 7, 4);
      ctx.beginPath(); ctx.moveTo(px + pw - 7, py + ph - 9); ctx.lineTo(px + pw - 4, py + ph - 8); ctx.lineTo(px + pw - 7, py + ph - 6); ctx.fill();
      if (tier >= 1) barrel(ctx, px + pw - 7, py + ph - 1);
      break;
    }
    case 'jardim': {
      ctx.fillStyle = '#3f8a3a'; rr(ctx, px + 2, py + 4, pw - 4, ph - 6, 8); ctx.fill();
      ctx.fillStyle = '#6dbb58'; rr(ctx, px + 5, py + 7, pw - 10, ph - 12, 6); ctx.fill();
      ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); ctx.arc(px + pw / 2, py + ph - 6, 2.5, 0, 7); ctx.arc(px + pw / 2 - 1, py + ph / 2 + 2, 2.2, 0, 7); ctx.fill();
      for (let i = 0; i < 8 + tier * 2; i++) {
        const fx = px + 7 + hash2(i, L, px) * (pw - 14), fy = py + 9 + hash2(L, i, py) * (ph - 18), bob = Math.sin(t * 2 + i) * 0.6;
        ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx, fy + bob); ctx.lineTo(fx, fy + 4); ctx.stroke();
        ctx.fillStyle = FLOWERS[i % FLOWERS.length];
        for (let p = 0; p < 5; p++) { ctx.beginPath(); ctx.arc(fx + Math.cos(p * 1.26) * 1.6, fy + bob + Math.sin(p * 1.26) * 1.6, 1.2, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(fx, fy + bob, 0.9, 0, 7); ctx.fill();
      }
      if (tier >= 1) { ctx.fillStyle = '#8a5a30'; ctx.fillRect(px + 4, py + 2, 12, 3); ctx.fillRect(px + 5, py + 5, 1.5, 3); ctx.fillRect(px + 13, py + 5, 1.5, 3); }
      break;
    }
    case 'poco': {
      const cx = px + pw / 2, cy = py + ph * 0.66;
      ctx.fillStyle = '#7f7a72'; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 12, 8.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#a7a196';
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 10, cy + 1 + Math.sin(a) * 6.5, 3, 2.2, a, 0, 7); ctx.fill(); }
      const wg = ctx.createRadialGradient(cx, cy, 1, cx, cy, 8); wg.addColorStop(0, '#7cc8ef'); wg.addColorStop(1, '#2f7fb8');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(cx, cy, 7, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(cx - 3 + Math.sin(t * 2) * 2, cy - 1, 3, 1);
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(cx - 11, cy - 20, 2.5, 18); ctx.fillRect(cx + 8.5, cy - 20, 2.5, 18);
      ctx.fillRect(cx - 10, cy - 15, 20, 2);
      ctx.strokeStyle = '#c9b78a'; ctx.lineWidth = 0.8; const sw = Math.sin(t * 1.5) * 1.2;
      ctx.beginPath(); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx + sw, cy - 7); ctx.stroke();
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(cx - 2 + sw, cy - 7, 4, 4);
      hipRoof(ctx, cx - 13, cy - 29, 26, 11, ROOF_C[tier], trim);
      break;
    }
    case 'torre': {
      const tw = pw * 0.56, tx = px + (pw - tw) / 2, th = ph * 1.55 + tier * 6, ty = py + ph - 4 - th;
      bricks(ctx, px + 4, py + ph - 12, pw - 8, 9, '#857f74', '#aaa395', 6, 3);
      tower(ctx, tx, ty, tw, th - 8, ROOF_C[tier], tier, t, tier >= 1 ? (tier >= 3 ? GOLD : '#e75480') : null);
      if (tier === 0) flag(ctx, tx + tw / 2, ty - 4, t, '#e75480', 14);
      doorFancy(ctx, tx + tw / 2 - 5, py + ph - 18, 10, 14, '#5a3a22');
      windowFancy(ctx, tx + tw / 2 - 3, ty + th * 0.55, 6, 1);
      if (tier >= 2) { lantern(ctx, px + 2, py + ph - 2, t); lantern(ctx, px + pw - 6, py + ph - 2, t); }
      break;
    }
    case 'estatua': {
      const cx = px + pw / 2;
      bricks(ctx, px + pw * 0.18, py + ph * 0.84, pw * 0.64, ph * 0.13, '#7f7a72', '#9f998e', 7, 3);
      ctx.fillStyle = '#b3ada2'; ctx.fillRect(px + pw * 0.26, py + ph * 0.55, pw * 0.48, ph * 0.3);
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.strokeRect(px + pw * 0.26 + 0.5, py + ph * 0.55 + 0.5, pw * 0.48 - 1, ph * 0.3 - 1);
      const col = tier >= 1 ? GOLD : '#c8c4bc', dk = tier >= 1 ? '#b88a00' : '#a19c93';
      for (const [dx, h2] of [[-6, 0], [6, 3]]) {
        ctx.fillStyle = col; rr(ctx, cx + dx - 4, py + ph * 0.22 + h2, 8, ph * 0.33 - h2, 3); ctx.fill();
        ctx.fillStyle = dk; ctx.fillRect(cx + dx - 4, py + ph * 0.22 + h2 + 2, 2, ph * 0.3 - h2);
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + dx, py + ph * 0.15 + h2, 5, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 3, py + ph * 0.35); ctx.lineTo(cx + 3, py + ph * 0.37); ctx.stroke();
      ctx.fillStyle = '#e75480'; heartPath(ctx, cx, py + ph * 0.6, 6); ctx.fill();
      if (tier >= 1) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2); ctx.fillStyle = '#fff'; ctx.fillRect(cx - 8, py + ph * 0.25, 1.5, 7); ctx.fillRect(cx + 4, py + ph * 0.28, 1.5, 6); ctx.globalAlpha = 1; }
      if (tier >= 2) { shrub(ctx, px + 6, py + ph - 2, 4); shrub(ctx, px + pw - 6, py + ph - 2, 4); }
      break;
    }
    case 'coreto': {
      const cx = px + pw / 2, cy = py + ph * 0.7;
      if (L >= 2) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.fillStyle = FLOWERS[i % FLOWERS.length]; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 27, cy + Math.sin(a) * 12, 2, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#9a6b3d'; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 25, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#d9a86a'; ctx.beginPath(); ctx.ellipse(cx, cy, 25, 10, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(90,55,25,.4)'; ctx.lineWidth = 0.8;
      for (let i = -20; i <= 20; i += 5) { ctx.beginPath(); ctx.moveTo(cx + i, cy - 9); ctx.lineTo(cx + i, cy + 9); ctx.stroke(); }
      ctx.fillStyle = '#b8864a'; ctx.fillRect(cx - 6, cy + 9, 12, 3);
      const roofY = py - ph * 0.12 - Math.min(L, 6) * 1.5;
      ctx.fillStyle = '#fff6f0';
      for (let i = 0; i < 6; i++) { const a = Math.PI * (0.1 + i * 0.16); const x = cx - Math.cos(a) * 21; ctx.fillRect(x - 1.2, roofY + 14, 2.4, cy - roofY - 14 + Math.sin(a) * 5); }
      ctx.strokeStyle = '#fff6f0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx, cy - 6, 22, 8, 0, 0.05, Math.PI - 0.05); ctx.stroke();
      const rc = L >= 5 ? '#d94f86' : '#e98bb0';
      cone(ctx, cx - 28, roofY + 16, 56, 26, rc);
      ctx.fillStyle = rc;
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx - 28 + 3.1 + i * 6.2, roofY + 17, 3.1, 0, Math.PI); ctx.fill(); }
      for (let i = 0; i < 10; i++) {
        const lx = cx - 26 + i * 5.8, ly = roofY + 21 + Math.sin(i * 0.7) * 1.5, on = Math.sin(t * 3 + i * 1.7) > -0.3;
        ctx.fillStyle = on ? ['#ffd84a', '#ff8fb1', '#7cc8ef', '#a6f08a'][i % 4] : '#8a7a6a';
        ctx.beginPath(); ctx.arc(lx, ly, 1.4, 0, 7); ctx.fill();
        if (on && nightAlpha() > 0.1 && i % 2 === 0) lights.push({ x: lx, y: ly, r: 10 });
      }
      const hb = Math.sin(t * 2.5) * 1.5;
      ctx.fillStyle = L >= 5 ? GOLD : '#e8463c'; heartPath(ctx, cx, roofY - 20 + hb, 10); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
      if (L >= 3) { lantern(ctx, px + 1, py + ph - 1, t); lantern(ctx, px + pw - 5, py + ph - 1, t); }
      break;
    }
  }
}

// ---------- extras: visitantes, baús, gatos, enfeites de evento ----------
function drawVisitor(ctx, v, t) {
  const V = VISITORS[v.kind], px = v.x * TS, py = v.y * TS;
  if (v.kind === 'gato') drawCat(ctx, { ...v, color: v.color, nap: false }, t);
  else if (v.kind === 'fada') {
    const fy = py - 12 + Math.sin(t * 3 + v.id) * 3, flap = Math.abs(Math.sin(t * 18)) * 4;
    shadow(ctx, px, py, 4, 1.5, 0.15);
    ctx.fillStyle = 'rgba(200, 240, 255, .7)';
    ctx.beginPath(); ctx.ellipse(px - 4, fy - 3, 2 + flap * 0.5, 5, -0.5, 0, 7); ctx.ellipse(px + 4, fy - 3, 2 + flap * 0.5, 5, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff8fb1'; rr(ctx, px - 2.5, fy - 4, 5, 6, 2); ctx.fill();
    ctx.fillStyle = '#ffdbac'; ctx.beginPath(); ctx.arc(px, fy - 6.5, 2.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(px, fy - 7.5, 2.6, Math.PI, 0); ctx.fill();
    const g = ctx.createRadialGradient(px, fy - 4, 0, px, fy - 4, 12); g.addColorStop(0, 'rgba(255,230,250,.5)'); g.addColorStop(1, 'rgba(255,230,250,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, fy - 4, 12, 0, 7); ctx.fill();
  } else {
    drawVillager(ctx, { ...v, i: v.id, act: null, carry: 0, skin: '#e0ac69', hair: '#3b2314', girl: v.kind === 'bardo' ? false : v.id % 2 === 0, shirt: V.shirt, hatC: V.hat }, t);
    if (v.kind === 'mercador') { ctx.fillStyle = '#8a5a30'; rr(ctx, px - 8 * v.dir - 3, py - 12, 6, 7, 1.5); ctx.fill(); }
    if (v.kind === 'bardo') { ctx.fillStyle = '#b07a3a'; ctx.beginPath(); ctx.ellipse(px + v.dir * 5, py - 9, 3, 2, 0.6, 0, 7); ctx.fill(); }
  }
  if (!v.done && !v.leaving) {
    const by = py - 30 - Math.abs(Math.sin(t * 3)) * 3;
    uiLayer(ctx, ctx => {
      if (GFX === 'pixel') { ctx.fillStyle = '#181425'; ctx.fillRect(px - 9, by - 9, 18, 18); ctx.fillStyle = '#fff'; ctx.fillRect(px - 7.5, by - 7.5, 15, 15); }
      else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, by, 7.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#f1c04b'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(V.e, px, by + 0.5); ctx.textBaseline = 'alphabetic';
    });
  }
}
function drawCat(ctx, k, t) {
  const px = k.x * TS, py = k.y * TS, d = k.dir || 1, bob = k.moving ? Math.abs(Math.sin(k.phase)) * 1 : 0;
  shadow(ctx, px, py, 5, 1.8);
  ctx.fillStyle = k.color;
  if (k.nap) {
    ctx.beginPath(); ctx.ellipse(px, py - 3, 5.5, 3.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 4, py - 4, 2.8, 0, 7); ctx.fill();
    ctx.strokeStyle = k.color; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(px - 2, py - 2, 4.5, 0.5, 2.6); ctx.stroke();
    ctx.fillStyle = '#6a8ad0'; ctx.font = '7px system-ui'; ctx.textAlign = 'center'; ctx.fillText('z', px + 7, py - 9 - Math.sin(t * 2) * 2);
    return;
  }
  ctx.beginPath(); ctx.ellipse(px, py - 4 - bob, 5, 3, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(px + d * 5, py - 7 - bob, 3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(px + d * 3, py - 9 - bob); ctx.lineTo(px + d * 3.8, py - 12 - bob); ctx.lineTo(px + d * 5.2, py - 9.5 - bob); ctx.moveTo(px + d * 5.5, py - 9.5 - bob); ctx.lineTo(px + d * 7, py - 12 - bob); ctx.lineTo(px + d * 7.5, py - 8.5 - bob); ctx.fill();
  ctx.strokeStyle = k.color; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(px - d * 5, py - 4 - bob); ctx.quadraticCurveTo(px - d * 9, py - 6, px - d * 7, py - 11 + Math.sin(t * 4) * 1.5); ctx.stroke();
  ctx.fillStyle = '#222'; ctx.fillRect(px + d * 6 - 0.5, py - 7.5 - bob, 1, 1);
  ctx.fillStyle = k.color; ctx.fillRect(px - 3, py - 2, 1.4, 2); ctx.fillRect(px + 2, py - 2, 1.4, 2);
}
function drawChest(ctx, c, t) {
  const px = c.x * TS, py = c.y * TS;
  shadow(ctx, px, py + 1, 8, 2.5);
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(px - 7, py - 8, 14, 9);
  ctx.fillStyle = '#a8723e'; ctx.beginPath(); ctx.moveTo(px - 7, py - 8); ctx.quadraticCurveTo(px, py - 15, px + 7, py - 8); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(px - 7, py - 8.5, 14, 1.5); ctx.fillRect(px - 5, py - 13, 1.5, 14); ctx.fillRect(px + 3.5, py - 13, 1.5, 14);
  ctx.fillRect(px - 1.5, py - 9, 3, 4);
  for (let i = 0; i < 3; i++) {
    const a = t * 2 + i * 2.1, sx = px + Math.cos(a) * 9, sy = py - 10 + Math.sin(a * 1.3) * 5, s = 1.5 + Math.sin(t * 5 + i) * 1;
    ctx.fillStyle = '#fff8c0'; ctx.fillRect(sx - s, sy - 0.4, s * 2, 0.8); ctx.fillRect(sx - 0.4, sy - s, 0.8, s * 2);
  }
}
function drawXmasTree(ctx, x, y, t) {
  const px = x * TS, py = y * TS;
  shadow(ctx, px + 2, py + 2, 14, 5);
  ctx.fillStyle = '#6b4526'; ctx.fillRect(px - 3, py - 6, 6, 8);
  const cols = ['#24683a', '#2f7c46', '#3a8f52'];
  for (let i = 0; i < 3; i++) {
    const w = 16 - i * 4, yb = py - 4 - i * 10;
    ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.moveTo(px - w, yb); ctx.lineTo(px + w, yb); ctx.lineTo(px, yb - 16); ctx.fill();
  }
  const bc = ['#e8463c', '#ffd84a', '#3d8fd6', '#ff8fb1'];
  for (let i = 0; i < 10; i++) {
    const bx = px + (hash2(i, 3, 9) - 0.5) * 22 * (1 - (i / 12)), by = py - 6 - i * 3.2;
    ctx.fillStyle = Math.sin(t * 3 + i) > 0 ? bc[i % 4] : '#fff6c0';
    ctx.beginPath(); ctx.arc(bx, by, 1.8, 0, 7); ctx.fill();
    if (nightAlpha() > 0.1 && i % 3 === 0) lights.push({ x: bx, y: by, r: 10 });
  }
  ctx.fillStyle = '#ffd84a';
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.5 : 6, a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(px + Math.cos(a) * r, py - 46 + Math.sin(a) * r); } ctx.fill();
  ctx.fillStyle = '#e8463c'; ctx.fillRect(px + 7, py - 4, 7, 6); ctx.fillStyle = '#3d8fd6'; ctx.fillRect(px - 15, py - 3, 6, 5);
  ctx.fillStyle = '#ffd84a'; ctx.fillRect(px + 10, py - 4, 1, 6); ctx.fillRect(px - 12.5, py - 3, 1, 5);
}
function drawBonfire(ctx, x, y, t) {
  const px = x * TS, py = y * TS;
  ctx.fillStyle = '#5a3a22'; ctx.save(); ctx.translate(px, py); ctx.rotate(0.5); ctx.fillRect(-9, -1.5, 18, 3); ctx.rotate(-1); ctx.fillRect(-9, -1.5, 18, 3); ctx.restore();
  for (let i = 0; i < 3; i++) {
    const h = 10 + Math.sin(t * 9 + i * 2) * 3, w = 5 - i;
    ctx.fillStyle = ['#e8463c', '#f2a93b', '#ffe08a'][i];
    ctx.beginPath(); ctx.moveTo(px - w, py); ctx.quadraticCurveTo(px - w, py - h * 0.6, px + Math.sin(t * 6) * 1.5, py - h); ctx.quadraticCurveTo(px + w, py - h * 0.6, px + w, py); ctx.fill();
  }
  if (nightAlpha() > 0.02) lights.push({ x: px, y: py - 5, r: 40 });
}
function drawFlagLine(ctx, x0, y0, x1, y1, t, kind) {
  const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 8);
  ctx.strokeStyle = 'rgba(80,60,40,.8)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 10, x1, y1); ctx.stroke();
  const cols = kind === 'love' ? ['#e75480', '#ff8fb1', '#ffffff'] : ['#e8463c', '#f2a93b', '#6fb85c', '#3d8fd6', '#b28cff'];
  for (let i = 1; i < n; i++) {
    const f = i / n, x = (1 - f) * (1 - f) * x0 + 2 * f * (1 - f) * ((x0 + x1) / 2) + f * f * x1;
    const y = (1 - f) * (1 - f) * y0 + 2 * f * (1 - f) * ((y0 + y1) / 2 + 10) + f * f * y1, sw = Math.sin(t * 3 + i) * 0.8;
    ctx.fillStyle = cols[i % cols.length];
    if (kind === 'love') { heartPath(ctx, x + sw, y, 5); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.lineTo(x + sw, y + 6); ctx.fill(); }
  }
}

function drawSite(ctx, b, t) {
  const { px, py, pw, ph } = bldBox(b);
  const p = clamp((now() - b.up.s) / (b.up.e - b.up.s), 0, 1);
  ctx.fillStyle = 'rgba(160, 120, 75, .55)'; ctx.fillRect(px + 1, py + 1, pw - 2, ph - 2);
  ctx.fillStyle = '#7a5230';
  for (const [x, y] of [[px + 2, py + 2], [px + pw - 5, py + 2], [px + 2, py + ph - 8], [px + pw - 5, py + ph - 8]]) ctx.fillRect(x, y, 3, 7);
  ctx.strokeStyle = 'rgba(240,230,200,.8)'; ctx.lineWidth = 1; ctx.strokeRect(px + 3.5, py + 3.5, pw - 7, ph - 7);
  if (p > 0.15) {
    const f = (p - 0.15) / 0.85, top = py - ph * (b.t === 'torre' ? 1.9 : b.t === 'centro' ? 1.0 : 0.9), bottom = py + ph;
    const clipTop = bottom - (bottom - top) * f;
    ctx.save();
    ctx.beginPath(); ctx.rect(px - 20, clipTop, pw + 40, bottom - clipTop + 10); ctx.clip();
    drawBldShape(ctx, b.t, 1, px, py, pw, ph, t, b);
    ctx.restore();
    scaffold(ctx, px, py, pw, ph, clipTop);
  }
  ctx.fillStyle = '#c8964f'; ctx.fillRect(px - 6, py + ph - 8, 10, 3); ctx.fillRect(px - 6, py + ph - 5, 10, 3);
  progressBar(ctx, px + pw / 2, py - ph * 0.3 - 6, Math.max(30, pw * 0.7), p);
}
function scaffold(ctx, px, py, pw, ph, top) {
  ctx.strokeStyle = 'rgba(120, 80, 40, .9)'; ctx.lineWidth = 1.5;
  const t0 = Math.max(top - 4, py - ph * 0.8);
  for (const x of [px + 3, px + pw / 2, px + pw - 3]) { ctx.beginPath(); ctx.moveTo(x, py + ph); ctx.lineTo(x, t0); ctx.stroke(); }
  for (let y = py + ph - 10; y > t0; y -= 12) { ctx.beginPath(); ctx.moveTo(px + 1, y); ctx.lineTo(px + pw - 1, y); ctx.stroke(); }
}
function drawUpgradeOverlay(ctx, b, t) {
  const { px, py, pw, ph } = bldBox(b);
  const p = clamp((now() - b.up.s) / (b.up.e - b.up.s), 0, 1);
  ctx.globalAlpha = 0.85;
  scaffold(ctx, px - 3, py, pw + 6, ph, py - ph * 0.1 - (1 - p) * ph * 0.3);
  ctx.globalAlpha = 1;
  progressBar(ctx, px + pw / 2, py - ph * 0.3 - 6, Math.max(30, pw * 0.7), p);
}
function progressBar(ctx, cx, y, w, p) {
  ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(ctx, cx - w / 2 - 1, y - 1, w + 2, 7, 3); ctx.fill();
  ctx.fillStyle = '#f1c04b'; rr(ctx, cx - w / 2, y, Math.max(3, w * p), 5, 2.5); ctx.fill();
}

function drawGhost(ctx, t) {
  const D = BUILDINGS[ghost.t], px = ghost.x * TS, py = ghost.y * TS, pw = D.w * TS, ph = D.h * TS;
  ctx.fillStyle = ghost.ok ? 'rgba(120, 255, 120, .35)' : 'rgba(255, 90, 90, .4)';
  ctx.fillRect(px, py, pw, ph);
  ctx.globalAlpha = 0.7;
  drawBldShape(ctx, ghost.t, ghost.moveId ? (bldById(ghost.moveId)?.l || 1) : 1, px, py, pw, ph, t, null);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = ghost.ok ? '#3fd13f' : '#ff4d4d'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
  ctx.strokeRect(px, py, pw, ph); ctx.setLineDash([]);
}

// ---------- pessoas e bichos ----------
const CARRY_COL = { comida: '#e0384f', madeira: '#8a5a30', pedra: '#a7a49e', ferro: '#5b616b', ouro: '#ffd84a' };
function drawVillager(ctx, v, t) {
  const px = v.x * TS, py = v.y * TS;
  const bob = v.moving ? Math.abs(Math.sin(v.phase)) * 2 : (v.act ? Math.abs(Math.sin(t * 6)) * 0.8 : 0);
  shadow(ctx, px, py, 5.5, 2.2, 0.25);
  ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 2;
  const leg = v.moving ? Math.sin(v.phase) * 2.5 : 0;
  ctx.beginPath(); ctx.moveTo(px - 1.8, py - 4); ctx.lineTo(px - 1.8 + leg, py); ctx.moveTo(px + 1.8, py - 4); ctx.lineTo(px + 1.8 - leg, py); ctx.stroke();
  const shirt = v.shirt || (v.site ? '#f08a24' : v.job ? JOBS[v.job].color : '#e8e1d0');
  ctx.fillStyle = shirt; rr(ctx, px - 4.5, py - 11 - bob, 9, 8, 3); ctx.fill();
  if (v.girl) { ctx.fillStyle = shade(shirt.startsWith('#') ? shirt : '#e8e1d0', 0.85); ctx.beginPath(); ctx.moveTo(px - 5.5, py - 3 - bob); ctx.lineTo(px + 5.5, py - 3 - bob); ctx.lineTo(px + 4, py - 7 - bob); ctx.lineTo(px - 4, py - 7 - bob); ctx.fill(); }
  ctx.fillStyle = v.skin; ctx.beginPath(); ctx.arc(px, py - 14.5 - bob, 3.8, 0, 7); ctx.fill();
  ctx.fillStyle = v.hair; ctx.beginPath(); ctx.arc(px, py - 15.5 - bob, 3.8, Math.PI, 0); ctx.fill();
  if (v.girl) { ctx.fillRect(px - v.dir * 4.2, py - 15.5 - bob, 1.8, 5); }
  if (v.hatC) { ctx.fillStyle = v.hatC; ctx.beginPath(); ctx.ellipse(px, py - 17.5 - bob, 6, 1.8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(px - 3.5, py - 17.5 - bob); ctx.lineTo(px + v.dir, py - 25 - bob); ctx.lineTo(px + 3.5, py - 17.5 - bob); ctx.fill(); }
  else if (!v.job && !v.site) { ctx.fillStyle = '#e3c16f'; ctx.beginPath(); ctx.ellipse(px, py - 17.5 - bob, 5.5, 1.6, 0, 0, 7); ctx.fill(); ctx.fillRect(px - 2.5, py - 20.5 - bob, 5, 3); }
  else if (v.site) { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(px, py - 16.5 - bob, 4, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = '#2a2a2a'; ctx.fillRect(px + v.dir * 1.5 - 0.6, py - 15 - bob, 1.2, 1.2);
  // ferramenta
  if (v.act === 'gather' || v.act === 'build') {
    const ang = -0.6 + Math.sin(t * 11 + v.i) * 0.9;
    ctx.save(); ctx.translate(px + v.dir * 3.5, py - 9 - bob); ctx.scale(v.dir, 1); ctx.rotate(ang);
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(7, -3); ctx.stroke();
    ctx.fillStyle = v.act === 'build' ? '#555' : v.job === 'comida' ? '#c8964f' : '#9aa0aa';
    ctx.fillRect(5.5, -6, 3, 5);
    ctx.restore();
  }
  if (v.carry >= 1 && v.act !== 'gather') {
    ctx.fillStyle = CARRY_COL[v.carryT] || '#fff';
    if (v.carryT === 'madeira') { ctx.fillRect(px - 6, py - 21 - bob, 12, 3.5); ctx.fillStyle = '#d9a86a'; ctx.fillRect(px + 5, py - 21 - bob, 1.5, 3.5); }
    else { ctx.beginPath(); ctx.arc(px, py - 21 - bob, 3.2, 0, 7); ctx.fill(); }
  }
}
function drawAnimal(ctx, a, t) {
  const px = a.x * TS, py = a.y * TS, bob = a.moving ? Math.abs(Math.sin(a.phase)) * 1.2 : 0, d = a.dir;
  if (a.kind === 'galinha') {
    shadow(ctx, px, py, 3.5, 1.4);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py - 4 - bob, 3.5, 0, 7); ctx.arc(px + d * 3, py - 7 - bob, 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8463c'; ctx.fillRect(px + d * 3 - 1, py - 10 - bob, 2, 2);
    ctx.fillStyle = '#f2a93b'; ctx.fillRect(px + d * 5, py - 7 - bob, 1.6, 1.2);
    return;
  }
  shadow(ctx, px, py, 7, 2.5);
  if (a.kind === 'ovelha') {
    ctx.fillStyle = '#fbf8f0';
    ctx.beginPath(); ctx.arc(px - 3, py - 6 - bob, 4, 0, 7); ctx.arc(px + 2, py - 7 - bob, 4.5, 0, 7); ctx.arc(px, py - 4 - bob, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(px + d * 6, py - 7 - bob, 2.6, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#fff'; rr(ctx, px - 7, py - 10 - bob, 14, 8, 4); ctx.fill();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(px - 2, py - 7 - bob, 2.2, 0, 7); ctx.arc(px + 3, py - 8 - bob, 1.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2b8b8'; ctx.beginPath(); ctx.arc(px + d * 8, py - 7 - bob, 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a3520'; ctx.fillRect(px - 5, py - 2, 1.5, 2); ctx.fillRect(px + 4, py - 2, 1.5, 2);
  }
}
function drawDog(ctx, d, t) {
  const px = d.x * TS, py = d.y * TS, bob = d.moving ? Math.abs(Math.sin(d.phase)) * 1.5 : 0, dir = d.dir;
  shadow(ctx, px, py, 6, 2.2);
  ctx.strokeStyle = '#b07a3a'; ctx.lineWidth = 2;
  const wag = Math.sin(t * 14) * 3;
  ctx.beginPath(); ctx.moveTo(px - dir * 5, py - 6 - bob); ctx.lineTo(px - dir * 8, py - 10 - bob + wag * 0.5); ctx.stroke();
  ctx.fillStyle = '#c98a45'; rr(ctx, px - 5.5, py - 8 - bob, 11, 6, 3); ctx.fill();
  ctx.beginPath(); ctx.arc(px + dir * 5.5, py - 9.5 - bob, 3.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(px + dir * 3.8, py - 11 - bob, 1.5, 2.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#222'; ctx.fillRect(px + dir * 7.5 - 0.7, py - 10 - bob, 1.4, 1.4);
  ctx.fillStyle = '#c98a45'; ctx.fillRect(px - 4, py - 3, 1.6, 3); ctx.fillRect(px + 3, py - 3, 1.6, 3);
  if (W.own && S && petReady()) {
    uiLayer(ctx, ctx => { ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💛', px, py - 18 - Math.abs(Math.sin(t * 3)) * 3); });
  }
}
function drawPart(ctx, p) {
  const k = p.life / p.max, x = p.x * TS, y = p.y * TS;
  if (p.kind === 'smoke') { ctx.fillStyle = `rgba(230,230,230,${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(x, y, 3 + k * 7, 0, 7); ctx.fill(); }
  else if (p.kind === 'dust') { ctx.fillStyle = `rgba(200,170,120,${0.7 * (1 - k)})`; ctx.beginPath(); ctx.arc(x, y, 2 + k * 3, 0, 7); ctx.fill(); }
  else if (p.kind === 'leaf') { ctx.fillStyle = `rgba(90,170,70,${1 - k})`; ctx.fillRect(x + Math.sin(p.life * 8) * 3, y, 3, 2); }
  else if (p.kind === 'chip') { ctx.fillStyle = p.sub === 'ouro' ? '#ffd84a' : p.sub === 'ferro' ? '#d07a44' : '#ccc'; ctx.fillRect(x, y, 2, 2); }
  else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,${180 + Math.random() * 60},60,${1 - k})`; ctx.fillRect(x, y, 2, 2); }
  else if (p.kind === 'snow') { ctx.fillStyle = `rgba(255,255,255,${0.9 * Math.min(1, (1 - k) * 4)})`; ctx.beginPath(); ctx.arc(x + Math.sin(p.life * 2 + p.x) * 3, y, 1.6, 0, 7); ctx.fill(); }
  else if (p.kind === 'fall' || p.kind === 'petal') {
    ctx.save(); ctx.translate(x + Math.sin(p.life * 2.5 + p.rot) * 5, y); ctx.rotate(p.rot + p.life * 2);
    ctx.globalAlpha = Math.min(1, (1 - k) * 4);
    ctx.fillStyle = p.kind === 'petal' ? '#ffc4dc' : (p.rot > 3 ? '#d98236' : '#c4692c');
    ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 1.3, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
  }
  else if (p.kind === 'heart') { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ff5c8a'; heartPath(ctx, x, y - 3, 6); ctx.fill(); ctx.globalAlpha = 1; }
  else if (p.kind === 'note') { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#5a3a8a'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(p.sub, x, y); ctx.globalAlpha = 1; }
  else if (p.kind === 'sparkle') { const s2 = 2.5 * (1 - k); ctx.fillStyle = `rgba(255,248,190,${1 - k})`; ctx.fillRect(x - s2, y - 0.5, s2 * 2, 1); ctx.fillRect(x - 0.5, y - s2, 1, s2 * 2); }
  else if (p.kind === 'confetti') { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + p.life * 6); ctx.globalAlpha = Math.min(1, (1 - k) * 3); ctx.fillStyle = p.sub; ctx.fillRect(-2, -1, 4, 2); ctx.restore(); ctx.globalAlpha = 1; }
}

// ---------- toque no mapa ----------
function hitTest(wx, wy) {
  const tx = wx / TS, ty = wy / TS;
  if (W.dog && Math.hypot(W.dog.x - tx, W.dog.y - 0.3 - ty) < 0.55) return { kind: 'dog' };
  let best = null, bd = 0.6;
  for (const v of W.vill) { if (v.away) continue; const d = Math.hypot(v.x - tx, v.y - 0.4 - ty); if (d < bd) { bd = d; best = v; } }
  if (best) return { kind: 'vill', ref: best };
  const hits = W.blds.filter(b => {
    const D = BUILDINGS[b.t], top = b.t === 'torre' ? 1.5 : b.t === 'coreto' ? 0.6 : 0.35;
    return tx >= b.x && tx <= b.x + D.w && ty >= b.y - D.h * top && ty <= b.y + D.h;
  }).sort((a, b) => (b.y + BUILDINGS[b.t].h) - (a.y + BUILDINGS[a.t].h));
  if (hits.length) return { kind: 'bld', ref: hits[0] };
  const n = W.nodes.find(n => tx >= n.x - 0.1 && tx <= n.x + 1.1 && ty >= n.y - 0.5 && ty <= n.y + 1.1);
  if (n) return { kind: 'node', ref: n };
  return null;
}

// ======================================================
// MODO PIXEL ART
// O desenho em pixel art fica em js/pixel.js. Aqui só a escolha do modo.
// ======================================================
const GFX_KEY = 'valeDoSossego.gfx';
let GFX = (() => { try { return localStorage.getItem(GFX_KEY) === 'pixel' ? 'pixel' : 'hd'; } catch (e) { return 'hd'; } })();
let deferUI = null;
const uiFont = () => (GFX === 'pixel' ? '"Courier New", ui-monospace, monospace' : 'system-ui, sans-serif');
function uiLayer(ctx, f) { if (deferUI) deferUI.push(f); else f(ctx); }
function setGfx(mode) {
  GFX = mode === 'pixel' ? 'pixel' : 'hd';
  try { localStorage.setItem(GFX_KEY, GFX); } catch (e) { /* sem espaço */ }
  document.body.classList.toggle('pixel', GFX === 'pixel');
}
document.body.classList.toggle('pixel', GFX === 'pixel');
