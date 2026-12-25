// Vale do Sossego — pincel de construção, aldeões usando a vila, roupas e chapéus, diário da vila, texto, bateria e ajuda
'use strict';

EXTRA_STATE.wear = { h: ['palha'], s: ['vermelha', 'azul'], v: {}, me: '' };
EXTRA_STATE.diary = [];
EXTRA_STATE.dseen = null;
EXTRA_STATE.help = {};

// ======================================================
// OPÇÕES DO APARELHO (tamanho do texto e economia de bateria)
// ======================================================
const OPT_KEY = 'sossego-opcoes';
const OPT = (() => { try { return JSON.parse(localStorage.getItem(OPT_KEY)) || {}; } catch (e) { return {}; } })();
const TEXT_SIZES = [[0.9, 'Pequeno'], [1, 'Normal'], [1.15, 'Grande'], [1.3, 'Enorme']];
function saveOpt() { try { localStorage.setItem(OPT_KEY, JSON.stringify(OPT)); } catch (e) { /* sem espaço */ } }
function applyOpt() {
  document.documentElement.style.setProperty('--tz', OPT.tz || 1);
  document.body.classList.toggle('eco', !!OPT.eco);
}
applyOpt();
{ // economia de bateria: o mapa desenha uns 25 quadros por segundo em vez de 60
  const _raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => (OPT.eco && cb === window.frame ? setTimeout(() => _raf(cb), 24) : _raf(cb));
}

