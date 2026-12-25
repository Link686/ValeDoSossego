// Vale do Sossego — laço do casal: conexão direta e permanente entre as duas vilas (carregado depois do ferramentas.js)
// Sem servidor do jogo: usa o PeerJS (WebRTC). O servidor público do PeerJS só "apresenta" os dois aparelhos;
// depois disso os dados vão direto de um para o outro.
// Quem cria o laço é sempre o anfitrião, com um endereço fixo (o código guardado na vila).
// O outro guarda o mesmo código e, toda vez que os dois abrem o jogo, liga sozinho para esse endereço.
'use strict';

EXTRA_STATE.casal = null; // { code, key, role: 'host'|'guest', pid, pn, out: [], seen: [] }

const CASAL = {
  PREFIX: 'valedosossego-casal-v1-',
  CHARS: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  LIB: 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
  ICE: [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
    { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478', 'turn:eu-0.turn.peerjs.com:3478?transport=tcp', 'turn:us-0.turn.peerjs.com:3478?transport=tcp'], username: 'peerjs', credential: 'peerjsp' },
  ],
  // o PeerJS recusa mensagens a partir de ~16300 bytes: tudo acima de MAX_BYTES vai em pedaços
  // conferidos em bytes (acentos e emojis ocupam mais de 1 byte; aspas viram \" dentro do pedaço)
  PING: 5000, STALE: 20000, MAX_BYTES: 15000, CHUNK: 4000, MAX_PARTS: 600,
  SNAP_MS: 120000, // a vila inteira só vai de 2 em 2 minutos (uma vila grande passa de 150 KB)
  MAX_BUFFER: 1000000, // canal entupido (celular lento): espera esvaziar antes de mandar a vila de novo
};
// estado da conexão (não vai para o save)
const LACO = { peer: null, conn: null, st: 'off', why: '', last: 0, retry: null, libP: null, sentSnap: '', snapAt: 0, gen: 0, hello: false };

const lacoOn = () => !!(S && !noSave && S.casal && S.casal.code);
const lacoLive = () => !!(LACO.conn && LACO.conn.open && LACO.hello && Date.now() - LACO.last < CASAL.STALE);
const lacoName = () => (S.casal && S.casal.pn) || (partner() ? partner().d.n : 'seu amor');
const rndCode = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => CASAL.CHARS[b % CASAL.CHARS.length]).join('');
const hostPeerId = () => CASAL.PREFIX + S.casal.code.toLowerCase();
const inviteTxt = () => (S.casal.code + S.casal.key).match(/.{4}/g).join('-');
const inviteLink = () => location.href.split('#')[0] + '#casal=' + S.casal.code + S.casal.key;
function parseInvite(t) {
  const m = String(t || '').match(/casal=([A-Z0-9]+)/i), s = (m ? m[1] : String(t || '')).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.length !== 16 || [...s].some(c => !CASAL.CHARS.includes(c))) return null;
  return { code: s.slice(0, 8), key: s.slice(8) };
}
// convite vindo pelo link: guarda antes do ui.js ler o endereço
let lacoInvite = null;
{
  const inv = parseInvite(location.hash.includes('casal=') ? location.hash : '');
  if (inv) { lacoInvite = inv; history.replaceState(null, '', location.pathname + location.search); try { localStorage.setItem('sossego-casal-convite', JSON.stringify(inv)); } catch (e) { /* tanto faz */ } }
  else try { lacoInvite = JSON.parse(localStorage.getItem('sossego-casal-convite') || 'null'); } catch (e) { lacoInvite = null; }
}

// ---------- biblioteca ----------
function lacoLib() {
  if (window.Peer) return Promise.resolve();
  if (LACO.libP) return LACO.libP;
  LACO.libP = new Promise((ok, bad) => {
    const s = document.createElement('script'); s.src = CASAL.LIB; s.async = true;
    s.onload = () => (window.Peer ? ok() : bad(new Error('sem Peer')));
    s.onerror = () => { LACO.libP = null; s.remove(); bad(new Error('offline')); };
    document.head.appendChild(s);
  });
  return LACO.libP;
}

