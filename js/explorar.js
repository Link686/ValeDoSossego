// Vale do Sossego — barco, caverna, mapa do tesouro, coleções, museu, vila mais bonita,
// interior das casas, flores pintadas e placas (carregado depois do fazenda.js)
'use strict';

EXTRA_STATE.boat = null;
EXTRA_STATE.cave = { d: 1, day: '', n: 0, run: null };
EXTRA_STATE.tmap = { p: [0, 0, 0, 0], spot: null, done: 0 };
EXTRA_STATE.net = 0;
EXTRA_STATE.shellT = {};
EXTRA_STATE.museuT = 0;
EXTRA_STATE.beauty = {};

// ======================================================
// CONSTRUÇÕES: CAIS, MINA E MUSEU
// ======================================================
Object.assign(BUILDINGS, {
  cais:  { n: 'Cais do barco', e: '⛵', w: 2, h: 2, lv: 6, cost: { madeira: 220, ferro: 30 }, t: 180, max: () => 1,
    d: 'Fica na beira do mar (a praia é a leste: expanda para chegar lá). O barco sai para pescar em alto-mar ou visitar a ilha dos tesouros.' },
  mina:  { n: 'Entrada da caverna', e: '⛏️', w: 2, h: 2, lv: 7, cost: { madeira: 150, pedra: 150, ferro: 40 }, t: 200, max: () => 1,
    d: 'Fica na montanha (ao norte: expanda para chegar lá). Explore a caverna com a lanterna e ache cristais, ferro, ouro e pedaços de mapa.' },
  museu: { n: 'Museu da vila', e: '🏛️', w: 3, h: 2, lv: 8, cost: { madeira: 150, pedra: 300, ouro: 150 }, t: 300, max: () => 1, deco: 5,
    d: 'Expõe suas coleções e troféus. Cada página completa do álbum vira uma sala: a vila fica mais feliz e os visitantes pagam ingresso.' },
});
Object.assign(UPH, { cais: 10, mina: 22, museu: 36 });
Object.assign(BLD_TOP, { cais: 0.3, mina: 1.2, museu: 1.5 });
{
  const _placeBlock = placeBlock;
  placeBlock = function (t, x, y, ignoreId) {
    const why = _placeBlock(t, x, y, ignoreId); if (why) return why;
    const D = BUILDINGS[t];
    if (t === 'cais') { let near = false; for (let yy = y - 2; yy < y + D.h + 2 && !near; yy++) for (let xx = x - 2; xx < x + D.w + 3 && !near; xx++) if (isSea(xx, yy)) near = true; if (!near) return 'O cais precisa ficar na beira do mar 🏖️'; }
    if (t === 'mina') { for (let yy = y; yy < y + D.h; yy++) for (let xx = x; xx < x + D.w; xx++) if (biomeAt(xx, yy) !== 'montanha') return 'A caverna precisa ficar na montanha ⛰️'; }
    return null;
  };
}

// ---------- barco ----------
const SEAFISH = [
  { id: 'sardinha', n: 'Sardinha', e: '🐟', r: 1 }, { id: 'tainha', n: 'Tainha', e: '🐟', r: 1 }, { id: 'robalo', n: 'Robalo', e: '🐠', r: 2 },
  { id: 'lula', n: 'Lula', e: '🦑', r: 2 }, { id: 'baiacu', n: 'Baiacu', e: '🐡', r: 2 }, { id: 'polvo', n: 'Polvo', e: '🐙', r: 3 },
  { id: 'arraia', n: 'Arraia', e: '🐟', r: 3 }, { id: 'cavalo', n: 'Cavalo-marinho', e: '🦄', r: 3 }, { id: 'atum', n: 'Atum gigante', e: '🐟', r: 3 },
  { id: 'baleia', n: 'Tubarão-baleia', e: '🦈', r: 4 },
];
const TRIPS = {
  pesca: { n: 'Pescar em alto-mar', e: '🎣', min: 20, cost: L => ({ comida: 60 + L * 5 }), d: 'Volta com peixes do mar para o álbum e para a cozinha.' },
  ilha:  { n: 'Ilha dos tesouros', e: '🏝️', min: 90, cost: L => ({ comida: 150 + L * 10, ouro: 30 }), d: 'Ouro, conchas raras, às vezes ampulheta, roupa ou um pedaço do mapa do tesouro.' },
};
const rollR = (list, bonus = 0) => { const w = r => [0, 60, 28, 10 + bonus, 2 + bonus / 2][r], tot = list.reduce((a, x) => a + w(x.r), 0); let x = Math.random() * tot; for (const it of list) { x -= w(it.r); if (x <= 0) return it; } return list[0]; };
function boatGo(k) {
  const T = TRIPS[k]; if (!T || S.boat || maxLvType('cais') < 1) return;
  const c = T.cost(S.level); if (!has(c)) { toast('Recursos insuficientes', 'bad'); return; }
  pay(c); S.boat = { k, s: now(), e: now() + Math.round(T.min * MIN / (1 + 0.1 * (maxLvType('cais') - 1))) };
  sfx('pop'); toast(`⛵ O barco saiu: ${T.e} ${T.n}! Volta em ${fmtT(S.boat.e - now())}`);
}
const boatBack = () => S.boat && now() >= S.boat.e;
function boatCollect() {
  if (!boatBack()) return;
  const k = S.boat.k, L = S.level, got = [], r = {};
  S.boat = null;
  if (k === 'pesca') {
    const n = rnd(2, 4);
    for (let i = 0; i < n; i++) { const f = rollR(SEAFISH, maxLvType('cais')); albumAdd('mar', f.id); got.push(f.e + ' ' + f.n); }
    S.pantry.peixe = (S.pantry.peixe || 0) + n; r.comida = 80 + L * 10; r.xp = 20;
  } else {
    r.ouro = 150 + L * 15; r.xp = 40; if (Math.random() < 0.5) r.amp = 1;
    for (let i = 0; i < 2; i++) { const s = rollR(SHELLS, 6); albumAdd('co', s.id); got.push(s.e + ' ' + s.n); }
    if (Math.random() < 0.5) got.push(addMapPiece('na ilha'));
    if (Math.random() < 0.15 && typeof giveWear === 'function') giveWear('🏝️ Achou na ilha:');
  }
  grant(r); sfx('win');
  openModal('message', { t: '⛵ O barco voltou!', m: `${got.filter(Boolean).map(x => `<div>${x}</div>`).join('')}<br>${rewardText(r)}` });
  S.stats.boats = (S.stats.boats || 0) + 1;
  if (S.stats.boats === 1 && typeof diaryAdd === 'function') diaryAdd('⛵', 'Primeira viagem de barco da vila');
}
function caisHTML(b) {
  if (b.l < 1) return '';
  if (S.boat) {
    const T = TRIPS[S.boat.k], back = boatBack();
    return `<div class="card"><div class="row"><span class="be">${T.e}</span><div class="grow1"><b>${T.n}</b> ${back ? '· voltou! 🎉' : `· volta em ${fmtT(S.boat.e - now())}`}
      <div class="bar"><i style="width:${Math.round(clamp((now() - S.boat.s) / (S.boat.e - S.boat.s), 0, 1) * 100)}%"></i></div></div>${back ? '<button class="btn go" data-a="boatCollect">📦 Ver o que trouxe</button>' : ''}</div></div>`;
  }
  return `<div class="card"><b>⛵ Para onde o barco vai?</b>${Object.keys(TRIPS).map(k => { const T = TRIPS[k], c = T.cost(S.level), ok = has(c); return `<div class="seed"><span class="be">${T.e}</span><div class="grow1"><b>${T.n}</b> · ${fmtT(T.min * MIN)}<br><small>${costChips(c)} · ${T.d}</small></div><button class="btn small ${ok ? 'go' : ''}" data-a="boatGo" data-v="${k}" ${ok ? '' : 'disabled'}>Ir</button></div>`; }).join('')}</div>`;
}