// ======================================================
// ROUPAS E CHAPÉUS
// ======================================================
const HATS = {
  palha: { n: 'Chapéu de palha', e: '👒' }, bone: { n: 'Boné', e: '🧢' }, cartola: { n: 'Cartola', e: '🎩' }, flores: { n: 'Coroa de flores', e: '🌸' },
  gorro: { n: 'Gorro de lã', e: '🧶' }, laco: { n: 'Laço', e: '🎀' }, coroa: { n: 'Coroa', e: '👑' }, pirata: { n: 'Chapéu de pirata', e: '🏴‍☠️' },
  chef: { n: 'Chapéu de cozinheiro', e: '🧑‍🍳' }, abobora: { n: 'Chapéu de abóbora', e: '🎃' }, cowboy: { n: 'Chapéu de vaqueiro', e: '🤠' }, festa: { n: 'Chapéu de festa', e: '🥳' },
};
const SHIRTS = {
  vermelha: ['Vermelha', '#d9473c'], azul: ['Azul', '#3d7fd6'], verde: ['Verde', '#4fa04a'], amarela: ['Amarela', '#f0c030'], rosa: ['Rosa', '#ff8fb8'], roxa: ['Roxa', '#9a5ad0'],
  branca: ['Branca', '#f2efe8'], preta: ['Preta', '#3a3a44'], laranja: ['Laranja', '#f08a24'], turquesa: ['Turquesa', '#3cc0b8'], vinho: ['Vinho', '#8a2a3e'], lilas: ['Lilás', '#c8a8f0'],
};
function wearLeft() {
  const L = [];
  for (const k in HATS) if (!S.wear.h.includes(k)) L.push(['h', k]);
  for (const k in SHIRTS) if (!S.wear.s.includes(k)) L.push(['s', k]);
  return L;
}
function giveWear(why, hat) {
  let it = hat && !S.wear.h.includes(hat) ? ['h', hat] : null;
  if (!it) { const L = wearLeft(); if (!L.length) return null; it = pick(L); }
  const [kind, k] = it;
  S.wear[kind].push(k);
  const name = kind === 'h' ? `${HATS[k].e} ${HATS[k].n}` : `👕 Camisa ${SHIRTS[k][0].toLowerCase()}`;
  toast(`${why || '🎁 Ganhou'} uma roupa nova: ${name}! Vista nos aldeões em 👥 → 👒 Guarda-roupa`, 'good');
  return it;
}
function applyWear() {
  if (!W.own || !S || !S.wear) return;
  for (const v of W.vill) { const w = S.wear.v[v.i] || {}; v.hatT = w.h && HATS[w.h] ? w.h : null; v.shirt = w.s && SHIRTS[w.s] ? SHIRTS[w.s][1] : null; }
}
function setWear(i, kind, k) {
  if (i === 'me') { S.wear.me = kind === 'h' && (k === '' || S.wear.h.includes(k)) ? k : S.wear.me; renderHUD(); return; }
  const w = S.wear.v[i] || (S.wear.v[i] = {});
  if (k === '') delete w[kind]; else if (S.wear[kind].includes(k)) w[kind] = k;
  applyWear(); sfx('click');
}
// chapéu no modo detalhado (y = aba do chapéu)
function hatHD(ctx, k, x, y, dir) {
  const E = (ex, ey, rx, ry, c, a0 = 0, a1 = 7) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, a0, a1); ctx.fill(); };
  switch (k) {
    case 'palha': E(x, y, 6, 1.7, '#e3c16f'); ctx.fillStyle = '#e3c16f'; ctx.fillRect(x - 2.6, y - 3, 5.2, 3); ctx.fillStyle = '#c8463c'; ctx.fillRect(x - 2.6, y - 1.2, 5.2, 1.1); break;
    case 'bone': E(x, y + 0.5, 4, 3.6, '#d9473c', Math.PI, 0); E(x + dir * 4, y + 0.6, 3, 1, '#b8382e'); ctx.fillStyle = '#fff'; ctx.fillRect(x - 0.6, y - 3.4, 1.2, 1); break;
    case 'cartola': E(x, y + 0.3, 5.5, 1.5, '#22222c'); ctx.fillStyle = '#2c2c38'; ctx.fillRect(x - 3.2, y - 7, 6.4, 7.2); ctx.fillStyle = '#c8463c'; ctx.fillRect(x - 3.2, y - 1.8, 6.4, 1.3); E(x, y - 7, 3.2, 0.9, '#3a3a48'); break;
    case 'flores': for (let i = 0; i < 6; i++) E(x - 4 + i * 1.6, y + 0.6 - Math.sin((i / 5) * Math.PI) * 1.6, 1.3, 1.3, ['#ff8fb1', '#ffd84a', '#ffffff', '#b28cff', '#ff8fb1', '#7ac24a'][i]); break;
    case 'gorro': E(x, y + 0.6, 4.3, 4.2, '#3d7fd6', Math.PI, 0); ctx.fillStyle = '#f2efe8'; ctx.fillRect(x - 4.3, y - 0.4, 8.6, 1.6); ctx.fillStyle = '#e05a4f'; ctx.fillRect(x - 4, y - 2.4, 8, 0.9); E(x, y - 4, 1.6, 1.6, '#f2efe8'); break;
    case 'laco': E(x - dir * 3, y + 1, 1.8, 1.3, '#ff6fa8'); E(x - dir * 0.6, y + 1, 1.8, 1.3, '#ff6fa8'); E(x - dir * 1.8, y + 1, 0.8, 0.8, '#d94a88'); break;
    case 'coroa': ctx.fillStyle = '#f0c030'; ctx.beginPath(); ctx.moveTo(x - 4, y + 0.5); ctx.lineTo(x - 4, y - 3); ctx.lineTo(x - 2, y - 1.2); ctx.lineTo(x, y - 4); ctx.lineTo(x + 2, y - 1.2); ctx.lineTo(x + 4, y - 3); ctx.lineTo(x + 4, y + 0.5); ctx.fill(); E(x, y - 0.6, 0.9, 0.9, '#e0384f'); break;
    case 'pirata': ctx.fillStyle = '#22222c'; ctx.beginPath(); ctx.moveTo(x - 6.5, y + 0.6); ctx.quadraticCurveTo(x, y - 7, x + 6.5, y + 0.6); ctx.fill(); E(x, y - 2.4, 1.1, 1.1, '#f2efe8'); break;
    case 'chef': ctx.fillStyle = '#f6f3ec'; ctx.fillRect(x - 3.4, y - 3, 6.8, 3.4); E(x - 2, y - 4, 2.4, 2.2, '#ffffff'); E(x + 2, y - 4, 2.4, 2.2, '#ffffff'); E(x, y - 5, 2.6, 2.3, '#ffffff'); break;
    case 'abobora': E(x, y - 1.2, 4.6, 3.2, '#e0802a'); E(x - 1.6, y - 1.2, 1.4, 3, '#f39a2a'); E(x + 1.6, y - 1.2, 1.4, 3, '#f39a2a'); ctx.fillStyle = '#4c7a2a'; ctx.fillRect(x - 0.6, y - 5.6, 1.2, 1.8); break;
    case 'cowboy': E(x, y + 0.3, 7, 1.8, '#8a5a30'); E(x, y - 1.5, 3.6, 2.8, '#a06c3a', Math.PI, 0); ctx.fillStyle = '#6b4526'; ctx.fillRect(x - 3.6, y - 1.4, 7.2, 1.1); break;
    case 'festa': ctx.fillStyle = '#b28cff'; ctx.beginPath(); ctx.moveTo(x - 3.2, y + 0.4); ctx.lineTo(x + 3.2, y + 0.4); ctx.lineTo(x + dir, y - 8); ctx.fill(); E(x + dir, y - 8, 1.3, 1.3, '#ffd84a'); ctx.fillStyle = '#ffd84a'; ctx.fillRect(x - 2, y - 3, 1.2, 1.2); ctx.fillRect(x + 0.8, y - 5, 1.2, 1.2); break;
  }
}
function wearHTML(i) {
  const w = i === 'me' ? { h: S.wear.me } : S.wear.v[i] || {};
  const hats = ['', ...S.wear.h].map(k => `<button class="wchip ${(w.h || '') === k ? 'on' : ''}" data-a="wear" data-v="${i}" data-k="h" data-i2="${k}" title="${k ? HATS[k].n : 'Sem chapéu'}">${k ? HATS[k].e : '🚫'}</button>`).join('');
  const shirts = i === 'me' ? '' : ['', ...S.wear.s].map(k => `<button class="wchip sw ${(w.s || '') === k ? 'on' : ''}" data-a="wear" data-v="${i}" data-k="s" data-i2="${k}" title="${k ? SHIRTS[k][0] : 'Roupa do trabalho'}" style="${k ? `background:${SHIRTS[k][1]}` : ''}">${k ? '' : '🧰'}</button>`).join('');
  return `<div class="wrow"><small>Chapéu</small><div class="wchips">${hats}</div></div>${shirts ? `<div class="wrow"><small>Camisa</small><div class="wchips">${shirts}</div></div>` : ''}`;
}
function roupasHTML() {
  const left = wearLeft().length, tot = Object.keys(HATS).length + Object.keys(SHIRTS).length;
  const rows = [...Array(S.pop).keys()].map(i => `<div class="card"><b>${esc(S.names[i])}</b>${wearHTML(i)}</div>`).join('');
  return `<h3>👒 Guarda-roupa</h3><p class="center"><small>Você tem ${tot - left} de ${tot} peças. Ganhe mais em 📜 missões, 🎪 minijogos, na 🧺 feira de sábado, no 🎃 concurso de abóbora e a cada 3 níveis.</small></p>
    <div class="card"><b>${esc(S.avatar)} Seu chapéu</b> <small class="muted">aparece no seu retrato lá em cima</small>${wearHTML('me')}</div>${rows}`;
}

