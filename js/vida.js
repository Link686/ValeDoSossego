// Vale do Sossego — vida na vila: clima, frutas, tesouro, pescaria, bichinhos,
// personalidade dos aldeões, casamentos, álbum, itens de época e coisas do casal
'use strict';

// ======================================================
// CLIMA (igual para todo mundo na mesma hora: o casal vê a mesma chuva)
// ======================================================
const WEATHERS = {
  sol:     { n: 'Ensolarado', e: '☀️', d: 'Dia bonito! Todo mundo fica de bom humor.' },
  nublado: { n: 'Nublado',    e: '⛅', d: 'Um dia fresquinho e tranquilo.' },
  garoa:   { n: 'Garoa',      e: '🌦️', d: 'Chuvinha fina: 🍖 comida +10% (a terra fica molhadinha).' },
  chuva:   { n: 'Chuva',      e: '🌧️', d: 'A chuva rega as plantações: 🍖 comida +20%. Depois pode sair arco-íris!' },
  neblina: { n: 'Neblina',    e: '🌫️', d: 'Tudo misterioso... os aldeões acham baús escondidos com mais facilidade.' },
  vento:   { n: 'Ventania',   e: '🍃', d: 'Folhas voando e moinhos girando: 🍖 comida +5% e 🪵 madeira +5%.' },
  neve:    { n: 'Nevasca',    e: '🌨️', d: 'Neve caindo forte. Que tal um chocolate quente? 🔩 ferro +5%.' },
};
const W_TABLE = {
  verao:     [['sol', 6], ['nublado', 2], ['chuva', 3], ['garoa', 1], ['vento', 1]],
  outono:    [['sol', 3], ['nublado', 3], ['garoa', 2], ['chuva', 2], ['vento', 3], ['neblina', 1]],
  inverno:   [['sol', 3], ['nublado', 3], ['neblina', 3], ['neve', 3], ['vento', 1]],
  primavera: [['sol', 6], ['garoa', 3], ['chuva', 1], ['nublado', 2], ['vento', 1]],
};
const W_SLOT = 25 * MIN;
function weatherAt(ms) {
  const slot = Math.floor(ms / W_SLOT), list = W_TABLE[seasonOf(new Date(ms))];
  let r = hash2(slot, 17, 4242) * list.reduce((a, x) => a + x[1], 0);
  for (const [k, w] of list) { r -= w; if (r <= 0) return k; }
  return 'sol';
}
let wCache = null, wCacheT = 0;
function weatherNow() {
  const t = now();
  if (wCache && t - wCacheT < 2000) return wCache;
  const k = weatherAt(t), prev = weatherAt(t - W_SLOT), into = (t % W_SLOT) / W_SLOT;
  // arco-íris logo depois da chuva, de dia
  const rainbow = (prev === 'chuva' || prev === 'garoa') && (k === 'sol' || k === 'nublado') && into < 0.3 && nightAlpha() < 0.1;
  wCache = { k, rainbow, into, next: weatherAt(t + W_SLOT) }; wCacheT = t;
  return wCache;
}
const isRaining = () => { const k = weatherNow().k; return k === 'chuva' || k === 'garoa'; };
function weatherMult(res) {
  const k = weatherNow().k;
  if (res === 'comida') return k === 'chuva' ? 1.2 : k === 'garoa' ? 1.1 : k === 'vento' ? 1.05 : 1;
  if (res === 'madeira') return k === 'vento' ? 1.05 : 1;
  if (res === 'ferro') return k === 'neve' ? 1.05 : 1;
  return 1;
}
const W_NAMES = { verao: 'no verão', outono: 'no outono', inverno: 'no inverno', primavera: 'na primavera' };

// ======================================================
// FRUTAS NAS ÁRVORES DE ENFEITE
// ======================================================
const FRUIT_MS = 90 * MIN;
const isFruitTree = t => DECOS[t] && DECOS[t].g === 'arv' && !!DECOS[t].fr;
const fruitTime = () => FRUIT_MS * (seasonOf() === 'inverno' ? 2 : seasonOf() === 'outono' ? 0.8 : 1);
function fruitRipe(b) {
  if (!isFruitTree(b.t)) return false;
  if (!W.own) return true; // na vila dos amigos as árvores aparecem carregadas
  if (b.fr == null) { b.fr = now() + fruitTime(); return false; }
  return b.fr <= now();
}
function harvestFruit(b) {
  if (!fruitRipe(b)) return false;
  const d = DECOS[b.t], r = { comida: 15 + S.level * 4, xp: 4 };
  if (Math.random() < 0.25) r.ouro = 5 + S.level * 2;
  grant(r);
  b.fr = now() + fruitTime();
  S.stats.fruits = (S.stats.fruits || 0) + 1;
  albumAdd('fr', b.t);
  burst('sparkle', b.x + 0.5, b.y - 0.6, 10);
  addFloat(b.x + 0.5, b.y - 1, `${d.e} +${rewardText(r)}`);
  sfx('pop'); touchWorld();
  return true;
}
const ripeCount = () => S.blds.filter(b => isFruitTree(b.t) && b.fr != null && b.fr <= now()).length;