// ---------- caverna ----------
const CRYS = [
  { id: 'quartzo', n: 'Quartzo', e: '🤍', d: 1, c: '#f0f0f8' }, { id: 'ametista', n: 'Ametista', e: '💜', d: 1, c: '#a868e0' }, { id: 'citrino', n: 'Citrino', e: '💛', d: 2, c: '#f6c030' },
  { id: 'turmalina', n: 'Turmalina', e: '🩷', d: 3, c: '#ff7ab0' }, { id: 'esmeralda', n: 'Esmeralda', e: '💚', d: 4, c: '#30c070' }, { id: 'safira', n: 'Safira', e: '💙', d: 5, c: '#3a70e0' },
  { id: 'rubi', n: 'Rubi', e: '❤️', d: 6, c: '#e0283c' }, { id: 'diamante', n: 'Diamante', e: '💎', d: 8, c: '#bff4ff' },
];
const CAVE_PLAYS = 3, CAVE_N = 6, TORCHES = 11;
function caveLeft() { const d = dayStr(); if (S.cave.day !== d) { S.cave.day = d; S.cave.n = 0; } return CAVE_PLAYS - S.cave.n; }
function caveStart() {
  if (S.cave.run) return;
  if (caveLeft() <= 0) { toast('A lanterna precisa recarregar: volte amanhã 🔦', 'bad'); return; }
  S.cave.n++;
  const N = CAVE_N * CAVE_N, cells = new Array(N).fill(0), put = v => { let i; do i = Math.floor(Math.random() * N); while (cells[i]); cells[i] = v; };
  const avail = CRYS.filter(c => c.d <= S.cave.d);
  for (let i = 0; i < 3; i++) { const top = avail.slice(-3), c = Math.random() < 0.55 ? pick(top) : pick(avail); put('c:' + c.id); }
  put('fe'); put('fe'); put('ou');
  if (S.tmap.p.includes(0) && !S.tmap.spot && Math.random() < 0.3) put('map');
  put('bat'); if (S.cave.d >= 4) put('bat');
  S.cave.run = { cells, open: [], torch: TORCHES, got: [] };
}
function caveHint(run, i) { let n = 0; const x = i % CAVE_N, y = Math.floor(i / CAVE_N); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if ((dx || dy) && xx >= 0 && yy >= 0 && xx < CAVE_N && yy < CAVE_N) { const v = run.cells[yy * CAVE_N + xx]; if (v && v !== 'bat' && !run.open.includes(yy * CAVE_N + xx)) n++; } } return n; }
function caveTap(i) {
  const run = S.cave.run; if (!run || run.torch <= 0 || run.open.includes(i)) return;
  run.open.push(i); run.torch--;
  const v = run.cells[i];
  if (v === 'bat') { run.torch = Math.max(0, run.torch - 2); sfx('bad'); toast('🦇 Um morcego assustou e apagou 2 tochas!', 'bad'); }
  else if (v) { run.got.push(v); sfx('coin'); }
  else sfx('pop');
  if (run.torch <= 0) caveEnd();
}
function caveEnd() {
  const run = S.cave.run; if (!run) return;
  S.cave.run = null;
  const L = S.level, r = { xp: 15 }, lines = [];
  for (const v of run.got) {
    if (v.startsWith('c:')) { const c = CRYS.find(x => x.id === v.slice(2)); albumAdd('cr', c.id); r.ouro = (r.ouro || 0) + 20 + c.d * 15; lines.push(`${c.e} ${c.n}`); }
    else if (v === 'fe') { r.ferro = (r.ferro || 0) + 40 + L * 6; }
    else if (v === 'ou') { r.ouro = (r.ouro || 0) + 50 + L * 8; }
    else if (v === 'map') lines.push(addMapPiece('na caverna'));
  }
  const crys = run.got.filter(v => v.startsWith('c:')).length;
  if (crys >= 2 && S.cave.d < 10) { S.cave.d++; lines.push(`⬇️ Achou uma passagem mais funda: profundidade ${S.cave.d}!`); }
  grant(r); sfx('win');
  openModal('message', { t: '⛏️ Saindo da caverna', m: `${lines.filter(Boolean).map(x => `<div>${x}</div>`).join('') || '<div>Só pedra desta vez...</div>'}<br>${rewardText(r)}` });
}
function caveHTML() {
  const run = S.cave.run, left = caveLeft();
  let h = `<h3>⛏️ Caverna</h3><p class="center"><small>Profundidade <b>${S.cave.d}</b> · toque nas pedras para iluminar. O número diz quantos tesouros tem em volta. Cuidado com os 🦇!</small></p>`;
  if (!run) return h + `<div class="card center"><p>🔦 ${left > 0 ? `${left} exploração(ões) hoje` : 'A lanterna recarrega amanhã'}</p><button class="btn go bigbtn" data-a="caveStart" ${left > 0 ? '' : 'disabled'}>🔦 Entrar na caverna</button></div>`;
  const cells = run.cells.map((v, i) => {
    if (!run.open.includes(i)) return `<button class="cv" data-a="caveTap" data-v="${i}"></button>`;
    const lab = v === 'bat' ? '🦇' : v === 'fe' ? '🔩' : v === 'ou' ? '🪙' : v === 'map' ? '🗺️' : v ? CRYS.find(c => c.id === v.slice(2)).e : (caveHint(run, i) || '');
    return `<button class="cv open ${v ? 'hit' : ''}">${lab}</button>`;
  }).join('');
  return h + `<div class="center"><b>🔥 ${run.torch} tocha(s)</b> · achados: ${run.got.length}</div><div class="cave">${cells}</div><div class="actions center"><button class="btn small" data-a="caveEnd">🚪 Sair com o que achou</button></div>`;
}

// ---------- mapa do tesouro ----------
function addMapPiece(where) {
  const p = S.tmap.p, i = p.indexOf(0); if (i < 0 || S.tmap.spot) return '';
  p[i] = 1; sfx('star');
  const n = p.filter(Boolean).length;
  if (n >= 4) {
    const c = wCentro(), g = occGrid();
    for (let tries = 0; tries < 300; tries++) {
      const a = Math.random() * 6.28, r = 8 + Math.random() * Math.max(4, S.R - 10), x = Math.round(c.x + 1 + Math.cos(a) * r), y = Math.round(c.y + 1 + Math.sin(a) * r);
      if (inTerritory(x, y, 1, 1) && !g[y * MAP + x] && !isSea(x, y)) { S.tmap.spot = { x, y }; break; }
    }
    toast('🗺️ O mapa está completo! Abra 🗺️ Mapa do tesouro e vá cavar no X', 'good');
  } else toast(`🗺️ Pedaço do mapa do tesouro (${n}/4) ${where}!`, 'good');
  return `🗺️ Pedaço do mapa (${n}/4)`;
}
const DIRS = ['leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste'];
function tmapHTML() {
  const T = S.tmap, n = T.p.filter(Boolean).length, sp = T.spot;
  const pieces = T.p.map((v, i) => `<div class="mp ${v ? 'on' : ''}">${v ? ['🌲', '⛰️', '🌊', '🏡'][i] : '❓'}</div>`).join('');
  let h = `<h3>🗺️ Mapa do tesouro</h3><div class="mps">${pieces}</div>`;
  if (!sp) return h + `<p class="center"><small>${n}/4 pedaços. Eles aparecem na ⛏️ caverna, na 🏝️ ilha do barco, nas 🐚 conchas da praia e de vez em quando na 🎣 pescaria.</small></p>${T.done ? `<p class="center"><small>Tesouros achados: ${T.done}</small></p>` : ''}`;
  const c = wCentro(), dx = sp.x - (c.x + 1), dy = sp.y - (c.y + 1), a = Math.atan2(dy, dx), dir = DIRS[(Math.round(a / (Math.PI / 4)) + 8) % 8], dist = Math.round(Math.hypot(dx, dy));
  return h + `<div class="card center">❌ marca o lugar: uns <b>${dist} passos ao ${dir}</b> do centro da vila.<br><small>Toque no X no mapa para cavar.</small><div class="actions center"><button class="btn go" data-a="tmapShow">🔎 Mostrar no mapa</button></div></div>`;
}
function digTreasure() {
  const T = S.tmap, sp = T.spot; if (!sp) return;
  T.spot = null; T.p = [0, 0, 0, 0]; T.done++;
  const L = S.level, r = { ouro: 400 + L * 40, amp: 3, festa: 1, xp: 120 };
  grant(r); burst('confetti', sp.x + 0.5, sp.y + 0.5, 40); burst('sparkle', sp.x + 0.5, sp.y + 0.5, 20); sfx('win');
  if (typeof giveWear === 'function') giveWear('🏴‍☠️ No baú do tesouro tinha:', T.done === 1 ? 'pirata' : undefined);
  openModal('message', { t: '🏴‍☠️ Tesouro!', m: `Um baú antigo cheio de moedas!<br><br>${rewardText(r)}` });
  if (typeof diaryAdd === 'function') diaryAdd('🏴‍☠️', `A vila achou o tesouro do mapa (nº ${T.done})`);
}