// ======================================================
// PINCEL DE CONSTRUÇÃO
// ======================================================
let brushMode = '', stroke = null, brushIds = new Set(), strokeMsg = null, strokeN = 0, strokeBack = {};
function brushTile(e) { const w = screenToWorld(localXY(e).x, localXY(e).y); return { x: Math.floor(w.x / TS), y: Math.floor(w.y / TS) }; }
function paintAt(x, y) {
  if (brushMode === 'erase') {
    const id = occGrid()[y * MAP + x]; if (!id || id < 0) return;
    const b = bldById(id); if (!b || !isDeco(b.t)) return;
    const c = bldCost(b.t, 1), full = brushIds.has(b.id);
    for (const k in c) { const v = full ? c[k] : Math.floor(c[k] / 2); strokeBack[k] = (strokeBack[k] || 0) + v; S.res[k] += v; }
    S.blds.splice(S.blds.indexOf(b), 1); touchWorld(); strokeN++;
    addPart('dust', x + 0.5, y + 0.6); return;
  }
  const t = ghost && ghost.t; if (!t) return;
  const D = BUILDINGS[t], bx = x - Math.floor((D.w - 1) / 2), by = y - Math.floor((D.h - 1) / 2);
  const why = buildBlock(t);
  if (why) { strokeMsg = strokeMsg || why; return; }
  if (placeBlock(t, bx, by)) return;
  pay(bldCost(t, 1));
  const b = { id: S.nextId++, t, x: bx, y: by, l: 1, up: null };
  S.blds.push(b); brushIds.add(b.id); touchWorld(); gainXP(1);
  S.stats.decos = (S.stats.decos || 0) + 1; strokeN++;
  ghost.x = bx; ghost.y = by;
  if (strokeN % 3 === 1) sfx('place');
}
function paintLine(a, b) {
  const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
  for (let i = 1; i <= n; i++) paintAt(Math.round(a.x + (b.x - a.x) * i / n), Math.round(a.y + (b.y - a.y) * i / n));
}
function endStroke() {
  if (!stroke) return;
  stroke = null;
  if (strokeMsg) toast(strokeMsg, 'bad');
  else if (brushMode === 'erase' && strokeN) toast(`🧽 Tirou ${strokeN} peça(s). Voltou ${rewardText(strokeBack) || 'nada'}`);
  strokeMsg = null; strokeN = 0; strokeBack = {};
  if (typeof updGhost === 'function' && ghost) updGhost();
  if (brushMode) $('#placeHint').textContent = brushHint();
}
const brushHint = () => (brushMode === 'erase' ? '🧽 Arraste o dedo por cima dos enfeites para tirar · dois dedos mexem o mapa' : '🖌️ Arraste o dedo para pintar · dois dedos mexem o mapa');
function setBrush(m) {
  brushMode = brushMode === m ? '' : m;
  $('#brushBtn').classList.toggle('go', brushMode === 'paint'); $('#eraseBtn').classList.toggle('go', brushMode === 'erase');
  $('#placeHint').textContent = brushMode ? brushHint() : 'Arraste ou toque no mapa para posicionar';
}
{
  const bar = document.querySelector('#placebar'), cancel = bar && bar.querySelector('[data-a="placeCancel"]');
  if (cancel) {
    cancel.insertAdjacentHTML('beforebegin', '<button class="btn" id="brushBtn" data-a="brush" data-v="paint" title="Pincel: arraste para pintar" hidden>🖌️</button><button class="btn" id="eraseBtn" data-a="brush" data-v="erase" title="Borracha: arraste para tirar enfeites" hidden>🧽</button>');
  }
  const map = document.querySelector('#map');
  map.addEventListener('pointerdown', e => {
    if (!brushMode || !ghost || ghost.node || ghost.moveId || ptrs.size) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stroke = brushTile(e); strokeMsg = null; strokeN = 0; strokeBack = {};
    paintAt(stroke.x, stroke.y);
  });
  map.addEventListener('pointermove', e => {
    if (!stroke || !ptrs.has(e.pointerId)) return;
    if (ptrs.size > 1) { endStroke(); return; }
    ptrs.set(e.pointerId, localXY(e));
    if (drag) drag.moved = true;
    const p = brushTile(e);
    if (p.x !== stroke.x || p.y !== stroke.y) { paintLine(stroke, p); stroke = p; }
    e.stopImmediatePropagation();
  });
  const up = () => { if (stroke) { if (drag) drag.moved = true; endStroke(); } };
  map.addEventListener('pointerup', up); map.addEventListener('pointercancel', up);
}