// ======================================================
// CAÇA AO TESOURO DO DIA
// ======================================================
let huntOn = false;
function ensureHunt() {
  const d = dayStr();
  if (S.hunt && S.hunt.day === d) return S.hunt;
  const R = mulberry32((hashStr(S.id + d) ^ S.seed) >>> 0), g = occGrid(), Rr = S.R - 1;
  let x = C0, y = C0 + 4;
  for (let i = 0; i < 300; i++) {
    const tx = Math.floor(C0 - Rr + R() * Rr * 2), ty = Math.floor(C0 - Rr + R() * Rr * 2);
    if (g[ty * MAP + tx] === 0 || g[ty * MAP + tx] === undefined) { const c = wCentro(); if (Math.hypot(tx - c.x - 1.5, ty - c.y - 1.5) > 4) { x = tx; y = ty; break; } }
  }
  S.hunt = { day: d, x: x + 0.5, y: y + 0.5, found: false, tries: 0 };
  return S.hunt;
}
const huntAvail = () => S.level >= 2 && !ensureHunt().found;
function huntHint() {
  const h = ensureHunt(), c = wCentro(), dx = h.x - (c.x + 1.5), dy = h.y - (c.y + 1.5), dist = Math.hypot(dx, dy);
  const ang = Math.atan2(-dy, dx), dirs = ['a leste', 'a nordeste', 'ao norte', 'a noroeste', 'a oeste', 'a sudoeste', 'ao sul', 'a sudeste'];
  const dir = dirs[(Math.round(ang / (Math.PI / 4)) + 8) % 8];
  const far = dist < 7 ? 'pertinho' : dist < 13 ? 'a uma boa caminhada' : 'bem longe';
  let near = null, nd = 1e9;
  for (const b of S.blds) { if (b.l < 1 || isDeco(b.t)) continue; const D = BUILDINGS[b.t], e = Math.hypot(b.x + D.w / 2 - h.x, b.y + D.h / 2 - h.y); if (e < nd) { nd = e; near = b; } }
  const ntxt = near && nd < 7 && near.t !== 'centro' ? ` Dizem que fica perto de um(a) ${BUILDINGS[near.t].n} ${BUILDINGS[near.t].e}.` : '';
  return `O mapa diz: o tesouro está ${dir} da praça, ${far}.${ntxt}`;
}
function huntDig(wx, wy) {
  const h = ensureHunt(); if (h.found) { huntOn = false; return; }
  h.tries++;
  const d = Math.hypot(wx - h.x, wy - h.y);
  W.digs.push({ x: wx, y: wy, life: 0 });
  burst('dust', wx, wy, 6); sfx('dig');
  if (d < 1.15) {
    h.found = true; huntOn = false;
    const r = { ouro: 60 + S.level * 20, xp: 30 + S.level * 4 };
    const roll = Math.random();
    if (roll < 0.5) r.amp = 1 + (Math.random() < 0.3 ? 1 : 0); else if (roll < 0.75) r.festa = 1; else r.madeira = 150 + S.level * 40;
    if (h.tries <= 3) { r.ouro *= 2; }
    grant(r);
    S.stats.hunts = (S.stats.hunts || 0) + 1;
    burst('sparkle', h.x, h.y - 0.3, 26); burst('confetti', h.x, h.y - 0.4, 20);
    sfx('win');
    openModal('message', { t: '🗺️ Tesouro encontrado!', m: `${h.tries <= 3 ? '🎯 De primeira (ou quase)! O prêmio veio em dobro!<br>' : ''}Dentro do baú enterrado: <b>${rewardText(r)}</b><br><br><small>Amanhã tem outro mapa 😉</small>` });
    return;
  }
  const txt = d < 3 ? '🔥 Muito quente! Está quase aí!' : d < 6 ? '♨️ Quente!' : d < 10 ? '🌤️ Morno...' : '❄️ Frio, frio...';
  toast(`${txt} <small>(${h.tries} buraco${h.tries > 1 ? 's' : ''})</small>`);
}

// ======================================================
// PESCARIA
// ======================================================
// r: raridade 1–4 · s: tamanho em cm · w: chance · se: estações · nt: só à noite · df: dificuldade (1–3 puxadas)
const FISH = [
  { id: 'lambari',  n: 'Lambari',          e: '🐟', r: 1, s: [8, 15],   w: 30, df: 1, f: 10 },
  { id: 'tilapia',  n: 'Tilápia',          e: '🐠', r: 1, s: [20, 40],  w: 24, df: 1, f: 18 },
  { id: 'camarao',  n: 'Camarão de água doce', e: '🦐', r: 1, s: [5, 12], w: 12, df: 1, f: 12, se: ['verao', 'primavera'] },
  { id: 'caranguejo', n: 'Caranguejo',     e: '🦀', r: 2, s: [8, 18],   w: 9, df: 1, f: 20, se: ['verao', 'outono'] },
  { id: 'bagre',    n: 'Bagre',            e: '🐡', r: 2, s: [30, 70],  w: 12, df: 2, f: 30, se: ['outono', 'inverno'] },
  { id: 'pacu',     n: 'Pacu',             e: '🐟', r: 2, s: [30, 60],  w: 10, df: 2, f: 30, se: ['verao', 'primavera'] },
  { id: 'truta',    n: 'Truta',            e: '🐟', r: 2, s: [25, 55],  w: 12, df: 2, f: 28, se: ['inverno'] },
  { id: 'tucunare', n: 'Tucunaré',         e: '🐠', r: 3, s: [35, 80],  w: 5, df: 2, f: 50, o: 15 },
  { id: 'koi',      n: 'Carpa Koi',        e: '🎏', r: 3, s: [40, 90],  w: 4, df: 2, f: 40, o: 30, se: ['primavera'] },
  { id: 'pintado',  n: 'Pintado',          e: '🐟', r: 3, s: [60, 120], w: 4, df: 3, f: 70, o: 20 },
  { id: 'lua',      n: 'Peixe-lua',        e: '🌙', r: 4, s: [20, 45],  w: 3, df: 3, f: 40, o: 60, nt: 1 },
  { id: 'dourado',  n: 'Dourado Lendário', e: '✨', r: 4, s: [80, 150], w: 1.2, df: 3, f: 120, o: 100 },
  { id: 'tartaruga', n: 'Tartaruguinha',   e: '🐢', r: 2, s: [10, 25],  w: 4, df: 1, f: 0, solta: 1 },
  { id: 'garrafa',  n: 'Garrafa com bilhete', e: '🍾', r: 2, s: [20, 30], w: 4, df: 1, f: 0, garrafa: 1 },
  { id: 'bota',     n: 'Bota velha',       e: '🥾', r: 1, s: [25, 30],  w: 6, df: 1, f: 0, lixo: 1 },
];
const RARE_N = ['', 'Comum', 'Incomum', 'Raro', 'Lendário'];
const BAIT_MS = 10 * MIN;
const baitMax = () => 5 + Math.min(5, maxLvType('lago'));
function ensureFish() {
  if (!S.fish) S.fish = { bait: baitMax(), t: now() };
  const F = S.fish, m = baitMax();
  if (F.bait >= m) { F.t = now(); F.bait = Math.min(F.bait, m); return F; }
  const n = Math.floor((now() - F.t) / BAIT_MS);
  if (n > 0) { F.bait = Math.min(m, F.bait + n); F.t += n * BAIT_MS; if (F.bait >= m) F.t = now(); }
  return F;
}
function rollFish() {
  const se = seasonOf(), night = nightAlpha() > 0.2, rain = isRaining();
  const pool = FISH.filter(f => (!f.se || f.se.includes(se)) && (!f.nt || night));
  // chuva atiça os peixes grandes; vara melhor (lago de nível alto) também
  const lv = maxLvType('lago'), luck = 1 + lv * 0.08 + (rain ? 0.4 : 0);
  const ws = pool.map(f => f.w * (f.r >= 3 ? luck : 1));
  let r = Math.random() * ws.reduce((a, w) => a + w, 0);
  let f = pool[0];
  for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) { f = pool[i]; break; } }
  const size = Math.round(f.s[0] + (f.s[1] - f.s[0]) * Math.pow(Math.random(), 1.6));
  return { id: f.id, size };
}
function fishReward(c) {
  const f = FISH.find(x => x.id === c.id), r = {};
  const k = c.size / ((f.s[0] + f.s[1]) / 2);
  if (f.f) r.comida = Math.round((f.f + S.level * 2) * k);
  if (f.o) r.ouro = Math.round(f.o * k + S.level);
  r.xp = 4 + f.r * 4;
  if (f.garrafa) { const x = Math.random(); if (x < 0.4) r.amp = 1; else if (x < 0.6) r.festa = 1; else r.ouro = 30 + S.level * 5; }
  return r;
}
const BOTTLE_MSG = ['“Quem achar esta garrafa: seja feliz!” 💌', '“Um dia volto para este vale tão bonito.” 🌄', '“O tesouro de verdade são os amigos.” 🤝', '“Se você ler isto, faça carinho no cachorro.” 🐕', '“Plante uma árvore hoje.” 🌳'];
function keepFish(c) {
  const f = FISH.find(x => x.id === c.id), r = fishReward(c);
  grant(r);
  S.stats.fish = (S.stats.fish || 0) + 1;
  const A = albumAdd('f', c.id), best = !A.best || c.size > A.best;
  if (best) A.best = c.size;
  if (f.solta) { S.joyUntil = Math.max(now(), S.joyUntil || 0) + 10 * MIN; }
  return { r, best, first: A.n === 1, msg: f.garrafa ? pick(BOTTLE_MSG) : '' };
}

