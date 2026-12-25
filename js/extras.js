// Vale do Sossego — surpresas: visitantes, baús, gatos, estações, eventos, missões, Projeto do Casal e presentes
'use strict';

// ======================================================
// ESTAÇÕES (calendário do Brasil) E EVENTOS
// ======================================================
// bônus/penalidade na coleta de cada recurso; walk = velocidade de caminhada; eat = fome
const SEASONS = {
  verao:     { n: 'Verão',     e: '☀️', bonus: { madeira: 0.15, comida: 0.05, pedra: -0.15 }, walk: 1, eat: 1,
               d: ['🪵 Madeira +15% (dias longos)', '🍖 Comida +5%', '🪨 Pedra −15% (calor forte cansa)'] },
  outono:    { n: 'Outono',    e: '🍂', bonus: { comida: 0.25, ouro: -0.15 }, walk: 1, eat: 1,
               d: ['🍖 Comida +25% (época de colheita)', '🪙 Ouro −15% (chuva no garimpo)'] },
  inverno:   { n: 'Inverno',   e: '❄️', bonus: { comida: -0.35, madeira: -0.15, ferro: 0.15, pedra: 0.1 }, walk: 0.85, eat: 1.5,
               d: ['🍖 Comida −35% (neve nas plantações)', '🪵 Madeira −15%', '🔩 Ferro +15% e 🪨 Pedra +10% (minas aquecidas)', '🚶 Aldeões andam 15% mais devagar na neve', '🥣 Aldeões comem 50% a mais'] },
  primavera: { n: 'Primavera', e: '🌸', bonus: { comida: 0.1, madeira: 0.1, ferro: -0.15 }, walk: 1, eat: 1,
               d: ['🍖 Comida +10% e 🪵 Madeira +10% (tudo floresce)', '🔩 Ferro −15% (lama nas minas)'] },
};
function seasonOf(d = new Date()) {
  const m = d.getMonth();
  if (m === 11 || m <= 1) return 'verao';
  if (m <= 4) return 'outono';
  if (m <= 7) return 'inverno';
  return 'primavera';
}
const seasonBonus = res => SEASONS[seasonOf()].bonus[res] || 0;
const seasonWalk = () => SEASONS[seasonOf()].walk;
const seasonEat = () => SEASONS[seasonOf()].eat;
const pctTxt = v => `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}%`;

const EVENTS = {
  aniversario: { n: 'Aniversário de namoro', e: '💕', gift: { ouro: 300, amp: 3, festa: 2 }, m: 'Feliz aniversário de namoro! Que a vila de vocês cresça cheia de amor 💕' },
  namorados:   { n: 'Dia dos Namorados',     e: '💘', gift: { ouro: 200, amp: 2, festa: 1 }, m: 'Feliz Dia dos Namorados! Aproveitem juntinhos 💘' },
  natal:       { n: 'Natal no Vale',         e: '🎄', gift: { ouro: 150, madeira: 300, amp: 2, festa: 1 }, m: 'Feliz Natal! O Papai Noel passou pela vila 🎅' },
  junina:      { n: 'Festa Junina',          e: '🌽', gift: { comida: 400, ouro: 80, festa: 2 }, m: 'Arraiá do Vale! Tem pamonha, quentão e fogueira 🔥' },
};
function eventToday() {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if (S && S.anniv) {
    const [ad, am] = S.anniv.split('/').map(Number);
    if (ad === day && am === m) return 'aniversario';
  }
  const sp = specialEvent(); if (sp) return sp;
  if (m === 6 && day === 12) return 'namorados';
  if ((m === 12 && day >= 15) || (m === 1 && day <= 6)) return 'natal';
  if (m === 6 || (m === 7 && day <= 15)) return 'junina';
  return null;
}
const eventKey = ev => `${ev}:${new Date().getFullYear() - (ev === 'natal' && new Date().getMonth() === 0 ? 1 : 0)}`;
const eventGiftAvail = () => { const ev = eventToday(); return !!ev && S.evGift !== eventKey(ev); };
function claimEventGift() {
  const ev = eventToday();
  if (!ev || !eventGiftAvail()) return;
  S.evGift = eventKey(ev);
  const E = EVENTS[ev], f = 1 + S.level * 0.1, r = {};
  for (const k in E.gift) r[k] = RES[k] ? Math.round(E.gift[k] * f) : E.gift[k];
  grant(r);
  burst('confetti', C0 + 0.5, C0 + 1, 40);
  openModal('message', { t: `${E.e} ${E.n}`, m: `${E.m}<br><br>Presente: ${rewardText(r)}` });
}

// ======================================================
// BAÚS DE TESOURO
// ======================================================
function maybeChest(n) {
  if (!W.own || S.chests.length >= 3 || Math.random() > (weatherNow().k === 'neblina' ? 0.2 : 0.1)) return;
  S.chests.push({ x: n.x + 0.5, y: n.y + 1.15, t: now() });
  toast('🎁 Um aldeão encontrou um baú escondido!', 'good');
}
function openChest(i) {
  const c = S.chests[i]; if (!c) return;
  S.chests.splice(i, 1);
  const roll = Math.random(), r = {};
  if (roll < 0.5) {
    const a = pick(RES_KEYS.filter(k => k !== 'ouro')), b = pick(['comida', 'madeira', 'pedra']);
    r[a] = 50 + S.level * 30; r[b] = (r[b] || 0) + 40 + S.level * 20;
  } else if (roll < 0.7) r.amp = 1 + (Math.random() < 0.3 ? 1 : 0);
  else if (roll < 0.8) r.festa = 1;
  else r.ouro = 40 + S.level * 15;
  r.xp = 10 + S.level * 2;
  grant(r);
  burst('sparkle', c.x, c.y - 0.3, 18);
  addFloat(c.x, c.y - 0.6, '🎁 ' + rewardText(r));
  S.stats.chests = (S.stats.chests || 0) + 1;
  toast(`🎁 Dentro do baú: ${rewardText(r)}`, 'good');
}