// ======================================================
// COLEÇÕES
// ======================================================
const INSECTS = [
  { id: 'borbazul', n: 'Borboleta-azul', e: '🦋', r: 1, se: ['primavera', 'verao'], c: '#3a8ad8' },
  { id: 'borbamarela', n: 'Borboleta-amarela', e: '🦋', r: 1, c: '#f6d04a' },
  { id: 'joaninha', n: 'Joaninha', e: '🐞', r: 1, se: ['primavera', 'verao', 'outono'], c: '#e8463c' },
  { id: 'abelha', n: 'Abelha', e: '🐝', r: 1, se: ['primavera', 'verao'], c: '#f0b020' },
  { id: 'libelula', n: 'Libélula', e: '🪰', r: 2, agua: 1, c: '#3cc0b8' },
  { id: 'besouro', n: 'Besouro', e: '🪲', r: 2, c: '#3a5a3a' },
  { id: 'grilo', n: 'Grilo', e: '🦗', r: 2, se: ['verao', 'outono'], c: '#6a8a3a' },
  { id: 'cigarra', n: 'Cigarra', e: '🪳', r: 2, se: ['verao'], c: '#8a7a5a' },
  { id: 'vagalume', n: 'Vaga-lume', e: '✨', r: 2, nt: 1, se: ['primavera', 'verao'], c: '#e8ff70' },
  { id: 'mariposa', n: 'Mariposa', e: '🦋', r: 2, nt: 1, c: '#c8b8a0' },
  { id: 'louva', n: 'Louva-a-deus', e: '🦗', r: 3, c: '#5cae45' },
  { id: 'monarca', n: 'Borboleta-monarca', e: '🦋', r: 3, se: ['outono'], c: '#f08a24' },
];
const SHELLS = [
  { id: 'comum', n: 'Concha comum', e: '🐚', r: 1 }, { id: 'vieira', n: 'Vieira', e: '🐚', r: 1 }, { id: 'buzio', n: 'Búzio', e: '🐚', r: 2 },
  { id: 'caramujo', n: 'Caramujo-do-mar', e: '🐌', r: 2 }, { id: 'estrela', n: 'Estrela-do-mar', e: '⭐', r: 2 }, { id: 'ourico', n: 'Ouriço-do-mar', e: '🟣', r: 3 },
  { id: 'rosa', n: 'Concha rosa', e: '🩷', r: 3 }, { id: 'nautilus', n: 'Náutilo', e: '🐚', r: 3 }, { id: 'perola', n: 'Pérola', e: '🦪', r: 4 },
];
ALBUM_PAGES.push(
  { id: 'in', n: 'Insetos', e: '🦋', items: () => INSECTS.map(b => ({ id: b.id, n: b.n, e: b.e, x: [RARE_N[b.r], b.se ? 'só ' + b.se.map(s => SEASONS[s].n.toLowerCase()).join(', ') : '', b.nt ? 'à noite' : '', b.agua ? 'perto da água' : ''].filter(Boolean).join(' · ') })), r: { ouro: 300, amp: 2 } },
  { id: 'co', n: 'Conchas', e: '🐚', items: () => SHELLS.map(s => ({ id: s.id, n: s.n, e: s.e, x: `${RARE_N[s.r]} · conchinhas da praia e ilha` })), r: { ouro: 300, festa: 1 } },
  { id: 'cr', n: 'Cristais', e: '💎', items: () => CRYS.map(c => ({ id: c.id, n: c.n, e: c.e, x: `Caverna, profundidade ${c.d}+` })), r: { ouro: 500, amp: 3 } },
  { id: 'mar', n: 'Peixes do mar', e: '🦈', items: () => SEAFISH.map(f => ({ id: f.id, n: f.n, e: f.e, x: `${RARE_N[f.r]} · barco em alto-mar` })), r: { ouro: 400, amp: 2 } },
  { id: 're', n: 'Receitas', e: '🍳', items: () => Object.keys(RECIPES).map(k => ({ id: k, n: RECIPES[k].n, e: RECIPES[k].e, x: BUILDINGS[RECIPES[k].at].e + ' ' + BUILDINGS[RECIPES[k].at].n })), r: { comida: 1500, festa: 2 } },
);
{
  const _cook = cook;
  cook = function (k) { const had = S.pantry[k] || 0; _cook(k); if ((S.pantry[k] || 0) > had) albumAdd('re', k); };
  if (typeof keepFish === 'function') { const _keepFish = keepFish; keepFish = function (c) { const r = _keepFish(c); if (Math.random() < 0.05) addMapPiece('dentro de uma garrafa pescada'); return r; }; }
}
// insetos voando pela tela
function bugOk(B) {
  const se = seasonOf(), night = isNight();
  if (B.se && !B.se.includes(se)) return false;
  if (!!B.nt !== night) return false;
  if (se === 'inverno' && !B.nt) return B.id === 'besouro';
  return true;
}
function updBugs(dt) {
  if (!W.own || !S || S.level < 3 || typeof cam === 'undefined') { W.bugs = []; return; }
  W.bugs = (W.bugs || []).filter(b => (b.life += dt) < b.max);
  if (W.bugs.length < 3 && Math.random() < dt * 0.12 && weatherNow().k !== 'chuva') {
    const vw = cw / cam.z / TS, vh = ch / cam.z / TS, x = cam.x / TS + (Math.random() - 0.5) * vw * 0.8, y = cam.y / TS + (Math.random() - 0.5) * vh * 0.7;
    if (inTerritory(Math.floor(x), Math.floor(y), 1, 1)) {
      const water = waterSpots().some(s => Math.hypot(s.x - x, s.y - y) < 6);
      const pool = INSECTS.filter(B => bugOk(B) && (!B.agua || water));
      if (pool.length) { const B = rollR(pool); W.bugs.push({ k: B.id, x, y, ox: x, oy: y, ph: Math.random() * 9, life: 0, max: 20 + Math.random() * 15 }); }
    }
  }
  for (const b of W.bugs) { b.ph += dt; const B = INSECTS.find(x => x.id === b.k), sp = B.id === 'joaninha' || B.id === 'besouro' || B.id === 'louva' ? 0.15 : 0.7; b.x = b.ox + Math.sin(b.ph * sp * 1.3) * 1.6 + Math.sin(b.ph * 2.1) * 0.2; b.y = b.oy + Math.sin(b.ph * sp) * 1.1; b.dir = Math.cos(b.ph * sp * 1.3) > 0 ? 1 : -1; }
}
function catchBug(b) {
  if (!S.net) { openModal('message', { t: '🥅 Rede de borboleta', m: `Para pegar insetos você precisa de uma rede. Eles vão para o 📖 álbum (e voltam livres para a natureza 🌿).<div class="actions center"><button class="btn go" data-a="buyNet">🥅 Comprar rede (60 🪙)</button></div>` }); return; }
  W.bugs = W.bugs.filter(x => x !== b);
  const B = INSECTS.find(x => x.id === b.k), first = !albumHas('in', b.k);
  albumAdd('in', b.k); gainXP(first ? 15 : 3); burst('sparkle', b.x, b.y, 8); sfx('pop');
  if (!first) toast(`🥅 Pegou ${B.e} ${B.n}! (já tinha no álbum: soltou de novo 🌿)`);
}
function bugHD(ctx, b, t) {
  const B = INSECTS.find(x => x.id === b.k), px = b.x * TS, py = b.y * TS - 14, f = Math.sin(t * 30 + b.ph) * 0.8, E = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.2, rx), ry, 0, 0, 7); ctx.fill(); };
  if (B.id === 'vagalume') { const a = 0.5 + Math.sin(t * 4 + b.ph) * 0.5; const g = ctx.createRadialGradient(px, py, 0, px, py, 8); g.addColorStop(0, `rgba(230,255,120,${a})`); g.addColorStop(1, 'rgba(230,255,120,0)'); ctx.fillStyle = g; ctx.fillRect(px - 8, py - 8, 16, 16); E(px, py, 1.4, 1.4, '#f0ff90'); return; }
  if (B.id === 'joaninha' || B.id === 'besouro' || B.id === 'louva' || B.id === 'grilo' || B.id === 'cigarra') { E(px, py + 12, 2.8, 2.2, B.c); if (B.id === 'joaninha') { E(px - 0.8, py + 11.5, 0.6, 0.6, '#111'); E(px + 1, py + 12.6, 0.6, 0.6, '#111'); } E(px + b.dir * 2.4, py + 11.4, 1.2, 1.2, '#222'); return; }
  E(px - 2.6, py - 1, 3 * Math.abs(f), 2.4, B.c); E(px + 2.6, py - 1, 3 * Math.abs(f), 2.4, B.c); E(px - 2, py + 1.5, 2 * Math.abs(f), 1.6, B.c); E(px + 2, py + 1.5, 2 * Math.abs(f), 1.6, B.c);
  E(px, py, 0.9, 2.6, '#3a2a20');
}
function bugP(g, b, t) {
  const B = INSECTS.find(x => x.id === b.k), X = Math.round(b.x * PT), Y = Math.round(b.y * PT) - 8, f = Math.floor(t * 12 + b.ph) & 1;
  if (B.id === 'vagalume') { pr(g, X, Y, 1, 1, Math.sin(t * 4 + b.ph) > 0 ? '#f0ff90' : '#8a9a40'); return; }
  if (['joaninha', 'besouro', 'louva', 'grilo', 'cigarra'].includes(B.id)) { pr(g, X - 1, Y + 7, 2, 1, B.c); return; }
  pr(g, X - 1 - f, Y, 1, 1 + f, B.c); pr(g, X + 1 + f, Y, 1, 1 + f, B.c); pr(g, X, Y, 1, 2, '#3a2a20');
}