// ======================================================
// BICHINHOS DE ESTIMAÇÃO
// ======================================================
const PET_KINDS = {
  cachorro:  { n: 'Cachorrinho', e: '🐶', lv: 3, cost: { ouro: 120, comida: 80 }, cols: ['#c98a45', '#3a3030', '#f2efe8', '#8a5a2b', '#d8b070'], sp: 2.4 },
  coelho:    { n: 'Coelhinho',   e: '🐰', lv: 2, cost: { ouro: 60, comida: 60 },  cols: ['#f6f3ee', '#b08a6a', '#8a8a90', '#e0c8a8'], sp: 2 },
  pato:      { n: 'Patinho',     e: '🦆', lv: 2, cost: { ouro: 50, comida: 50 },  cols: ['#f6f0d8', '#ffd84a', '#8a6a4a'], sp: 1.3 },
  porquinho: { n: 'Porquinho',   e: '🐷', lv: 4, cost: { ouro: 100, comida: 150 }, cols: ['#f2b0b8', '#e89aa0', '#8a6a60'], sp: 1.2 },
  tartaruga: { n: 'Tartaruga',   e: '🐢', lv: 4, cost: { ouro: 90, comida: 40 },  cols: ['#5a8a3a', '#7a6a3a', '#3a7a6a'], sp: 0.45 },
  raposa:    { n: 'Raposinha',   e: '🦊', lv: 6, cost: { ouro: 220, comida: 100 }, cols: ['#e8762a', '#d8d0c8', '#8a5a3a'], sp: 2.6 },
  papagaio:  { n: 'Papagaio',    e: '🦜', lv: 5, cost: { ouro: 180, comida: 60 },  cols: ['#3ab04a', '#3a8ad8', '#e8463c', '#ffd84a'], sp: 2.8, fly: 1 },
};
const PET_NAMES = ['Paçoca', 'Bolinha', 'Biscoito', 'Pipoca', 'Amora', 'Jujuba', 'Fubá', 'Cacau', 'Chiquinho', 'Mel', 'Tico', 'Nescau', 'Pudim', 'Bento', 'Pitoco', 'Canela', 'Pingo', 'Fofinho'];
const PET_LOVE_MS = H; // carinho de hora em hora
const petCap = () => Math.min(10, 1 + Math.floor(S.level / 3));
function adoptPet(k) {
  const P = PET_KINDS[k];
  if (!P || S.level < P.lv) return;
  if (S.pets.length >= petCap()) { toast(`Cabem ${petCap()} bichinhos por enquanto (mais a cada 3 níveis)`, 'bad'); return; }
  if (!has(P.cost)) { toast('Recursos insuficientes', 'bad'); return; }
  pay(P.cost);
  const used = new Set(S.pets.map(p => p.n)), name = PET_NAMES.find(n => !used.has(n)) || pick(PET_NAMES);
  const p = { k, n: name, c: pick(P.cols), fav: -1, love: 0, last: 0, id: Math.random().toString(36).slice(2, 7) };
  S.pets.push(p); W.pets.push(newPetEnt(p));
  albumAdd('p', k);
  gainXP(15);
  toast(`${P.e} ${name} agora mora na sua vila! Dê um nome e escolha um aldeão favorito em 🐾 Bichinhos`, 'good');
}
function newPetEnt(p) {
  const c = wCentro();
  return { p, x: c.x + 1.5 + (Math.random() - 0.5) * 5, y: c.y + 3 + Math.random() * 2, tx: null, ty: null, wait: Math.random() * 2, phase: 0, dir: 1, moving: false, hop: 0 };
}
function petLoveReady(p) { return now() - (p.last || 0) >= PET_LOVE_MS; }
function lovePet(p, ent) {
  if (!petLoveReady(p)) { toast(`${PET_KINDS[p.k].e} ${esc(p.n)} já ganhou carinho. Volte em ${fmtT(PET_LOVE_MS - (now() - p.last))} 💕`); return; }
  p.last = now(); p.love = Math.min(10, (p.love || 0) + 1);
  S.stats.petLove = (S.stats.petLove || 0) + 1;
  const r = { xp: 5 + p.love, ouro: 3 + Math.floor(S.level / 2) };
  if (p.love >= 5 && Math.random() < 0.25) { r.comida = 30 + S.level * 5; }
  grant(r);
  if (ent) { burst('heart', ent.x, ent.y - 0.5, 5); ent.hop = 0.6; }
  sfx('love');
  toast(`${PET_KINDS[p.k].e} ${esc(p.n)} adorou o carinho! ${'💗'.repeat(Math.min(5, Math.ceil(p.love / 2)))} +${rewardText(r)}`, 'good');
}
function updPets(dt) {
  for (const e of W.pets) {
    const P = PET_KINDS[e.p.k];
    if (e.hop > 0) e.hop -= dt;
    const fv = e.p.fav >= 0 ? W.vill.find(v => v.i === e.p.fav && !v.away) : null;
    if (fv) {
      // segue o aldeão favorito, um pouquinho atrás
      const tx = fv.x - (fv.dir || 1) * 0.7, ty = fv.y + 0.25, d = Math.hypot(tx - e.x, ty - e.y);
      if (d > 0.6) { moveTo(e, tx, ty, P.sp * (d > 3 ? 1.6 : 1), dt); }
      else { e.moving = false; if (Math.random() < dt * 0.3) e.dir = fv.dir || 1; }
      continue;
    }
    wander(e, dt, P.sp, 6);
  }
}