// ======================================================
// VISITANTES SURPRESA
// ======================================================
const VISITORS = {
  mercador: { n: 'Mercador Viajante', e: '🧳', w: 30, shirt: '#7b3fb5', hat: '#3a1e5a', d: 'Tenho ofertas que você não acha no mercado!' },
  bardo:    { n: 'Bardo Alegre',      e: '🎻', w: 22, shirt: '#e0574f', hat: '#2f6fb0', d: 'Que tal uma música para animar a vila?' },
  viajante: { n: 'Viajante Faminto',  e: '🧙', w: 22, shirt: '#4a7a9a', hat: '#2a4a6a', d: 'Estou viajando há dias... tem um pouco de comida?' },
  gato:     { n: 'Gatinho Perdido',   e: '🐱', w: 14, d: 'Miau? (ele parece querer um lar)' },
  fada:     { n: 'Fada do Vale',      e: '🧚', w: 6, d: 'Que vila linda! Tome um presentinho mágico ✨' },
};
const CAT_COLORS = ['#f2a65a', '#555555', '#ffffff', '#c9a27a', '#e8d8b0'];
let visitorSeq = 1;
function spawnVisitor() {
  const total = Object.values(VISITORS).reduce((a, v) => a + v.w, 0);
  let r = Math.random() * total, kind = 'mercador';
  for (const k in VISITORS) { r -= VISITORS[k].w; if (r <= 0) { kind = k; break; } }
  if (kind === 'gato' && S.cats.length >= 6) kind = 'bardo';
  const R = S.R, side = rnd(0, 3), off = (Math.random() - 0.5) * R * 1.6;
  const pos = [[C0 + off, C0 - R + 0.5], [C0 + R - 0.5, C0 + off], [C0 + off, C0 + R - 0.5], [C0 - R + 0.5, C0 + off]][side];
  const v = {
    id: visitorSeq++, kind, x: pos[0], y: pos[1], ex: pos[0], ey: pos[1], tx: null, ty: null, wait: 0, phase: 0, dir: 1,
    leaveAt: now() + 4 * MIN, leaving: false, done: false,
  };
  if (kind === 'mercador') v.offers = merchantOffers();
  if (kind === 'viajante') v.need = 40 + S.level * 15;
  if (kind === 'gato') v.color = pick(CAT_COLORS);
  W.visitors.push(v);
  toast(`${VISITORS[kind].e} ${VISITORS[kind].n} chegou na vila! Toque nele(a)`, 'good');
}
function merchantOffers() {
  const L = S.level, o = [];
  const give = pick(['madeira', 'comida', 'pedra']);
  o.push({ give: { [give]: 150 + L * 40 }, get: { ouro: Math.round((150 + L * 40) * RES[give].val * 1.8) } });
  o.push({ give: { ouro: Math.round(ampPrice() * 0.6) }, get: { amp: 1 } });
  if (Math.random() < 0.5) o.push({ give: { ouro: 60 + L * 10 }, get: { ferro: 120 + L * 30 } });
  else o.push({ give: { comida: 200 + L * 40 }, get: { festa: 1 } });
  return o;
}
function updVisitors(dt) {
  if (!W.own || (typeof modal !== 'undefined' && modal && modal.name === 'start')) return;
  if (!S.nextVisitor) S.nextVisitor = now() + 90000;
  if (now() >= S.nextVisitor) {
    if (W.visitors.length < 2) spawnVisitor();
    S.nextVisitor = now() + rnd(3, 7) * MIN;
  }
  const c = wCentro();
  W.visitors = W.visitors.filter(v => {
    if (!v.leaving && (now() > v.leaveAt || v.done)) { v.leaving = true; v.tx = v.ex; v.ty = v.ey; v.wait = v.done ? 1.2 : 0; }
    if (v.wait > 0) { v.wait -= dt; v.moving = false; return true; }
    const sp = v.kind === 'fada' ? 2.2 : v.kind === 'gato' ? 1.5 : 1.3;
    if (v.leaving) return !moveTo(v, v.tx, v.ty, sp, dt);
    if (v.tx === null) { v.tx = c.x + 1.5 + (Math.random() - 0.5) * 7; v.ty = c.y + 2 + (Math.random() - 0.5) * 6; }
    if (moveTo(v, v.tx, v.ty, sp, dt)) { v.tx = null; v.wait = 2 + Math.random() * 4; }
    if (v.kind === 'fada' && Math.random() < dt * 6) addPart('sparkle', v.x + (Math.random() - 0.5) * 0.4, v.y - 0.8);
    if (v.kind === 'bardo' && Math.random() < dt * 1.5) addPart('note', v.x, v.y - 0.9);
    return true;
  });
}
function visitorAct(id, what) {
  const v = W.visitors.find(x => x.id === +id);
  if (!v || v.done) return;
  const V = VISITORS[v.kind];
  S.stats.visitors = (S.stats.visitors || 0) + 1;
  albumAdd2('v', v.kind);
  if (v.kind === 'mercador') {
    const o = v.offers[+what];
    if (!o || o.used) return;
    if (!has(o.give)) { toast('Recursos insuficientes', 'bad'); return; }
    pay(o.give); grant(o.get); o.used = true;
    toast(`🧳 Negócio fechado! +${rewardText(o.get)}`, 'good');
    if (v.offers.every(x => x.used)) v.done = true;
    return;
  }
  if (v.kind === 'bardo') {
    S.feastEnd = Math.max(now(), S.feastEnd) + 5 * MIN;
    gainXP(10 + S.level * 2);
    burst('note', v.x, v.y - 0.8, 10);
    toast('🎻 Que música linda! Festa de 5 minutos na vila 🎉', 'good');
  } else if (v.kind === 'viajante') {
    if (S.res.comida < v.need) { toast(`Precisa de ${v.need} 🍖`, 'bad'); return; }
    S.res.comida -= v.need;
    const r = { ouro: Math.round(v.need * 0.5), xp: 15 + S.level * 2 };
    if (Math.random() < 0.35) r.amp = 1;
    grant(r);
    toast(`🧙 Muito obrigado! Tome: ${rewardText(r)}`, 'good');
  } else if (v.kind === 'gato') {
    S.cats.push({ c: v.color, name: pick(['Mimi', 'Frajola', 'Nina', 'Pipoca', 'Tom', 'Luna', 'Bolinha', 'Paçoca']) });
    W.cats.push(newCat(S.cats.length - 1));
    toast(`😺 ${S.cats[S.cats.length - 1].name} agora mora na sua vila!`, 'good');
    gainXP(20);
    W.visitors = W.visitors.filter(x => x !== v);
    return;
  } else if (v.kind === 'fada') {
    const r = { amp: 2, xp: 20 };
    grant(r);
    burst('sparkle', v.x, v.y - 0.8, 25);
    toast(`🧚 A fada deixou ${rewardText(r)} ✨`, 'good');
  }
  v.done = true;
}
function newCat(i) {
  const c = wCentro(), cat = S.cats[i];
  return { i, color: cat.c, name: cat.name, x: c.x + 1.5 + (Math.random() - 0.5) * 6, y: c.y + 2 + (Math.random() - 0.5) * 5, tx: null, ty: null, wait: Math.random() * 3, phase: 0, dir: 1, nap: Math.random() < 0.4 };
}
function updCats(dt) {
  for (const k of W.cats) {
    if (k.nap) { if (Math.random() < dt * 0.02) k.nap = false; k.moving = false; continue; }
    if (Math.random() < dt * 0.01) { k.nap = true; continue; }
    wander(k, dt, 1.6, 6);
  }
}

