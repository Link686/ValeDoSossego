// Vale do Sossego — cantinho de jogos 🎪 (carregado antes do ui.js)
'use strict';

const MG_PLAYS = 3; // partidas com prêmio por jogo, por dia
const MG = {
  memoria: { e: '🃏', n: 'Jogo da memória', d: 'Vire as cartas e ache os 8 pares com o menor número de jogadas.', lv: 1, unit: 'jogadas', low: true, frac: s => (26 - s) / 14 },
  pragas: { e: '🐛', n: 'Espanta-pragas', d: 'Toque nas lagartas, caracóis e gafanhotos antes que comam a horta. Não espante as abelhas, elas são amigas!', lv: 1, unit: 'pontos', frac: s => s / 32 },
  frutas: { e: '🧺', n: 'Chuva de frutas', d: 'Arraste o cesto para pegar as frutas que caem da árvore. Fuja das pedras e pegue as estrelas douradas!', lv: 2, unit: 'pontos', frac: s => s / 40 },
  pedras: { e: '🪨', n: 'Pedrinhas no lago', d: 'Escolha a força e depois o ângulo para a pedrinha quicar bastante na água. São 3 arremessos.', lv: 2, unit: 'quiques', frac: s => s / 22 },
  sino: { e: '🔔', n: 'Sinos da capela', d: 'Os sinos tocam uma musiquinha. Repita na mesma ordem! A cada rodada ela fica maior.', lv: 3, unit: 'notas', frac: s => s / 10 },
  ovelhas: { e: '🐑', n: 'Pastor de ovelhas', d: 'As ovelhas fugiram! Toque nelas para levá-las de volta ao cercado antes do tempo acabar.', lv: 4, unit: 'pontos', frac: s => s / 40 },
};
const mgMedal = f => (f >= 1 ? '🥇' : f >= 0.6 ? '🥈' : f >= 0.3 ? '🥉' : '');
const mgShuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function ensureMG() {
  if (!S.mgBest || typeof S.mgBest !== 'object') S.mgBest = {};
  if (!S.mg || S.mg.day !== dayStr()) S.mg = { day: dayStr(), n: {} };
  return S.mg;
}
const mgLeft = id => MG_PLAYS - (ensureMG().n[id] || 0);
const mgPrizesLeft = () => Object.keys(MG).filter(id => S.level >= MG[id].lv && mgLeft(id) > 0).length;
function mgReward(f) {
  const L = S.level, b = 25 + L * 8;
  return { comida: Math.max(1, Math.round(b * f)), madeira: Math.max(1, Math.round(b * 0.6 * f)), ouro: Math.max(1, Math.round((6 + L * 2) * f)), xp: Math.max(1, Math.round((6 + L) * f)) };
}
function mgFinish(id, score) {
  const G = MG[id], f = clamp(G.frac(score), 0, 1), M = ensureMG();
  const best = S.mgBest[id], first = best == null, better = !first && (G.low ? score < best : score > best);
  if (first || better) S.mgBest[id] = score;
  S.stats.games = (S.stats.games || 0) + 1;
  let r = null;
  if ((M.n[id] || 0) < MG_PLAYS) {
    M.n[id] = (M.n[id] || 0) + 1;
    r = mgReward(Math.max(0.1, f));
    if (f >= 1 && Math.random() < 0.3) r.amp = 1;
    grant(r);
  }
  save();
  return { f, first, better, r, medal: mgMedal(f) };
}