// ======================================================
// ALDEÕES USANDO A VILA
// ======================================================
const SPOTS = {
  ebanco:    [{ fx: 0.5, fy: 0.55, act: 'sit', e: '☕' }],
  exadrez:   [{ fx: -0.1, fy: 0.75, act: 'chess', e: '♟️', dir: 1 }, { fx: 1.1, fy: 0.75, act: 'chess', e: '♟️', dir: -1 }],
  epipoca:   [{ fx: 0.5, fy: 1.2, act: 'snack', e: '🍿' }, { fx: 0.7, fy: 1.7, act: 'snack', e: '🍿' }],
  esorvete:  [{ fx: 0.5, fy: 1.2, act: 'snack', e: '🍦' }, { fx: 0.3, fy: 1.7, act: 'snack', e: '🍦' }],
  epalco:    [{ fx: 0.25, fy: 1.2, act: 'dance', e: '🎵', night: 1 }, { fx: 0.55, fy: 1.35, act: 'dance', e: '🎵', night: 1 }, { fx: 0.8, fy: 1.2, act: 'dance', e: '💃', night: 1 }],
  coreto:    [{ fx: 0.2, fy: 1.15, act: 'dance', e: '💃', night: 1 }, { fx: 0.8, fy: 1.15, act: 'dance', e: '🎵', night: 1 }],
  epier:     [{ fx: 0.85, fy: 0.5, act: 'fish', e: '🎣', dir: -1 }],
  efonte:    [{ fx: -0.15, fy: 0.9, act: 'look', e: '😊', dir: 1 }, { fx: 1.15, fy: 0.9, act: 'look', e: '🪙', dir: -1 }],
  echafariz: [{ fx: -0.1, fy: 0.85, act: 'look', e: '😊', dir: 1 }, { fx: 1.1, fy: 0.85, act: 'look', e: '💭', dir: -1 }],
  ebica:     [{ fx: 0.5, fy: 1.2, act: 'look', e: '💧' }],
  emesa:     [{ fx: 0.25, fy: 1.1, act: 'eat', e: '🥪' }, { fx: 0.75, fy: 1.1, act: 'eat', e: '🍉' }],
  ebalanco:  [{ fx: 0.5, fy: 0.7, act: 'swing', e: '😄', kid: 1 }],
  ebanca:    [{ fx: 0.5, fy: 1.25, act: 'read', e: '📰' }],
  efeira:    [{ fx: 0.3, fy: 1.2, act: 'shop', e: '🛍️' }, { fx: 0.7, fy: 1.2, act: 'shop', e: '🍉' }],
  erelogio:  [{ fx: 0.5, fy: 1.2, act: 'look', e: '🕰️' }],
  epombos:   [{ fx: 0.5, fy: 1.1, act: 'feed', e: '🕊️' }],
  taverna:   [{ fx: 0.5, fy: 1.08, act: 'chat', e: '🍺', night: 1 }],
};
function pickSpot(e) {
  const night = nightAlpha() > 0.35 || feastOn(), list = [];
  for (const b of W.blds) {
    const S2 = SPOTS[b.t]; if (!S2 || b.l < 1) continue;
    const D = BUILDINGS[b.t];
    if (Math.hypot(b.x + D.w / 2 - e.x, b.y + D.h / 2 - e.y) > 16) continue;
    S2.forEach((s, k) => {
      if (s.night && !night) return;
      if (W.vill.some(v => v !== e && v.spot && v.spot.b === b.id && v.spot.k === k)) return;
      list.push({ b: b.id, k, s, x: b.x + D.w * s.fx, y: b.y + (s.fy <= 1 ? D.h * s.fy : D.h + (s.fy - 1)) });
    });
  }
  if (!list.length) return null;
  const sp = pick(list);
  return { b: sp.b, k: sp.k, act: sp.s.act, e: sp.s.e, dir: sp.s.dir || 0, x: sp.x, y: sp.y, until: 8 + Math.random() * 16, there: false };
}
{
  const _wander = wander;
  wander = function (e, dt, sp, radius) {
    if (!W.vill.includes(e) || e.away) return _wander(e, dt, sp, radius);
    if (e.spot) {
      const s = e.spot, b = W.blds.find(x => x.id === s.b);
      if (!b) { e.spot = null; return _wander(e, dt, sp, radius); }
      if (!s.there) { if (moveTo(e, s.x, s.y, sp * 0.7, dt)) s.there = true; return; }
      e.moving = false; e.act = s.act; s.until -= dt;
      if (s.dir) e.dir = s.dir;
      if (s.act === 'dance') { if (Math.random() < dt * 2) e.dir = -e.dir; if (Math.random() < dt * 1.2) addPart('note', e.x, e.y - 0.9); }
      if (s.act === 'chat' && Math.random() < dt * 0.6) addPart('note', e.x, e.y - 0.9);
      if (s.act === 'fish' && s.until <= 0 && W.own && Math.random() < 0.4) { addFloat(e.x, e.y - 0.8, '🐟 +4 🍖'); addRes('comida', 4); }
      if (s.act === 'feed' && Math.random() < dt * 0.8) addPart('chip', e.x + e.dir * 0.4, e.y - 0.1, 'pedra');
      if (s.until <= 0) { e.spot = null; e.tx = null; e.wait = 0.5 + Math.random() * 2; }
      return;
    }
    if (e.wait > 0) return _wander(e, dt, sp, radius);
    if (e.tx === null && Math.random() < 0.5) { const s = pickSpot(e); if (s) { e.spot = s; return; } }
    return _wander(e, dt, sp, radius);
  };
  const _villBadge = villBadge;
  villBadge = function (v) {
    const b = _villBadge(v); if (b) return b;
    if (photoMode || !v.spot || !v.spot.there) return null;
    return (performance.now() / 1000 + v.i * 1.3) % 6 < 2.5 ? v.spot.e : null;
  };
  const sitY = v => (v.spot && v.spot.there && (v.spot.act === 'sit' || v.spot.act === 'swing') ? 0.16 + (v.spot.act === 'swing' ? Math.sin(performance.now() / 300) * 0.08 : 0) : 0);
  const _drawVillHD = drawVillHD;
  drawVillHD = function (ctx, v, t) {
    const dy = sitY(v); if (dy) v.y -= dy;
    _drawVillHD(ctx, v, t);
    if (v.spot && v.spot.there && v.spot.act === 'fish') { const px = v.x * TS, py = v.y * TS; ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px + v.dir * 3, py - 9); ctx.lineTo(px + v.dir * 13, py - 20); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(px + v.dir * 13, py - 20); ctx.lineTo(px + v.dir * 15, py + 6 + Math.sin(t * 2) * 1.5); ctx.stroke(); }
    if (dy) v.y += dy;
  };
  const _drawVillPx = drawVillPx;
  drawVillPx = function (g, v, t) {
    const dy = sitY(v); if (dy) v.y -= dy;
    _drawVillPx(g, v, t);
    if (v.spot && v.spot.there && v.spot.act === 'fish') { const X = Math.round(v.x * PT), Y = Math.round(v.y * PT); for (let i = 0; i < 6; i++) pr(g, X + v.dir * (2 + i), Y - 6 - i, 1, 1, WOOD[2]); for (let i = 0; i < 9; i++) pr(g, X + v.dir * 8, Y - 11 + i * 2, 1, 1, 'rgba(255,255,255,.6)'); }
    if (dy) v.y += dy;
  };
}