// ======================================================
// PARTÍCULAS EXTRAS (estação, eventos)
// ======================================================
function burst(kind, x, y, n) { for (let i = 0; i < n; i++) addPart(kind, x + (Math.random() - 0.5) * 0.6, y + (Math.random() - 0.5) * 0.4); }
function emitSeason(dt) {
  if (typeof cam === 'undefined' || typeof cw === 'undefined') return;
  const se = seasonOf(), ev = eventToday();
  const kind = se === 'inverno' ? 'snow' : se === 'outono' ? 'fall' : se === 'primavera' ? 'petal' : null;
  const rate = (se === 'inverno' ? 7 : 3) * (weatherNow().k === 'neve' ? 4 : 1);
  if (kind && Math.random() < dt * rate) {
    const vx = (cam.x + (Math.random() - 0.5) * cw / cam.z) / TS, vy = (cam.y - ch / 2 / cam.z) / TS + Math.random() * ch / cam.z / TS * 0.6;
    addPart(kind, vx, vy);
  }
  if ((ev === 'aniversario' || ev === 'namorados') && Math.random() < dt * 3) {
    const c = wCentro();
    addPart('heart', c.x + 1.5 + (Math.random() - 0.5) * 6, c.y + 2 + (Math.random() - 0.5) * 4);
  }
  for (const b of W.blds) if (b.t === 'coreto' && b.l > 0 && Math.random() < dt * 0.8) addPart('heart', b.x + 1 + (Math.random() - 0.5), b.y - 0.4);
}