// ---------- envio (quebra mensagens grandes) ----------
const enc = new TextEncoder();
const byteLen = str => enc.encode(str).length;
let partSeq = 0;
function lacoPieces(str) {
  const out = []; let at = 0;
  while (at < str.length) {
    let size = CASAL.CHUNK, piece = str.slice(at, at + size);
    // não corta um emoji no meio
    if (/[\uD800-\uDBFF]$/.test(piece)) { size--; piece = str.slice(at, at + size); }
    while (size > 64 && byteLen(JSON.stringify({ t: 'part', id: 999999999, i: 99999, n: 99999, s: piece })) > CASAL.MAX_BYTES) { size = Math.floor(size / 2); piece = str.slice(at, at + size); if (/[\uD800-\uDBFF]$/.test(piece)) piece = str.slice(at, at + --size); }
    out.push(piece); at += piece.length;
  }
  return out;
}
// big: mensagem que pode esperar (a vila): não empilha se o canal estiver entupido
function lacoSend(obj, big) {
  const c = LACO.conn; if (!c || !c.open) return false;
  try {
    const dc = c.dataChannel;
    if (big && ((dc && dc.bufferedAmount > CASAL.MAX_BUFFER) || c.bufferSize > 200)) return false;
    const str = JSON.stringify(obj);
    if (byteLen(str) <= CASAL.MAX_BYTES) { c.send(obj); return true; }
    const parts = lacoPieces(str);
    if (parts.length > CASAL.MAX_PARTS) return false;
    const id = ++partSeq;
    parts.forEach((s, i) => c.send({ t: 'part', id, i, n: parts.length, s }));
    return true;
  } catch (e) { return false; }
}
// cada conexão junta os próprios pedaços (quem tentar entrar de fora não atrapalha a do par)
function lacoJoin(conn, msg) {
  if (!msg || msg.t !== 'part') return msg;
  if (!Number.isInteger(msg.n) || msg.n < 1 || msg.n > CASAL.MAX_PARTS || !Number.isInteger(msg.i) || msg.i < 0 || msg.i >= msg.n) return null;
  const st = conn._parts || (conn._parts = new Map());
  let b = st.get(msg.id);
  if (msg.i === 0 || !b || b.n !== msg.n) { if (msg.i !== 0) return null; b = { n: msg.n, p: [], got: 0 }; st.clear(); st.set(msg.id, b); }
  if (b.p[msg.i] === undefined) { b.p[msg.i] = String(msg.s || ''); b.got++; }
  if (b.got < b.n) return null;
  st.clear();
  try { return JSON.parse(b.p.join('')); } catch (e) { return null; }
}