// ======================================================
// DIÁRIO DA VILA
// ======================================================
const PHOTO_KEY = 'sossego-diario-fotos', PHOTO_MAX = 36;
const photoStore = () => { try { return JSON.parse(localStorage.getItem(PHOTO_KEY)) || {}; } catch (e) { return {}; } };
function snapPhoto() {
  if (typeof cam === 'undefined' || !cw || !ch || document.hidden || !W.own) return null;
  const c = centro(); if (!c) return null;
  const keep = { x: cam.x, y: cam.y, z: cam.z };
  cam.x = (c.x + 1.5) * TS; cam.y = (c.y + 2) * TS; cam.z = Math.max(ZMIN, Math.min(ZMAX, 1.05));
  photoMode = true;
  try { renderFrame(ctx, cw, ch, performance.now() / 1000, dpr); } catch (e) { /* sem foto */ } finally { photoMode = false; cam.x = keep.x; cam.y = keep.y; cam.z = keep.z; }
  try {
    const w = 360, h = Math.round(w * cv.height / cv.width), c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
    c2.getContext('2d').drawImage(cv, 0, 0, w, h);
    return c2.toDataURL('image/jpeg', 0.72);
  } catch (e) { return null; }
}
function diaryAdd(e, m, photo = true) {
  if (!S || noSave || !W.own) return;
  const it = { t: now(), e, m };
  if (photo) {
    const img = snapPhoto();
    if (img) {
      const st = photoStore(), id = 'f' + it.t.toString(36);
      st[id] = img;
      const ids = Object.keys(st).sort(); while (ids.length > PHOTO_MAX) delete st[ids.shift()];
      try { localStorage.setItem(PHOTO_KEY, JSON.stringify(st)); it.ph = id; } catch (er) { /* sem espaço para a foto */ }
    }
  }
  S.diary.push(it);
  if (S.diary.length > 300) S.diary.shift();
  toast(`📔 Diário da vila: ${e} ${m}`, 'good');
}
function diarySnapshot() {
  const kids = (S.vp || []).filter(p => p && p.kid).length, wed = (S.vp || []).filter(p => p && p.sp >= 0).length;
  const b = {}; for (const x of S.blds) if (x.l > 0 && !isDeco(x.t)) b[x.t] = 1;
  return { b, lv: S.level, R: S.R, pop: S.pop, wed, kids, pets: S.pets.length, ev: '' };
}
function diaryTick() {
  if (!S || noSave || !W.own || (typeof modal !== 'undefined' && modal && modal.name === 'start')) return;
  if (!S.dseen) {
    S.dseen = diarySnapshot();
    if (now() - S.created < 5 * MIN) diaryAdd('🌱', `A vila ${S.farm} foi fundada!`);
    else diaryAdd('📔', 'Começamos a escrever o diário da vila');
    return;
  }
  const d = S.dseen, now2 = diarySnapshot();
  for (const t in now2.b) if (!d.b[t]) { d.b[t] = 1; const B = BUILDINGS[t]; diaryAdd(B.e, `Primeira ${B.n} da vila ficou pronta`); return; }
  if (now2.lv > d.lv) {
    for (let l = d.lv + 1; l <= now2.lv; l++) if (l % 3 === 0) giveWear(`⭐ Nível ${l}!`);
    const hit = now2.lv % 5 === 0 || Math.floor(now2.lv / 5) > Math.floor(d.lv / 5); d.lv = now2.lv;
    if (hit) { diaryAdd('⭐', `Chegamos ao nível ${now2.lv}`); return; }
  }
  if (now2.R > d.R) { d.R = now2.R; diaryAdd('🗺️', `As terras cresceram para ${S.R * 2} × ${S.R * 2}`); return; }
  if (now2.pop > d.pop) { const hit = Math.floor(now2.pop / 5) > Math.floor(d.pop / 5); d.pop = now2.pop; if (hit) { diaryAdd('👥', `A vila chegou a ${S.pop} moradores`); return; } }
  if (now2.wed > d.wed) { d.wed = now2.wed; diaryAdd('💍', 'Teve casamento na vila!'); return; }
  if (now2.kids > d.kids) { d.kids = now2.kids; diaryAdd('👶', 'Nasceu um bebê na vila!'); return; }
  if (now2.pets > d.pets) { d.pets = now2.pets; const p = S.pets[S.pets.length - 1]; diaryAdd(PET_KINDS[p.k] ? PET_KINDS[p.k].e : '🐾', `Chegou um bichinho novo: ${p.n}`); return; }
  d.pets = now2.pets; d.pop = now2.pop;
  const ev = eventToday(); if (ev && d.ev !== eventKey(ev)) { d.ev = eventKey(ev); diaryAdd(EVENTS[ev].e, `${EVENTS[ev].n} na vila`); }
}
function diarioHTML() {
  const ph = photoStore(), list = [...S.diary].reverse();
  const rows = list.map(it => `<div class="dia"><div class="diat"><span class="be">${it.e}</span><div><b>${esc(it.m)}</b><br><small>${new Date(it.t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</small></div></div>${it.ph && ph[it.ph] ? `<img src="${ph[it.ph]}" alt="" loading="lazy">` : ''}</div>`).join('');
  return `<h3>📔 Diário da vila</h3><p class="center"><small>Os momentos marcantes da ${esc(S.farm)}, com uma fotinho da vila em cada um.</small></p>${rows || '<div class="card center">Ainda não aconteceu nada... mas logo acontece! 🌱</div>'}`;
}