// ======================================================
// PERSONALIDADE DOS ALDEÕES
// ======================================================
const LIKES = {
  flores:  { n: 'flores',        e: '🌷', ok: () => S.blds.filter(b => DECOS[b.t] && DECOS[b.t].g === 'flor').length >= 3 },
  arvores: { n: 'árvores',       e: '🌳', ok: () => S.blds.filter(b => DECOS[b.t] && DECOS[b.t].g === 'arv').length >= 3 },
  animais: { n: 'bichinhos',     e: '🐾', ok: () => S.pets.length + S.cats.length >= 2 },
  musica:  { n: 'música',        e: '🎵', ok: () => built('taverna').length > 0 || built('coreto').length > 0 || built('teatro').length > 0 || S.blds.some(b => b.t === 'epalco') },
  doces:   { n: 'doces e pão',   e: '🍰', ok: () => built('padaria').length > 0 },
  chuva:   { n: 'dias de chuva', e: '🌧️', ok: () => isRaining() },
  sol:     { n: 'dias de sol',   e: '☀️', ok: () => weatherNow().k === 'sol' },
  frio:    { n: 'friozinho',     e: '❄️', ok: () => seasonOf() === 'inverno' || weatherNow().k === 'neve' },
  festa:   { n: 'festas',        e: '🎉', ok: () => feastOn() || !!eventToday() },
  pescar:  { n: 'pescaria',      e: '🎣', ok: () => built('lago').length > 0 },
  livros:  { n: 'livros',        e: '📚', ok: () => built('escola').length > 0 },
  agua:    { n: 'fontes, rios e lagos', e: '⛲', ok: () => S.blds.some(b => b.t === 'elaguinho' || b.t === 'lago' || (DECOS[b.t] && DECOS[b.t].agua)) },
};
const LIKE_KEYS = Object.keys(LIKES);
const TRAITS = ['Sonhador(a)', 'Brincalhão(ona)', 'Caprichoso(a)', 'Comilão(ona)', 'Dorminhoco(a)', 'Aventureiro(a)', 'Romântico(a)', 'Tímido(a)', 'Falante', 'Curioso(a)', 'Esportista', 'Artista'];
function vp(i) {
  if (!S.vp) S.vp = [];
  if (!S.vp[i]) {
    const R = mulberry32((hashStr(S.id + ':' + i)) >>> 0), a = LIKE_KEYS[Math.floor(R() * LIKE_KEYS.length)];
    let b = a; while (b === a) b = LIKE_KEYS[Math.floor(R() * LIKE_KEYS.length)];
    S.vp[i] = { lk: a, dk: b, tr: TRAITS[Math.floor(R() * TRAITS.length)], h: 0, sp: -1, kids: 0, kid: 0, wed: 0 };
  }
  return S.vp[i];
}
const isKid = i => S && S.vp && S.vp[i] && S.vp[i].kid > now();
// humor de cada aldeão (0–100)
function vMood(i) {
  const P = vp(i), base = mood().avg;
  let v = base + (LIKES[P.lk].ok() ? 12 : 0) - (LIKES[P.dk].ok() ? 8 : 0) + Math.min(10, P.h * 2);
  if (S.vreq && S.vreq.i === i) v -= 4;
  return clamp(Math.round(v), 0, 100);
}

// ---------- pedidos dos aldeões ----------
const REQS = [
  { k: 'comida', t: (n) => `Estou com saudade de um banquete! Me arruma ${fmtN(n)} 🍖?`, n: () => 60 + S.level * 25, give: n => ({ comida: n }) },
  { k: 'madeira', t: (n) => `Quero fazer um brinquedo de madeira. Me empresta ${fmtN(n)} 🪵?`, n: () => 60 + S.level * 25, give: n => ({ madeira: n }) },
  { k: 'ouro', t: (n) => `Preciso de ${fmtN(n)} 🪙 para um presente de aniversário...`, n: () => 20 + S.level * 6, give: n => ({ ouro: n }), lv: 3 },
  { k: 'deco', t: (n, x) => `Eu adoraria um(a) ${BUILDINGS[x].n} ${BUILDINGS[x].e} aqui na vila!`, n: () => 1, deco: 1 },
  { k: 'peixe', t: () => 'Me traz um peixe fresquinho do lago? 🎣', n: () => 1, st: 'fish', need: () => built('lago').length > 0 },
  { k: 'fruta', t: () => 'Colhe umas frutas para mim? 🍎', n: () => 1, st: 'fruits', need: () => S.blds.some(b => isFruitTree(b.t)) },
  { k: 'carinho', t: () => 'Faz um carinho num bichinho por mim? 🐾', n: () => 1, st: 'petLove', need: () => S.pets.length > 0 },
  { k: 'tesouro', t: () => 'Ouvi falar de um tesouro enterrado hoje... acha para mim? 🗺️', n: () => 1, st: 'hunts', need: () => huntAvail() },
];
function newRequest() {
  if (S.pop < 2 || S.vreq) return;
  const adults = [...Array(S.pop).keys()].filter(i => !isKid(i));
  if (!adults.length) return;
  const i = pick(adults), pool = REQS.filter(q => (!q.lv || S.level >= q.lv) && (!q.need || q.need()));
  const q = pick(pool), n = q.n(), o = { i, k: q.k, n, t: now(), e: now() + 2 * H };
  if (q.deco) {
    const opts = Object.keys(DECOS).filter(t => S.level >= BUILDINGS[t].lv && decoAvail(t) && !buildBlock(t));
    if (!opts.length) return;
    o.x = pick(opts); o.base = countType(o.x);
  }
  if (q.st) o.base = S.stats[q.st] || 0;
  S.vreq = o;
  toast(`💬 ${esc(S.names[i])} quer te pedir uma coisa. Toque nele(a) na vila!`);
}
function reqText(o) { const q = REQS.find(x => x.k === o.k); return q ? q.t(o.n, o.x) : ''; }
function reqReady(o) {
  const q = REQS.find(x => x.k === o.k);
  if (q.give) return has(q.give(o.n));
  if (q.deco) return countType(o.x) > o.base;
  return (S.stats[q.st] || 0) > o.base;
}
function doRequest() {
  const o = S.vreq; if (!o) return;
  const q = REQS.find(x => x.k === o.k);
  if (!reqReady(o)) { toast('Ainda falta um pouquinho 😉', 'bad'); return; }
  if (q.give) pay(q.give(o.n));
  const P = vp(o.i); P.h = Math.min(10, P.h + 1);
  const r = { xp: 15 + S.level * 3, ouro: 10 + S.level * 3 };
  if (Math.random() < 0.3) r.amp = 1;
  grant(r);
  S.joyUntil = Math.max(now(), S.joyUntil || 0) + 15 * MIN;
  S.stats.helps = (S.stats.helps || 0) + 1;
  const v = W.vill.find(x => x.i === o.i); if (v) burst('heart', v.x, v.y - 0.8, 6);
  S.vreq = null; S.nextReq = now() + rnd(8, 16) * MIN;
  sfx('win');
  toast(`💗 ${esc(S.names[o.i])} ficou muito feliz! Amizade ${'♥'.repeat(Math.min(P.h, 10))} · +${rewardText(r)}`, 'good');
}