// ---------- ligar / desligar ----------
function lacoSet(st, why = '') {
  const was = LACO.st; LACO.st = st; LACO.why = why;
  if (was !== st) { lacoDot(); if (modal && modal.name === 'casal') renderModal(true); }
}
function lacoStop() {
  LACO.gen++; clearTimeout(LACO.retry); LACO.retry = null;
  try { LACO.conn && LACO.conn.close(); } catch (e) { /* tanto faz */ }
  try { LACO.peer && LACO.peer.destroy(); } catch (e) { /* tanto faz */ }
  LACO.peer = null; LACO.conn = null; LACO.hello = false;
  lacoSet('off');
}
function lacoLater(ms) {
  clearTimeout(LACO.retry);
  const hidden = document.visibilityState === 'hidden';
  LACO.retry = setTimeout(lacoStart, hidden ? Math.max(ms, 30000) : ms);
}
async function lacoStart() {
  clearTimeout(LACO.retry); LACO.retry = null;
  if (!lacoOn()) { lacoStop(); return; }
  if (LACO.peer && !LACO.peer.destroyed) {
    if (S.casal.role === 'guest' && !lacoLive() && LACO.peer.open && Date.now() - (LACO.dialAt || 0) > 13000) lacoDial();
    else if (LACO.peer.disconnected && !LACO.peer.destroyed) try { LACO.peer.reconnect(); } catch (e) { /* tanto faz */ }
    return;
  }
  if (!navigator.onLine) { lacoSet('offline'); lacoLater(15000); return; }
  lacoSet('connecting');
  try { await lacoLib(); } catch (e) { lacoSet('offline'); lacoLater(20000); return; }
  if (!lacoOn()) return;
  const gen = ++LACO.gen, opts = { debug: 0, config: { iceServers: CASAL.ICE } };
  const peer = S.casal.role === 'host' ? new Peer(hostPeerId(), opts) : new Peer(opts);
  LACO.peer = peer;
  const alive = () => gen === LACO.gen;
  peer.on('open', () => { if (!alive()) return; if (S.casal.role === 'host') lacoSet('waiting'); else lacoDial(); });
  peer.on('connection', conn => { if (alive() && S.casal.role === 'host') lacoWire(conn, gen); else try { conn.close(); } catch (e) { /* tanto faz */ } });
  peer.on('disconnected', () => { if (!alive() || peer.destroyed) return; setTimeout(() => { if (alive() && !peer.destroyed && peer.disconnected) try { peer.reconnect(); } catch (e) { /* tanto faz */ } }, 3000); });
  peer.on('error', err => {
    if (!alive()) return;
    const k = err && err.type;
    if (k === 'peer-unavailable') { lacoSet('waiting'); lacoLater(12000); return; } // o anfitrião não está com o jogo aberto
    if (k === 'unavailable-id') { // o mesmo endereço já está aberto (outra aba ou o aparelho acabou de sair)
      try { peer.destroy(); } catch (e) { /* tanto faz */ } LACO.peer = null; lacoSet('busy'); lacoLater(15000); return;
    }
    if (k === 'invalid-id' || k === 'invalid-key') { lacoSet('error', 'código inválido'); return; }
    try { peer.destroy(); } catch (e) { /* tanto faz */ } LACO.peer = null; lacoSet('offline'); lacoLater(12000);
  });
}
function lacoDial() {
  if (!LACO.peer || LACO.peer.destroyed || !LACO.peer.open) return;
  if (LACO.conn && LACO.conn.open && LACO.hello) return;
  try { LACO.conn && LACO.conn.close(); } catch (e) { /* tanto faz */ }
  lacoSet('waiting'); LACO.dialAt = Date.now();
  const conn = LACO.peer.connect(hostPeerId(), { reliable: true, serialization: 'json' });
  lacoWire(conn, LACO.gen);
  const gen = LACO.gen;
  setTimeout(() => { if (gen === LACO.gen && !(conn.open && LACO.hello)) { try { conn.close(); } catch (e) { /* tanto faz */ } if (LACO.conn === conn) LACO.conn = null; lacoLater(4000); } }, 12000);
}
// primeiro contato: manda a vila inteira uma vez e marca como enviada (não repete logo em seguida)
function lacoHi(withKey) {
  const d = snapshot(), m = { t: 'hi', v: 1, id: S.id, n: S.name, d };
  if (withKey) m.key = S.casal.key;
  if (lacoSend(m)) { LACO.sentSnap = JSON.stringify({ ...d, t: 0 }); LACO.snapAt = Date.now(); }
}
function lacoWire(conn, gen) {
  const host = S.casal.role === 'host';
  conn.on('open', () => {
    if (gen !== LACO.gen) return;
    if (!host) { LACO.conn = conn; LACO.hello = false; lacoHi(true); }
  });
  conn.on('data', raw => {
    if (gen !== LACO.gen) return;
    const msg = lacoJoin(conn, raw); if (!msg || typeof msg !== 'object') return;
    if (host && msg.t === 'hi') {
      if (msg.key !== S.casal.key) { try { conn.send({ t: 'no', why: 'código errado' }); } catch (e) { /* tanto faz */ } setTimeout(() => conn.close(), 500); return; }
      if (S.casal.pid && msg.id !== S.casal.pid) { try { conn.send({ t: 'no', why: 'este laço já é de outra vila' }); } catch (e) { /* tanto faz */ } setTimeout(() => conn.close(), 500); return; }
      if (LACO.conn && LACO.conn !== conn) try { LACO.conn.close(); } catch (e) { /* tanto faz */ }
      LACO.conn = conn; LACO.hello = true; LACO.last = Date.now();
      lacoHi(false);
      lacoMeet(msg); return;
    }
    if (conn !== LACO.conn) return;
    LACO.last = Date.now();
    if (!host && msg.t === 'hi') { LACO.hello = true; lacoMeet(msg); return; }
    if (msg.t === 'no') { lacoSet('error', String(msg.why || 'recusado').slice(0, 60)); LACO.gen++; try { conn.close(); } catch (e) { /* tanto faz */ } return; }
    if (LACO.hello) lacoGot(msg);
  });
  conn.on('close', () => { if (gen !== LACO.gen || conn !== LACO.conn) return; LACO.conn = null; LACO.hello = false; lacoGone(); });
  conn.on('error', () => { if (gen !== LACO.gen || conn !== LACO.conn) return; LACO.conn = null; LACO.hello = false; lacoGone(); });
}
function lacoGone() {
  if (LACO.st === 'live') toast(`💤 ${esc(lacoName())} saiu do jogo`);
  lacoSet('waiting');
  if (S.casal && S.casal.role === 'guest') lacoLater(5000);
}