// ======================================================
// AJUDA RÁPIDA
// ======================================================
const HELP = {
  build: 'Aqui você escolhe o que construir. As construções têm efeito no jogo (cada uma explica o que faz); a aba ✨ Decoração deixa a vila bonita e os aldeões mais felizes. Enfeites pequenos têm 🖌️ pincel: arraste o dedo para pintar vários de uma vez.',
  aldeoes: 'Seus moradores. Escolha quem trabalha em quê (comida, madeira, pedra...). Toque num aldeão para ver do que ele gosta, mudar o nome ou vestir uma roupa.',
  pedidos: 'Pedidos de entrega: junte os recursos pedidos e entregue para ganhar ouro e XP.',
  missoes: 'Missões da história, a missão do dia e o desafio da semana. Cada uma dá prêmios.',
  casal: 'O cantinho do casal: façam o 💞 laço uma vez e as duas vilas se conectam sozinhas sempre que estiverem abertas. Depois é só doar juntos para o Projeto do Casal.',
  expandir: 'Compre mais terra ao redor da vila. Bem longe do centro tem regiões novas: praia, montanha, pântano e bosque.',
  bld: 'Aqui você melhora a construção, muda de lugar, personaliza cores e vê o que ela faz.',
  node: 'Um recurso natural. Os aldeões que trabalham com esse recurso vêm buscar sozinhos. Você também pode mudá-lo de lugar.',
  humor: 'Felicidade e satisfação da vila. Vila feliz trabalha mais rápido e atrai moradores novos.',
  jogos: 'Minijogos! Os 3 primeiros jogos de cada um por dia dão prêmios.',
  album: 'O álbum de figurinhas: complete as páginas para ganhar prêmios. O 📔 diário da vila também fica aqui.',
  amigos: 'Adicione amigos pelo link deles para visitar as vilas, mandar presentes e recadinhos.',
  conquistas: 'Conquistas do jogo. Quando uma fica pronta, toque para pegar o prêmio.',
};
const tipHTML = name => (HELP[name] && S && !S.help[name] && W.own ? `<div class="tip">💡 ${HELP[name]}<button class="btn small" data-a="tipOk" data-v="${name}">Entendi</button></div>` : '');
function ajudaHTML() {
  const L = [
    ['🔨', 'Construir', 'casas, plantações, oficinas e enfeites'], ['👥', 'Aldeões', 'quem trabalha em quê, roupas e o jeitinho de cada um'], ['📋', 'Pedidos', 'entregas que dão ouro'],
    ['📜', 'Missões', 'história, missão do dia e desafio da semana'], ['💑', 'Casal', 'projeto do casal e recadinhos'], ['🗺️', 'Expandir', 'mais terra e regiões novas'],
    ['📷', 'Foto', 'tira uma foto bonita da vila'], ['📖', 'Álbum', 'figurinhas e o diário da vila'], ['🏆', 'Conquistas', 'prêmios por marcos'], ['⚙️', 'Opções', 'som, tamanho do texto, bateria e backup'],
    ['🎪', 'Jogos', 'minijogos com prêmio todo dia'], ['🥕', 'Horta', 'plante, colha e cozinhe na padaria e na taverna'], ['🧺', 'Feira', 'aos sábados, ofertas especiais na praça'], ['🎃', 'Festa da colheita', 'dias 20 a 22, concurso da maior abóbora'],
  ];
  return `<h3>❓ Ajuda rápida</h3><p class="center"><small>Toque e arraste para mexer no mapa · dois dedos dão zoom · toque nas coisas para ver o que fazem.</small></p>
    ${L.map(([e, n, d]) => `<div class="row help"><span class="be">${e}</span><div class="grow1"><b>${n}</b><br><small>${d}</small></div></div>`).join('')}
    <div class="actions center"><button class="btn small" data-a="tipsReset">💡 Mostrar as dicas de novo</button><button class="btn go" data-a="close">Entendi!</button></div>`;
}

// ======================================================
// TELAS, AÇÕES E BOTÕES
// ======================================================
Object.assign(VMODALS, {
  despensa: () => pantryHTML(),
  feira: () => feiraHTML(),
  colheita: () => colheitaHTML(),
  roupas: () => roupasHTML(),
  diario: () => diarioHTML(),
  ajuda: () => ajudaHTML(),
});
Object.assign(VACTIONS, {
  brush: v => setBrush(v),
  hortaPlant: (v, el) => { plantSeed(bldById(+v), el.dataset.k, !!el.dataset.ad); renderModal(true); },
  hortaColher: v => { harvestHorta(bldById(+v)); renderModal(true); renderHUD(); },
  cook: v => { cook(v); renderModal(true); },
  serveDish: v => { serveDish(v); renderModal(true); renderHUD(); },
  giveDish: (v, el) => { giveDish(v, +el.dataset.k); renderModal(true); },
  feiraBuy: v => { feiraBuy(v); renderModal(true); renderHUD(); },
  enterContest: () => enterContest(),
  wear: (v, el) => { setWear(v === 'me' ? 'me' : +v, el.dataset.k, el.dataset.i2); renderModal(true); },
  tipOk: v => { S.help[v] = 1; renderModal(true); },
  tipsReset: () => { S.help = {}; toast('💡 As dicas vão aparecer de novo'); },
  optTz: v => { OPT.tz = +v; saveOpt(); applyOpt(); renderModal(true); },
  optEco: () => { OPT.eco = !OPT.eco; saveOpt(); applyOpt(); if (typeof resize === 'function') resize(); renderModal(true); toast(OPT.eco ? '🔋 Economia de bateria ligada' : '🔋 Economia de bateria desligada'); },
  again: v => startPlacing(v),
});
STATIC_EXTRA = ['roupas', 'diario', 'ajuda', 'despensa'];