// ---------- controle da partida ----------
let MGS = null; // partida atual
function mgStop() {
  if (!MGS) return;
  MGS.dead = true; cancelAnimationFrame(MGS.raf);
  MGS.timers.forEach(clearTimeout); MGS.ivs.forEach(clearInterval);
  MGS.offs.forEach(f => f()); MGS = null;
}
const mgAlive = st => st && !st.dead && MGS === st && modal && modal.name === 'mg' && modal.arg === st.id;
function mgLater(fn, ms) { const st = MGS; st.timers.push(setTimeout(() => { if (mgAlive(st)) fn(); else if (MGS === st) mgStop(); }, ms)); }
function mgEvery(fn, ms) { const st = MGS; st.ivs.push(setInterval(() => { if (mgAlive(st)) fn(); else if (MGS === st) mgStop(); }, ms)); }
function mgFrame(fn) { const st = MGS; let last = performance.now(); const loop = t => { if (!mgAlive(st)) { if (MGS === st) mgStop(); return; } const dt = Math.min(0.1, (t - last) / 1000); last = t; fn(dt, t); st.raf = requestAnimationFrame(loop); }; st.raf = requestAnimationFrame(loop); }
function mgOn(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); MGS.offs.push(() => el.removeEventListener(ev, fn, opt)); }
function mgNote(n, dur = 0.35, type = 'triangle', vol = 0.28) { try { if (AC && AC.state === 'running') beep(NOTE(n), AC.currentTime, dur, { type, vol }); } catch (e) { /* sem som */ } }
function mgEnd(id, score) {
  const res = mgFinish(id, score), G = MG[id], area = $('#mgArea'); if (!area) return;
  mgStop();
  sfx(res.f >= 1 ? 'win' : res.f >= 0.3 ? 'good' : 'pop');
  const best = S.mgBest[id];
  area.innerHTML = `<div class="celebrate mgres"><div class="big">${res.medal || G.e}</div>
    <h3>${score} ${G.unit}</h3>
    <p>${res.f >= 1 ? 'Perfeito! A vila inteira bateu palmas 👏' : res.f >= 0.6 ? 'Muito bem! Mandou bem demais 😄' : res.f >= 0.3 ? 'Boa! Dá para ir mais longe 💪' : 'Foi por pouco! Tente de novo 🍀'}</p>
    <p><small>${res.first ? '🏅 Primeiro recorde!' : res.better ? '🏅 <b>Novo recorde!</b>' : `Recorde: ${best} ${G.unit}`}${G.low ? ' (menos é melhor)' : ''}</small></p>
    ${res.r ? `<div class="card"><small>🎁 Prêmio: <b>${rewardText(res.r)}</b><br>Ainda ${mgLeft(id)} partida(s) com prêmio hoje</small></div>` : '<div class="card"><small>Os prêmios deste jogo acabaram por hoje. Jogue à vontade para bater o recorde! Amanhã tem mais 🎁</small></div>'}
    <div class="actions center"><button class="btn go" data-a="mgStart" data-v="${id}">🔁 Jogar de novo</button><button class="btn" data-a="open" data-v="jogos">🎪 Outros jogos</button></div></div>`;
  renderHUD();
}

// ---------- 🃏 memória ----------
const MG_RUN = {};
MG_RUN.memoria = area => {
  const pool = mgShuffle(['🍎', '🍊', '🍐', '🍒', '🐰', '🦆', '🐷', '🐢', '🦊', '🐝', '🌻', '🌷', '🐟', '🍄', '🐑', '🐔']).slice(0, 8);
  const cards = mgShuffle([...pool, ...pool]);
  area.innerHTML = `<div class="mgtop"><span>Jogadas: <b id="mgMoves">0</b></span><span>Pares: <b id="mgPairs">0</b>/8</span></div>
    <div class="memgrid">${cards.map((e, i) => `<div class="mcard" data-i="${i}"><div class="in"><div class="fr">🌼</div><div class="bk">${e}</div></div></div>`).join('')}</div>`;
  let open = [], moves = 0, pairs = 0, lock = false;
  area.querySelectorAll('.mcard').forEach(c => mgOn(c, 'pointerdown', () => {
    if (lock || c.classList.contains('up')) return;
    c.classList.add('up'); mgNote(84 + (open.length ? 4 : 0), 0.12, 'sine', 0.18); open.push(c);
    if (open.length < 2) return;
    moves++; $('#mgMoves').textContent = moves;
    const [a, b] = open; open = [];
    if (cards[a.dataset.i] === cards[b.dataset.i]) {
      pairs++; a.classList.add('ok'); b.classList.add('ok'); $('#mgPairs').textContent = pairs;
      mgNote(79, 0.15); mgLater(() => mgNote(84, 0.25), 110);
      if (pairs === 8) mgLater(() => mgEnd('memoria', moves), 700);
    } else { lock = true; mgLater(() => { a.classList.remove('up'); b.classList.remove('up'); lock = false; }, 800); }
  }));
};