// ---------- mensagens ----------
function lacoFriend(d0) {
  const d = parseCode(b64e(JSON.stringify(d0 || {}))); if (!d || d.id === S.id) return null;
  const prev = S.friends[d.id];
  S.friends[d.id] = { d, added: prev ? prev.added : now(), gift: prev ? prev.gift : null };
  if (!S.partner || S.partner !== d.id) S.partner = d.id;
  S.casal.pid = d.id; S.casal.pn = d.n;
  checkNote(d);
  return d;
}
function lacoMeet(msg) {
  const first = !S.casal.pid;
  const d = lacoFriend(msg.d); if (!d) return;
  lacoSet('live');
  sfx('love'); burst('heart', C0 + 1.5, C0 + 1, 14);
  toast(first ? `💞 Laço feito! Você e ${esc(d.n)} agora estão ligados` : `💞 ${esc(d.n)} está no jogo agora!`, 'good');
  if (first && typeof diaryAdd === 'function') diaryAdd('💞', `${S.name} e ${d.n} fizeram o laço do casal`);
  lacoFlush();
  if (typeof showPending === 'function') showPending();
  renderHUD();
}
function lacoGot(msg) {
  const id = typeof msg.id === 'string' ? msg.id.slice(0, 20) : '';
  switch (msg.t) {
    case 'p': return;
    case 'snap': lacoFriend(msg.d); if (modal && (modal.name === 'casal' || modal.name === 'amigos')) renderModal(); return;
    case 'ack': S.casal.out = S.casal.out.filter(o => o.id !== id); return;
    case 'kiss': {
      const e = ['💋', '🤗', '💐', '😘', '🥰'].includes(msg.e) ? msg.e : '💋';
      sfx('love'); burst('heart', cam.x / TS, cam.y / TS, 18); toast(`${e} ${esc(lacoName())} te mandou ${{ '💋': 'um beijo', '🤗': 'um abraço', '💐': 'flores', '😘': 'um beijinho', '🥰': 'muito amor' }[e]}!`, 'good');
      return;
    }
  }
  // as próximas chegam com recibo (e não se repetem se vierem duas vezes)
  if (!id) return;
  lacoSend({ t: 'ack', id });
  if (S.casal.seen.includes(id)) return;
  S.casal.seen.push(id); if (S.casal.seen.length > 200) S.casal.seen.splice(0, 50);
  if (msg.t === 'gift') {
    const g = parseGift(b64e(JSON.stringify(msg.g || {}))); if (!g || S.gotGifts.includes(g.g)) return;
    pending.unshift({ name: 'giftOpen', arg: g }); showPending();
  } else if (msg.t === 'note') {
    const m = String(msg.m || '').slice(0, 140); if (!m) return;
    pending.unshift({ name: 'recado', arg: { from: lacoName(), a: (partner() && partner().d.a) || '💌', m, t: now() } }); showPending();
    sfx('love');
  } else if (msg.t === 'love') {
    const p = partner(); if (p) { p.d.lv = Math.max(p.d.lv || 0, +msg.lv || 0); }
    toast(`💝 ${esc(lacoName())} doou para o projeto do casal!`, 'good'); if (modal && modal.name === 'casal') renderModal();
  }
}
// coisas que precisam chegar: ficam guardadas até o outro receber (mesmo dias depois)
function lacoPost(m) {
  m.id = rndCode(10); S.casal.out.push(m); if (S.casal.out.length > 60) S.casal.out.shift();
  save(); lacoFlush();
}
function lacoFlush() { if (lacoLive()) for (const m of S.casal.out) lacoSend(m); }