// ======================================================
// MISSÕES
// ======================================================
// k: count (quantas construções), lv (nível máximo), stat, job, pop, R, tech, beleza, level
const QUESTS = [
  { who: '🧙 Prefeito Benê', t: 'Bem-vindos ao vale!', d: 'Que alegria ter vocês aqui! Toda vila precisa de comida. Construa uma Plantação 🌾', s: { k: 'count', b: 'fazenda', n: 1 }, r: { madeira: 80, comida: 50, xp: 20 } },
  { who: '🧙 Prefeito Benê', t: 'Mãos à obra', d: 'Coloque 3 aldeões cortando madeira. Toque numa árvore ou use 👥 Aldeões.', s: { k: 'job', j: 'madeira', n: 3 }, r: { madeira: 100, xp: 20 } },
  { who: '🪓 Seu Tonhão', t: 'Serraria na floresta', d: 'Meus lenhadores andam muito! Construa uma Serraria pertinho das árvores.', s: { k: 'count', b: 'serraria', n: 1 }, r: { madeira: 120, pedra: 40, xp: 30 } },
  { who: '👵 Dona Cida', t: 'Mais gente na vila', d: 'Uma vila cheia é uma vila feliz. Treine 2 aldeões no Centro da Vila.', s: { k: 'stat', st: 'trained', n: 2 }, r: { comida: 150, xp: 30 } },
  { who: '👵 Dona Cida', t: 'Lar, doce lar', d: 'Os novatos precisam de um teto! Construa mais uma Casa.', s: { k: 'count', b: 'casa', n: 3 }, r: { madeira: 150, xp: 30 } },
  { who: '🧙 Prefeito Benê', t: 'Coração forte', d: 'Melhore o Centro da Vila para o nível 2.', s: { k: 'lv', b: 'centro', n: 2 }, r: { ouro: 60, amp: 1, xp: 50 } },
  { who: '👩‍🍳 Chef Marta', t: 'Freguesia', d: 'Os vizinhos estão curiosos! Entregue 3 pedidos 📋', s: { k: 'stat', st: 'orders', n: 3 }, r: { ouro: 50, comida: 100, xp: 40 } },
  { who: '👩‍🍳 Chef Marta', t: 'O moinho do vale', d: 'Construa um Moinho perto da comida para os coletores andarem menos.', s: { k: 'count', b: 'moinho', n: 1 }, r: { comida: 200, xp: 40 } },
  { who: '🧑‍🎨 Bia', t: 'Vila bonita', d: 'Uma vila precisa de flores! Construa 2 Jardins 🌷', s: { k: 'count', b: 'jardim', n: 2 }, r: { festa: 1, xp: 40 } },
  { who: '⛏️ Mineiro Juca', t: 'Riquezas da terra', d: 'Construa um Acampamento de Mineração e junte 300 de minério.', s: { k: 'stat', st: 'minerio', n: 300 }, r: { ferro: 80, ouro: 60, xp: 60 } },
  { who: '🗺️ Exploradora Lia', t: 'Além do horizonte', d: 'Dizem que há ouro além da cerca... Expanda suas terras 🗺️', s: { k: 'R', n: START_R + EXP_STEP }, r: { ouro: 100, amp: 1, xp: 80 } },
  { who: '🐑 Pastor Zeca', t: 'Bichinhos!', d: 'Construa um Curral. Os animais dão comida até de madrugada.', s: { k: 'count', b: 'curral', n: 1 }, r: { comida: 300, xp: 60 } },
  { who: '👵 Dona Cida', t: 'Vilarejo crescendo', d: 'Chegue a 12 aldeões.', s: { k: 'pop', n: 12 }, r: { ouro: 120, festa: 1, xp: 80 } },
  { who: '🤴 Príncipe Dudu', t: 'Comércio', d: 'Construa o Mercado e faça a vila prosperar.', s: { k: 'count', b: 'mercado', n: 1 }, r: { ouro: 150, xp: 80 } },
  { who: '⚒️ Ferreiro Rui', t: 'Ferramentas novas', d: 'Construa a Ferraria e faça 2 pesquisas.', s: { k: 'tech', n: 2 }, r: { ferro: 150, amp: 2, xp: 100 } },
  { who: '🧙 Prefeito Benê', t: 'Uma vila de verdade', d: 'Melhore o Centro da Vila para o nível 4.', s: { k: 'lv', b: 'centro', n: 4 }, r: { ouro: 250, amp: 2, xp: 150 } },
  { who: '🗼 Guarda Ruivo', t: 'Olhos no vale', d: 'Construa uma Torre de Vigia.', s: { k: 'count', b: 'torre', n: 1 }, r: { pedra: 300, ouro: 150, xp: 150 } },
  { who: '💑 Cupido Tico', t: 'Amor no vale', d: 'Defina seu par em 👥 Amigos e construa o Coreto do Amor 💕', s: { k: 'count', b: 'coreto', n: 1 }, r: { festa: 2, amp: 2, xp: 150 } },
];
const QUEST_PEOPLE = ['🧙 Prefeito Benê', '👵 Dona Cida', '👩‍🍳 Chef Marta', '🪓 Seu Tonhão', '⛏️ Mineiro Juca', '🧑‍🎨 Bia', '🐑 Pastor Zeca', '⚒️ Ferreiro Rui'];
function genQuest() {
  const R = mulberry32(S.seed + S.quest * 977), types = ['up', 'up', 'stat', 'orders', 'pop'], k = types[Math.floor(R() * types.length)];
  const who = QUEST_PEOPLE[Math.floor(R() * QUEST_PEOPLE.length)], lvlF = 1 + S.level * 0.12;
  if (k === 'up') {
    const opts = S.blds.filter(b => b.l > 0 && b.t !== 'coreto' && b.l + 1 <= bldMaxLv(b));
    if (opts.length) {
      const b = opts.sort((a, c) => a.l - c.l)[Math.floor(R() * Math.min(3, opts.length))];
      return { who, t: 'Obra nova', d: `Que tal melhorar ${BUILDINGS[b.t].e} ${BUILDINGS[b.t].n} para o nível ${b.l + 1}?`, s: { k: 'lv', b: b.t, n: b.l + 1 }, r: { ouro: Math.round(40 * lvlF), amp: 1, xp: Math.round(40 * lvlF) } };
    }
  }
  if (k === 'pop' && S.pop < popCap()) return { who, t: 'Mais vizinhos', d: `Chegue a ${S.pop + 2} aldeões.`, s: { k: 'pop', n: S.pop + 2 }, r: { comida: Math.round(150 * lvlF), xp: Math.round(30 * lvlF) } };
  if (k === 'orders') return { who, t: 'Ajudando a região', d: 'Entregue mais 3 pedidos.', s: { k: 'stat', st: 'orders', n: S.stats.orders + 3 }, r: { ouro: Math.round(60 * lvlF), xp: Math.round(40 * lvlF) } };
  const st = pick(['madeira', 'comida', 'minerio']), amt = Math.round(300 * lvlF / 50) * 50;
  const nm = { madeira: 'madeira 🪵', comida: 'comida 🍖', minerio: 'minério ⛏️' }[st];
  return { who, t: 'Estoque cheio', d: `Junte mais ${fmtN(amt)} de ${nm}.`, s: { k: 'stat', st, n: S.stats[st] + amt }, r: { ouro: Math.round(50 * lvlF), festa: R() < 0.3 ? 1 : 0, xp: Math.round(40 * lvlF) } };
}
function curQuest() {
  if (S.quest < QUESTS.length) return QUESTS[S.quest];
  if (!S.questGen) S.questGen = genQuest();
  return S.questGen;
}
function questProg(s) {
  let cur = 0;
  switch (s.k) {
    case 'count': cur = built(s.b).length; break;
    case 'lv': cur = maxLvType(s.b); break;
    case 'stat': cur = S.stats[s.st] || 0; break;
    case 'job': cur = S.jobs[s.j]; break;
    case 'pop': cur = S.pop; break;
    case 'R': cur = S.R; break;
    case 'tech': cur = Object.values(S.tech).reduce((a, v) => a + v, 0); break;
    case 'beleza': cur = beleza(); break;
    case 'level': cur = S.level; break;
  }
  return [Math.min(cur, s.n), s.n];
}
const questDone = () => { const [a, b] = questProg(curQuest().s); return a >= b; };
function claimQuest() {
  if (!questDone()) return;
  const q = curQuest(), r = {};
  for (const k in q.r) if (q.r[k]) r[k] = q.r[k];
  grant(r);
  S.quest++; S.questGen = null;
  S.stats.quests = (S.stats.quests || 0) + 1;
  burst('confetti', C0 + 1.5, C0 + 1, 25);
  toast(`📜 Missão concluída! ${rewardText(r)}`, 'good');
}

// ======================================================
// PROJETO DO CASAL
// ======================================================
const LOVE_W = { comida: 1, madeira: 1, pedra: 1.5, ferro: 2.2, ouro: 5 };
const loveNeed = k => Math.round(1500 * Math.pow(k, 1.5)); // total acumulado para o estágio k
const partner = () => (S.partner ? S.friends[S.partner] : null);
const partnerLove = () => (partner() ? partner().d.lv || 0 : 0);
const loveTotal = () => S.love + partnerLove();
function loveStage() { let k = 0; while (loveTotal() >= loveNeed(k + 1)) k++; return k; }
function donate(k, q) {
  if (!S.partner) { toast('Escolha seu par em 👥 Amigos primeiro 💑', 'bad'); return; }
  q = Math.floor(q);
  if (!(q > 0) || S.res[k] < q) { toast('Recursos insuficientes', 'bad'); return; }
  S.res[k] -= q;
  const pts = Math.round(q * LOVE_W[k] * (1 + relicBonus('love')));
  S.love += pts;
  gainXP(pts / 40);
  const co = S.blds.find(b => b.t === 'coreto' && b.l > 0);
  if (co) burst('heart', co.x + 1, co.y + 0.5, 6);
  toast(`💕 +${fmtN(pts)} pontos de amor para o projeto!`, 'good');
}
function claimLove() {
  const st = loveStage();
  if (S.loveClaimed >= st) return;
  S.loveClaimed++;
  const k = S.loveClaimed, r = { ouro: 100 * k, amp: 1 + Math.floor(k / 2), festa: 1, xp: 80 * k };
  grant(r);
  const co = S.blds.find(b => b.t === 'coreto');
  if (co && co.l > 0) { co.l = Math.max(co.l, 1 + S.loveClaimed); burst('heart', co.x + 1, co.y + 0.5, 20); }
  openModal('message', { t: `💑 Estágio ${k} do Projeto do Casal!`, m: `Vocês conseguiram juntos! ${rewardText(r)}${co ? '<br>O Coreto do Amor ficou ainda mais bonito 💕' : '<br>Construa o Coreto do Amor para ver ele crescer!'}` });
}
function setPartner(id) {
  S.partner = S.partner === id ? null : id;
  toast(S.partner ? `💑 ${esc(S.friends[id].d.n)} agora é seu par!` : 'Par removido', S.partner ? 'good' : '');
}