// ---------- 🐛 espanta-pragas ----------
MG_RUN.pragas = area => {
  const DUR = 30;
  area.innerHTML = `<div class="mgtop"><span>Pontos: <b id="mgSc">0</b></span><span>⏱️ <b id="mgT">${DUR}</b>s</span></div><div class="bar mgbar"><i id="mgBar" style="width:100%"></i></div>
    <div class="holes">${[...Array(9).keys()].map(i => `<div class="hole" data-i="${i}"><span class="pl">🥬</span><span class="bug"></span></div>`).join('')}</div>`;
  const cells = [...area.querySelectorAll('.hole')], st = cells.map(() => ({ k: null, until: 0 }));
  const t0 = now(); let sc = 0;
  const setSc = d => { sc = Math.max(0, sc + d); $('#mgSc').textContent = sc; };
  const show = (i, k, ms) => { st[i] = { k, until: now() + ms }; const b = cells[i].querySelector('.bug'); b.textContent = k; cells[i].classList.add('on'); cells[i].classList.remove('hit', 'bad'); };
  const hide = i => { st[i].k = null; cells[i].classList.remove('on'); };
  const spawn = () => {
    const el = (now() - t0) / 1000, free = st.map((s, i) => (s.k ? -1 : i)).filter(i => i >= 0);
    if (el >= DUR) return;
    if (free.length) {
      const i = pick(free), r = Math.random();
      const k = r < 0.16 ? '🐝' : r < 0.3 ? '🦗' : r < 0.6 ? '🐌' : '🐛';
      show(i, k, Math.max(550, 1250 - el * 22) * (k === '🦗' ? 0.7 : k === '🐌' ? 1.2 : 1));
    }
    mgLater(spawn, Math.max(330, 820 - el * 17));
  };
  cells.forEach((c, i) => mgOn(c, 'pointerdown', () => {
    const s = st[i]; if (!s.k) return;
    if (s.k === '🐝') { setSc(-3); c.classList.add('bad'); sfx('miss'); toast('🐝 Ai! A abelha é amiga da horta (−3)'); }
    else { setSc(s.k === '🦗' ? 2 : 1); c.classList.add('hit'); mgNote(76 + Math.min(12, sc % 13), 0.08, 'square', 0.08); }
    c.querySelector('.bug').textContent = s.k === '🐝' ? '💢' : '💨'; s.k = null; mgLater(() => c.classList.remove('on', 'hit', 'bad'), 220);
  }));
  mgEvery(() => {
    const el = (now() - t0) / 1000, left = Math.max(0, DUR - el);
    $('#mgT').textContent = Math.ceil(left); $('#mgBar').style.width = left / DUR * 100 + '%';
    st.forEach((s, i) => { if (s.k && now() > s.until) { if (s.k !== '🐝') { cells[i].querySelector('.pl').textContent = '🥀'; mgLater(() => { const p = cells[i].querySelector('.pl'); if (p) p.textContent = '🥬'; }, 900); } hide(i); } });
    if (left <= 0) mgEnd('pragas', sc);
  }, 100);
  spawn();
};