// ---------- batimento e retrato da vila ----------
setInterval(() => {
  if (!lacoOn()) { if (LACO.peer) lacoStop(); return; }
  if (LACO.conn && LACO.conn.open && LACO.hello) {
    lacoSend({ t: 'p' });
    if (Date.now() - LACO.last > CASAL.STALE) { try { LACO.conn.close(); } catch (e) { /* tanto faz */ } LACO.conn = null; LACO.hello = false; lacoGone(); return; }
    if (LACO.st !== 'live') lacoSet('live');
    if (Date.now() - LACO.snapAt > CASAL.SNAP_MS) {
      const d = snapshot(), k = JSON.stringify({ ...d, t: 0 });
      if (k === LACO.sentSnap) LACO.snapAt = Date.now();
      else if (lacoSend({ t: 'snap', d }, true)) { LACO.sentSnap = k; LACO.snapAt = Date.now(); }
    }
  } else if (!LACO.retry && LACO.st !== 'error' && LACO.st !== 'connecting') lacoLater(1000);
}, CASAL.PING);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && lacoOn() && !lacoLive()) { clearTimeout(LACO.retry); LACO.retry = null; lacoStart(); }
  if (document.visibilityState === 'hidden' && lacoLive()) { const d = snapshot(), k = JSON.stringify({ ...d, t: 0 }); if (k !== LACO.sentSnap && lacoSend({ t: 'snap', d }, true)) { LACO.sentSnap = k; LACO.snapAt = Date.now(); } }
});
window.addEventListener('online', () => { if (lacoOn() && !lacoLive()) lacoStart(); });
window.addEventListener('pagehide', () => { try { LACO.peer && LACO.peer.destroy(); } catch (e) { /* tanto faz */ } });