// ======================================================
// MUSEU
// ======================================================
const albumPagesDone = () => ALBUM_PAGES.filter(p => albumDone(p.id)).length;
const museuRate = () => (10 + 10 * albumPagesDone()) * maxLvType('museu'); // ouro por hora
function museuHave() { if (!S.museuT) S.museuT = now(); return Math.floor(Math.min(6 * H, now() - S.museuT) / H * museuRate()); }
function museuCollect() { const n = museuHave(); if (n < 1) return; S.museuT = now(); grant({ ouro: n }); sfx('coin'); toast(`🎟️ Ingressos do museu: +${n} 🪙`, 'good'); }
function museuHTML(b) {
  if (b.l < 1) return '';
  const rows = ALBUM_PAGES.map(p => { const tot = p.items().length, n = albumCount(p.id), done = n >= tot; return `<div class="row"><span>${p.e} ${p.n} ${done ? '🏆' : ''}</span><small>${n}/${tot}</small></div><div class="bar"><i style="width:${Math.round(n / tot * 100)}%"></i></div>`; }).join('');
  const st = S.stats, troph = [
    S.abob && S.abob.kg ? `🎃 Maior abóbora do mês: ${S.abob.kg} kg` : '',
    S.cave.d > 1 ? `⛏️ Caverna explorada até a profundidade ${S.cave.d}` : '',
    S.tmap.done ? `🏴‍☠️ Tesouros achados: ${S.tmap.done}` : '',
    st.bestBeauty ? `🌸 Melhor nota de vila bonita: ${st.bestBeauty}` : '',
    st.boats ? `⛵ Viagens de barco: ${st.boats}` : '',
  ].filter(Boolean);
  const have = museuHave();
  return `<div class="card"><div class="row"><span class="be">🎟️</span><div class="grow1"><b>Ingressos: ${have} 🪙</b><br><small>${museuRate()} 🪙 por hora · ${albumPagesDone()} sala(s) completa(s) · guarda até 6 h</small></div><button class="btn ${have ? 'go' : ''}" data-a="museuCollect" ${have ? '' : 'disabled'}>Recolher</button></div></div>
    <div class="card"><b>🖼️ Salas (páginas do álbum)</b>${rows}<div class="actions"><button class="btn small" data-a="open" data-v="album">📖 Abrir o álbum</button></div></div>
    ${troph.length ? `<div class="card"><b>🏆 Troféus</b><br><small>${troph.join('<br>')}</small></div>` : ''}`;
}

// ======================================================
// VILA MAIS BONITA DO MÊS
// ======================================================
function beautyScore() {
  const decos = S.blds.filter(b => isDeco(b.t)), cnt = f => decos.filter(f).length;
  const houses = S.blds.filter(b => b.t === 'casa' && b.l > 0), cozy = houses.filter(b => b.inner && Object.keys(b.inner).length >= 4).length;
  const D = t => DECOS[t] || {};
  const parts = [
    { n: '✨ Enfeites', v: Math.min(1, decos.length / 60), tip: 'Coloque mais enfeites pela vila (aba ✨ Decoração).' },
    { n: '🎨 Variedade', v: Math.min(1, new Set(decos.map(b => b.t)).size / 22), tip: 'Use enfeites diferentes: cada tipo novo conta.' },
    { n: '🌷 Flores e árvores', v: Math.min(1, cnt(b => D(b.t).g === 'arv' || D(b.t).g === 'flor') / 35), tip: 'Plante flores e árvores de enfeite (o pincel 🖌️ ajuda!).' },
    { n: '🌊 Água', v: Math.min(1, cnt(b => D(b.t).agua || D(b.t).g === 'rio') / 14 + built('lago').length * 0.15), tip: 'Um riacho, lago, fonte ou cachoeira deixa tudo mais bonito.' },
    { n: '🛤️ Caminhos e praça', v: Math.min(1, cnt(b => D(b.t).flat && D(b.t).link && D(b.t).g !== 'rio') / 30), tip: 'Faça caminhos de pedra e piso na praça.' },
    { n: '😄 Felicidade', v: mood().felV / 100, tip: 'Aldeões felizes deixam a vila mais bonita.' },
    { n: '🛋️ Casas aconchegantes', v: houses.length ? cozy / houses.length : 0, tip: 'Mobilie as casas por dentro (toque numa casa → 🛋️ Ver por dentro).' },
  ];
  const br = S.blds.filter(b => b.broken).length;
  const score = Math.max(0, Math.round((parts.reduce((a, p) => a + p.v, 0) / parts.length * 10 - br * 0.3) * 10) / 10);
  return { score, parts, br };
}
const beautyMonth = () => dayStr().slice(0, 7);
const beautyOpen = () => new Date().getDate() >= 25;
function beautyEnter() {
  const m = beautyMonth(); if (!beautyOpen() || S.beauty[m] != null) return;
  const { score } = beautyScore(); S.beauty[m] = score; S.stats.bestBeauty = Math.max(S.stats.bestBeauty || 0, score);
  const L = S.level, r = score >= 9 ? { ouro: 400 + L * 30, amp: 3, festa: 2, xp: 100 } : score >= 7 ? { ouro: 250 + L * 20, amp: 2, xp: 60 } : score >= 5 ? { ouro: 120 + L * 10, amp: 1, xp: 30 } : { ouro: 50 + L * 5, xp: 15 };
  grant(r); sfx(score >= 7 ? 'win' : 'good'); burst('confetti', wCentro().x + 1.5, wCentro().y + 1.5, 30);
  if (score >= 9 && typeof giveWear === 'function') giveWear('🌸 Prêmio da vila mais bonita:', 'flores');
  if (typeof diaryAdd === 'function') diaryAdd('🌸', `Concurso da vila mais bonita: nota ${score}`);
  openModal('message', { t: '🌸 Vila mais bonita do mês', m: `Os jurados deram nota <b>${score}</b>!<br><br>Prêmio: ${rewardText(r)}` });
}
function beautyHTML() {
  const { score, parts, br } = beautyScore(), m = beautyMonth(), done = S.beauty[m];
  const weak = [...parts].sort((a, b) => a.v - b.v).slice(0, 3);
  return `<h3>🌸 Vila mais bonita do mês</h3><div class="card center"><div class="big">${score >= 9 ? '🏆' : score >= 7 ? '🥇' : score >= 5 ? '🥈' : '🌱'} ${score}</div><small>nota de 0 a 10</small></div>
    <div class="card">${parts.map(p => `<div class="row"><span>${p.n}</span><small>${Math.round(p.v * 10)}/10</small></div><div class="bar"><i style="width:${Math.round(p.v * 100)}%"></i></div>`).join('')}${br ? `<small class="bad">🔨 ${br} cerca(s) quebrada(s) tiram pontos</small>` : ''}</div>
    <div class="card"><b>💡 Dicas para subir a nota</b><br><small>${weak.map(p => '• ' + p.tip).join('<br>')}</small></div>
    <div class="actions center">${done != null ? `<small>✅ Você já participou este mês com nota ${done}</small>` : beautyOpen() ? '<button class="btn go" data-a="beautyEnter">🌸 Inscrever a vila no concurso</button>' : '<small class="muted">As inscrições abrem no dia 25 de cada mês.</small>'}</div>`;
}