// ======================================================
// PRESENTES
// ======================================================
function makeGift(k, q, msg) {
  q = Math.floor(q);
  if (!RES[k] || !(q > 0) || S.res[k] < q) { toast('Recursos insuficientes', 'bad'); return null; }
  S.res[k] -= q;
  const g = { g: Math.random().toString(36).slice(2, 10), f: S.id, n: S.name, a: S.avatar, r: k, q, m: (msg || '').slice(0, 120), t: now() };
  S.stats.gifts = (S.stats.gifts || 0) + 1;
  return location.href.split('#')[0] + '#presente=' + b64e(JSON.stringify(g));
}
function parseGift(code) {
  try {
    const g = JSON.parse(b64d(code));
    if (g && typeof g.g === 'string' && g.f && RES[g.r] && Number.isFinite(+g.q) && +g.q > 0) { g.q = Math.min(1e7, Math.floor(+g.q)); g.n = String(g.n || 'Alguém').slice(0, 20); g.m = String(g.m || '').slice(0, 120); return g; }
  } catch (e) { /* inválido */ }
  return null;
}
function openGift(g) {
  if (!g || S.gotGifts.includes(g.g)) { toast('Esse presente já foi aberto 🎁'); return; }
  S.gotGifts.push(g.g);
  if (S.gotGifts.length > 300) S.gotGifts.shift();
  S.res[g.r] += g.q;
  burst('confetti', C0 + 1.5, C0 + 1.5, 40);
  burst('heart', C0 + 1.5, C0 + 1, 12);
  toast(`🎁 Você ganhou ${fmtN(g.q)} ${RES[g.r].e} de ${esc(g.n)}!`, 'good');
}

// ======================================================
// TOQUE NOS EXTRAS
// ======================================================
function hitExtras(tx, ty) {
  for (const v of W.visitors) if (Math.hypot(v.x - tx, v.y - 0.45 - ty) < 0.65) return { kind: 'visitor', ref: v };
  if (W.own) for (let i = 0; i < S.chests.length; i++) { const c = S.chests[i]; if (Math.hypot(c.x - tx, c.y - 0.2 - ty) < 0.6) return { kind: 'chest', ref: i }; }
  for (const k of W.cats) if (Math.hypot(k.x - tx, k.y - 0.2 - ty) < 0.45) return { kind: 'cat', ref: k };
  return null;
}