// ---------- casamentos e bebês ----------
const WED_COST = () => ({ comida: 100 + S.level * 20, ouro: 30 + S.level * 6 });
function lookForLove() {
  if (S.wed || S.pop < 4) return;
  const singles = [...Array(S.pop).keys()].filter(i => !isKid(i) && vp(i).sp < 0 && vp(i).h >= 2);
  if (singles.length < 2) return;
  const a = pick(singles); let b = a; while (b === a) b = pick(singles);
  S.wed = { a, b, t: now() };
  toast(`💍 ${esc(S.names[a])} e ${esc(S.names[b])} estão apaixonados! Veja em 👥 Aldeões`, 'good');
}
function doWedding() {
  const w = S.wed; if (!w) return;
  if (!has(WED_COST())) { toast('Recursos insuficientes para a festa', 'bad'); return; }
  pay(WED_COST());
  vp(w.a).sp = w.b; vp(w.b).sp = w.a; vp(w.a).wed = vp(w.b).wed = now();
  S.feastEnd = Math.max(now(), S.feastEnd) + 10 * MIN;
  S.stats.weds = (S.stats.weds || 0) + 1;
  albumAdd('e', 'casamento');
  gainXP(40 + S.level * 5 + (built('capela').length ? 30 : 0));
  const c = wCentro(); burst('confetti', c.x + 1.5, c.y + 2.5, 50); burst('heart', c.x + 1.5, c.y + 2, 12);
  S.wed = null;
  sfx('win');
  openModal('message', { t: '💒 Viva os noivos!', m: `${esc(S.names[w.a])} e ${esc(S.names[w.b])} se casaram${built('capela').length ? ' na capela' : ' na praça'}! A vila toda está em festa por 10 minutos 🎉<br><br><small>Quem sabe daqui a pouco não chega um bebê? 👶</small>` });
}
function cancelWedding() { if (S.wed) { S.wed = null; S.nextWed = now() + 40 * MIN; toast('Tudo bem, eles podem esperar mais um pouquinho 💕'); } }
function addVillager(name, kid) {
  S.pop++;
  S.names.push(name);
  const P = vp(S.pop - 1);
  if (kid) P.kid = now() + 24 * H;
  onVillagerBorn(S.pop - 1);
}
const BABY_NAMES = ['Bebel', 'Juju', 'Tutu', 'Lelê', 'Dudu', 'Nenê', 'Lulu', 'Cacá', 'Mimi', 'Bibi', 'Zezé', 'Popó', 'Teté', 'Fofô', 'Gugu', 'Vavá'];
function tryBaby() {
  if (S.pop + S.trainQ.length >= popCap()) return;
  for (let i = 0; i < S.pop; i++) {
    const P = vp(i);
    if (P.sp > i && P.kids < 2 && now() - Math.max(P.wed || 0, P.lastKid || 0) > 2 * H && Math.random() < 0.5) {
      const Q = vp(P.sp);
      P.kids++; Q.kids = P.kids; P.lastKid = Q.lastKid = now();
      const used = new Set(S.names), name = BABY_NAMES.find(n => !used.has(n)) || pick(BABY_NAMES) + ' ' + S.pop;
      addVillager(name, true);
      S.stats.babies = (S.stats.babies || 0) + 1;
      gainXP(20);
      toast(`👶 Nasceu ${name}, filhinho(a) de ${esc(S.names[i])} e ${esc(S.names[P.sp])}! 💕`, 'good');
      return;
    }
  }
}