// ---------- 🧺 chuva de frutas ----------
MG_RUN.frutas = area => {
  const DUR = 45;
  area.innerHTML = `<div class="mgtop"><span>Pontos: <b id="mgSc">0</b></span><span id="mgLives">❤️❤️❤️</span><span>⏱️ <b id="mgT">${DUR}</b>s</span></div><canvas id="mgCv" class="mgcv"></canvas><p class="center"><small>Arraste o dedo (ou use ← →) para mover o cesto</small></p>`;
  const cv2 = $('#mgCv'), g = cv2.getContext('2d'), R = window.devicePixelRatio || 1;
  const Wd = cv2.clientWidth || 320, Hd = Math.round(Math.min(360, Wd * 1.05));
  cv2.style.height = Hd + 'px'; cv2.width = Wd * R; cv2.height = Hd * R; g.scale(R, R);
  let bx = Wd / 2, sc = 0, lives = 3, spawnT = 0, keys = 0, shake = 0;
  const items = [], pops = [], t0 = now();
  const FR = ['🍎', '🍊', '🍐', '🍌', '🍇', '🍑', '🍒'];
  const move = e => { const r = cv2.getBoundingClientRect(); bx = clamp(e.clientX - r.left, 24, Wd - 24); };
  mgOn(cv2, 'pointerdown', e => { move(e); cv2.setPointerCapture && cv2.setPointerCapture(e.pointerId); });
  mgOn(cv2, 'pointermove', move);
  mgOn(document, 'keydown', e => { if (e.key === 'ArrowLeft') keys = -1; else if (e.key === 'ArrowRight') keys = 1; });
  mgOn(document, 'keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') keys = 0; });
  const sky = g.createLinearGradient(0, 0, 0, Hd); sky.addColorStop(0, '#bfe6ff'); sky.addColorStop(1, '#eaf7ff');
  mgFrame(dt => {
    const el = (now() - t0) / 1000, left = Math.max(0, DUR - el), sp = 1 + el / 30;
    bx = clamp(bx + keys * 420 * dt, 24, Wd - 24);
    spawnT -= dt;
    if (spawnT <= 0 && left > 0) {
      spawnT = Math.max(0.32, 0.9 - el * 0.013);
      const r = Math.random(), k = r < 0.06 ? '🌟' : r < 0.06 + Math.min(0.28, 0.12 + el * 0.004) ? '🪨' : pick(FR);
      items.push({ k, x: 20 + Math.random() * (Wd - 40), y: -20, v: (110 + Math.random() * 60) * sp * (k === '🌟' ? 1.3 : 1), r: (Math.random() - 0.5) * 3, a: 0 });
    }
    // fundo
    g.fillStyle = sky; g.fillRect(0, 0, Wd, Hd);
    g.fillStyle = '#4f9a3a'; g.beginPath(); g.ellipse(Wd / 2, -10, Wd * 0.7, 58, 0, 0, 7); g.fill();
    g.fillStyle = '#5fb04a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * Wd / 8, 18 + (i % 2) * 10, 30, 0, 7); g.fill(); }
    g.fillStyle = '#8ccf5f'; g.fillRect(0, Hd - 26, Wd, 26); g.fillStyle = '#7dbd52'; g.fillRect(0, Hd - 26, Wd, 4);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    // frutas
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.y += it.v * dt; it.a += it.r * dt;
      g.save(); g.translate(it.x, it.y); g.rotate(it.a); g.font = '28px system-ui'; g.fillText(it.k, 0, 0); g.restore();
      const by = Hd - 46;
      if (it.y > by - 16 && it.y < by + 14 && Math.abs(it.x - bx) < 34) {
        items.splice(i, 1);
        if (it.k === '🪨') { lives--; shake = 0.3; sfx('miss'); $('#mgLives').textContent = '❤️'.repeat(Math.max(0, lives)) + '🤍'.repeat(3 - Math.max(0, lives)); if (navigator.vibrate) navigator.vibrate(80); }
        else { const p = it.k === '🌟' ? 5 : 1; sc += p; $('#mgSc').textContent = sc; pops.push({ x: it.x, y: by - 20, t: 0, s: '+' + p }); mgNote(it.k === '🌟' ? 88 : 72 + (sc % 8) * 2, 0.1, 'sine', 0.2); }
        continue;
      }
      if (it.y > Hd + 30) items.splice(i, 1);
    }
    // cesto
    shake = Math.max(0, shake - dt);
    g.font = '44px system-ui'; g.fillText('🧺', bx + (shake ? Math.sin(el * 80) * 4 : 0), Hd - 40);
    g.font = 'bold 16px system-ui'; g.fillStyle = '#2f6a1f';
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; g.globalAlpha = 1 - p.t; g.fillText(p.s, p.x, p.y - p.t * 40); g.globalAlpha = 1; if (p.t > 1) pops.splice(i, 1); }
    $('#mgT').textContent = Math.ceil(left);
    if (lives <= 0 || (left <= 0 && !items.length)) mgEnd('frutas', sc);
  });
};