{ // aldeão: roupas e presente de comidinha
  const _aldeao = VMODALS.aldeao;
  VMODALS.aldeao = function (i) {
    let h = _aldeao(i); if (!h || i >= S.pop) return h;
    const dishes = Object.keys(RECIPES).filter(k => S.pantry[k] > 0);
    h += `<div class="card"><b>👒 Roupas</b>${wearHTML(i)}</div>`;
    if (dishes.length) h += `<div class="card"><b>🎁 Dar uma comidinha</b> <small class="muted">dá amizade</small><div class="chips">${dishes.map(k => `<button class="chip" data-a="giveDish" data-v="${k}" data-k="${i}">${RECIPES[k].e} ${RECIPES[k].n} ×${S.pantry[k]}</button>`).join('')}</div></div>`;
    return h;
  };
  const _album = VMODALS.album;
  VMODALS.album = function (p) { return `<div class="actions center"><button class="btn small" data-a="open" data-v="diario">📔 Diário da vila (${S.diary.length})</button></div>` + _album(p); };
}
{
  const _aldeoesExtra = aldeoesExtra;
  aldeoesExtra = function () { return _aldeoesExtra() + '<div class="actions center"><button class="btn" data-a="open" data-v="roupas">👒 Guarda-roupa</button><button class="btn" data-a="open" data-v="despensa">🧺 Despensa</button></div>'; };
  const _bldExtra = bldExtra;
  bldExtra = function (b) {
    let h = _bldExtra(b);
    if (b.t === 'horta') h += hortaHTML(b);
    if (b.t === 'padaria' || b.t === 'taverna') h += kitchenHTML(b);
    if (b.t !== 'centro' && b.t !== 'coreto') { const why = buildBlock(b.t); h += `<div class="actions center"><button class="btn small" data-a="again" data-v="${b.t}" ${why ? `disabled title="${esc(why)}"` : ''}>🔁 ${isDeco(b.t) ? 'Colocar mais um igual' : 'Construir outro igual'}</button></div>`; }
    return h;
  };
  const _configExtra = configExtra;
  configExtra = function () {
    return _configExtra() + `<hr><b>🔤 Tamanho do texto</b><div class="chips">${TEXT_SIZES.map(([v, n]) => `<button class="chip ${(OPT.tz || 1) === v ? 'on' : ''}" data-a="optTz" data-v="${v}">${n}</button>`).join('')}</div>
      <hr><b>🔋 Economia de bateria</b><br><small>Anima o mapa mais devagar e com menos detalhe. Bom para celular com pouca bateria.</small>
      <div class="actions"><button class="btn ${OPT.eco ? 'go' : ''}" data-a="optEco">${OPT.eco ? '🔋 Economia ligada' : '🔋 Ligar economia'}</button></div>
      <hr><div class="actions"><button class="btn" data-a="open" data-v="ajuda">❓ Ajuda rápida</button></div>`;
  };
  const _tapVidaHit = tapVidaHit;
  tapVidaHit = function (h) {
    if (h.kind === 'bld' && W.own && h.ref.t === 'horta' && hortaReady(h.ref)) { harvestHorta(h.ref); renderHUD(); return true; }
    return _tapVidaHit(h);
  };
  const _tapVidaFirst = tapVidaFirst;
  tapVidaFirst = function (w, sx, sy) {
    if (_tapVidaFirst(w, sx, sy)) return true;
    if (W.own && (feiraOn() || colheitaOn())) {
      const tx = w.x / TS, ty = w.y / TS, s = stallSpots().find(s => tx >= s.x - 0.1 && tx <= s.x + 1.1 && ty >= s.y - 0.4 && ty <= s.y + 1);
      if (s) { openModal(feiraOn() ? 'feira' : 'colheita'); return true; }
    }
    return false;
  };
  const _vidaTick = vidaTick;
  vidaTick = function () {
    _vidaTick();
    if (!W.own || !S || noSave) return;
    applyWear();
    if (feiraOn() && S.nextVisitor - now() > 2 * MIN) S.nextVisitor = now() + rnd(1, 2) * MIN; // sábado tem mais visitantes
    try { diaryTick(); } catch (e) { console.warn(e); }
    if (S.regions == null) checkRegions(true);
    if (!S.help.tour && !modal && !pending.length && now() - S.created < 10 * MIN) { S.help.tour = 1; openModal('ajuda'); }
  };
  const _vidaHUD = vidaHUD;
  vidaHUD = function () {
    _vidaHUD();
    const col = $('#leftcol'); if (!col || !S) return;
    let fb = $('#feiraBtn');
    if (!fb) { $('#huntBtn').insertAdjacentHTML('afterend', '<button id="feiraBtn" class="floatbtn feira" data-a="open" data-v="feira" hidden></button><button id="colheitaBtn" class="floatbtn colheita" data-a="open" data-v="colheita" hidden>🎃<span>Festa da colheita</span></button><button id="buffCard" class="floatbtn buffs" data-a="open" data-v="despensa" hidden></button>'); fb = $('#feiraBtn'); }
    const own = W.own && !noSave;
    fb.hidden = !own || !feiraOn();
    if (!fb.hidden) { const left = feiraOffers().filter(o => !(S.feira.d === dayStr() && S.feira.b[o.id])).length; const txt = `🧺<span>Feira${left ? ` · ${left}` : ''}</span>`; if (fb.innerHTML !== txt) fb.innerHTML = txt; }
    $('#colheitaBtn').hidden = !own || !colheitaOn();
    const bc = $('#buffCard'), act = Object.keys(BUFFS).filter(buffOn);
    bc.hidden = !own || !act.length;
    if (act.length) { const txt = act.map(k => `${BUFFS[k].e}<span>${fmtT(S.buffs[k] - now())}</span>`).join(''); if (bc.innerHTML !== txt) bc.innerHTML = txt; }
  };
}
// chapéu no seu retrato
function hudHat() {
  const av = document.querySelector('#top .who .av'); if (!av || !S) return;
  let h = av.querySelector('.avhat');
  const want = S.wear && S.wear.me && HATS[S.wear.me] ? HATS[S.wear.me].e : '';
  if (!want) { if (h) h.remove(); return; }
  if (!h) { h = document.createElement('i'); h.className = 'avhat'; av.appendChild(h); }
  if (h.textContent !== want) h.textContent = want;
}

// ======================================================
// DESEMPENHO E CARREGAMENTO SOB DEMANDA
// ======================================================
// árvores e pedras: cada uma vira uma figurinha pronta
// (desenhada uma vez só), em vez de redesenhar tronco e folhas todo quadro
const NODE_SPR = new Map(); let nodeSprScale = 0;
const NB = { x0: -1.6, y0: -2.7, w: 3.2, h: 3.7 }; // caixa da figurinha, em quadradinhos
{
  const _drawNode = drawNode;
  drawNode = function (ctx, n, t, season) {
    const sc = ctx.getTransform ? ctx.getTransform().a : 1;
    if (sc > 3.2 || ctx.globalAlpha < 1 || GFX !== 'hd') return _drawNode(ctx, n, t, season);
    const q = Math.pow(2, Math.ceil(Math.log2(sc) * 3 - 0.05) / 3); // tamanhos em degraus, para não refazer a cada passo do zoom
    if (q !== nodeSprScale) { NODE_SPR.clear(); nodeSprScale = q; }
    const D = NODES[n.t], f = D && D.a ? Math.round((n.a / D.a) * 4) : 0;
    const key = n.t + '|' + (n.sx ?? n.x) + '|' + (n.sy ?? n.y) + '|' + n.x + '|' + n.y + '|' + f + '|' + season;
    let c = NODE_SPR.get(key);
    if (!c) {
      const t0 = performance.now(); if (t0 - sprWin > 40) { sprWin = t0; sprSpent = 0; }
      if (sprSpent > 6) return _drawNode(ctx, n, t, season); // já gastou o tempo deste quadro: desenha direto
      const W2 = Math.ceil(NB.w * TS * q), H2 = Math.ceil(NB.h * TS * q);
      c = document.createElement('canvas'); c.width = W2; c.height = H2;
      const g = c.getContext('2d');
      g.setTransform(q, 0, 0, q, -(n.x + 0.5 + NB.x0) * TS * q, -(n.y + 0.5 + NB.y0) * TS * q);
      _drawNode(g, n, 0, season);
      if (NODE_SPR.size > 2500) NODE_SPR.delete(NODE_SPR.keys().next().value);
      NODE_SPR.set(key, c); sprSpent += performance.now() - t0;
    }
    const X = (n.x + 0.5 + NB.x0) * TS, Y = (n.y + 0.5 + NB.y0) * TS;
    if (n.t === 'arvore' && n.a > 0 && sc >= 0.85) {
      // o vento balança a copa: inclina a figurinha a partir do pé do tronco
      const ph = n.x * 0.7 + n.y, d = (Math.sin(t * 1.4 + ph) - Math.sin(ph)) * 1.4, base = (n.y + 0.5) * TS + 10, k = d / 24;
      ctx.save(); ctx.transform(1, 0, -k, 1, k * base, 0); ctx.drawImage(c, X, Y, NB.w * TS, NB.h * TS); ctx.restore();
    } else ctx.drawImage(c, X, Y, NB.w * TS, NB.h * TS);
  };
}
let sprWin = 0, sprSpent = 0;
// pedaços do chão: em vez de jogar tudo fora quando enche, tira só os mais antigos
function trimChunks(map, max) { while (map.size > max) map.delete(map.keys().next().value); }
{
  const _dg = drawGround;
  drawGround = function (g, ox, oy, w, h, season) { trimChunks(CHUNKS, 360); return _dg(g, ox, oy, w, h, season); };
  const _dgh = drawGroundHD;
  drawGroundHD = function (...a) { trimChunks(HD_CHUNKS, 200); return _dgh(...a); };
}