// ======================================================
// ÁLBUM DE FIGURINHAS
// ======================================================
const ALBUM_PAGES = [
  { id: 'f', n: 'Peixes', e: '🐟', items: () => FISH.map(f => ({ id: f.id, n: f.n, e: f.e, x: RARE_N[f.r] + (f.se ? ` · só ${f.se.map(s => SEASONS[s].n.toLowerCase()).join(', ')}` : '') + (f.nt ? ' · à noite' : '') })), r: { ouro: 300, amp: 3 } },
  { id: 'fr', n: 'Frutas', e: '🍎', items: () => Object.keys(DECOS).filter(isFruitTree).map(t => ({ id: t, n: DECOS[t].n, e: DECOS[t].e, x: 'Plante e colha' })), r: { comida: 800, amp: 2 } },
  { id: 'p', n: 'Bichinhos', e: '🐾', items: () => [...Object.keys(PET_KINDS).map(k => ({ id: k, n: PET_KINDS[k].n, e: PET_KINDS[k].e, x: `Adote no nível ${PET_KINDS[k].lv}` })), { id: 'gato', n: 'Gatinho', e: '🐱', x: 'Aparece perdido na vila' }], r: { ouro: 250, festa: 2 } },
  { id: 'c', n: 'Clima', e: '🌦️', items: () => [...Object.keys(WEATHERS).map(k => ({ id: k, n: WEATHERS[k].n, e: WEATHERS[k].e, x: 'Acontece sozinho' })), { id: 'arcoiris', n: 'Arco-íris', e: '🌈', x: 'Depois da chuva' }, { id: 'estrela', n: 'Estrela cadente', e: '🌠', x: 'Toque nela à noite' }], r: { ouro: 200, amp: 2 } },
  { id: 'v', n: 'Visitantes', e: '🧳', items: () => Object.keys(VISITORS).map(k => ({ id: k, n: VISITORS[k].n, e: VISITORS[k].e, x: 'Toque nele(a) quando aparecer' })), r: { ouro: 200, festa: 1, amp: 1 } },
  { id: 'e', n: 'Festas', e: '🎉', items: () => [...Object.keys(EVENTS).filter(k => k !== 'especial').map(k => ({ id: k, n: EVENTS[k].n, e: EVENTS[k].e, x: 'No dia certo' })), { id: 'casamento', n: 'Casamento', e: '💒', x: 'Aldeões apaixonados' }, { id: 'especial', n: 'Data especial', e: '📅', x: 'Cadastre em 💑 Casal' }, { id: 'anonovo', n: 'Ano Novo', e: '🎆', x: '31/12 e 1/1' }], r: { ouro: 300, festa: 2 } },
];
function albumAdd(page, id) {
  if (!S.album) S.album = {};
  const P = S.album[page] || (S.album[page] = {});
  const first = !P[id];
  if (first) P[id] = { n: 0 };
  P[id].n++;
  if (first && typeof toast === 'function') {
    const pg = ALBUM_PAGES.find(p => p.id === page), it = pg && pg.items().find(x => x.id === id);
    if (it) setTimeout(() => toast(`📖 Figurinha nova no álbum: ${it.e} ${it.n}!`, 'good'), 600);
  }
  return P[id];
}
const albumHas = (page, id) => !!(S.album && S.album[page] && S.album[page][id]);
const albumCount = page => ALBUM_PAGES.find(p => p.id === page).items().filter(x => albumHas(page, x.id)).length;
const albumDone = page => albumCount(page) >= ALBUM_PAGES.find(p => p.id === page).items().length;
const albumClaimable = () => ALBUM_PAGES.some(p => albumDone(p.id) && !(S.albumGot || {})[p.id]);
function claimAlbum(page) {
  if (!albumDone(page) || (S.albumGot || {})[page]) return;
  S.albumGot = S.albumGot || {}; S.albumGot[page] = 1;
  const r = ALBUM_PAGES.find(p => p.id === page).r;
  grant(r); sfx('win');
  toast(`📖 Página completa! ${rewardText(r)}`, 'good');
}

// ======================================================
// ITENS DE ÉPOCA (só dá para comprar no período, mas ficam para sempre)
// ======================================================
const EPOCA = {
  xarvore:    { g: 'epo', n: 'Árvore de Natal', e: '🎄', ev: 'natal', cost: { madeira: 40, ouro: 20 }, lv: 2, up: 40, deco: 3 },
  xpresentes: { g: 'epo', n: 'Pilha de presentes', e: '🎁', ev: 'natal', cost: { madeira: 15, ouro: 10 }, lv: 2, deco: 2 },
  xtreno:     { g: 'epo', n: 'Trenó do Papai Noel', e: '🛷', ev: 'natal', w: 2, cost: { madeira: 60, ouro: 30 }, lv: 3, up: 18, deco: 4 },
  jfogueira:  { g: 'epo', n: 'Fogueira de São João', e: '🔥', ev: 'junina', cost: { madeira: 40 }, lv: 2, up: 18, deco: 3 },
  jbalao:     { g: 'epo', n: 'Mastro com balão', e: '🎈', ev: 'junina', cost: { madeira: 25, comida: 20 }, lv: 2, up: 40, deco: 2 },
  lcoracao:   { g: 'epo', n: 'Arco de coração', e: '💗', ev: ['namorados', 'aniversario', 'especial'], cost: { madeira: 20, comida: 20 }, lv: 2, up: 30, deco: 3 },
  lbaloes:    { g: 'epo', n: 'Balões de coração', e: '🎈', ev: ['namorados', 'aniversario', 'especial'], cost: { comida: 20, ouro: 5 }, lv: 2, up: 34, deco: 2 },
  iiglu:      { g: 'epo', n: 'Iglu', e: '🧊', se: 'inverno', w: 2, h: 2, cost: { pedra: 40, comida: 20 }, lv: 3, up: 18, deco: 4 },
  pcasinha:   { g: 'epo', n: 'Casinha de passarinho', e: '🐦', se: 'primavera', cost: { madeira: 20 }, lv: 2, up: 30, deco: 2 },
  ofolhas:    { g: 'epo', n: 'Montinho de folhas', e: '🍂', se: 'outono', cost: { comida: 5 }, lv: 2, deco: 1 },
  olanterna:  { g: 'epo', n: 'Lanterna de abóbora', e: '🎃', se: 'outono', cost: { comida: 25 }, lv: 2, deco: 2 },
  vguarda:    { g: 'epo', n: 'Guarda-sol e cadeira', e: '⛱️', se: 'verao', cost: { madeira: 20, comida: 15 }, lv: 2, up: 26, deco: 2 },
};
const EV_N = { natal: 'no Natal (15/12 a 6/1)', junina: 'na Festa Junina (junho e julho)', namorados: 'no Dia dos Namorados', aniversario: 'no aniversário de namoro', especial: 'nas datas especiais' };
function decoAvail(t) {
  const d = DECOS[t]; if (!d || d.g !== 'epo') return true;
  if (d.se) return seasonOf() === d.se;
  const evs = Array.isArray(d.ev) ? d.ev : [d.ev], ev = eventToday();
  return evs.includes(ev);
}
function decoWhen(t) {
  const d = DECOS[t]; if (d.se) return `Só ${W_NAMES[d.se]}`;
  const evs = Array.isArray(d.ev) ? d.ev : [d.ev];
  return 'Só ' + evs.map(e => EV_N[e]).join(' ou ');
}
// entram junto com as outras decorações
Object.assign(DECOS, EPOCA);
DECO_GROUPS.push(['epo', '🎁 De época']);
DECO_UP.epo = 24; DECO_TOP.epo = 0.8;
for (const k in EPOCA) {
  const d = EPOCA[k];
  BUILDINGS[k] = { n: d.n, e: d.e, w: d.w || 1, h: d.h || 1, lv: d.lv, cost: d.cost, t: 0, cat: 'deco', deco: d.deco, max: c => 6 + 2 * c, d: `Enfeite de época. ${decoWhen(k)} dá para comprar, mas fica na vila para sempre.` };
  BLD_TOP[k] = (d.up || 24) / 16; UPH[k] = d.up || 24;
}