// ---------- 🪨 pedrinhas no lago ----------
MG_RUN.pedras = area => {
  area.innerHTML = `<div class="mgtop"><span>Arremesso <b id="mgN">1</b>/3</span><span>Total: <b id="mgSc">0</b> quiques</span></div><canvas id="mgCv" class="mgcv"></canvas>
    <div id="mgStep"><small id="mgLbl">💪 Força</small><div class="meter"><div class="zone" id="mgZone"></div><div class="mark" id="mgMark"></div></div></div>
    <div class="actions center"><button class="btn go bigbtn" id="mgGo">💪 Escolher força</button></div>`;
  const cv2 = $('#mgCv'), g = cv2.getContext('2d'), R = window.devicePixelRatio || 1;
  const Wd = cv2.clientWidth || 320, Hd = 190; cv2.style.height = Hd + 'px'; cv2.width = Wd * R; cv2.height = Hd * R; g.scale(R, R);
  const WY = Hd * 0.62;
  let phase = 'power', pw = 0, an = 0, t0 = performance.now(), n = 1, total = 0, stone = null, rip = [], last = 0;
  const zone = $('#mgZone'), mark = $('#mgMark'), btn = $('#mgGo'), lbl = $('#mgLbl');
  const setZone = (a, w) => { zone.style.left = a * 100 + '%'; zone.style.width = w * 100 + '%'; };
  setZone(0.78, 0.22);
  const osc = sp => (Math.sin((performance.now() - t0) / 1000 * sp) + 1) / 2;
  const throwIt = () => {
    const good = clamp(1 - Math.abs(an - 0.3) * 2.4, 0, 1);
    const skips = Math.max(0, Math.round(pw * 10 * good + (pw > 0.85 && good > 0.85 ? 1 : 0)));
    const hops = []; let x = 40, L = 30 + pw * 70;
    for (let i = 0; i < skips; i++) { hops.push({ x0: x, x1: x + L, h: L * 0.32 }); x += L; L *= 0.8; }
    stone = { hops, i: -1, t: 0, x: 26, y: WY - 60, skips, k: 0, sunk: false, fly: { x0: 26, y0: WY - 60, x1: 40, tt: 0.35 } };
    btn.disabled = true; btn.textContent = '🪨 ...'; sfx('tap');
  };
  mgOn(btn, 'click', e => {
    e.stopPropagation();
    if (phase === 'power') { pw = osc(3.2); phase = 'angle'; t0 = performance.now(); setZone(0.2, 0.2); lbl.textContent = '📐 Ângulo (no verde fica rasante)'; btn.textContent = '📐 Escolher ângulo'; }
    else if (phase === 'angle') { an = osc(2.6); phase = 'fly'; $('#mgStep').style.visibility = 'hidden'; throwIt(); }
  });
  mgFrame((dt, tt) => {
    if (phase === 'power' || phase === 'angle') { const p = osc(phase === 'power' ? 3.2 : 2.6); mark.style.left = `calc(${p * 100}% - 3px)`; }
    // cena
    const sk = g.createLinearGradient(0, 0, 0, WY); sk.addColorStop(0, '#cfeeff'); sk.addColorStop(1, '#f2fbff');
    g.fillStyle = sk; g.fillRect(0, 0, Wd, WY);
    g.fillStyle = '#7fbf6a'; g.beginPath(); g.ellipse(Wd * 0.8, WY, Wd * 0.4, 30, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#5aa047'; g.beginPath(); g.ellipse(Wd * 0.25, WY, Wd * 0.3, 18, 0, Math.PI, 0); g.fill();
    const wg = g.createLinearGradient(0, WY, 0, Hd); wg.addColorStop(0, '#5fb0dc'); wg.addColorStop(1, '#2f78a8');
    g.fillStyle = wg; g.fillRect(0, WY, Wd, Hd - WY);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { const y = WY + 12 + i * 12, o = (tt / 30 + i * 37) % 60; g.beginPath(); g.moveTo(o - 60, y); for (let x = o - 60; x < Wd; x += 60) { g.moveTo(x, y); g.lineTo(x + 24, y); } g.stroke(); }
    g.fillStyle = '#c9a87a'; g.fillRect(0, WY - 6, 34, Hd - WY + 6); g.fillStyle = '#a8865a'; g.fillRect(0, WY - 6, 34, 4);
    g.font = '30px system-ui'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('🧒', 18, WY - 4);
    for (let i = rip.length - 1; i >= 0; i--) { const r = rip[i]; r.t += dt; g.strokeStyle = `rgba(255,255,255,${0.8 - r.t})`; g.lineWidth = 2; g.beginPath(); g.ellipse(r.x, WY + 2, 6 + r.t * 30, 2 + r.t * 7, 0, 0, 7); g.stroke(); if (r.t > 0.8) rip.splice(i, 1); }
    if (stone) {
      const s = stone;
      if (!s.sunk) {
        s.t += dt * 1.6;
        if (s.i < 0) { const k = Math.min(1, s.t / s.fly.tt); s.x = s.fly.x0 + (s.fly.x1 - s.fly.x0) * k; s.y = s.fly.y0 + (WY - s.fly.y0) * k * k; if (k >= 1) { s.i = 0; s.t = 0; if (!s.hops.length) { s.sunk = true; rip.push({ x: s.x, t: 0 }); sfx('splash'); } } }
        else {
          const h = s.hops[s.i], d = (h.x1 - h.x0) / 140, k = Math.min(1, s.t / Math.max(0.12, d));
          s.x = h.x0 + (h.x1 - h.x0) * k; s.y = WY - Math.sin(k * Math.PI) * h.h;
          if (k >= 1) { s.k++; $('#mgSc').textContent = total + s.k; rip.push({ x: s.x, t: 0 }); mgNote(74 + s.k * 2, 0.08, 'sine', 0.22); s.i++; s.t = 0; if (s.i >= s.hops.length || s.x > Wd - 10) { s.sunk = true; mgLater(() => sfx('splash'), 120); } }
        }
        g.fillStyle = '#7d7468'; g.beginPath(); g.ellipse(s.x, s.y - 3, 6, 3.5, 0, 0, 7); g.fill();
      } else if (!s.done) {
        s.done = true; total += s.k;
        g.font = 'bold 18px system-ui';
        mgLater(() => {
          toast(s.k ? `🪨 ${s.k} quique(s)!${s.k >= 8 ? ' Que braço! 💪' : ''}` : '🪨 Plof! Afundou direto 😅');
          if (n >= 3) { mgEnd('pedras', total); return; }
          n++; $('#mgN').textContent = n; stone = null; phase = 'power'; t0 = performance.now(); setZone(0.78, 0.22);
          lbl.textContent = '💪 Força'; $('#mgStep').style.visibility = ''; btn.disabled = false; btn.textContent = '💪 Escolher força';
        }, 900);
      }
    }
  });
};

// ---------- 🔔 sinos da capela ----------
MG_RUN.sino = area => {
  const NOTES = [72, 76, 79, 84], COL = ['#ff8a8a', '#ffd35a', '#8fd87a', '#7ab8ff'];
  area.innerHTML = `<div class="mgtop"><span>Rodada: <b id="mgSc">1</b></span><span id="mgSay">👂 Escute...</span></div>
    <div class="bells">${NOTES.map((n, i) => `<div class="bell" data-i="${i}" style="--c:${COL[i]}"><span>🔔</span></div>`).join('')}</div>`;
  const bells = [...area.querySelectorAll('.bell')], seq = [];
  let pos = 0, turn = false;
  const ring = (i, d = 0.45) => { const b = bells[i]; b.classList.add('lit'); mgNote(NOTES[i], d + 0.2, 'sine', 0.3); mgNote(NOTES[i] + 12, d, 'triangle', 0.08); mgLater(() => b.classList.remove('lit'), d * 700); };
  const play = () => {
    turn = false; $('#mgSay').textContent = '👂 Escute...'; seq.push(Math.floor(Math.random() * 4)); $('#mgSc').textContent = seq.length;
    const gap = Math.max(300, 620 - seq.length * 25);
    seq.forEach((k, j) => mgLater(() => ring(k, gap / 1000 * 0.8), 600 + j * gap));
    mgLater(() => { turn = true; pos = 0; $('#mgSay').textContent = '👉 Sua vez!'; }, 600 + seq.length * gap);
  };
  bells.forEach((b, i) => mgOn(b, 'pointerdown', () => {
    if (!turn) return;
    if (seq[pos] !== i) { turn = false; bells[i].classList.add('wrong'); mgNote(48, 0.5, 'sawtooth', 0.1); $('#mgSay').textContent = '😅 Ops!'; mgLater(() => mgEnd('sino', seq.length - 1), 900); return; }
    ring(i, 0.3); pos++;
    if (pos === seq.length) { turn = false; $('#mgSay').textContent = '✨ Isso!'; if (seq.length >= 20) mgLater(() => mgEnd('sino', 20), 700); else mgLater(play, 800); }
  }));
  play();
};

// ---------- 🐑 pastor de ovelhas ----------
MG_RUN.ovelhas = area => {
  const DUR = 40;
  area.innerHTML = `<div class="mgtop"><span>No cercado: <b id="mgSc">0</b></span><span>⏱️ <b id="mgT">${DUR}</b>s</span></div><div class="pasto" id="mgPasto"><div class="cercado">🏡</div></div><p class="center"><small>Toque nas ovelhas soltas 🐑. A ovelha preta vale 3!</small></p>`;
  const P = $('#mgPasto'), t0 = now(); let sc = 0;
  const pw = () => P.clientWidth || 300, ph = () => P.clientHeight || 260;
  const sheep = [];
  const add = () => {
    const el = document.createElement('div'), black = Math.random() < 0.12;
    el.className = 'sheep'; el.textContent = '🐑'; if (black) el.classList.add('black');
    const s = { el, x: 40 + Math.random() * (pw() - 80), y: 40 + Math.random() * (ph() - 80), vx: 0, vy: 0, t: 0, black };
    sheep.push(s); P.appendChild(el);
    mgOn(el, 'pointerdown', e => {
      e.stopPropagation(); if (s.home) return; s.home = true; sc += black ? 3 : 1; $('#mgSc').textContent = sc;
      el.classList.add('go'); el.style.left = (pw() / 2 - 14) + 'px'; el.style.top = '6px'; mgNote(black ? 67 : 79, 0.15, 'square', 0.07);
      mgLater(() => { el.remove(); sheep.splice(sheep.indexOf(s), 1); }, 500);
    });
  };
  for (let i = 0; i < 5; i++) add();
  let addT = 0;
  mgFrame(dt => {
    const el = (now() - t0) / 1000, left = Math.max(0, DUR - el), sp = 40 + el * 3.5;
    addT -= dt; if (addT <= 0 && sheep.filter(s => !s.home).length < 7) { addT = Math.max(0.7, 2 - el * 0.03); add(); }
    for (const s of sheep) {
      if (s.home) continue;
      s.t -= dt; if (s.t <= 0) { const a = Math.random() * 7; s.vx = Math.cos(a) * sp * (s.black ? 1.5 : 1); s.vy = Math.sin(a) * sp * (s.black ? 1.5 : 1); s.t = 0.6 + Math.random() * 1.2; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 10 || s.x > pw() - 40) { s.vx *= -1; s.x = clamp(s.x, 10, pw() - 40); }
      if (s.y < 58 || s.y > ph() - 40) { s.vy *= -1; s.y = clamp(s.y, 58, ph() - 40); }
      s.el.style.left = s.x + 'px'; s.el.style.top = s.y + 'px'; s.el.style.transform = s.vx > 0 ? 'scaleX(-1)' : '';
    }
    $('#mgT').textContent = Math.ceil(left);
    if (left <= 0) mgEnd('ovelhas', sc);
  });
};

// ---------- telas ----------
function mgCard(id) {
  const G = MG[id], lock = S.level < G.lv, best = S.mgBest && S.mgBest[id], left = mgLeft(id);
  const med = best != null ? mgMedal(clamp(G.frac(best), 0, 1)) : '';
  return `<div class="card jobrow mgcard ${lock ? 'locked' : ''}"><span class="be">${G.e}</span><div class="grow1"><b>${G.n}</b> ${med}<br>
    <small>${lock ? `🔒 Libera no nível ${G.lv}` : best != null ? `Recorde: ${best} ${G.unit}` : 'Ainda não jogou'} · ${left > 0 ? `🎁 ${left}/${MG_PLAYS} prêmios hoje` : '✅ prêmios de hoje pegos'}</small></div>
    <button class="btn small ${!lock && left > 0 ? 'go' : ''}" data-a="mgOpen" data-v="${id}" ${lock ? 'disabled' : ''}>Jogar</button></div>`;
}
Object.assign(VMODALS, {
  jogos() {
    ensureMG(); mgStop();
    const h = huntAvail() ? ensureHunt() : null, lago = maxLvType('lago') > 0;
    return `<h3>🎪 Cantinho dos jogos</h3>
      <p class="center"><small>Cada jogo dá prêmio ${MG_PLAYS} vezes por dia, maior quanto melhor você for. Ganhe 🥇 para tirar o recorde perfeito!</small></p>
      ${h ? `<div class="card jobrow"><span class="be">🗺️</span><div class="grow1"><b>Caça ao tesouro</b><br><small>${h.found ? '✅ Achado hoje. Amanhã tem outro!' : 'Um tesouro novo enterrado todo dia'}</small></div><button class="btn small ${h.found ? '' : 'go'}" data-a="open" data-v="tesouro">${h.found ? 'Ver' : 'Procurar'}</button></div>` : ''}
      <div class="card jobrow ${lago ? '' : 'locked'}"><span class="be">🎣</span><div class="grow1"><b>Pescaria</b><br><small>${lago ? `🪱 ${ensureFish().bait}/${baitMax()} iscas` : '🔒 Construa o Lago de Pesca'}</small></div><button class="btn small ${lago ? 'go' : ''}" data-a="open" data-v="pesca" ${lago ? '' : 'disabled'}>Pescar</button></div>
      ${Object.keys(MG).map(mgCard).join('')}`;
  },
  mg(id) {
    mgStop(); const G = MG[id]; if (!G) return '';
    const best = S.mgBest && S.mgBest[id];
    return `<h3>${G.e} ${G.n}</h3><div id="mgArea" class="mgarea"><div class="center mgintro"><div class="big">${G.e}</div><p>${G.d}</p>
      <p><small>${best != null ? `Seu recorde: <b>${best} ${G.unit}</b>${G.low ? ' (menos é melhor)' : ''}` : 'Primeira vez? Boa sorte! 🍀'} · ${mgLeft(id) > 0 ? `🎁 ${mgLeft(id)} prêmio(s) hoje` : 'prêmios de hoje já pegos'}</small></p>
      <div class="actions center"><button class="btn go bigbtn" data-a="mgStart" data-v="${id}">▶️ Começar</button></div></div></div>
      <div class="actions center"><button class="btn small" data-a="open" data-v="jogos">⬅️ Voltar aos jogos</button></div>`;
  },
});
Object.assign(VACTIONS, {
  mgOpen: id => openModal('mg', id),
  mgStart: id => {
    if (!modal || modal.name !== 'mg' || modal.arg !== id) openModal('mg', id);
    mgStop();
    const area = $('#mgArea'); if (!area) return;
    MGS = { id, timers: [], ivs: [], offs: [], raf: 0, dead: false };
    MG_RUN[id](area);
  },
});