// ======================================================
// FELICIDADE E SATISFAÇÃO
// ======================================================
// Satisfação = necessidades (comida, casa, água, ferramentas, descanso)
// Felicidade = alegria (beleza, festas, bichinhos, amor, clima)
const EAT_PER_MIN = 0.4; // comida por aldeão por minuto
const eatRate = () => S.pop * EAT_PER_MIN * seasonEat();
const hungry = () => (S.hungryUntil || 0) > now() && S.res.comida < S.pop * 3;
function moodInfo() {
  const sat = [], fel = [];
  const pop = Math.max(1, S.pop), perHead = S.res.comida / pop, free = popCap() - S.pop;
  if (hungry()) sat.push({ e: '😣', n: 'Passando fome (sem comida no depósito)', v: -35 });
  else if (perHead >= 30) sat.push({ e: '🍖', n: 'Despensa cheia', v: 20 });
  else if (perHead >= 10) sat.push({ e: '🍖', n: 'Comida suficiente', v: 10 });
  else sat.push({ e: '🍞', n: 'Pouca comida guardada', v: -10 });
  if (free >= 3) sat.push({ e: '🏠', n: 'Casas com espaço', v: 10 });
  else if (free <= 0) sat.push({ e: '🏠', n: 'Casas lotadas', v: -5 });
  if (built('poco').length || S.blds.some(b => DECOS[b.t] && DECOS[b.t].agua)) sat.push({ e: '💧', n: built('poco').length ? 'Água fresca do poço' : 'Água fresca da fonte', v: 8 });
  if (built('padaria').length) sat.push({ e: '🥖', n: 'Pão quentinho da padaria', v: Math.min(12, 4 + maxLvType('padaria')) });
  const tl = Object.values(S.tech).reduce((a, v) => a + v, 0);
  if (tl) sat.push({ e: '⚒️', n: 'Boas ferramentas', v: Math.min(15, tl * 2) });
  if (idleCount() >= 1) sat.push({ e: '🌼', n: 'Alguém de folga passeando', v: 5 });
  else if (S.pop >= 6) sat.push({ e: '😓', n: 'Ninguém de folga', v: -5 });
  if (seasonOf() === 'inverno') sat.push(maxLvType('casa') >= 3 ? { e: '🔥', n: 'Lareiras acesas no inverno', v: 3 } : { e: '🥶', n: 'Frio (casas nível 3+ têm lareira)', v: -8 });

  const bel = beleza();
  if (bel) fel.push({ e: '🌷', n: 'Vila bonita (beleza por pessoa)', v: Math.min(25, Math.round((bel / pop) * 8)) });
  if (feastOn()) fel.push({ e: '🎉', n: 'Festa na vila!', v: 25 });
  if (eventToday()) fel.push({ e: EVENTS[eventToday()].e, n: EVENTS[eventToday()].n, v: 10 });
  const pets = S.cats.length * 3 + (petReady() ? 0 : 5);
  if (pets) fel.push({ e: '🐾', n: 'Bichinhos felizes (gatos e carinho no Caramelo)', v: Math.min(15, pets) });
  if (S.blds.some(b => b.t === 'coreto' && b.l > 0)) fel.push({ e: '💕', n: 'Amor no ar (Coreto)', v: Math.min(12, 4 + S.loveClaimed * 2) });
  if (built('taverna').length) fel.push({ e: '🍺', n: 'Cantoria na taverna', v: Math.min(18, 4 + maxLvType('taverna')) });
  if (built('teatro').length) fel.push({ e: '🎭', n: 'Espetáculos no teatro', v: Math.min(22, 6 + maxLvType('teatro')) });
  if (built('prefeitura').length) sat.push({ e: '🏛️', n: 'Prefeitura organizada', v: Math.min(8, 2 + maxLvType('prefeitura')) });
  if (built('capela').length) fel.push({ e: '⛪', n: 'Sinos da capela', v: Math.min(14, 6 + maxLvType('capela')) });
  const se = seasonOf();
  if (se === 'primavera' || se === 'verao') fel.push({ e: SEASONS[se].e, n: 'Clima gostoso', v: 5 });
  else if (se === 'inverno') fel.push({ e: '❄️', n: 'Dias frios e curtos', v: -5 });
  if (relicBonus('sat')) sat.push({ e: '🧶', n: 'Relíquias aconchegantes', v: relicBonus('sat') });
  if (relicBonus('fel')) fel.push({ e: '🔔', n: 'Relíquias alegres', v: relicBonus('fel') });
  if (S.exp) fel.push({ e: '🧭', n: 'Saudade de quem está na expedição', v: -3 });
  vidaMood(sat, fel);
  const satV = clamp(50 + sat.reduce((a, f) => a + f.v, 0), 0, 100);
  if (satV < 30) fel.push({ e: '😟', n: 'Necessidades faltando', v: -15 });
  const felV = clamp(40 + fel.reduce((a, f) => a + f.v, 0), 0, 100);
  return { sat, fel, satV, felV, avg: (satV + felV) / 2 };
}
let moodCache = null, moodT = 0;
function mood() { if (!moodCache || now() - moodT > 1000) { moodCache = moodInfo(); moodT = now(); } return moodCache; }
// produtividade: de −15% (todos tristes) a +15% (todos felizes)
const moodMult = () => 0.85 + 0.3 * (mood().avg / 100);
const moodFace = v => v >= 80 ? '😄' : v >= 60 ? '🙂' : v >= 40 ? '😐' : v >= 20 ? '🙁' : '😢';
function moodTick(dt) {
  // os aldeões comem um pouquinho
  S.eatAcc = (S.eatAcc || 0) + (eatRate() / 60) * dt;
  if (S.eatAcc >= 1) {
    const n = Math.floor(S.eatAcc); S.eatAcc -= n;
    if (S.res.comida >= n) S.res.comida -= n;
    else { S.res.comida = 0; if (!hungry()) toast('😣 A comida acabou! Os aldeões estão com fome. Coloque mais gente colhendo 🍖', 'bad'); S.hungryUntil = now() + 3 * MIN; }
  }
  notifyReady();
  // vila muito feliz atrai novos moradores
  const m = mood();
  if (!S.nextMigrant) S.nextMigrant = now() + 30 * MIN;
  if (now() >= S.nextMigrant) {
    S.nextMigrant = now() + 30 * MIN;
    if (m.felV >= 75 && m.satV >= 60 && S.pop + S.trainQ.length < popCap()) {
      S.pop++;
      S.names.push(VNAMES[(S.pop - 1) % VNAMES.length] + (S.pop > VNAMES.length ? ' ' + Math.ceil(S.pop / VNAMES.length) : ''));
      onVillagerBorn(S.pop - 1);
      toast('😄 A vila está tão feliz que uma família nova se mudou para cá!', 'good');
    }
  }
}
function notifyReady() {
  if (S.exp && expReady() && !S.exp.told) { S.exp.told = true; toast(`🧭 A expedição para ${EXPEDS[S.exp.k].n} voltou! Toque em 🧭`, 'good'); }
  if (challengeReady() && S.wk.told !== S.wk.got) { S.wk.told = S.wk.got; toast('🏆 Você ganhou uma medalha no desafio da semana! Veja em 📜 Missões', 'good'); }
}
function offlineEat(sec) {
  const need = Math.floor(eatRate() * sec / 60);
  const eaten = Math.min(need, S.res.comida);
  S.res.comida -= eaten;
  if (eaten < need) S.hungryUntil = now() + 3 * MIN;
  return eaten;
}