// ======================================================
// COISAS DO CASAL: recadinho e datas especiais
// ======================================================
const DATE_EMOJIS = ['💕', '💍', '🎂', '🏡', '✈️', '🐶', '👶', '🌹', '⭐', '🎉'];
function cleanDates(list) {
  return (Array.isArray(list) ? list : []).filter(x => x && typeof x.n === 'string' && /^\d{1,2}\/\d{1,2}$/.test(x.d)).slice(0, 10)
    .map(x => ({ n: x.n.slice(0, 30), d: x.d, y: Number.isFinite(+x.y) && +x.y > 1900 && +x.y < 3000 ? +x.y : 0, e: DATE_EMOJIS.includes(x.e) ? x.e : '💕' }));
}
// datas de hoje: as minhas e as que meu par cadastrou
function todaysDates() {
  const d = new Date(), key = `${d.getDate()}/${d.getMonth() + 1}`, out = [];
  if (!S) return out;
  for (const x of S.dates || []) if (x.d === key) out.push({ ...x, mine: true });
  const p = typeof partner === 'function' ? partner() : null;
  if (p && p.d.ds) for (const x of cleanDates(p.d.ds)) if (x.d === key && !out.some(o => o.n === x.n)) out.push({ ...x, mine: false });
  return out;
}
function specialEvent() {
  const L = todaysDates(); if (!L.length) return null;
  const x = L[0], yrs = x.y ? new Date().getFullYear() - x.y : 0;
  EVENTS.especial = { n: x.n + (yrs > 0 ? ` · ${yrs} ano${yrs > 1 ? 's' : ''}` : ''), e: x.e, gift: { ouro: 250, amp: 2, festa: 1 },
    m: `Hoje é um dia especial: <b>${esc(x.n)}</b>${yrs > 0 ? ` (${yrs} ano${yrs > 1 ? 's' : ''}!)` : ''} ${x.e}<br>A vila preparou uma festa com fogos à noite 🎆` };
  return 'especial';
}
const isNewYear = () => { const d = new Date(); return (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() === 1); };
const fireworksOn = () => { const ev = eventToday(); return isNewYear() || ev === 'especial' || ev === 'aniversario' || ev === 'namorados'; };
function saveNote(text) {
  text = String(text || '').trim().slice(0, 140);
  S.note = text ? { m: text, t: now() } : null;
  toast(text ? '💌 Recadinho guardado! Ele vai junto no link da sua vila' : 'Recadinho apagado', 'good');
}
// quando chega a vila do par com um recadinho novo
function checkNote(d) {
  if (!d || !d.m || !d.m.m) return;
  S.noteSeen = S.noteSeen || {};
  if ((S.noteSeen[d.id] || 0) >= d.m.t) return;
  S.noteSeen[d.id] = d.m.t;
  pending.push({ name: 'recado', arg: { from: d.n, a: d.a, m: d.m.m, t: d.m.t } });
}

// ======================================================
// ESTRELAS CADENTES, FOGOS E BURACOS
// ======================================================
function updSky(dt) {
  const na = nightAlpha();
  // estrela cadente: de noite, de vez em quando
  if (W.own && na > 0.3 && !W.star) {
    W.starT = (W.starT ?? 20 + Math.random() * 40) - dt;
    if (W.starT <= 0) {
      W.starT = 25 + Math.random() * 50;
      if (typeof cam !== 'undefined') {
        const vx = cam.x / TS + (Math.random() - 0.7) * cw / cam.z / TS * 0.6, vy = cam.y / TS - ch / cam.z / TS * (0.15 + Math.random() * 0.25);
        W.star = { x: vx, y: vy, vx: 6 + Math.random() * 3, vy: 2.5 + Math.random() * 1.5, life: 0, max: 2.4 };
      }
    }
  }
  if (W.star) { const s = W.star; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.life > s.max) W.star = null; }
  // fogos de artifício
  if (fireworksOn() && na > 0.2 && Math.random() < dt * 0.9 && typeof cam !== 'undefined') {
    const x = cam.x / TS + (Math.random() - 0.5) * cw / cam.z / TS * 0.8, y = cam.y / TS - (Math.random() * 0.35) * ch / cam.z / TS;
    const col = pick(['#ff5c8a', '#ffd84a', '#6fd0ff', '#b28cff', '#7dff9a', '#ff8a3c']);
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, sp = 2.2 + Math.random() * 0.8; W.fw.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 1.2 + Math.random() * 0.5, c: col }); }
    sfx('boom');
  }
  W.fw = W.fw.filter(p => { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 1.2 * dt; p.vx *= 0.985; return p.life < p.max; });
  W.digs = W.digs.filter(d => (d.life += dt) < 8);
}
const STAR_MAX = 5;
function catchStar() {
  const s = W.star; if (!s) return;
  W.star = null;
  const day = dayStr(new Date(now() - 6 * H)); // a noite conta até as 6h
  if (!S.stars || S.stars.day !== day) S.stars = { day, n: 0 };
  burst('sparkle', s.x, s.y, 20); sfx('star');
  albumAdd('c', 'estrela');
  if (S.stars.n >= STAR_MAX) { toast('🌠 Que linda! Faça um pedido... (os presentes das estrelas de hoje já acabaram)'); return; }
  S.stars.n++;
  const x = Math.random(), r = x < 0.35 ? { amp: 1 } : x < 0.45 ? { festa: 1 } : { ouro: 20 + S.level * 6 };
  r.xp = 10;
  grant(r);
  S.stats.stars = (S.stats.stars || 0) + 1;
  toast(`🌠 Você pegou uma estrela cadente! Faça um pedido... ✨ +${rewardText(r)}`, 'good');
}