// ======================================================
// INTERIOR DAS CASAS
// ======================================================
const ROOM = {
  cama:   { n: 'Cama', o: [['Cama simples', '🛏️', { madeira: 30 }], ['Cama de casal', '🛌', { madeira: 60, ouro: 10 }], ['Rede', '🪢', { comida: 30 }]] },
  mesa:   { n: 'Mesa', o: [['Mesinha com cadeira', '🪑', { madeira: 25 }], ['Mesa de jantar', '🍽️', { madeira: 50, ouro: 5 }], ['Escrivaninha', '📚', { madeira: 40, ferro: 5 }]] },
  tapete: { n: 'Tapete', o: [['Tapete de retalhos', '🟫', { comida: 20 }], ['Tapete redondo', '🔴', { comida: 30, ouro: 5 }], ['Tapete bordado', '🟪', { ouro: 25 }]] },
  quadro: { n: 'Parede', o: [['Quadro da vila', '🖼️', { madeira: 10, ouro: 10 }], ['Espelho', '🪞', { pedra: 10, ouro: 10 }], ['Relógio cuco', '🕰️', { madeira: 20, ferro: 5 }]] },
  planta: { n: 'Planta', o: [['Samambaia', '🪴', { comida: 15 }], ['Vaso de flores', '💐', { comida: 20 }], ['Cacto', '🌵', { comida: 10, pedra: 5 }]] },
  luz:    { n: 'Luz', o: [['Lampião', '🏮', { madeira: 10, ouro: 5 }], ['Abajur', '💡', { ferro: 8, ouro: 5 }], ['Lareira', '🔥', { pedra: 60 }]] },
};
const ROOM_POS = { cama: [14, 18], mesa: [62, 58], tapete: [42, 62], quadro: [44, 10], planta: [84, 24], luz: [84, 72] };
let roomSlot = 'cama';
function interiorHTML(id) {
  const b = S.blds.find(x => x.id === +id || x.id === id); if (!b) return '';
  b.inner = b.inner || {};
  const n = Object.keys(b.inner).length;
  const items = Object.keys(ROOM).map(k => { const v = b.inner[k], [x, y] = ROOM_POS[k]; return `<button class="rmi ${roomSlot === k ? 'sel' : ''} ${v == null ? 'empty' : ''}" style="left:${x}%;top:${y}%" data-a="roomSlot" data-v="${k}" data-k="${b.id}">${v == null ? '➕' : ROOM[k].o[v][1]}</button>`; }).join('');
  const R = ROOM[roomSlot], cur = b.inner[roomSlot];
  const opts = R.o.map(([nm, e, c], i) => `<div class="seed"><span class="be">${e}</span><div class="grow1"><b>${nm}</b>${cur === i ? ' ✅' : ''}<br><small>${costChips(c)}</small></div><button class="btn small ${cur === i ? '' : 'go'}" data-a="roomBuy" data-v="${b.id}" data-k="${roomSlot}" data-i="${i}" ${cur === i ? 'disabled' : ''}>${cur == null ? 'Colocar' : 'Trocar'}</button></div>`).join('');
  return `<h3>🛋️ Dentro da casa</h3><p class="center"><small>${n}/6 cantinhos mobiliados${n >= 4 ? ' · casa aconchegante! 🏡 (+satisfação)' : ' · com 4 ou mais a casa fica aconchegante'}</small></p>
    <div class="room"><div class="rwall"></div><div class="rwin">🪟</div><div class="rdoor"></div>${items}</div>
    <div class="card"><b>${R.n}</b>${opts}</div>
    <div class="actions center"><button class="btn small" data-a="openBld" data-v="${b.id}">⬅️ Voltar</button></div>`;
}
function roomBuy(id, k, i) {
  const b = S.blds.find(x => x.id === +id || x.id === id), O = ROOM[k] && ROOM[k].o[i]; if (!b || !O) return;
  if (!has(O[2])) { toast('Recursos insuficientes', 'bad'); return; }
  pay(O[2]); b.inner = b.inner || {}; const was = Object.keys(b.inner).length; b.inner[k] = i; sfx('pop');
  if (was < 4 && Object.keys(b.inner).length >= 4) { toast('🏡 A casa ficou aconchegante! Os moradores adoraram', 'good'); gainXP(15); }
}
const cozyHouses = () => S.blds.filter(b => b.t === 'casa' && b.inner && Object.keys(b.inner).length >= 4).length;

// ======================================================
// FLORES PINTADAS E PLACAS
// ======================================================
const NEWDECO = {
  fcampo:   { g: 'flor', n: 'Flores do campo', e: '🌼', cost: { comida: 5 }, lv: 1, up: 6, paint: 1 },
  fpapoula: { g: 'flor', n: 'Papoulas', e: '🌺', cost: { comida: 6 }, lv: 2, up: 7, paint: 1 },
  ggrama:   { g: 'flor', n: 'Grama alta', e: '🌾', cost: { comida: 3 }, lv: 1, up: 8, paint: 1 },
  gtrevo:   { g: 'flor', n: 'Trevos', e: '☘️', cost: { comida: 3 }, lv: 1, up: 3, paint: 1, flat: 1 },
  eplaca:   { g: 'enf', n: 'Placa com nome', e: '🪧', cost: { madeira: 10 }, lv: 1, up: 22 },
};
Object.assign(DECOS, NEWDECO);
for (const k in NEWDECO) {
  const d = NEWDECO[k];
  BUILDINGS[k] = { n: d.n, e: d.e, w: 1, h: 1, lv: d.lv, cost: d.cost, t: 0, cat: 'deco', deco: 1, max: c => (d.paint ? 60 + 30 * c : 6 + 3 * c),
    d: d.paint ? 'Ótima para pintar com o pincel 🖌️: arraste o dedo e faça um jardim inteiro.' : 'Escreva o nome que quiser: rua, praça, jardim... Os aldeões passam a falar dele.' };
  BLD_TOP[k] = d.flat ? 0 : d.up / 16; UPH[k] = d.up; if (d.flat) FLATP[k] = 1;
}
function hdNewDeco(ctx, type, px, py, pw, ph, t, b) {
  const seed = b ? b.x * 31 + b.y : 1, by = py + ph - 4, E = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
  const winter = seasonOf() === 'inverno';
  if (type === 'eplaca') {
    shadow(ctx, px + 18, by, 9, 2.5);
    ctx.fillStyle = '#6b4526'; ctx.fillRect(px + 15, by - 20, 2.6, 20);
    ctx.fillStyle = '#c89a5e'; rr(ctx, px + 1, by - 27, 30, 11, 2); ctx.fill(); ctx.fillStyle = '#a87a42'; ctx.fillRect(px + 2, by - 18, 28, 1.4);
    ctx.fillStyle = '#4a2f1a'; ctx.font = 'bold 5.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const txt = (b && b.txt) || 'Rua das Flores'; ctx.fillText(txt.length > 16 ? txt.slice(0, 15) + '…' : txt, px + 16, by - 21.5, 28); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    if (winter) { ctx.fillStyle = '#f4f8ff'; ctx.fillRect(px + 1, by - 28, 30, 2); }
    return;
  }
  for (let i = 0; i < (type === 'gtrevo' ? 7 : 9); i++) {
    const x = px + 3 + hash2(seed, i, 501) * 26, y = py + 6 + hash2(i, seed, 502) * 22, sw = Math.sin(t * 2 + i + seed) * 0.8;
    if (type === 'ggrama') { ctx.strokeStyle = winter ? '#b8b090' : i % 2 ? '#5cae45' : '#7ac24a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.quadraticCurveTo(x + sw, y - 3, x + sw * 2 + 2, y - 7); ctx.moveTo(x, y + 4); ctx.quadraticCurveTo(x - 1 + sw, y - 2, x - 3 + sw, y - 5); ctx.stroke(); continue; }
    if (type === 'gtrevo') { for (const [dx, dy] of [[-1.2, 0], [1.2, 0], [0, -1.2]]) E(x + dx, y + dy, 1.5, 1.5, winter ? '#9ab890' : '#4f9e44'); if (hash2(seed, i, 7) > 0.85) E(x, y + 1.5, 1, 1, '#fff'); continue; }
    ctx.strokeStyle = '#4c9a3c'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x, y + 3); ctx.lineTo(x + sw, y - 2); ctx.stroke();
    if (winter) continue;
    const col = type === 'fpapoula' ? '#e8302a' : ['#ffffff', '#ffd84a', '#b28cff', '#ff8fb1', '#8fd0ff'][Math.floor(hash2(i, seed, 9) * 5)];
    for (let a = 0; a < 5; a++) E(x + sw + Math.cos(a * 1.26) * 1.5, y - 2 + Math.sin(a * 1.26) * 1.5, 1.2, 1.2, col);
    E(x + sw, y - 2, 0.8, 0.8, type === 'fpapoula' ? '#222' : '#f0a020');
  }
}
{
  const _drawDecoHD = drawDecoHD;
  drawDecoHD = function (ctx, type, px, py, pw, ph, t, b) {
    if (NEWDECO[type]) return hdNewDeco(ctx, type, px, py, pw, ph, t, b);
    return _drawDecoHD(ctx, type, px, py, pw, ph, t, b);
  };
}
const flowerP = (b, o, kind) => {
  const Y = o.Y0, sn = o.snow, seed = 7;
  for (let i = 0; i < 8; i++) {
    const x = 8 + Math.floor(hash2(seed, i, 501 + kind.length) * 13), y = Y + 3 + Math.floor(hash2(i, seed, 502) * 10);
    if (kind === 'ggrama') { b.r(x, y - 3, 1, 4, sn ? THATCH[3] : i % 2 ? GREEN[3] : GREEN[4]); b.p(x + 1, y - 4, sn ? THATCH[4] : GREEN[5]); continue; }
    if (kind === 'gtrevo') { b.p(x, y, sn ? WHITE[4] : GREEN[4]); b.p(x + 1, y, sn ? WHITE[4] : GREEN[3]); b.p(x, y - 1, GREEN[4]); continue; }
    b.r(x, y - 1, 1, 2, GREEN[3]); if (!sn) b.p(x, y - 2, kind === 'fpapoula' ? RED[4] : [WHITE[5], GOLDR[4], PINK[4], BLUE[5]][i % 4]);
  }
};
BLD.fcampo = (b, o) => flowerP(b, o, 'fcampo');
BLD.fpapoula = (b, o) => flowerP(b, o, 'fpapoula');
BLD.ggrama = (b, o) => flowerP(b, o, 'ggrama');
BLD.gtrevo = (b, o) => flowerP(b, o, 'gtrevo');
BLD.eplaca = (b, o) => {
  const Y = o.Y0, by = Y + 14;
  b.r(13, by - 12, 2, 12, WOOD[1]);
  b.rf(6, by - 17, 16, 6, (x, y, i, j) => (j === 0 ? WOOD[5] : j === 5 ? WOOD[1] : WOOD[3]));
  for (let i = 0; i < 4; i++) b.r(8 + i * 3, by - 15, 2, 1, WOOD[1]); b.r(9, by - 13, 9, 1, WOOD[1]);
  if (o.snow) b.r(6, by - 18, 16, 1, WHITE[5]);
};
const signNames = () => S.blds.filter(b => b.t === 'eplaca').map(b => b.txt || 'Rua das Flores');