// ======================================================
// MISSÕES DIÁRIAS
// ======================================================
const DM_TEMPL = [
  { st: 'madeira', t: n => `Juntar ${fmtN(n)} de madeira 🪵`, n: L => 150 + L * 60 },
  { st: 'comida', t: n => `Juntar ${fmtN(n)} de comida 🍖`, n: L => 150 + L * 60 },
  { st: 'minerio', t: n => `Juntar ${fmtN(n)} de pedra, ferro ou ouro ⛏️`, n: L => 100 + L * 40, lv: 3 },
  { st: 'builds', t: n => `Construir ou melhorar ${n} vez(es) 🔨`, n: L => 1 + (L >= 8 ? 1 : 0) },
  { st: 'orders', t: n => `Entregar ${n} pedido(s) 📋`, n: L => 2 },
  { st: 'trained', t: n => `Treinar ${n} aldeão(ões) 👶`, n: L => 1 },
  { st: 'pets', t: n => 'Fazer carinho no Caramelo 🐕', n: L => 1 },
  { st: 'visitors', t: n => 'Ajudar um visitante 🧳', n: L => 1 },
  { st: 'love', t: n => `Doar ${fmtN(n)} pontos de amor 💕`, n: L => 200 + L * 40, partner: true },
  { st: 'fish', t: n => `Pescar ${n} peixe(s) no lago 🎣`, n: L => 3, need: () => built('lago').length > 0 },
  { st: 'fruits', t: n => `Colher frutas ${n} vez(es) 🍎`, n: L => 2, need: () => S.blds.some(b => isFruitTree(b.t)) },
  { st: 'petLove', t: n => `Fazer carinho em ${n} bichinho(s) 🐾`, n: L => 2, need: () => S.pets.length > 0 },
  { st: 'helps', t: n => 'Atender o pedido de um aldeão 💬', n: L => 1 },
  { st: 'games', t: n => `Jogar ${n} minijogos no 🎪 Cantinho dos jogos`, n: L => 3 },
];
const dmVal = st => (st === 'love' ? S.love : S.stats[st] || 0);
function ensureDaily() {
  const d = dayStr();
  if (S.dm && S.dm.day === d) return S.dm;
  const R = mulberry32((S.seed ^ hashStr(d)) >>> 0), pool = DM_TEMPL.filter(x => (!x.lv || S.level >= x.lv) && (!x.partner || S.partner) && (!x.need || x.need()));
  const list = [];
  while (list.length < 3 && pool.length) {
    const T = pool.splice(Math.floor(R() * pool.length), 1)[0], n = T.n(S.level);
    list.push({ st: T.st, n, base: dmVal(T.st), done: false, r: { ouro: 20 + S.level * 8, xp: 15 + S.level * 4, amp: R() < 0.3 ? 1 : 0 } });
  }
  S.dm = { day: d, list, bonus: false };
  return S.dm;
}
function hashStr(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; }
const dmProg = m => Math.min(m.n, Math.max(0, dmVal(m.st) - m.base));
const dmText = m => DM_TEMPL.find(x => x.st === m.st).t(m.n);
function claimDM(i) {
  const m = ensureDaily().list[i];
  if (!m || m.done || dmProg(m) < m.n) return;
  m.done = true; grant(m.r);
  toast(`✅ Missão do dia: ${rewardText(m.r)}`, 'good');
  if (S.dm.list.every(x => x.done) && !S.dm.bonus) {
    S.dm.bonus = true;
    const r = { festa: 1, amp: 1, xp: 30 + S.level * 5 };
    grant(r); burst('confetti', C0 + 1.5, C0 + 1, 30);
    openModal('message', { t: '🌟 Todas as missões do dia!', m: `Que dia produtivo! Bônus: ${rewardText(r)}<br>Amanhã tem mais 🌤️` });
  }
}
const missionsReady = () => (questDone() ? 1 : 0) + ensureDaily().list.filter(m => !m.done && dmProg(m) >= m.n).length;

// ======================================================
// EXPEDIÇÕES (mande aldeões e volte para ver o que acharam)
// ======================================================
const EXPEDS = {
  bosque:   { n: 'Bosque Vizinho',   e: '🌲', lv: 3,  ppl: 2, h: 1, cost: { comida: 80 },
              d: 'Uma caminhada curta. Volta com madeira, frutas e às vezes um baú.' },
  serra:    { n: 'Serra das Pedras', e: '⛰️', lv: 5,  ppl: 3, h: 4, cost: { comida: 250, madeira: 100 },
              d: 'Subida longa. Pedra, ferro e uma chance de relíquia.' },
  rio:      { n: 'Rio Dourado',      e: '🏞️', lv: 7,  ppl: 4, h: 8, cost: { comida: 500, madeira: 250, ferro: 60 },
              d: 'Garimpo no rio. Muito ouro e boa chance de relíquia.' },
  distante: { n: 'Terras Distantes', e: '🏝️', lv: 10, ppl: 6, h: 12, cost: { comida: 1200, madeira: 600, ferro: 200, ouro: 150 },
              d: 'Uma aventura de meio dia. O maior tesouro e a melhor chance de relíquia.' },
};
const EXP_LOOT = {
  bosque:   { madeira: 1, comida: 0.8 },
  serra:    { pedra: 1, ferro: 0.6, madeira: 0.3 },
  rio:      { ouro: 0.5, pedra: 0.4, ferro: 0.4 },
  distante: { ouro: 0.5, ferro: 0.7, pedra: 0.7, madeira: 0.7, comida: 0.7 },
};
const RELIC_CHANCE = { bosque: 0.08, serra: 0.3, rio: 0.45, distante: 0.8 };
// relíquias: coleção para completar, cada uma dá um bônus para sempre
const RELICS = [
  { id: 'semente', e: '🌰', n: 'Semente Antiga',     b: { comida: 0.03 }, d: '+3% comida' },
  { id: 'machado', e: '🪓', n: 'Machado do Avô',     b: { madeira: 0.03 }, d: '+3% madeira' },
  { id: 'martelo', e: '🔨', n: 'Martelo de Bronze',  b: { pedra: 0.03 }, d: '+3% pedra' },
  { id: 'lanterna', e: '🏮', n: 'Lanterna de Papel', b: { ferro: 0.03 }, d: '+3% ferro' },
  { id: 'moeda', e: '🪙', n: 'Moeda do Império',     b: { ouro: 0.03 }, d: '+3% ouro' },
  { id: 'bussola', e: '🧭', n: 'Bússola Perdida',    b: { exp: 0.05 }, d: 'Expedições 5% mais curtas' },
  { id: 'mapa', e: '🗺️', n: 'Mapa do Tesouro',      b: { loot: 0.1 }, d: '+10% de tesouro nas expedições' },
  { id: 'flauta', e: '🪈', n: 'Flauta do Pastor',    b: { curral: 0.1 }, d: '+10% comida do curral' },
  { id: 'sino', e: '🔔', n: 'Sino da Capela',        b: { fel: 3 }, d: '+3 de felicidade' },
  { id: 'colcha', e: '🧶', n: 'Colcha da Vovó',      b: { sat: 3 }, d: '+3 de satisfação' },
  { id: 'anel', e: '💍', n: 'Anel de Noivado',       b: { love: 0.1 }, d: '+10% pontos de amor' },
  { id: 'coroa', e: '👑', n: 'Coroa do Vale',        b: { all: 0.03 }, d: '+3% em tudo' },
];
const relicBonus = k => (S.relics || []).reduce((a, id) => { const R = RELICS.find(r => r.id === id); return a + (R ? (R.b[k] || 0) + (RES[k] ? R.b.all || 0 : 0) : 0); }, 0);
const expAway = () => (S.exp ? S.exp.n : 0);
const expDur = k => Math.round(EXPEDS[k].h * H * (1 - relicBonus('exp')));
function expBlock(k) {
  const E = EXPEDS[k];
  if (S.level < E.lv) return `Libera no nível ${E.lv}`;
  if (S.exp) return 'Já tem uma expedição fora';
  if (idleCount() < E.ppl) return `Precisa de ${E.ppl} aldeões livres (tire alguém do trabalho)`;
  if (!has(E.cost)) return 'Faltam provisões';
  return null;
}
function startExped(k) {
  const why = expBlock(k); if (why) { toast(why, 'bad'); return; }
  const E = EXPEDS[k];
  pay(E.cost);
  S.exp = { k, n: E.ppl, s: now(), e: now() + expDur(k) };
  syncJobs();
  toast(`${E.e} ${E.ppl} aldeões partiram para ${E.n}! Voltam em ${fmtT(expDur(k))}`, 'good');
}
function expLoot(k) {
  const E = EXPEDS[k], f = E.ppl * E.h * 110 * (1 + 0.12 * S.level) * (1 + relicBonus('loot')), r = {};
  for (const res in EXP_LOOT[k]) r[res] = Math.round(f * EXP_LOOT[k][res] * (0.8 + Math.random() * 0.4) / RES[res].val * 0.4);
  r.xp = Math.round(E.h * 25 + S.level * 4);
  if (Math.random() < 0.15 * E.h / 4) r.amp = 1;
  return r;
}
function expReady() { return S.exp && S.exp.e <= now(); }
function claimExped() {
  if (!expReady()) return;
  const k = S.exp.k, E = EXPEDS[k], r = expLoot(k);
  S.exp = null; syncJobs();
  grant(r);
  S.stats.expeditions = (S.stats.expeditions || 0) + 1;
  let extra = '';
  const missing = RELICS.filter(R => !S.relics.includes(R.id));
  if (missing.length && Math.random() < RELIC_CHANCE[k]) {
    const R = pick(missing); S.relics.push(R.id);
    extra = `<div class="card center"><div class="big">${R.e}</div><b>Relíquia encontrada: ${R.n}!</b><br><small>${R.d} para sempre · coleção ${S.relics.length}/${RELICS.length}</small></div>`;
  } else if (k !== 'bosque' && Math.random() < 0.25 && S.chests.length < 3) { const c = wCentro(); S.chests.push({ x: c.x + 1.5 + (Math.random() - 0.5) * 4, y: c.y + 3.5, t: now() }); extra = '<p>🎁 E trouxeram um baú! Ele está na praça.</p>'; }
  burst('confetti', C0 + 1.5, C0 + 1, 25);
  openModal('message', { t: `${E.e} A expedição voltou!`, m: `Os aldeões voltaram de ${E.n} com ${rewardText(r)}${extra}` });
}