// ======================================================
// LIGAÇÃO COM O RESTO DO JOGO
// ======================================================
function initVida() {
  W.pets = W.own && S && S.pets ? S.pets.map(newPetEnt) : (W.src && Array.isArray(W.src.pt) ? W.src.pt.filter(p => PET_KINDS[p[0]]).slice(0, 10).map(p => newPetEnt({ k: p[0], c: String(p[1]).slice(0, 7), n: String(p[2] || '').slice(0, 16), fav: -1 })) : []);
  W.star = null; W.fw = []; W.digs = [];
}
function vidaStep(dt) {
  updPets(dt);
  updSky(dt);
}
// chamado a cada meio segundo
function vidaTick() {
  if (!W.own || !S || noSave) return;
  if (!S.pets) S.pets = [];
  const w = weatherNow();
  albumAdd2('c', w.k); if (w.rainbow) albumAdd2('c', 'arcoiris');
  const ev = eventToday(); if (ev) albumAdd2('e', ev); if (isNewYear()) albumAdd2('e', 'anonovo');
  if (S.cats.length) albumAdd2('p', 'gato');
  if (!S.nextReq) S.nextReq = now() + 6 * MIN;
  if (now() >= S.nextReq) { S.nextReq = now() + rnd(10, 18) * MIN; newRequest(); }
  if (S.vreq && now() > S.vreq.e) { toast(`💬 ${esc(S.names[S.vreq.i])} desistiu do pedido. Tudo bem!`); S.vreq = null; }
  if (!S.nextWed) S.nextWed = now() + 30 * MIN;
  if (now() >= S.nextWed) { S.nextWed = now() + 40 * MIN; lookForLove(); tryBaby(); }
}
// figurinha sem aviso repetido a cada tique (só a primeira vez avisa)
function albumAdd2(page, id) { if (!albumHas(page, id)) albumAdd(page, id); }
// felicidade e satisfação: entram junto com o resto
function vidaMood(sat, fel) {
  const w = weatherNow().k;
  if (w === 'sol') fel.push({ e: '☀️', n: 'Dia de sol', v: 3 });
  else if (w === 'chuva') fel.push({ e: '🌧️', n: 'Chuva (mas as plantas agradecem)', v: -2 });
  if (weatherNow().rainbow) fel.push({ e: '🌈', n: 'Arco-íris no céu!', v: 6 });
  if ((S.joyUntil || 0) > now()) fel.push({ e: '💗', n: 'Pedidos atendidos e bichinhos felizes', v: 8 });
  if (S.pets && S.pets.length) {
    const happy = S.pets.filter(p => !petLoveReady(p)).length;
    fel.push({ e: '🐶', n: 'Bichinhos de estimação', v: Math.min(12, S.pets.length * 2 + happy * 2) });
  }
  if (S.pop >= 2 && S.vp) {
    let g = 0; for (let i = 0; i < S.pop; i++) { const P = vp(i); g += (LIKES[P.lk].ok() ? 1 : 0) - (LIKES[P.dk].ok() ? 0.7 : 0); }
    const v = Math.round(clamp((g / S.pop) * 10, -6, 10));
    if (v) fel.push({ e: v > 0 ? '😊' : '😕', n: v > 0 ? 'Aldeões com o que gostam por perto' : 'Coisas que os aldeões não gostam', v });
  }
  const married = S.vp ? S.vp.filter(p => p && p.sp >= 0).length / 2 : 0;
  if (married >= 1) fel.push({ e: '💑', n: 'Casais apaixonados', v: Math.min(8, Math.round(married * 2)) });
  if (fruitTrees() && ripeCount()) sat.push({ e: '🍎', n: 'Frutas maduras no pé', v: Math.min(6, ripeCount()) });
}
const fruitTrees = () => S.blds.some(b => isFruitTree(b.t));

// ---------- desfazer ----------
const undoStack = [];
let undoT = 0;
function pushUndo(u) { undoStack.push(u); if (undoStack.length > 20) undoStack.shift(); undoT = now(); if (typeof showUndo === 'function') showUndo(); }
function undoLast() {
  const u = undoStack.pop(); if (!u) return;
  if (u.k === 'place') {
    const b = bldById(u.id); if (!b) return;
    if (!isDeco(b.t) && !(b.l === 0 && b.up)) { toast('A obra já começou de verdade, não dá mais para desfazer', 'bad'); return; }
    S.blds.splice(S.blds.indexOf(b), 1); grant(u.cost); assignBuilders();
    toast(`↶ ${BUILDINGS[b.t].n} desfeito(a). Recursos devolvidos`);
  } else if (u.k === 'remove') {
    if (placeBlock(u.b.t, u.b.x, u.b.y)) { toast('O lugar já foi ocupado 😕', 'bad'); return; }
    if (!has(u.back)) { toast('Faltam recursos para pôr de volta', 'bad'); return; }
    pay(u.back); S.blds.push({ ...u.b, id: S.nextId++ });
    toast(`↶ ${BUILDINGS[u.b.t].n} voltou para o lugar`);
  } else if (u.k === 'move') {
    const b = bldById(u.id); if (!b) return;
    if (placeBlock(b.t, u.x, u.y, b.id)) { toast('O lugar antigo já foi ocupado 😕', 'bad'); return; }
    b.x = u.x; b.y = u.y; toast('↶ Voltou para o lugar de antes');
  } else if (u.k === 'node') {
    const n = u.n; if (!S.nodes.includes(n)) return;
    n.x = u.x; n.y = u.y; toast('↶ A árvore voltou para o lugar');
  } else if (u.k === 'cust') {
    const b = bldById(u.id); if (!b) return;
    for (const f of ['cr', 'cw', 'vt', 'fl']) { if (u.old[f] == null) delete b[f]; else b[f] = u.old[f]; }
    toast('↶ Aparência desfeita');
  }
  touchWorld(); save();
  if (typeof showUndo === 'function') showUndo();
}
// embrulha as ações que mexem no mapa para poder desfazer
{
  const _buildAt = buildAt;
  buildAt = function (t, x, y) {
    const cost = bldCost(t, 1), n0 = S.nextId, ok = _buildAt(t, x, y);
    if (ok) { pushUndo({ k: 'place', id: n0, cost }); if (isDeco(t)) sfx('place'); }
    return ok;
  };
  const _removeDeco = removeDeco;
  removeDeco = function (b) {
    if (!b) return;
    const c = bldCost(b.t, 1), back = {}; for (const k in c) back[k] = Math.floor(c[k] / 2);
    const copy = { ...b };
    _removeDeco(b);
    pushUndo({ k: 'remove', b: copy, back });
  };
  const _moveBld = moveBld;
  moveBld = function (b, x, y) { const ox = b.x, oy = b.y, ok = _moveBld(b, x, y); if (ok) pushUndo({ k: 'move', id: b.id, x: ox, y: oy }); return ok; };
  const _moveNode = moveNode;
  moveNode = function (n, x, y) { const ox = n.x, oy = n.y, ok = _moveNode(n, x, y); if (ok) pushUndo({ k: 'node', n, x: ox, y: oy }); return ok; };
  const _setCust = setCust;
  setCust = function (b, k, v) { if (b) pushUndo({ k: 'cust', id: b.id, old: { cr: b.cr, cw: b.cw, vt: b.vt, fl: b.fl } }); _setCust(b, k, v); };
}
// som: o arquivo som.js troca esta função
let sfx = () => {};