// ---------- tela ----------
function lacoDot() {
  const b = document.querySelector('#bottom [data-v="casal"]'); if (!b) return;
  b.classList.toggle('lacolive', LACO.st === 'live');
}
const LACO_ST = {
  off: ['⚪', 'Desligado'], connecting: ['🟡', 'Ligando...'], offline: ['📵', 'Sem internet agora: tenta de novo sozinho'],
  waiting: ['⚪', ''], live: ['🟢', ''], busy: ['🟠', 'O jogo já está aberto em outra aba ou aparelho com esta vila. Feche lá que esta conecta sozinha.'], error: ['🔴', ''],
};
function lacoHTML() {
  if (!S.casal || !S.casal.code) {
    return `<div class="card laco"><b>💞 Laço do casal</b><br><small>Liga as duas vilas direto, sem servidor: sempre que os dois abrirem o jogo, ele se conecta sozinho. Pontos de amor, recadinhos e presentes chegam na hora (e os que forem mandados com o outro fora chegam quando ele voltar).</small>
      <div class="actions"><button class="btn go" data-a="lacoCreate">💞 Criar o laço</button></div>
      <hr><small>Seu amor já criou? Cole o código ou o link que ele(a) mandou:</small>
      <div class="row"><input id="lacoCode" maxlength="80" placeholder="ABCD-EFGH-JKLM-NPQR" autocomplete="off" autocapitalize="characters"><button class="btn go small" data-a="lacoJoin">Entrar</button></div></div>`;
  }
  const C = S.casal, [ic, tx0] = LACO_ST[LACO.st] || LACO_ST.off, nm = esc(lacoName());
  let tx = tx0;
  if (LACO.st === 'waiting') tx = C.pid ? `Esperando ${nm} abrir o jogo` : C.role === 'host' ? 'Esperando seu amor entrar com o código' : 'Procurando a vila do seu amor... (ele(a) precisa estar com o jogo aberto)';
  if (LACO.st === 'live') tx = `${nm} está no jogo agora!`;
  if (LACO.st === 'error') tx = `Não deu: ${esc(LACO.why)}`;
  const live = LACO.st === 'live', pend = C.out.length;
  return `<div class="card laco ${live ? 'on' : ''}"><div class="row"><b>💞 Laço do casal</b><small>${C.role === 'host' ? '🏠 você é o anfitrião' : '🔗 ligado ao anfitrião'}</small></div>
    <div class="lacost">${ic} ${tx}</div>
    ${pend ? `<small class="muted">📮 ${pend} coisa(s) esperando ${nm} abrir o jogo para chegar</small>` : ''}
    ${C.role === 'host' && !C.pid ? `<div class="card center"><small>Mande este código para seu amor (ele não muda nunca):</small><div class="big lacocode">${inviteTxt()}</div>
      <div class="actions center"><button class="btn go" data-a="lacoShare">📤 Mandar o convite</button><button class="btn" data-a="lacoCopy">📋 Copiar</button></div></div>` : ''}
    ${C.pid ? `<div class="actions">${['💋', '🤗', '💐'].map(e => `<button class="btn small ${live ? 'go' : ''}" data-a="lacoKiss" data-v="${e}" ${live ? '' : 'disabled'}>${e}</button>`).join('')}</div>
      <div class="row"><input id="lacoNote" maxlength="140" placeholder="Bilhetinho para ${nm}... 💌"><button class="btn small go" data-a="lacoNote">Enviar</button></div>
      <small class="muted">Bilhete e presente chegam mesmo se ${nm} estiver fora (quando abrir o jogo).</small>` : ''}
    <div class="actions">${LACO.st !== 'live' ? '<button class="btn small" data-a="lacoRetry">🔄 Tentar agora</button>' : ''}${C.role === 'host' && C.pid ? '<button class="btn small" data-a="lacoShowCode">🔑 Ver código</button>' : ''}<button class="btn small" data-a="lacoUndo">💔 Desfazer o laço</button></div></div>`;
}
function lacoAccept(inv) {
  if (!inv) { toast('Código inválido 😕 (são 16 letras e números)', 'bad'); return false; }
  if (S.casal && S.casal.code === inv.code) { toast('Este laço já está feito 💞'); return true; }
  if (S.casal && S.casal.code && !confirm('Trocar o laço atual por este novo?')) return false;
  lacoStop();
  S.casal = { code: inv.code, key: inv.key, role: 'guest', pid: '', pn: '', out: [], seen: [] };
  save(); lacoStart(); toast('🔗 Procurando a vila do seu amor... deixe o jogo aberto nos dois aparelhos', 'good');
  return true;
}