// ---------- desenho do cais, da mina e do museu ----------
function sailboatHD(ctx, x, y, t, s = 1) {
  const bob = Math.sin(t * 1.8) * 1.2, E = (ex, ey, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.fill(); };
  E(x, y + 3, 16 * s, 3 * s, 'rgba(255,255,255,.35)');
  ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.moveTo(x - 14 * s, y - 2 * s + bob); ctx.lineTo(x + 14 * s, y - 2 * s + bob); ctx.lineTo(x + 9 * s, y + 4 * s + bob); ctx.lineTo(x - 10 * s, y + 4 * s + bob); ctx.fill();
  ctx.fillStyle = '#f2ead8'; ctx.fillRect(x - 14 * s, y - 3 * s + bob, 28 * s, 1.6 * s);
  ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 0.8 * s, y - 26 * s + bob, 1.6 * s, 24 * s);
  ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.moveTo(x + 1.5 * s, y - 25 * s + bob); ctx.lineTo(x + 13 * s, y - 5 * s + bob); ctx.lineTo(x + 1.5 * s, y - 5 * s + bob); ctx.fill();
  ctx.fillStyle = '#e8463c'; ctx.beginPath(); ctx.moveTo(x - 1.5 * s, y - 22 * s + bob); ctx.lineTo(x - 10 * s, y - 6 * s + bob); ctx.lineTo(x - 1.5 * s, y - 6 * s + bob); ctx.fill();
  ctx.fillStyle = '#3d8fd6'; ctx.fillRect(x, y - 30 * s + bob, 6 * s, 3 * s);
}
function drawCaisHD(ctx, L, px, py, pw, ph, t, b) {
  const tier = tierOf(L);
  ctx.fillStyle = '#2f7fb8'; rr(ctx, px + pw * 0.45, py + 4, pw * 0.6, ph - 6, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 4; i++) ctx.fillRect(px + pw * 0.5 + ((t * 8 + i * 9) % (pw * 0.5)), py + 10 + i * 12, 4, 1.2);
  ctx.fillStyle = '#7a5230'; for (const x of [px + 8, px + 30, px + 52]) for (const y of [py + 12, py + ph - 10]) ctx.fillRect(x, y, 3, 10);
  ctx.fillStyle = '#a06c3a'; ctx.fillRect(px + 4, py + 10, pw - 6, ph - 22);
  for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? '#b07a44' : '#9a663a'; ctx.fillRect(px + 4 + i * (pw - 6) / 10, py + 10, (pw - 6) / 10 - 0.8, ph - 22); }
  ctx.fillStyle = '#6b4526'; ctx.fillRect(px + 4, py + ph - 13, pw - 6, 2);
  // caixotes e boia
  ctx.fillStyle = '#c8945a'; ctx.fillRect(px + 8, py + 2, 9, 9); ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 0.8; ctx.strokeRect(px + 8, py + 2, 9, 9);
  ctx.strokeStyle = '#e8463c'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(px + 24, py + 7, 4, 0, 7); ctx.stroke();
  if (tier >= 2) { ctx.fillStyle = '#f2ead8'; ctx.fillRect(px + 40, py - 6, 2, 16); ctx.fillStyle = '#ffd84a'; ctx.fillRect(px + 37, py - 10, 8, 5); }
  if (!S || !S.boat || !W.own) sailboatHD(ctx, px + pw - 4, py + ph - 14, t, 0.85);
}
function drawMinaHD(ctx, L, px, py, pw, ph, t) {
  const E = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }, winter = seasonOf() === 'inverno', night = nightAlpha();
  shadow(ctx, px + pw / 2 + 4, py + ph - 3, pw * 0.55, 6);
  E(px + pw / 2, py + ph - 16, pw * 0.62, 30, '#4f463c'); E(px + pw / 2 - 8, py + ph - 26, pw * 0.44, 26, '#6a5f52'); E(px + pw / 2 + 10, py + ph - 34, 18, 16, '#857a6a'); E(px + pw / 2 - 14, py + ph - 38, 12, 9, '#9a8f7e');
  E(px + 8, py + ph - 8, 9, 6, '#6a5f52'); E(px + pw - 6, py + ph - 10, 8, 7, '#5a5146');
  ctx.fillStyle = '#4c9a3c'; for (const [dx, dy] of [[-24, -10], [20, -6], [-6, -44], [16, -40]]) { ctx.beginPath(); ctx.ellipse(px + pw / 2 + dx, py + ph + dy, 3, 1.6, 0, 0, 7); ctx.fill(); }
  if (winter) { E(px + pw / 2 - 6, py + ph - 46, 22, 7, '#f4f8ff'); E(px + pw / 2 + 12, py + ph - 46, 12, 4, '#f4f8ff'); }
  ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.moveTo(px + pw / 2 - 11, py + ph - 4); ctx.lineTo(px + pw / 2 - 11, py + ph - 18); ctx.quadraticCurveTo(px + pw / 2, py + ph - 30, px + pw / 2 + 11, py + ph - 18); ctx.lineTo(px + pw / 2 + 11, py + ph - 4); ctx.fill();
  ctx.fillStyle = '#7a5230'; ctx.fillRect(px + pw / 2 - 13, py + ph - 22, 3, 18); ctx.fillRect(px + pw / 2 + 10, py + ph - 22, 3, 18); ctx.fillRect(px + pw / 2 - 13, py + ph - 24, 26, 3);
  ctx.fillStyle = '#5a3a20'; for (let i = 0; i < 4; i++) ctx.fillRect(px + pw / 2 - 8, py + ph - 3 + i * 0.1 - i * 0, 16, 1.4);
  ctx.strokeStyle = '#6d717b'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px + pw / 2 - 5, py + ph - 4); ctx.lineTo(px + pw / 2 - 9, py + ph + 2); ctx.moveTo(px + pw / 2 + 5, py + ph - 4); ctx.lineTo(px + pw / 2 + 9, py + ph + 2); ctx.stroke();
  // carrinho
  ctx.fillStyle = '#6d717b'; ctx.fillRect(px + 6, py + ph - 14, 12, 7); E(px + 8, py + ph - 6, 2, 2, '#333'); E(px + 16, py + ph - 6, 2, 2, '#333');
  E(px + 9, py + ph - 15, 2.4, 1.6, '#a868e0'); E(px + 14, py + ph - 15.5, 2.4, 1.6, '#c8c8d8');
  // lanterna
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(px + pw / 2 + 14, py + ph - 28, 1.4, 10); E(px + pw / 2 + 15, py + ph - 29, 2.4, 3, '#ffd84a');
  if (night > 0.1) { const g = ctx.createRadialGradient(px + pw / 2 + 15, py + ph - 29, 0, px + pw / 2 + 15, py + ph - 29, 26); g.addColorStop(0, 'rgba(255,210,110,.4)'); g.addColorStop(1, 'rgba(255,210,110,0)'); ctx.fillStyle = g; ctx.fillRect(px + pw / 2 - 11, py + ph - 55, 52, 52); }
}
function drawMuseuHD(ctx, L, px, py, pw, ph, t) {
  const tier = tierOf(L), night = nightAlpha();
  shadow(ctx, px + pw / 2 + 5, py + ph - 3, pw * 0.56, ph * 0.17);
  ctx.fillStyle = '#c8c2b6'; ctx.fillRect(px + 4, py + ph - 8, pw - 8, 6); ctx.fillStyle = '#d8d2c6'; ctx.fillRect(px + 8, py + ph - 12, pw - 16, 5);
  ctx.fillStyle = '#ece6da'; ctx.fillRect(px + 10, py + ph * 0.3, pw - 20, ph * 0.55);
  ctx.fillStyle = '#5a4a3a'; rr(ctx, px + pw / 2 - 7, py + ph - 30, 14, 18, 6); ctx.fill();
  for (let i = 0; i < 6; i++) { const x = px + 13 + i * (pw - 30) / 5; ctx.fillStyle = '#fbf8f2'; ctx.fillRect(x, py + ph * 0.3, 5, ph * 0.55); ctx.fillStyle = '#d8d2c6'; ctx.fillRect(x + 3.6, py + ph * 0.3, 1.4, ph * 0.55); ctx.fillStyle = '#fbf8f2'; ctx.fillRect(x - 1, py + ph * 0.3 - 2, 7, 2.5); }
  ctx.fillStyle = tier >= 3 ? '#e8c060' : '#d8d2c6'; ctx.fillRect(px + 6, py + ph * 0.24, pw - 12, 5);
  ctx.fillStyle = '#f4f0e8'; ctx.beginPath(); ctx.moveTo(px + 4, py + ph * 0.25); ctx.lineTo(px + pw / 2, py - 6); ctx.lineTo(px + pw - 4, py + ph * 0.25); ctx.fill();
  ctx.strokeStyle = '#b8b2a6'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏛️', px + pw / 2, py + 6); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  for (const dx of [-30, 30]) { ctx.fillStyle = night > 0.1 ? '#ffd88a' : '#7a8a9a'; ctx.fillRect(px + pw / 2 + dx - 4, py + ph - 30, 8, 10); }
  ctx.fillStyle = '#c8302a'; ctx.fillRect(px + pw / 2 - 6, py + ph - 3, 12, 3);
}
{
  const _drawBldShape = drawBldShape;
  drawBldShape = function (ctx, type, L, px, py, pw, ph, t, b) {
    if (type === 'cais') return drawCaisHD(ctx, L, px, py, pw, ph, t, b);
    if (type === 'mina') return drawMinaHD(ctx, L, px, py, pw, ph, t, b);
    if (type === 'museu') return drawMuseuHD(ctx, L, px, py, pw, ph, t, b);
    return _drawBldShape(ctx, type, L, px, py, pw, ph, t, b);
  };
}
BLD.cais = (b, o) => {
  const Y = o.Y0, bw = o.bw, bh = o.bh;
  b.rf(20, Y + 2, bw - 12, bh - 3, (x, y) => (bay(x, y) < 0.1 ? WATER[5] : WATER[3]));
  b.rf(7, Y + 6, bw - 4, bh - 13, (x, y, i, j) => (j === 0 ? WOOD[5] : i % 4 === 3 ? WOOD[2] : WOOD[4]));
  for (const x of [8, 18, 28]) { b.r(x, Y + bh - 7, 2, 5, WOOD[1]); }
  b.r(9, Y + 1, 5, 5, WOOD[3]); b.r(9, Y + 1, 5, 1, WOOD[5]);
};
BLD.mina = (b, o) => {
  const Y = o.Y0, bw = o.bw, bh = o.bh, sn = o.snow, cx = 6 + bw / 2;
  b.ellFn(cx, Y + bh - 8, bw / 2 + 1, 13, (x, y, dx, dy) => (sn && dy < -0.5 ? WHITE[5] : dy < -0.3 ? STONE[5] : dy < 0.3 ? STONE[4] : STONE[3]));
  b.rf(cx - 5, Y + bh - 12, 10, 11, (x, y, i, j) => (j === 0 && (i === 0 || i === 9) ? 0 : '#1a1410'));
  b.r(cx - 6, Y + bh - 13, 12, 1, WOOD[3]); b.r(cx - 6, Y + bh - 13, 1, 12, WOOD[2]); b.r(cx + 5, Y + bh - 13, 1, 12, WOOD[2]);
  b.r(8, Y + bh - 7, 6, 4, STONE[2]); b.p(9, Y + bh - 8, '#a868e0'); b.p(12, Y + bh - 8, '#c8c8d8');
  if (o.lit) b.meta.lights.push([cx + 8, Y + bh - 15, 18]);
  b.r(cx + 8, Y + bh - 16, 2, 2, GOLDR[4]);
};
BLD.museu = (b, o) => {
  const Y = o.Y0, bw = o.bw, bh = o.bh, sn = o.snow, cx = 6 + bw / 2;
  b.r(8, Y + bh - 4, bw - 4, 3, STONE[4]); b.r(10, Y + bh - 6, bw - 8, 2, STONE[5]);
  b.rf(11, Y + 11, bw - 10, bh - 17, (x, y, i) => (i % 7 < 2 ? WHITE[5] : PLAST[4]));
  b.rf(cx - 3, Y + bh - 14, 6, 8, () => WOOD[1]);
  for (let i = 0; i < 20; i++) { const w = Math.round((bw + 2) * (1 - i / 20)), x = Math.round(cx - w / 2); if (w > 0) b.r(x, Y + 10 - Math.round(i / 2), w, 1, sn && i > 14 ? WHITE[5] : i === 0 ? STONE[3] : PLAST[5]); }
  b.p(cx, Y + 4, GOLDR[4]);
  if (o.lit) { b.meta.lights.push([cx - 12, Y + bh - 10, 12]); b.meta.lights.push([cx + 12, Y + bh - 10, 12]); }
};
// barco navegando e X do tesouro
function seaPoint(b) { const t = performance.now() / 1000; for (let dx = 3; dx < 12; dx++) if (isSea(b.x + dx, b.y + 1)) return { x: b.x + dx + 2 + Math.sin(t * 0.15) * 2.5, y: b.y + 1.2 + Math.sin(t * 0.1) * 1.2 }; return { x: b.x + 4, y: b.y + 1 }; }
{
  const _vidaItemsHD = vidaItemsHD;
  vidaItemsHD = function (items, ctx, t, inView) {
    _vidaItemsHD(items, ctx, t, inView);
    for (const b of W.bugs || []) if (inView(b.x, b.y)) items.push({ y: b.y + 0.5, f: () => bugHD(ctx, b, t) });
    if (!W.own || !S) return;
    const cais = S.boat && S.blds.find(x => x.t === 'cais');
    if (cais && !boatBack()) { const p = seaPoint(cais); if (inView(p.x, p.y)) items.push({ y: p.y, f: () => sailboatHD(ctx, p.x * TS, p.y * TS, t, 0.9) }); }
    const sp = S.tmap.spot; if (sp && inView(sp.x, sp.y)) items.push({ y: sp.y + 0.1, f: () => { const x = sp.x * TS + 16, y = sp.y * TS + 18; ctx.strokeStyle = '#c8302a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 7, y - 5); ctx.lineTo(x + 7, y + 5); ctx.moveTo(x + 7, y - 5); ctx.lineTo(x - 7, y + 5); ctx.stroke(); if (!photoMode) bubbleHD(ctx, x, y - 22, '⛏️', t); } });
    if (cam.z >= 0.8 && !photoMode) {
      if (boatBack()) { const c = S.blds.find(x => x.t === 'cais'); if (c && inView(c.x, c.y)) items.push({ y: c.y + 2.1, f: () => bubbleHD(ctx, (c.x + 1) * TS, c.y * TS - 6, '📦', t) }); }
      const m = S.blds.find(x => x.t === 'museu' && x.l > 0); if (m && museuHave() >= museuRate() && inView(m.x, m.y)) items.push({ y: m.y + 2.1, f: () => bubbleHD(ctx, (m.x + 1.5) * TS, m.y * TS - 20, '🎟️', t) });
    }
  };
  const _vidaItemsP = vidaItemsP;
  vidaItemsP = function (items, g, t, inView, lightsP) {
    _vidaItemsP(items, g, t, inView, lightsP);
    for (const b of W.bugs || []) if (inView(b.x, b.y)) items.push({ y: b.y + 0.5, f: () => bugP(g, b, t) });
    if (!W.own || !S) return;
    const boatP = (X, Y) => { pr(g, X - 7, Y, 14, 2, WOOD[2]); pr(g, X - 6, Y + 2, 12, 1, WOOD[1]); pr(g, X, Y - 12, 1, 12, WOOD[1]); for (let i = 0; i < 9; i++) pr(g, X + 1, Y - 11 + i, Math.round(i * 0.7) + 1, 1, WHITE[5]); pr(g, X, Y - 14, 3, 2, BLUE[4]); };
    const cais = S.blds.find(x => x.t === 'cais' && x.l > 0);
    if (cais) { if (S.boat && !boatBack()) { const p = seaPoint(cais); if (inView(p.x, p.y)) items.push({ y: p.y, f: () => boatP(Math.round(p.x * PT), Math.round(p.y * PT) + Math.round(Math.sin(t * 1.8))) }); } else if (inView(cais.x, cais.y)) items.push({ y: cais.y + 1.9, f: () => boatP(cais.x * PT + 28, cais.y * PT + 20 + Math.round(Math.sin(t * 1.8))) }); }
    const sp = S.tmap.spot; if (sp && inView(sp.x, sp.y)) items.push({ y: sp.y + 0.1, f: () => { const X = sp.x * PT + 8, Y = sp.y * PT + 9; for (let i = -3; i <= 3; i++) { pr(g, X + i, Y + i, 2, 1, '#c8302a'); pr(g, X + i, Y - i, 2, 1, '#c8302a'); } } });
    if (cam.z >= 0.8 && !photoMode) {
      if (boatBack() && cais && inView(cais.x, cais.y)) items.push({ y: cais.y + 2.1, f: () => pxBubble((cais.x + 1) * TS, cais.y * TS - 10, '📦', t) });
      const m = S.blds.find(x => x.t === 'museu' && x.l > 0); if (m && museuHave() >= museuRate() && inView(m.x, m.y)) items.push({ y: m.y + 2.1, f: () => pxBubble((m.x + 1.5) * TS, m.y * TS - 24, '🎟️', t) });
    }
  };
}

// ======================================================
// LIGAÇÕES
// ======================================================
{
  const _initVida = initVida;
  initVida = function () { _initVida(); W.bugs = []; };
  const _vidaStep = vidaStep;
  vidaStep = function (dt) { _vidaStep(dt); try { updBugs(dt); } catch (e) { W.bugs = []; } };
  const _vidaMood = vidaMood;
  vidaMood = function (sat, fel) {
    _vidaMood(sat, fel);
    if (maxLvType('museu') > 0) { const n = albumPagesDone(); if (n) fel.push({ e: '🏛️', n: `Museu com ${n} sala(s) completa(s)`, v: Math.min(12, n * 2) }); }
    const cz = cozyHouses(); if (cz) sat.push({ e: '🛋️', n: 'Casas aconchegantes', v: Math.min(10, cz) });
    const sg = S.blds.filter(b => b.t === 'eplaca').length; if (sg) fel.push({ e: '🪧', n: 'Ruas com nome', v: Math.min(4, sg) });
  };
  const _tapVidaFirst = tapVidaFirst;
  tapVidaFirst = function (w, sx, sy) {
    if (_tapVidaFirst(w, sx, sy)) return true;
    if (!W.own || !S) return false;
    const tx = w.x / TS, ty = w.y / TS;
    const bug = (W.bugs || []).find(b => Math.hypot(b.x - tx, b.y - 0.4 - ty) < 0.8);
    if (bug) { catchBug(bug); return true; }
    const sp = S.tmap.spot; if (sp && Math.abs(tx - (sp.x + 0.5)) < 0.9 && Math.abs(ty - (sp.y + 0.5)) < 0.9) { digTreasure(); return true; }
    return false;
  };
  const _tapVidaHit = tapVidaHit;
  tapVidaHit = function (h) {
    if (W.own && h.kind === 'node' && h.ref.t === 'concha') {
      const n = h.ref, key = n.x + ',' + n.y, d = dayStr();
      if (S.shellT[key] !== d) {
        S.shellT[key] = d;
        const s = rollR(SHELLS); albumAdd('co', s.id); burst('sparkle', n.x + 0.5, n.y + 0.5, 6); sfx('pop');
        toast(`🐚 Achou uma ${s.e} ${s.n} na areia!`);
        if (Math.random() < 0.08) addMapPiece('enrolado numa concha');
        const keys = Object.keys(S.shellT); if (keys.length > 300) for (const k of keys) if (S.shellT[k] !== d) delete S.shellT[k];
        return true;
      }
    }
    if (W.own && h.kind === 'bld') {
      const b = h.ref;
      if (b.t === 'cais' && boatBack()) { boatCollect(); renderHUD(); return true; }
      if (b.t === 'museu' && b.l > 0 && museuHave() >= museuRate()) { museuCollect(); renderHUD(); return true; }
    }
    return _tapVidaHit(h);
  };
  const _bldExtra = bldExtra;
  bldExtra = function (b) {
    let h = _bldExtra(b);
    if (b.t === 'cais') h = caisHTML(b) + h;
    if (b.t === 'mina' && b.l > 0) h = `<div class="card row"><span class="be">🔦</span><div class="grow1"><b>Explorar a caverna</b><br><small>Profundidade ${S.cave.d} · ${caveLeft()} exploração(ões) hoje</small></div><button class="btn go" data-a="open" data-v="caverna">⛏️ Entrar</button></div>` + h;
    if (b.t === 'museu') h = museuHTML(b) + h;
    if (b.t === 'casa' && b.l > 0) { const n = b.inner ? Object.keys(b.inner).length : 0; h = `<div class="card row"><span class="be">🛋️</span><div class="grow1"><b>Por dentro</b><br><small>${n}/6 cantinhos mobiliados${n >= 4 ? ' · aconchegante 🏡' : ''}</small></div><button class="btn go" data-a="openInterior" data-v="${b.id}">🛋️ Ver por dentro</button></div>` + h; }
    if (b.t === 'prefeitura' && b.l > 0 || b.t === 'museu' && b.l > 0) h += '<div class="actions center"><button class="btn" data-a="open" data-v="bonita">🌸 Vila mais bonita do mês</button></div>';
    if (b.t === 'eplaca') h = `<div class="card"><label class="mini">Nome escrito na placa <input id="signTxt" maxlength="24" value="${esc(b.txt || 'Rua das Flores')}"></label><div class="actions"><button class="btn go small" data-a="signSave" data-v="${b.id}">✏️ Escrever</button></div><small class="muted">Os aldeões passam a falar desse lugar.</small></div>` + h;
    return h;
  };
  const _aldeao = VMODALS.aldeao;
  VMODALS.aldeao = function (i) {
    const h = _aldeao(i); if (!h || i >= S.pop) return h;
    const names = signNames(); if (!names.length) return h;
    const R = mulberry32(hashStr(dayStr() + ':' + i) >>> 0), nm = names[Math.floor(R() * names.length)];
    const fr = [`Hoje vou passear lá pela ${nm}!`, `Adoro o cheirinho de flor perto da ${nm}.`, `Me encontra mais tarde na ${nm}?`, `A ${nm} é o lugar mais bonito do vale!`, `Ontem vi um passarinho na ${nm}.`][Math.floor(R() * 5)];
    return h.replace('<div class="card"><label class="mini">Mudar o nome', `<div class="card"><small>💬 “${esc(fr)}”</small></div><div class="card"><label class="mini">Mudar o nome`);
  };
  const _album = VMODALS.album;
  VMODALS.album = function (p) {
    const T = S.tmap, n = T.p.filter(Boolean).length;
    return `<div class="actions center"><button class="btn small" data-a="open" data-v="bonita">🌸 Vila mais bonita</button><button class="btn small" data-a="open" data-v="tesouromapa">🗺️ Mapa do tesouro (${T.spot ? '❌' : n + '/4'})</button>${S.net ? '' : '<button class="btn small" data-a="buyNet">🥅 Rede de borboleta</button>'}</div>` + _album(p);
  };
  const _upcoming = upcoming;
  upcoming = function () {
    const L = _upcoming(), t = now();
    if (S.boat && S.boat.e > t && S.boat.e < t + 6 * H) L.push({ at: S.boat.e, m: `⛵ O barco voltou de ${TRIPS[S.boat.k].n.toLowerCase()}!` });
    return L.sort((a, b) => a.at - b.at).slice(0, 24);
  };
}
Object.assign(VMODALS, {
  caverna: () => caveHTML(),
  tesouromapa: () => tmapHTML(),
  bonita: () => beautyHTML(),
  interior: id => interiorHTML(id),
});
VACTIONS.openInterior = id => { roomSlot = 'cama'; openModal('interior', id); };
VACTIONS.openBld = id => openModal('bld', S.blds.find(x => x.id === +id || x.id === id)?.id);
Object.assign(VACTIONS, {
  boatGo: k => { boatGo(k); renderModal(true); },
  boatCollect: () => boatCollect(),
  caveStart: () => { caveStart(); renderModal(true); },
  caveTap: i => { caveTap(+i); if (modal && modal.name === 'caverna') renderModal(true); },
  caveEnd: () => caveEnd(),
  tmapShow: () => { const sp = S.tmap.spot; if (sp) { closeModal(); focusOn(sp.x + 0.5, sp.y + 0.5); } },
  buyNet: () => { if (S.net) return; if (!has({ ouro: 60 })) { toast('Precisa de 60 🪙', 'bad'); return; } pay({ ouro: 60 }); S.net = 1; sfx('coin'); toast('🥅 Agora é só tocar nos insetos que aparecem voando!', 'good'); closeModal(); },
  museuCollect: () => { museuCollect(); renderModal(true); },
  beautyEnter: () => beautyEnter(),
  roomSlot: (k, el) => { roomSlot = k; openModal('interior', el.dataset.k); },
  roomBuy: (id, el) => { roomBuy(id, el.dataset.k, +el.dataset.i); renderModal(true); },
  signSave: id => { const b = S.blds.find(x => x.id === +id || x.id === id), v = (document.querySelector('#signTxt') || {}).value; if (b && v != null) { b.txt = v.trim().slice(0, 24) || 'Rua das Flores'; touchWorld(); sfx('pop'); toast(`🪧 Agora a placa diz: ${esc(b.txt)}`, 'good'); renderModal(true); } },
});