// minijogos: o arquivo só é baixado quando a pessoa abre o cantinho dos jogos
// (ou uns segundos depois de o jogo abrir, quando o celular está à toa)
let jogosP = null;
function needJogos() {
  if (typeof MG !== 'undefined') return Promise.resolve();
  if (jogosP) return jogosP;
  jogosP = new Promise((ok, bad) => {
    const sc = document.createElement('script'); sc.src = 'js/jogos.js';
    sc.onload = () => {
      for (const k of ['jogos', 'mg']) { const f = VMODALS[k]; MODALS[k] = HELP[k] ? arg => tipHTML(k) + f(arg) : f; }
      for (const k of ['mgOpen', 'mgStart']) ACTIONS[k] = VACTIONS[k];
      ok(); if (S && W.own) renderHUD();
    };
    sc.onerror = () => { jogosP = null; bad(); };
    document.head.appendChild(sc);
  });
  return jogosP;
}
Object.assign(VMODALS, {
  jogos(arg) { needJogos().then(() => { if (modal && modal.name === 'jogos') openModal('jogos', arg); }, () => toast('Sem internet para abrir os jogos agora 📶')); return '<h3>🎪 Cantinho dos jogos</h3><p class="center">Arrumando as barraquinhas... ⏳</p>'; },
  mg(id) { needJogos().then(() => openModal('mg', id)); return '<p class="center">Carregando... ⏳</p>'; },
});
Object.assign(VACTIONS, { mgOpen: id => needJogos().then(() => openModal('mg', id)), mgStart: id => needJogos().then(() => ACTIONS.mgStart(id)) });
const idleRun = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 15000 }) : setTimeout(f, 3000));

// botões da esquerda: recolhidos (só o ícone) ou abertos
function applyLeftCol() {
  document.body.classList.toggle('lcmini', OPT.lcOpen !== true);
  const b = document.querySelector('#lcToggle');
  if (b) { b.innerHTML = OPT.lcOpen ? '◀<span>Recolher</span>' : '▶'; b.title = OPT.lcOpen ? 'Recolher os botões' : 'Mostrar os botões com o nome'; }
}
VACTIONS.lcToggle = () => { OPT.lcOpen = !OPT.lcOpen; saveOpt(); applyLeftCol(); };

// coisas que só existem depois que o ui.js carregou
var STATIC_EXTRA;
function lateSetup() {
  applyLeftCol();
  setTimeout(() => idleRun(() => needJogos().catch(() => {})), 4000);
  for (const k of STATIC_EXTRA) STATIC_MODALS.add(k);
  for (const name in HELP) {
    const f = MODALS[name]; if (typeof f !== 'function') continue;
    MODALS[name] = arg => tipHTML(name) + f(arg);
  }
  const _expandir = MODALS.expandir;
  MODALS.expandir = () => _expandir() + `<div class="card"><b>🧭 Regiões do vale</b>${Object.keys(BIOMES).map(k => { const B = BIOMES[k], got = S.regions && S.regions[k]; return `<div class="row"><span>${B.e} <b>${B.n}</b> ${B.dir}</span><small>${got ? '✅ já é sua' : 'longe do centro'}</small></div><small class="muted">${B.d}</small>`; }).join('')}</div>`;
  const _renderHUD = renderHUD;
  renderHUD = function () { _renderHUD(); hudHat(); };
  const _startPlacing = startPlacing;
  startPlacing = function (t, moveId) {
    brushMode = ''; brushIds = new Set();
    _startPlacing(t, moveId);
    const can = !!ghost && !moveId && isDeco(t);
    $('#brushBtn').hidden = !can; $('#eraseBtn').hidden = !can;
    $('#brushBtn').classList.remove('go'); $('#eraseBtn').classList.remove('go');
  };
  const _startMoveNode = startMoveNode;
  startMoveNode = function (i) { brushMode = ''; _startMoveNode(i); $('#brushBtn').hidden = true; $('#eraseBtn').hidden = true; };
  const _endPlacing = endPlacing;
  endPlacing = function () { brushMode = ''; stroke = null; _endPlacing(); };
  const _resize = resize;
  resize = function () { _resize(); if (OPT.eco && dpr > 1) { dpr = 1; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); } };
  if (OPT.eco) resize();
  if (S && !noSave) checkRegions(true);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lateSetup); else setTimeout(lateSetup, 0);