// ---------- ligações com o resto do jogo ----------
function casalLate() {
  const _casal = MODALS.casal;
  MODALS.casal = arg => _casal(arg).replace('<h3>💑 Projeto do Casal</h3>', '<h3>💑 Projeto do Casal</h3>' + lacoHTML())
    .replace('<p><small>Os pontos do seu par chegam quando ele(a) te manda o link da vila de novo.</small></p>', lacoLive() ? '<p><small>💞 Ao vivo pelo laço do casal</small></p>' : S.casal && S.casal.pid ? '<p><small>💞 Os pontos chegam sozinhos pelo laço quando os dois estão no jogo</small></p>' : '<p><small>Os pontos do seu par chegam quando ele(a) te manda o link da vila de novo.</small></p>');
  const _pres = MODALS.presente;
  MODALS.presente = arg => { const h = _pres(arg); return S.casal && S.casal.pid ? h.replace('<button class="btn go" data-a="sendGift">🎁 Embrulhar e enviar</button>', `<div class="actions"><button class="btn go" data-a="lacoGift">💞 Mandar pelo laço para ${esc(lacoName())}</button><button class="btn" data-a="sendGift">🔗 Mandar por link</button></div>`) : h; };
  const _donate = ACTIONS.donate;
  ACTIONS.donate = (...a) => { const before = S.love; const r = _donate(...a); if (S.love > before && S.casal && S.casal.pid) { if (lacoLive()) lacoSend({ t: 'love', id: rndCode(10), lv: S.love }); } return r; };
  Object.assign(ACTIONS, {
    lacoCreate: () => {
      if (S.casal && S.casal.code) return;
      S.casal = { code: rndCode(8), key: rndCode(8), role: 'host', pid: '', pn: '', out: [], seen: [] };
      save(); lacoStart(); sfx('love'); renderModal(true);
    },
    lacoJoin: () => { if (lacoAccept(parseInvite(($('#lacoCode') || {}).value))) renderModal(true); },
    lacoShare: async () => {
      const url = inviteLink(), text = `Vamos ligar nossas vilas no Vale do Sossego? 💞 Abra o link ou cole o código no 💑 Casal: ${inviteTxt()}`;
      if (navigator.share) { try { await navigator.share({ title: 'Laço do casal 💞', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      copyText(url, 'Convite copiado! Mande para seu amor 💞');
    },
    lacoCopy: () => copyText(inviteTxt(), 'Código copiado! 💞'),
    lacoShowCode: () => openModal('message', { t: '🔑 Código do laço', m: `<div class="big lacocode">${inviteTxt()}</div><small>Se o seu amor trocar de aparelho, é só digitar este código de novo no 💑 Casal.</small>` }),
    lacoRetry: () => { lacoStop(); lacoStart(); renderModal(true); },
    lacoUndo: () => {
      if (!confirm(`Desfazer o laço com ${lacoName()}? Para ligar de novo, um dos dois vai precisar criar outro código.`)) return;
      lacoStop(); S.casal = null; save(); renderModal(true); toast('💔 Laço desfeito');
    },
    lacoKiss: v => { if (lacoSend({ t: 'kiss', e: v })) { sfx('love'); toast(`${v} Enviado para ${esc(lacoName())}!`, 'good'); } },
    lacoNote: () => {
      const el = $('#lacoNote'), m = (el && el.value || '').trim().slice(0, 140); if (!m) return;
      lacoPost({ t: 'note', m }); el.value = '';
      toast(lacoLive() ? `💌 Bilhete entregue para ${esc(lacoName())}!` : `💌 Bilhete guardado: chega quando ${esc(lacoName())} abrir o jogo`, 'good');
      renderModal(true);
    },
    lacoGift: () => {
      const k = $('#gfRes').value, q = Math.floor(+$('#gfQty').value || 0), m = $('#gfMsg').value.trim();
      if (q <= 0) { toast('Escolha uma quantidade', 'bad'); return; }
      if (S.res[k] < q) { toast('Você não tem tudo isso', 'bad'); return; }
      const url = makeGift(k, q, m); if (!url) return;
      const g = parseGift(url.split('#presente=')[1]); if (!g) return;
      lacoPost({ t: 'gift', g }); closeModal(); sfx('love');
      toast(lacoLive() ? `🎁 Presente entregue para ${esc(lacoName())}!` : `🎁 Presente embrulhado: chega quando ${esc(lacoName())} abrir o jogo`, 'good');
    },
  });
  // convite vindo pelo link
  const tryInvite = () => {
    if (!lacoInvite || !S || noSave) return false;
    const inv = lacoInvite; lacoInvite = null; try { localStorage.removeItem('sossego-casal-convite'); } catch (e) { /* tanto faz */ }
    if (S.casal && S.casal.code === inv.code) return true;
    if (S.casal && S.casal.code && S.casal.role === 'host' && inv.code === S.casal.code) return true;
    openModal('message', { t: '💞 Convite para o laço do casal', m: `Seu amor quer ligar as vilas de vocês. Assim pontos de amor, bilhetes e presentes chegam sozinhos.<div class="actions center"><button class="btn go" data-a="lacoAcceptInv" data-v="${inv.code}${inv.key}">💞 Aceitar</button></div>` });
    return true;
  };
  ACTIONS.lacoAcceptInv = v => { closeModal(); lacoAccept(parseInvite(v)); };
  const iv = setInterval(() => { if (tryInvite() || !lacoInvite) clearInterval(iv); }, 1500);
  if (lacoOn()) lacoStart();
  lacoDot();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(casalLate, 0)); else setTimeout(casalLate, 0);