// ======================================================
// DESAFIO DA SEMANA (medalhas + placar com seu par)
// ======================================================
const WEEK_THEMES = [
  { id: 'colheita', e: '🌾', n: 'Semana da Colheita',    st: 'comida',      d: 'Junte comida', kind: 'res' },
  { id: 'obras',    e: '🔨', n: 'Semana dos Construtores', st: 'builds',    d: 'Termine obras (construir ou melhorar)', kind: 'count', base: [6, 12, 20] },
  { id: 'lenha',    e: '🪵', n: 'Semana da Lenha',       st: 'madeira',     d: 'Junte madeira', kind: 'res' },
  { id: 'comercio', e: '📋', n: 'Semana do Comércio',    st: 'orders',      d: 'Entregue pedidos', kind: 'count', base: [8, 16, 28] },
  { id: 'minas',    e: '⛏️', n: 'Semana das Minas',      st: 'minerio',     d: 'Junte pedra, ferro e ouro', kind: 'res' },
  { id: 'aventura', e: '🧭', n: 'Semana da Aventura',    st: 'expeditions', d: 'Complete expedições', kind: 'count', base: [3, 6, 10] },
];
const MEDALS = [{ e: '🥉', n: 'Bronze' }, { e: '🥈', n: 'Prata' }, { e: '🥇', n: 'Ouro' }];
function weekId(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dayStr(x); }
function weekEnd() { const x = new Date(weekId() + 'T00:00:00'); x.setDate(x.getDate() + 7); return x.getTime(); }
function weekTheme(id = weekId()) { const n = Math.round(new Date(id + 'T00:00:00').getTime() / (7 * 24 * H)); return WEEK_THEMES[((n % WEEK_THEMES.length) + WEEK_THEMES.length) % WEEK_THEMES.length]; }
function ensureWeek() {
  const id = weekId();
  if (S.wk && S.wk.id === id) return S.wk;
  const T = weekTheme(id), L = S.level;
  if (T.st === 'expeditions' && L < 3) { /* ainda sem expedições: vale obras */ }
  const th = T.kind === 'res' ? [1, 2.5, 5].map(m => Math.round(2000 * (1 + 0.35 * L) * m / 100) * 100)
    : T.base.map(b => Math.round(b * (1 + L / 15)));
  S.wk = { id, t: T.id, base: S.stats[T.st] || 0, th, got: 0 };
  return S.wk;
}
const weekScore = () => { const w = ensureWeek(), T = WEEK_THEMES.find(x => x.id === w.t); return Math.max(0, (S.stats[T.st] || 0) - w.base); };
const weekMedal = () => { const w = ensureWeek(), sc = weekScore(); return w.th.filter(t => sc >= t).length; };
const medalReward = i => [{ ouro: 40 + S.level * 10, amp: 1, xp: 40 + S.level * 5 }, { ouro: 80 + S.level * 20, amp: 2, festa: 1, xp: 80 + S.level * 8 }, { ouro: 150 + S.level * 30, amp: 3, festa: 2, xp: 150 + S.level * 12 }][i];
function claimChallenge() {
  const w = ensureWeek(), m = weekMedal();
  if (w.got >= m) return;
  const i = w.got, r = medalReward(i);
  w.got++; grant(r);
  if (i === 2) S.trophies = (S.trophies || 0) + 1;
  S.medals = S.medals || [0, 0, 0]; S.medals[i]++;
  burst('confetti', C0 + 1.5, C0 + 1, 30);
  if (typeof modal !== 'undefined' && modal && modal.name === 'start') return;
  openModal('message', { t: `${MEDALS[i].e} Medalha de ${MEDALS[i].n}!`, m: `Desafio da semana: ${rewardText(r)}${i === 2 ? '<br>🏆 Mais um troféu para a estante!' : '<br>Continue para a próxima medalha!'}` });
}
const challengeReady = () => ensureWeek().got < weekMedal();
