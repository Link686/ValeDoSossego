// Vale do Sossego — interface, controles e loop principal
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function fmtN(n) {
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString('pt-BR');
  if (n < 1e6) return (n / 1e3).toFixed(n < 1e5 ? 1 : 0).replace('.', ',') + 'k';
  if (n < 1e9) return (n / 1e6).toFixed(1).replace('.', ',') + 'M';
  return (n / 1e9).toFixed(1).replace('.', ',') + 'B';
}
function fmtT(ms) {
  let s = Math.max(0, Math.ceil(ms / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${s}s`;
  return `${s}s`;
}
function toast(msg, kind = '') {
  const box = $('#toasts'), el = document.createElement('div');
  el.className = 'toast ' + kind; el.innerHTML = msg;
  box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.classList.add('out'), 2400);
  setTimeout(() => el.remove(), 2900);
}
let savedT = 0;
function flashSaved() { const el = $('#saved'); if (!el) return; el.classList.add('show'); clearTimeout(savedT); savedT = setTimeout(() => el.classList.remove('show'), 900); }

const timer = (s, e, cls = '') => `<div class="timer ${cls}" data-s="${s}" data-e="${e}"><div class="bar"><i></i></div><span class="tl"></span></div>`;
const costChips = c => Object.entries(c).map(([k, v]) => `<span class="chip ${(S.res[k] || 0) >= v ? '' : 'miss'}">${RES[k].e} ${fmtN(v)}${v > storageCap() ? ' 📦!' : ''}</span>`).join('');
const JOB_ACT = { comida: 'colhendo comida', madeira: 'cortando lenha', pedra: 'quebrando pedras', ferro: 'minerando ferro', ouro: 'garimpando ouro' };

// ======================================================
// HUD
// ======================================================
let lastTopHTML = '', touchingRes = false, resScrollT = -1e9;
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#top .res')) touchingRes = true; }, true);
document.addEventListener('touchstart', e => { if (e.target.closest && e.target.closest('#top .res')) touchingRes = true; }, { capture: true, passive: true });
const resUp = () => { if (touchingRes) { touchingRes = false; resScrollT = performance.now(); } };
['pointerup', 'pointercancel', 'touchend', 'touchcancel'].forEach(ev => document.addEventListener(ev, resUp, true));
document.addEventListener('scroll', e => { if (e.target.closest && e.target.closest('.res')) resScrollT = performance.now(); }, true);
// no PC: arrastar com o mouse e rodinha também rolam a barra
let resDrag = null;
document.addEventListener('pointerdown', e => { const r = e.target.closest && e.target.closest('#top .res'); if (r && e.pointerType === 'mouse') resDrag = { x: e.clientX, sl: r.scrollLeft, moved: false }; }, true);
document.addEventListener('pointermove', e => { if (!resDrag) return; const r = $('#top .res'); if (!r) return; const dx = e.clientX - resDrag.x; if (Math.abs(dx) > 4) resDrag.moved = true; r.scrollLeft = resDrag.sl - dx; resScrollT = performance.now(); });
document.addEventListener('pointerup', () => { if (resDrag && resDrag.moved) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, true), 50); } resDrag = null; }, true);
document.addEventListener('wheel', e => { const r = e.target.closest && e.target.closest('#top .res'); if (!r || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; r.scrollLeft += e.deltaY; resScrollT = performance.now(); e.preventDefault(); }, { passive: false });
function renderHUD() {
  if (!S) return;
  const need = needXP(S.level), cap = storageCap();
  const topHTML = `
    <div class="row1">
      <button class="who" data-a="open" data-v="perfil">
        <span class="av">${esc(S.avatar)}</span>
        <span class="whotxt"><b>${esc(S.name)}</b>
          <span class="lvl"><span class="lvbadge">Nível ${S.level}</span><span class="xpbar"><i style="width:${Math.min(100, (S.xp / need) * 100)}%"></i></span><small>XP ${fmtN(S.xp)}/${fmtN(need)}</small></span>
        </span>
      </button>
      <div class="topicons">
        <button class="ic" data-a="photo" title="Tirar foto da vila">📷</button>
        <button class="ic" data-a="open" data-v="album" title="Álbum">📖${albumClaimable() ? '<span class="dot"></span>' : ''}</button>
        <button class="ic" data-a="open" data-v="amigos" title="Amigos">👥</button>
        <button class="ic" data-a="open" data-v="conquistas" title="Conquistas">🏆${ACHIEVEMENTS.some(achClaimable) ? '<span class="dot"></span>' : ''}</button>
        <button class="ic" data-a="open" data-v="config" title="Opções">⚙️</button>
      </div>
    </div>
    <div class="res">
      <button class="r" data-a="open" data-v="humor" title="Estação">${SEASONS[seasonOf()].e}<span class="rv">${SEASONS[seasonOf()].n}<small>estação</small></span></button>
      <button class="r" data-a="open" data-v="clima" title="Clima">${WEATHERS[weatherNow().k].e}<span class="rv">${WEATHERS[weatherNow().k].n}${weatherNow().rainbow ? ' 🌈' : ''}<small>clima</small></span></button>
      ${hungry() ? '<button class="r bad" data-a="open" data-v="humor">😣<span class="rv">Fome!<small>falta comida</small></span></button>' : ''}${feastOn() ? `<span class="r feastr">🎉<span class="rv">Festa<small>${fmtT(S.feastEnd - now())}</small></span></span>` : ''}
      ${(() => { const m = mood(); return `<button class="r ${m.felV < 35 ? 'bad' : ''}" data-a="open" data-v="humor" title="Felicidade">${moodFace(m.felV)}<span class="rv">${m.felV}%<small>felicidade</small></span></button>
      <button class="r ${m.satV < 35 ? 'bad' : ''}" data-a="open" data-v="humor" title="Satisfação">${m.satV >= 60 ? '👍' : m.satV >= 35 ? '👌' : '👎'}<span class="rv">${m.satV}%<small>satisfação</small></span></button>`; })()}
      ${RES_KEYS.map(k => `<span class="r ${S.res[k] >= cap ? 'warn' : ''}" title="${RES[k].n} (máx ${fmtN(cap)})">${RES[k].e}<span class="rv"><span>${fmtN(Math.floor(S.res[k]))}<em>/${fmtN(cap)}</em></span><small>${RES[k].n.toLowerCase()}${S.res[k] >= cap ? ' · cheio' : ''}</small></span></span>`).join('')}
      <span class="r" title="População">👥<span class="rv">${S.pop}/${popCap()}<small>aldeões</small></span></span>
      <span class="r" title="Ampulhetas: aceleram obras">⏳<span class="rv">${S.boost.amp}<small>ampulhetas</small></span></span>
      <span class="r" title="Festas: todos 2× mais rápidos">🎉<span class="rv">${S.boost.festa}<small>festas</small></span></span>
      <button class="r" data-a="open" data-v="perfil" title="Sua vila">🏘️<span class="rv">${esc(S.farm)}<small>vila nível ${villageLevel()} · ${villageTitle(villageLevel())}</small></span></button>
    </div>
`;
  // não redesenha enquanto a pessoa arrasta a barra de recursos, e guarda a posição dela
  if (topHTML !== lastTopHTML && !(touchingRes || performance.now() - resScrollT < 700)) {
    const r0 = $('#top .res'), sl = r0 ? r0.scrollLeft : 0;
    $('#top').innerHTML = topHTML; lastTopHTML = topHTML;
    const r1 = $('#top .res'); if (r1 && sl) r1.scrollLeft = sl;
  }
  const idle = idleCount(), ready = S.orders.filter(o => !o.wait && has(o.items)).length;
  setBadge('aldeoes', idle);
  setBadge('pedidos', ready);
  $('#dailyBtn').hidden = !dailyAvail() || !W.own;
  const ev = eventToday(), eb = $('#eventBtn');
  eb.hidden = !W.own || !eventGiftAvail();
  if (ev) eb.innerHTML = `${EVENTS[ev].e}<span>${EVENTS[ev].n}</span>`;
  const xb = $('#expBtn'), ex = S.exp;
  xb.hidden = !W.own || (!ex && S.level < EXPEDS.bosque.lv);
  xb.classList.toggle('ready', !!ex && expReady() || (!ex && S.level >= 3));
  xb.innerHTML = !ex ? '🧭<span>Expedição</span>' : expReady() ? '🧭<span>Expedição voltou!</span>' : `${EXPEDS[ex.k].e}<span>Volta em ${fmtT(ex.e - now())}</span>`;
  const q = curQuest(), [qa, qb] = questProg(q.s), qc = $('#questCard'), mr = missionsReady() + (challengeReady() ? 1 : 0);
  qc.hidden = !W.own;
  qc.classList.toggle('done', mr > 0);
  qc.innerHTML = `<small>${q.who}</small><b>📜 ${esc(q.t)}</b>${mr ? `<small>✅ ${mr} missão(ões) pronta(s)! Toque para pegar</small>` : `<div class="bar"><i style="width:${(qa / qb) * 100}%"></i></div><small>Progresso: ${fmtN(qa)} de ${fmtN(qb)}</small>`}`;
  setBadge('casal', S.loveClaimed < loveStage() ? '!' : 0);
  setBadge('missoes', mr);
  setBadge('aldeoes', ((S.vreq ? '💬' : '') + (S.wed ? '💍' : '')) || idle);
  vidaHUD();
}
function setBadge(v, n) { const el = document.querySelector(`#bottom [data-v="${v}"] .badge`); if (el) { el.textContent = n; el.hidden = !n; } }
function updateTimers() {
  const t = now();
  document.querySelectorAll('[data-e]').forEach(el => {
    const s = +el.dataset.s, e = +el.dataset.e, tl = el.querySelector('.tl'), bar = el.querySelector('.bar i');
    if (tl) tl.textContent = e <= t ? 'Pronto!' : fmtT(e - t);
    if (bar) bar.style.width = clamp(((t - s) / (e - s || 1)) * 100, 0, 100) + '%';
  });
}

// ======================================================
// PAINÉIS
// ======================================================
let modal = null;
function effectText(t, L) {
  const D = BUILDINGS[t];
  if (t === 'capela') return `+${D.deco * L} de beleza · +${Math.min(14, 6 + L)} de felicidade`;
  if (D.deco) return `+${D.deco * L} de beleza`;
  switch (t) {
    case 'centro': return `+${5 + 2 * (L - 1)} pop. · ${Math.min(5, 1 + Math.floor(L / 3))} construtor(es) · guarda ${fmtN(storageAt(L))}`;
    case 'casa': return `+${3 + Math.floor((L - 1) / 2)} de população`;
    case 'fazenda': return `${Math.min(6, 1 + L)} coletores trabalhando`;
    case 'serraria': return `+${5 * L}% de madeira`;
    case 'moinho': return `+${5 * L}% de comida`;
    case 'mina': return `+${5 * L}% de pedra, ferro e ouro`;
    case 'armazem': return `+${fmtN(600 * L)} de espaço para cada recurso`;
    case 'curral': return `${6 * L} 🍖 por minuto · ${Math.min(2 + L, 8)} animais`;
    case 'mercado': return `${Math.min(6, 2 + L)} pedidos · venda +${5 * (L - 1)}%`;
    case 'ferraria': return `Pesquisas até o nível ${2 * L}`;
    case 'apiario': return `${L} 🪙 por minuto (muda com a estação)`;
    case 'lago': return `${5 * L} 🍖 por minuto (metade no inverno)`;
    case 'padaria': return `${4 * L} 🍖 por minuto · +${Math.min(12, 4 + L)} de satisfação`;
    case 'taverna': return `+${Math.min(18, 4 + L)} de felicidade`;
    case 'galinheiro': return `${L} 🥚 a cada ${FARM.galinheiro.min} min · guarda até ${FARM.galinheiro.cap + 2 * (L - 1)}`;
    case 'curral': return `${L} 🥛 a cada ${FARM.curral.min} min · guarda até ${FARM.curral.cap + 2 * (L - 1)}`;
    case 'aprisco': return `${L} 🧶 a cada ${FARM.aprisco.min} min · guarda até ${FARM.aprisco.cap + 2 * (L - 1)}`;
    case 'cais': return `Viagens ${10 * (L - 1)}% mais rápidas e peixes raros mais fáceis`;
    case 'mina': return 'Explore a caverna 3 vezes por dia';
    case 'museu': return `${(10 + 10 * albumPagesDone()) * L} 🪙 de ingressos por hora`;
    case 'horta': return `Cresce ${Math.round(15 * (L - 1))}% mais rápido e rende ${Math.round(25 * (L - 1))}% a mais`;
    case 'escola': return `+${Math.round(Math.min(0.6, 0.05 * L) * 100)}% de XP`;
    case 'moinhoagua': return `${4 * L} 🍖 por minuto (metade no inverno)`;
    case 'estabulo': return `Aldeões +${Math.round(Math.min(0.3, 0.03 * L) * 100)}% mais rápidos`;
    case 'prefeitura': return `+${L >= 5 ? 2 : 1} construtor(es) · +${Math.min(8, 2 + L)} de satisfação`;
    case 'teatro': return `+${Math.min(22, 6 + L)} de felicidade`;
  }
  return '';
}
const perHour = k => Math.round(offlineRate(k) * 3600);

const MODALS = {
  build(tab) {
    const c = cLv();
    const tabs = `<div class="tabs"><button class="tabb ${tab !== 'deco' ? 'sel' : ''}" data-a="buildTab" data-v="">🏠 Construções</button><button class="tabb ${tab === 'deco' ? 'sel' : ''}" data-a="buildTab" data-v="deco">🌸 Decoração</button></div>`;
    if (tab === 'deco') {
      const groups = DECO_GROUPS.map(([g, title]) => {
        const items = Object.keys(DECOS).filter(t => DECOS[t].g === g).map(t => {
          const D = BUILDINGS[t], locked = S.level < D.lv, why = buildBlock(t), w = D.w * D.h > 1 ? ` · ${D.w}×${D.h}` : '';
          return `<button class="dcard ${locked ? 'locked' : why ? 'off' : ''}" data-a="place" data-v="${t}" ${locked ? 'disabled' : ''} title="${esc(D.n)}">
            <span class="de">${D.e}</span><b>${D.n}</b><small>${locked ? `🔒 nível ${D.lv}` : `${costChips(bldCost(t, 1))}`}</small><small class="muted">${countType(t)}/${D.max(c)}${w} · ✨${D.deco}</small></button>`;
        }).join('');
        return `<h4>${title}</h4><div class="dgrid">${items}</div>`;
      }).join('');
      return `<h3>🌸 Decoração</h3>${tabs}<p class="center"><small>Ficam prontas na hora e não ocupam construtores. Toque numa para colocar quantas quiser. Depois é só tocar nela para mover ou guardar.</small></p>${groups}`;
    }
    const list = Object.keys(BUILDINGS).filter(t => t !== 'centro' && !isDeco(t)).map(t => {
      const D = BUILDINGS[t], locked = S.level < D.lv, why = buildBlock(t);
      return `<div class="card brow ${locked ? 'locked' : ''}">
        <span class="be">${D.e}</span>
        <div class="grow1"><b>${D.n}</b> <span class="tag">${countType(t)} de ${D.max(c)}</span><br>
          <small>${D.d}</small>
          ${locked ? `<div><small>🔒 Libera no nível ${D.lv}</small></div>` : `<div class="chips">${costChips(bldCost(t, 1))}<span class="chip">⏱️ ${fmtT(bldTime(t, 1))}</span></div>`}
          ${!locked && why && why !== 'Recursos insuficientes' ? `<small class="muted">${why}</small>` : ''}
        </div>
        <button class="btn ${why ? '' : 'go'}" data-a="place" data-v="${t}" ${locked ? 'disabled' : ''}>Construir</button></div>`;
    }).join('');
    return `<h3>🔨 Construir</h3>${tabs}<p class="center"><small>👷 Construtores: ${builders() - inConstruction().length}/${builders()} livres · 💡 ${TIPS[S.tipI % TIPS.length]}</small></p>${list}`;
  },
  bld(id) {
    const b = bldById(id); if (!b) { setTimeout(closeModal); return ''; }
    const D = BUILDINGS[b.t];
    if (isDeco(b.t)) {
      return `<h3>${D.e} ${D.n}</h3><p class="center"><small>${D.d} · ✨ +${D.deco} de beleza</small></p>
        <div class="actions center"><button class="btn go" data-a="move" data-v="${b.id}">✋ Mover</button><button class="btn" data-a="place" data-v="${b.t}">➕ Colocar outro</button>
        <button class="btn" data-a="cust" data-k="fl" data-v="${b.id}">↔️ Virar</button><button class="btn danger" data-a="removeDeco" data-v="${b.id}">📦 Guardar</button></div>
        <p class="center"><small>Guardar devolve metade do custo.</small></p>${bldExtra(b)}`;
    }
    let h = `<h3>${D.e} ${D.n} ${b.l ? `<span class="tag">Nível ${b.l}</span>` : ''}</h3><p class="center"><small>${D.d}</small></p>`;
    if (b.up) {
      h += `<div class="card"><b>${b.l ? `Melhorando para o nível ${b.l + 1}` : 'Em construção'}</b> 👷
        <div class="row">${timer(b.up.s, b.up.e)}<button class="btn small" data-a="amp" data-k="bld" data-v="${b.id}">⏳ ${S.boost.amp}</button></div></div>`;
    }
    if (b.l) h += `<div class="card"><b>Agora:</b> ${effectText(b.t, b.l)}</div>`;
    h += typeSection(b);
    if (!b.up && b.l) {
      const why = upgradeBlock(b), maxed = b.l + 1 > bldMaxLv(b);
      h += `<div class="card"><b>Nível ${b.l + 1}:</b> ${effectText(b.t, b.l + 1)}
        ${maxed ? `<div><small class="muted">🔒 ${why}</small></div>` : `<div class="chips">${costChips(bldCost(b.t, b.l + 1))}<span class="chip">⏱️ ${fmtT(bldTime(b.t, b.l + 1))}</span></div>
        ${why && why !== 'Recursos insuficientes' ? `<small class="muted">${why}</small>` : ''}`}
        <div class="actions"><button class="btn ${why ? '' : 'go'}" data-a="upgrade" data-v="${b.id}" ${maxed ? 'disabled' : ''}>⬆️ Melhorar</button>
        <button class="btn" data-a="move" data-v="${b.id}">✋ Mover</button></div></div>`;
    }
    h += bldExtra(b);
    if (b.l && custOk(b.t)) h += custSection(b);
    return h;
  },
  node(i) {
    const n = S.nodes[i]; if (!n) return '';
    const D = NODES[n.t], R0 = RES[D.res], inside = inTerritory(n.x, n.y);
    return `<h3>${R0.e} ${D.n}</h3>
      <div class="card">${n.a > 0 ? `<b>${fmtN(n.a)}</b> de ${fmtN(D.a)} ${R0.n.toLowerCase()} <div class="bar"><i style="width:${(n.a / D.a) * 100}%"></i></div>`
        : `Se recuperando... ${timer(n.r - D.regrow * 1000, n.r)}`}</div>
      ${inside ? `<div class="card jobrow"><span class="be">${JOBS[D.res].e}</span><div class="grow1"><b>${JOBS[D.res].n}</b><br><small>${S.jobs[D.res]} trabalhando · ~${fmtN(perHour(D.res) * S.jobs[D.res])}/hora</small></div>
        <button class="btn small" data-a="job" data-k="${D.res}" data-v="-1">−</button><button class="btn small go" data-a="job" data-k="${D.res}" data-v="1">+</button></div>
        <p class="center"><small>Aldeões livres: ${idleCount()}</small></p><div class="actions center"><button class="btn" data-a="moveNode" data-v="${i}">✋ ${NODE_MOVE[n.t].b}</button></div><p class="center"><small>Mudar de lugar é grátis e ${n.t === 'arvore' || n.t === 'arbusto' ? 'a planta continua igualzinha' : 'o que sobrou para minerar vai junto'}.</small></p>`
        : `<div class="card muted">🗺️ Fica fora das suas terras. Expanda para usar.</div>`}`;
  },
  aldeoes() {
    const rows = RES_KEYS.map(k => `<div class="card jobrow"><span class="be">${JOBS[k].e}</span>
      <div class="grow1"><b>${JOBS[k].n}</b> <span class="tag">${S.jobs[k]}</span><br><small>${JOBS[k].d} · ~${fmtN(perHour(k))} ${RES[k].e} por hora cada${seasonBonus(k) ? ` · ${SEASONS[seasonOf()].e} ${pctTxt(seasonBonus(k))}` : ''}</small></div>
      <button class="btn small" data-a="job" data-k="${k}" data-v="-1">−</button><button class="btn small go" data-a="job" data-k="${k}" data-v="1">+</button></div>`).join('');
    return `<h3>👥 Aldeões</h3>
      <p class="center"><b>${S.pop}</b> aldeões · <b>${idleCount()}</b> livres (passeando) · casas para <b>${popCap()}</b><br><small>${moodFace(mood().avg)} Humor: ${pctTxt(moodMult() - 1)} na coleta · 🥣 comem ${fmtN(eatRate() * 60)} 🍖/hora</small></p>
      ${rows}
      <div class="card row"><span class="be">🎉</span><div class="grow1"><b>Festa na Vila</b><br><small>Todos trabalham 2× mais rápido por 15 min. Você tem ${S.boost.festa}.</small></div>
      <button class="btn ${S.boost.festa ? 'go' : ''}" data-a="festa">Usar</button></div>
      <div class="actions center"><button class="btn" data-a="openCentro">🏰 Treinar mais no Centro</button></div>${aldeoesExtra()}`;
  },
  pedidos() {
    return `<h3>📋 Pedidos</h3><p class="center"><small>O Mercado libera mais clientes ao mesmo tempo.</small></p>` + S.orders.map((o, i) => {
      if (o.wait) return `<div class="card order waiting"><span class="walker">🚶</span><div class="grow1"><b>Cliente a caminho...</b>${timer(o.wait - ORDER_WAIT, o.wait, 'thin')}</div></div>`;
      const ok = has(o.items);
      return `<div class="card order ${ok ? 'can' : ''}"><div class="who2">${esc(o.who)}</div>
        <div class="chips">${Object.entries(o.items).map(([k, v]) => `<span class="chip ${S.res[k] >= v ? 'ok' : 'miss'}">${RES[k].e} ${fmtN(S.res[k])} de ${fmtN(v)}</span>`).join('')}</div>
        <div class="reward">Recompensa: <b>${fmtN(o.ouro)} 🪙</b> · ${fmtN(o.xp)} XP ${o.bonus ? '· 🎁 ' + rewardText(o.bonus) : ''}</div>
        <div class="row"><button class="btn ${ok ? 'go' : ''} grow1" data-a="deliver" data-v="${i}" ${ok ? '' : 'disabled'}>Entregar</button>
        <button class="btn small" data-a="discard" data-v="${i}" title="Trocar cliente">🔄</button></div></div>`;
    }).join('');
  },
  expandir() {
    const max = S.R >= MAX_R, c = expandCost(), lvl = expandLevel();
    return `<h3>🗺️ Expandir terras</h3>
      <p class="center">Suas terras: <b>${S.R * 2} × ${S.R * 2}</b>${max ? '' : ` → <b>${(S.R + EXP_STEP) * 2} × ${(S.R + EXP_STEP) * 2}</b>`}</p>
      <p class="center"><small>Mais terra = mais florestas, rochas, ferro e ouro, e espaço para construir.</small></p>
      ${max ? '<div class="card center">Você já é dono(a) de todo o vale! 🏞️</div>' : `<div class="chips center">${costChips(c)}</div>
      ${S.level < lvl ? `<p class="center"><small>🔒 Precisa do nível ${lvl}</small></p>` : ''}
      <div class="actions center"><button class="btn go" data-a="expand" ${S.level < lvl ? 'disabled' : ''}>🗺️ Expandir</button></div>`}`;
  },
  levelUp({ l, r }) {
    const blds = Object.keys(BUILDINGS).filter(t => BUILDINGS[t].lv === l && !isDeco(t)).map(t => `${BUILDINGS[t].e} ${BUILDINGS[t].n}`);
    if (l % 2 === 0) blds.push(`🏰 Centro da Vila até o nível ${1 + l / 2}`);
    return `<div class="celebrate"><div class="big">🎉</div><h3>Nível ${l}!</h3><p>Você ganhou ${rewardText(r)}</p>
      ${blds.length ? `<p><b>Novidades:</b><br>${blds.join('<br>')}</p>` : ''}<button class="btn go" data-a="close">Oba!</button></div>`;
  },
  missoes() {
    const q = curQuest(), [a, b] = questProg(q.s), done = a >= b, dm = ensureDaily();
    const w = ensureWeek(), T = WEEK_THEMES.find(x => x.id === w.t), sc = weekScore(), med = weekMedal(), nx = w.th[Math.min(med, 2)];
    const board = [{ n: S.name, a: S.avatar, sc, me: true }, ...Object.values(S.friends).filter(f => f.d.wk && f.d.wk.id === w.id && f.d.wk.t === w.t).map(f => ({ n: f.d.n, a: f.d.a, sc: f.d.wk.sc }))].sort((a, b) => b.sc - a.sc);
    const wkHTML = `<div class="card"><b>🏆 Desafio da semana: ${T.e} ${T.n}</b><br><small>${T.d} até domingo · acaba em ${fmtT(weekEnd() - now())}</small>
      <div class="medals">${MEDALS.map((M, i) => `<span style="opacity:${i < med ? 1 : 0.25}">${M.e}</span>`).join('')}</div>
      <div class="bar"><i style="width:${Math.min(100, (sc / w.th[2]) * 100)}%"></i></div>
      <small>${fmtN(sc)} · ${med >= 3 ? 'todas as medalhas! 🎉' : `próxima medalha (${MEDALS[med].n}) em ${fmtN(nx)}`} · 🥉 ${fmtN(w.th[0])} · 🥈 ${fmtN(w.th[1])} · 🥇 ${fmtN(w.th[2])}</small>
      ${challengeReady() ? `<div class="actions"><button class="btn go" data-a="claimChallenge">${MEDALS[w.got].e} Pegar medalha</button></div>` : ''}
      <div><small><b>Placar da semana</b>${board.length < 2 ? ' · mande seu link para seu par e compare quem vai mais longe! 💪' : ''}</small>
      ${board.map((p, i) => `<div class="rank ${p.me ? 'me' : ''}"><span>${i + 1}º ${esc(p.a || '🧑‍🌾')} ${esc(p.n)}</span><span>${fmtN(p.sc)}</span></div>`).join('')}
      ${board.length > 1 ? '<small class="muted">O placar dos amigos atualiza quando eles mandam o link de novo.</small>' : ''}</div></div>`;
    return `<h3>📜 Missões</h3>${wkHTML}<div class="card"><b>📖 História</b> <span class="tag">${S.quest < QUESTS.length ? `capítulo ${S.quest + 1} de ${QUESTS.length}` : 'missão livre'}</span>
      <div><small>${q.who} diz:</small></div><div class="letter">“${q.d}”</div>
      <b>${esc(q.t)}</b><div class="bar"><i style="width:${(a / b) * 100}%"></i></div><small>Progresso: ${fmtN(a)} de ${fmtN(b)}</small>
      <div class="reward">Recompensa: <b>${rewardText(q.r)}</b></div>
      <div class="actions"><button class="btn ${done ? 'go' : ''}" data-a="claimQuest" ${done ? '' : 'disabled'}>${done ? '🎁 Pegar recompensa' : 'Em andamento'}</button></div></div>
      <div class="card"><b>☀️ Missões do dia</b> <small class="muted">(novas todo dia · completar as 3 dá 🎉 + ⏳)</small>
      ${dm.list.map((m, i) => { const p = dmProg(m), ok = p >= m.n; return `<div class="dm ${m.done ? 'done' : ''}"><div class="row"><div class="grow1">${m.done ? '✅ ' : ''}${dmText(m)}<br><small>${fmtN(p)} de ${fmtN(m.n)} · ${rewardText(m.r)}</small>
        <div class="bar"><i style="width:${(p / m.n) * 100}%"></i></div></div>
        <button class="btn small ${ok && !m.done ? 'go' : ''}" data-a="claimDM" data-v="${i}" ${ok && !m.done ? '' : 'disabled'}>${m.done ? 'Feita' : 'Pegar'}</button></div></div>`; }).join('')}</div>
      <p class="center"><small>Missões da história concluídas: ${S.stats.quests || 0}</small></p>`;
  },
  expedicao() {
    const ex = S.exp;
    let h = `<h3>🧭 Expedições</h3><p class="center"><small>Mande aldeões livres explorar o vale. Eles somem do mapa e voltam depois de algumas horas com tesouros. Às vezes acham <b>relíquias</b>, que dão bônus para sempre.</small></p>`;
    if (ex) {
      const E = EXPEDS[ex.k];
      h += `<div class="card"><b>${E.e} ${E.n}</b> · ${ex.n} aldeões fora
        ${expReady() ? '<div class="actions"><button class="btn go" data-a="claimExped">🎁 Ver o que trouxeram</button></div>' : `<div class="row">${timer(ex.s, ex.e)}</div><small class="muted">Volte mais tarde! Eles continuam com o jogo fechado.</small>`}</div>`;
    }
    h += Object.keys(EXPEDS).map(k => {
      const E = EXPEDS[k], why = expBlock(k), locked = S.level < E.lv;
      return `<div class="card brow ${locked ? 'locked' : ''}"><span class="be">${E.e}</span><div class="grow1"><b>${E.n}</b> <span class="tag">${fmtT(expDur(k))} · ${E.ppl} aldeões</span><br><small>${E.d}</small>
        ${locked ? `<div><small>🔒 Libera no nível ${E.lv}</small></div>` : `<div class="chips">${costChips(E.cost)}</div>${why && !ex ? `<small class="muted">${why}</small>` : ''}`}</div>
        <button class="btn ${why ? '' : 'go'}" data-a="startExped" data-v="${k}" ${why ? 'disabled' : ''}>Partir</button></div>`;
    }).join('');
    h += `<div class="card"><b>🏺 Relíquias: ${S.relics.length} de ${RELICS.length}</b><div class="relics">${RELICS.map(R => `<div class="relic ${S.relics.includes(R.id) ? '' : 'no'}" title="${R.n}: ${R.d}">${R.e}</div>`).join('')}</div>
      ${S.relics.length ? `<ul class="sum">${RELICS.filter(R => S.relics.includes(R.id)).map(R => `<li>${R.e} ${R.n}: ${R.d}</li>`).join('')}</ul>` : '<small class="muted">Nenhuma ainda. As expedições longas acham mais.</small>'}</div>`;
    return h;
  },
  humor() {
    const m = mood(), se = SEASONS[seasonOf()];
    const rows = l => l.map(f => `<div class="mood ${f.v < 0 ? 'neg' : 'pos'}"><span>${f.e} ${f.n}</span><span class="v">${f.v > 0 ? '+' : ''}${f.v}</span></div>`).join('') || '<small class="muted">Nada por enquanto</small>';
    return `<h3>${moodFace(m.avg)} Humor da vila</h3>
      <p class="center"><small>Aldeões felizes trabalham mais rápido: agora <b>${pctTxt(moodMult() - 1)}</b> na coleta.<br>Com felicidade 75%+ e satisfação 60%+, novas famílias se mudam para cá de vez em quando.</small></p>
      <div class="card"><b>👍 Satisfação: ${m.satV}%</b> <small class="muted">(necessidades)</small><div class="bar"><i style="width:${m.satV}%"></i></div>${rows(m.sat)}
      <small class="muted">🥣 Os aldeões comem ${fmtN(eatRate() * 60)} 🍖 por hora.</small></div>
      <div class="card"><b>😊 Felicidade: ${m.felV}%</b> <small class="muted">(alegria)</small><div class="bar"><i style="width:${m.felV}%"></i></div>${rows(m.fel)}</div>
      <div class="card"><b>${se.e} ${se.n}</b> <small class="muted">(muda com o calendário)</small><ul class="sum">${se.d.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <p class="center"><small>💡 Dicas: jardins, poço, festas, gatinhos, carinho no Caramelo e comida guardada deixam todo mundo feliz.</small></p>`;
  },
  casal() {
    const p = partner(), st = loveStage(), tot = loveTotal(), lo = loveNeed(st), hi = loveNeed(st + 1), canClaim = S.loveClaimed < st;
    const co = S.blds.find(b => b.t === 'coreto');
    let h = `<h3>💑 Projeto do Casal</h3>`;
    if (!p) return h + `<div class="card center"><p>Construam juntos um monumento ao amor de vocês 💕</p><p><small>1. Mande seu link de vila para seu amor em 👥 Amigos<br>2. Adicione a vila dele(a)<br>3. Toque em 💑 ao lado do nome para escolher seu par</small></p>
      <button class="btn go" data-a="open" data-v="amigos">👥 Abrir Amigos</button></div>
      <div class="card"><b>🎁 Mandar presente</b><br><small>Você pode mandar recursos com uma cartinha para qualquer pessoa, mesmo sem par.</small><div class="actions"><button class="btn" data-a="open" data-v="presente">💌 Escrever presente</button></div></div>${casalExtra()}`;
    h += `<div class="card center"><div class="big">${esc(S.avatar)} 💕 ${esc(p.d.a || '🧑‍🌾')}</div><b>${esc(S.name)} & ${esc(p.d.n)}</b>
      <p><small>Estágio <b>${st}</b> · ${fmtN(tot)} pontos de amor (você ${fmtN(S.love)} + ${esc(p.d.n)} ${fmtN(partnerLove())})</small></p>
      <div class="lovebar"><i style="width:${clamp(((tot - lo) / (hi - lo)) * 100, 0, 100)}%"></i></div><small>Próximo estágio: ${fmtN(hi)}</small>
      ${canClaim ? `<div class="actions center"><button class="btn go" data-a="claimLove">🎁 Pegar recompensa do estágio ${S.loveClaimed + 1}</button></div>` : ''}
      <p><small>Os pontos do seu par chegam quando ele(a) te manda o link da vila de novo.</small></p></div>
      <div class="card"><b>💝 Doar para o projeto</b><br><small>Cada recurso vale pontos de amor (🪙 vale mais).</small>
      ${['comida', 'madeira', 'pedra', 'ferro', 'ouro'].map(k => { const q = k === 'ouro' ? 50 : 200; return `<div class="row trow"><span>${RES[k].e} ${q} → 💕 ${Math.round(q * LOVE_W[k])}</span><button class="btn small" data-a="donate" data-k="${k}" data-v="${q}" ${S.res[k] >= q ? '' : 'disabled'}>Doar</button></div>`; }).join('')}</div>
      <div class="card">${co ? `💕 Coreto do Amor nível ${co.l}. Ele cresce a cada estágio!` : `<b>💕 Coreto do Amor</b><br><small>Construa o coreto na vila: ele fica mais bonito a cada estágio.</small><div class="actions"><button class="btn go" data-a="place" data-v="coreto">🔨 Construir</button></div>`}</div>
      <div class="card"><b>🎁 Presentes</b><br><small>Mande recursos com uma cartinha 💌</small><div class="actions"><button class="btn go" data-a="open" data-v="presente">💌 Escrever presente</button><button class="btn" data-a="shareLink">📤 Mandar minha vila</button></div></div>${casalExtra()}`;
    return h;
  },
  presente() {
    const p = partner();
    return `<h3>💌 Mandar presente</h3><p class="center"><small>O presente sai da sua vila e vira um link. Quem abrir recebe os recursos e lê sua cartinha.</small></p>
      <label>Recurso<select id="gfRes">${RES_KEYS.map(k => `<option value="${k}">${RES[k].e} ${RES[k].n} (você tem ${fmtN(S.res[k])})</option>`).join('')}</select></label>
      <label>Quantidade<input id="gfQty" type="number" min="1" step="10" value="100"></label>
      <label>Cartinha<textarea id="gfMsg" rows="3" maxlength="120" placeholder="${p ? 'Para ' + esc(p.d.n) + ', com amor 💕' : 'Escreva algo fofo...'}"></textarea></label>
      <button class="btn go" data-a="sendGift">🎁 Embrulhar e enviar</button>`;
  },
  giftOpen(g) {
    return `<div class="celebrate"><div class="big">🎁</div><h3>${esc(g.a || '🧑‍🌾')} ${esc(g.n)} te mandou um presente!</h3>
      <p><b>${fmtN(g.q)} ${RES[g.r].e} ${RES[g.r].n}</b></p>${g.m ? `<div class="letter">${esc(g.m)}</div>` : ''}
      <button class="btn go" data-a="acceptGift">💕 Abrir presente</button></div>`;
  },
  visitor(id) {
    const v = W.visitors.find(x => x.id === +id);
    if (!v || v.done) { setTimeout(closeModal); return ''; }
    const V = VISITORS[v.kind];
    let h = `<div class="celebrate"><div class="big">${V.e}</div><h3>${V.n}</h3><div class="letter">“${V.d}”</div>`;
    if (v.kind === 'mercador') h += v.offers.map((o, i) => `<div class="card row"><div class="grow1"><small>Você dá</small> <b>${rewardText(o.give)}</b><br><small>Você ganha</small> <b>${rewardText(o.get)}</b></div>
      <button class="btn small ${o.used ? '' : has(o.give) ? 'go' : ''}" data-a="visitorAct" data-k="${v.id}" data-v="${i}" ${o.used ? 'disabled' : ''}>${o.used ? '✔' : 'Trocar'}</button></div>`).join('');
    else if (v.kind === 'bardo') h += `<button class="btn go" data-a="visitorAct" data-k="${v.id}" data-v="0">🎶 Pedir uma música</button>`;
    else if (v.kind === 'viajante') h += `<button class="btn go" data-a="visitorAct" data-k="${v.id}" data-v="0" ${S.res.comida >= v.need ? '' : 'disabled'}>🍖 Dar ${v.need} de comida</button>`;
    else if (v.kind === 'gato') h += `<button class="btn go" data-a="visitorAct" data-k="${v.id}" data-v="0">😺 Adotar o gatinho</button>`;
    else if (v.kind === 'fada') h += `<button class="btn go" data-a="visitorAct" data-k="${v.id}" data-v="0">✨ Aceitar o presente</button>`;
    return h + `<p><small>Vai embora em ${fmtT(Math.max(0, v.leaveAt - now()))}</small></p></div>`;
  },
  message({ t, m }) { return `<div class="celebrate"><h3>${t}</h3><p>${m}</p><button class="btn go" data-a="close">Ok</button></div>`; },
  welcome(sum) {
    return `<div class="celebrate"><div class="big">🌤️</div><h3>Que bom te ver, ${esc(S.name)}!</h3>
      <p>Você ficou fora por ${fmtT(sum.away)}. Enquanto isso:</p><ul class="sum">${sum.lines.map(l => `<li>${l}</li>`).join('')}</ul>
      <button class="btn go" data-a="close">Vamos lá!</button></div>`;
  },
  conquistas() {
    return `<h3>🏆 Conquistas</h3>` + ACHIEVEMENTS.map(a => {
      const k = S.ach[a.id] || 0, th = achTh(a, k), v = S.stats[a.id] || 0, can = v >= th;
      return `<div class="card ach ${can ? 'can' : ''}"><span class="be">${a.e}</span><div class="grow1"><b>${a.n}</b> <span class="tag">${'⭐'.repeat(Math.min(k, 5))}${k > 5 ? '+' + (k - 5) : ''}</span><br>
        <small>${a.d}: ${fmtN(v)} de ${fmtN(th)}</small><div class="bar"><i style="width:${Math.min(100, (v / th) * 100)}%"></i></div></div>
        <button class="btn small ${can ? 'go' : ''}" data-a="claimAch" data-v="${a.id}" ${can ? '' : 'disabled'}>${rewardText(achReward(k))}</button></div>`;
    }).join('');
  },
  amigos() {
    const fl = Object.entries(S.friends).sort((a, b) => b[1].d.t - a[1].d.t).map(([id, f]) => `
      <div class="card friend"><span class="be">${esc(f.d.a || '🧑‍🌾')}</span><div class="grow1"><b>${esc(f.d.n)}</b> <span class="tag">Nível ${f.d.l}</span><br>
      <small>${esc(f.d.f)} · Vila nível ${villageLevelOf(f.d.b)}${f.d.tr ? ` · 🏆 ${f.d.tr}` : ''} · link de há ${fmtT(now() - f.d.t)}</small></div>
      <button class="btn small ${S.partner === id ? 'go' : ''}" data-a="setPartner" data-v="${esc(id)}" title="Meu par">${S.partner === id ? '💑' : '🤍'}</button><button class="btn small go" data-a="visit" data-v="${esc(id)}">Visitar</button><button class="btn small" data-a="removeFriend" data-v="${esc(id)}">🗑️</button></div>`).join('');
    return `<h3>👥 Amigos</h3>
      <div class="card"><b>Sua vila</b><br><small>Mande seu link para quem você ama 💛 Quem abrir vê sua vila de verdade, com os aldeões andando. Mande de novo sempre que quiser mostrar as novidades!</small>
      <div class="actions"><button class="btn go" data-a="shareLink">📤 Compartilhar link</button><button class="btn" data-a="copyCode">📋 Copiar código</button></div></div>
      <div class="card"><b>Recebeu um link?</b><br><small>Link de vila ou de presente: ${isStandalone() ? 'copie no WhatsApp/mensagens e toque em Colar link.' : 'cole aqui.'}</small>
      <div class="actions"><button class="btn go" data-a="pasteLink">📋 Colar link</button></div>
      <textarea id="friendCode" rows="2" placeholder="...ou cole aqui o link ou código"></textarea><button class="btn" data-a="addFriend">➕ Abrir</button></div>
      <p class="center"><small>Toque em 🤍 para escolher seu par do 💑 Projeto do Casal.</small></p>
      ${fl || '<div class="card muted">Nenhum amigo ainda.</div>'}`;
  },
  openInApp(L) {
    const ios = isIOS(), gift = L.kind === 'gift';
    return `<div class="celebrate"><div class="big">📲</div><h3>${gift ? 'Chegou um presente! 🎁' : 'Chegou o link de uma vila! 🏘️'}</h3>
      <p>${ios ? 'No iPhone, links sempre abrem no <b>Safari</b>, e o Safari guarda um jogo separado do app da tela inicial.' : 'Este link abriu no navegador, que guarda um jogo separado do app instalado.'} Para ${gift ? 'abrir o presente' : 'ver a vila'} no seu app:</p>
      <ol class="steps"><li>Toque em <b>📋 Copiar link</b></li><li>Abra o <b>Vale do Sossego</b> pelo ícone da tela inicial</li><li>Toque em <b>👥 Amigos → 📋 Colar link</b></li></ol>
      <div class="actions"><button class="btn go" data-a="copyPendingLink">📋 Copiar link</button><button class="btn" data-a="stayHere">Continuar aqui</button></div>
      <p><small>Não instalou o app? Toque em “Continuar aqui”.</small></p></div>`;
  },
  pastedLink(L) {
    return `<div class="celebrate"><div class="big">📋</div><h3>${L.kind === 'gift' ? 'Tem um presente copiado!' : 'Tem um link de vila copiado!'}</h3>
      <p>Você copiou um link do Vale do Sossego. Quer abrir aqui no app?</p>
      <div class="actions"><button class="btn go" data-a="usePasted">${L.kind === 'gift' ? '🎁 Abrir presente' : '🏘️ Ver a vila'}</button><button class="btn" data-a="close">Agora não</button></div></div>`;
  },
  addFriendPrompt(d) {
    return `<div class="celebrate"><div class="big">${esc(d.a || '🧑‍🌾')}</div><h3>${esc(d.n)} te mandou a vila!</h3>
      <p>${esc(d.f)} · Nível ${d.l} · Vila nível ${villageLevelOf(d.b)}</p>
      <div class="actions"><button class="btn go" data-a="acceptFriend">💛 Adicionar e visitar</button><button class="btn" data-a="close">Agora não</button></div></div>`;
  },
  perfil() {
    return `<h3>${esc(S.avatar)} ${esc(S.name)}</h3><div class="chips center">
      <span class="chip">Nível ${S.level}</span><span class="chip">Vila nível ${villageLevel()}</span><span class="chip">${S.pop} aldeões</span><span class="chip">Jogando há ${fmtT(now() - S.created)}</span></div>
      <ul class="sum"><li>🪵 ${fmtN(S.stats.madeira)} de madeira</li><li>🍖 ${fmtN(S.stats.comida)} de comida</li><li>⛏️ ${fmtN(S.stats.minerio)} de minério</li>
      <li>🔨 ${fmtN(S.stats.builds)} obras</li><li>📋 ${fmtN(S.stats.orders)} pedidos</li><li>🐕 ${fmtN(S.stats.pets)} carinhos no Caramelo</li><li>✨ Beleza da vila: ${beleza()}</li>
      <li>📜 ${fmtN(S.stats.quests || 0)} missões · 🎁 ${fmtN(S.stats.chests || 0)} baús · 🧭 ${fmtN(S.stats.expeditions || 0)} expedições</li>
      <li>🏆 ${S.trophies || 0} troféus · medalhas 🥉 ${S.medals[0]} 🥈 ${S.medals[1]} 🥇 ${S.medals[2]} · 🏺 ${S.relics.length}/${RELICS.length} relíquias</li>${S.cats.length ? `<li>🐱 Gatinhos: ${S.cats.map(c => esc(c.name)).join(', ')}</li>` : ''}
      <li>${SEASONS[seasonOf()].e} ${SEASONS[seasonOf()].n}: ${SEASONS[seasonOf()].d.join(' · ')}</li></ul>
      <button class="btn" data-a="open" data-v="config">⚙️ Editar nome e opções</button>`;
  },
  config() {
    return `<h3>⚙️ Opções</h3>
      <label>Seu nome<input id="cfgName" maxlength="20" value="${esc(S.name)}"></label>
      <label>Nome da vila<input id="cfgFarm" maxlength="28" value="${esc(S.farm)}"></label>
      <div class="avs">${AVATARS.map(a => `<button class="avb ${a === S.avatar ? 'sel' : ''}" data-a="pickAv" data-v="${a}">${a}</button>`).join('')}</div>
<b>🎨 Gráficos</b><div class="gfxs"><button class="gfxb ${GFX === 'hd' ? 'sel' : ''}" data-a="gfx" data-v="hd">🖼️ Detalhado<small>bonito e suave</small></button><button class="gfxb ${GFX === 'pixel' ? 'sel' : ''}" data-a="gfx" data-v="pixel">👾 Pixel art<small>estilo retrô</small></button></div>
      <label>💕 Data de namoro (dia/mês) — surpresa no dia!<input id="cfgAnniv" maxlength="5" placeholder="ex: 14/02" value="${esc(S.anniv || '')}"></label>
      <button class="btn go" data-a="saveSettings">Salvar</button>
      <hr><b>💾 Backup do progresso</b><br><small>O jogo salva sozinho neste aparelho. Para trocar de aparelho, ou por segurança, guarde um backup.${isIOS() ? '<br>📱 <b>iPhone:</b> o app da tela inicial e o Safari guardam jogos separados. Para levar o progresso de um para o outro: <b>Copiar backup</b> num e <b>Colar e restaurar</b> no outro.' : ''}</small>
      <div class="actions"><button class="btn" data-a="downloadSave">⬇️ Baixar backup</button><button class="btn" data-a="copySave">📋 Copiar backup</button></div>
      <textarea id="importBox" rows="2" placeholder="Cole um backup aqui para restaurar..."></textarea>
      <div class="actions"><button class="btn go" data-a="pasteSave">📋 Colar e restaurar</button><button class="btn" data-a="importSave">♻️ Restaurar o que colei</button>
      <label class="btn">📂 Abrir arquivo<input type="file" id="importFile" accept=".txt,.json,text/plain" hidden></label></div>
      ${configExtra()}
      <hr><button class="btn danger" data-a="reset">Começar do zero</button>
      <p class="center"><small>Vale do Sossego · feito com 💛 para jogar a dois</small></p>`;
  },
  start(old) {
    return `<div class="celebrate"><div class="big">🌻</div><h3>Bem-vindo(a) ao Vale do Sossego!</h3>
      <p>Funde sua vila, cuide dos aldeões e faça ela crescer no seu ritmo. Nada estraga e ninguém tem pressa.</p>
      <label>Seu nome<input id="stName" maxlength="20" placeholder="Como quer ser chamado(a)?" value="${esc(old?.name || '')}"></label>
      <label>Nome da vila<input id="stFarm" maxlength="28" placeholder="Vale do Sossego" value="${esc(old?.farm || '')}"></label>
      <div class="avs">${AVATARS.map((a, i) => `<button class="avb ${(old?.avatar ? a === old.avatar : i === 0) ? 'sel' : ''}" data-a="pickAv" data-v="${a}">${a}</button>`).join('')}</div>
      <b>🎨 Gráficos</b><div class="gfxs"><button class="gfxb ${GFX === 'hd' ? 'sel' : ''}" data-a="gfx" data-v="hd">🖼️ Detalhado<small>bonito e suave</small></button><button class="gfxb ${GFX === 'pixel' ? 'sel' : ''}" data-a="gfx" data-v="pixel">👾 Pixel art<small>estilo retrô</small></button></div>
      <button class="btn go" data-a="startGame">Fundar a vila 🌱</button>
      <p><small>Já tem uma vila em outro lugar (Safari, app, outro aparelho)? Lá, em ⚙️ Opções, toque em <b>Copiar backup</b>, e depois aqui:</small></p>
      <button class="btn" data-a="pasteSave">♻️ Colar backup da minha vila</button></div>`;
  },
};
let custOpen = false;
function custSection(b) {
  const T = tierOf(b.l), sw = (k, list, cur) => list.map((c, i) => `<button class="sw ${cur === i ? 'sel' : ''}" style="background:${c}" data-a="cust" data-k="${k}" data-v="${b.id}" data-i="${i}" title="Cor ${i + 1}"></button>`).join('');
  const looks = LOOK_N.slice(0, T + 1).map((n, i) => `<button class="btn small ${(b.vt ?? T) === i ? 'go' : ''}" data-a="cust" data-k="vt" data-v="${b.id}" data-i="${i === T ? -1 : i}">${n}</button>`).join('');
  if (!custOpen) return `<div class="actions center"><button class="btn" data-a="custToggle">🎨 Personalizar cores e visual</button></div>`;
  return `<div class="card cust"><div class="row"><b>🎨 Personalizar</b> <small>(grátis)</small><button class="btn small" data-a="custToggle">Fechar</button></div>
    <div class="custrow"><small>Telhado</small><div class="sws"><button class="sw def ${b.cr == null ? 'sel' : ''}" data-a="cust" data-k="cr" data-v="${b.id}" data-i="-1" title="Original">↺</button>${sw('cr', ROOF_OPTS, b.cr)}</div></div>
    <div class="custrow"><small>Paredes</small><div class="sws"><button class="sw def ${b.cw == null ? 'sel' : ''}" data-a="cust" data-k="cw" data-v="${b.id}" data-i="-1" title="Original">↺</button>${sw('cw', WALL_OPTS, b.cw)}</div></div>
    ${T > 0 ? `<div class="custrow"><small>Aparência</small><div class="actions">${looks}</div></div><small class="muted">Escolha um visual de nível mais baixo, se gostar mais. Os bônus continuam os do nível ${b.l}.</small>` : ''}
    <div class="actions"><button class="btn small ${b.fl ? 'go' : ''}" data-a="cust" data-k="fl" data-v="${b.id}">↔️ Virar para o outro lado</button><button class="btn small" data-a="cust" data-k="reset" data-v="${b.id}">↺ Voltar ao original</button></div></div>`;
}
const STATIC_MODALS = new Set(['config', 'start', 'amigos', 'presente', 'giftOpen', 'openInApp', 'pastedLink', 'pesca', 'bichos', 'aldeao', 'mg']);
Object.assign(MODALS, VMODALS);

function typeSection(b) {
  if (!b.l) return '';
  let h = '';
  if (b.t === 'centro') {
    const c = trainCost();
    h += `<div class="card"><b>👶 Treinar aldeão</b> <small>(${S.pop}/${popCap()} pessoas)</small>
      <div class="chips">${costChips(c)}<span class="chip">⏱️ ${fmtT(trainTime())}</span></div>
      ${S.trainQ.map(q => q.s > now() ? '<div class="qi wait">👶 na fila</div>' : `<div class="qi">👶 ${timer(q.s, q.e, 'thin')}</div>`).join('')}
      <div class="actions"><button class="btn go" data-a="train">Treinar</button>${S.trainQ.length ? `<button class="btn small" data-a="amp" data-k="train">⏳ ${S.boost.amp}</button>` : ''}
      <button class="btn" data-a="open" data-v="aldeoes">👥 Trabalhos</button></div></div>`;
  } else if (b.t === 'fazenda') {
    const used = W.vill.filter(v => v.farm === b.id).length;
    h += `<div class="card">🧺 ${used}/${farmSlots(b)} coletores trabalhando aqui. <button class="btn small go" data-a="job" data-k="comida" data-v="1">+ coletor</button></div>`;
  } else if (b.t === 'mercado') {
    h += `<div class="card"><b>⚖️ Trocas</b> <small>(lotes de 100 · pode comprar mais ${buyLeft()} hoje)</small>` + ['comida', 'madeira', 'pedra', 'ferro'].map(k => `
      <div class="row trow"><span>${RES[k].e} ${RES[k].n}</span><button class="btn small" data-a="trade" data-k="sell" data-v="${k}">Vender +${sellPrice(k)}🪙</button>
      <button class="btn small" data-a="trade" data-k="buy" data-v="${k}">Comprar −${buyPrice(k)}🪙</button></div>`).join('') + `</div>
      <div class="card"><b>🛒 Lojinha</b>
      <div class="row trow"><span>⏳ Ampulheta <small class="muted">(${shopLeft('amp')} hoje)</small></span><button class="btn small" data-a="buy" data-v="amp" ${shopLeft('amp') > 0 ? '' : 'disabled'}>${ampPrice()} 🪙</button></div>
      <div class="row trow"><span>🎉 Festa <small class="muted">(${shopLeft('festa')} hoje)</small></span><button class="btn small" data-a="buy" data-v="festa" ${shopLeft('festa') > 0 ? '' : 'disabled'}>${costChips(festaPrice())}</button></div></div>
      <div class="actions center"><button class="btn go" data-a="open" data-v="pedidos">📋 Ver pedidos</button></div>`;
  } else if (b.t === 'ferraria') {
    h += `<div class="card"><b>⚒️ Pesquisas</b>${S.research ? `<div class="row"><span>${TECHS[S.research.k].e} ${TECHS[S.research.k].n}</span>${timer(S.research.s, S.research.e)}<button class="btn small" data-a="amp" data-k="research">⏳</button></div>` : ''}</div>` +
      Object.keys(TECHS).map(k => {
        const T = TECHS[k], lv = techLv(k), lim = lv >= 2 * b.l;
        return `<div class="card jobrow"><span class="be">${T.e}</span><div class="grow1"><b>${T.n}</b> <span class="tag">Nível ${lv}</span><br><small>${T.d}</small>
          ${lim ? '<div><small class="muted">🔒 Melhore a Ferraria</small></div>' : `<div class="chips">${costChips(techCost(k))}<span class="chip">⏱️ ${fmtT(techTime(k))}</span></div>`}</div>
          <button class="btn small ${!S.research && !lim && has(techCost(k)) ? 'go' : ''}" data-a="research" data-v="${k}" ${lim || S.research ? 'disabled' : ''}>Pesquisar</button></div>`;
      }).join('');
  } else if (BUILDINGS[b.t].drop) {
    const k = BUILDINGS[b.t].drop;
    h += `<div class="card">📥 Aldeões entregam aqui: ${k.map(x => RES[x].e).join(' ')} <small>· quanto mais perto dos recursos, melhor!</small></div>`;
  }
  return h;
}

function openModal(name, arg) {
  modal = { name, arg, static: STATIC_MODALS.has(name) };
  renderModal(true);
}
function closeModal() {
  if (modal && modal.name === 'start') return;
  if (noSave && modal && modal.name === 'openInApp') { pendingLink = modal.arg; openModal('start', oldProfile()); return; }
  modal = null; selected = null;
  $('#modal').classList.remove('open');
  showPending();
}
let modalHTML = '', touchingModal = false;
document.addEventListener('pointerdown', e => { if (e.target.closest('#modalBox')) touchingModal = true; });
document.addEventListener('pointerup', () => setTimeout(() => (touchingModal = false), 80));
function renderModal(force) {
  if (!modal || (modal.static && !force)) return;
  if (!force && touchingModal) return;
  if (!force && document.activeElement && document.activeElement.closest && document.activeElement.closest('#modalBox') && document.activeElement.matches('input, textarea, select')) return; // não apaga o que está digitando
  const box = $('#modalBox'), st = box.scrollTop;
  const html = (modal.name !== 'start' ? '<button class="x" data-a="close">✕</button>' : '') + MODALS[modal.name](modal.arg);
  if (!modal) return;
  if (!force && html === modalHTML) return;
  modalHTML = html;
  box.innerHTML = html;
  box.scrollTop = st;
  $('#modal').classList.add('open');
  updateTimers();
  if (modal.name === 'config') {
    const f = $('#importFile');
    if (f) f.onchange = async () => { const t = await f.files[0]?.text(); if (t) importText(t); };
  }
}
function showPending() { if (modal || !pending.length || !W.own) return; const p = pending.shift(); openModal(p.name, p.arg); }

// ======================================================
// MODO DE POSICIONAR
// ======================================================
function startPlacing(t, moveId) {
  const D = BUILDINGS[t];
  if (!moveId) { const why = buildBlock(t); if (why) { toast(why, 'bad'); return; } }
  modal = null; $('#modal').classList.remove('open');
  const w = screenToWorld(cw / 2, ch / 2);
  ghost = { t, moveId, x: Math.floor(w.x / TS - D.w / 2 + 0.5), y: Math.floor(w.y / TS - D.h / 2 + 0.5) };
  if (moveId) { const b = bldById(moveId); ghost.x = b.x; ghost.y = b.y; }
  updGhost();
  $('#placebar').hidden = false; $('#bottom').hidden = true;
  $('#placeName').textContent = `${D.e} ${D.n}`;
}
const ghostDim = () => (ghost.node ? { w: 1, h: 1 } : BUILDINGS[ghost.t]);
function startMoveNode(i) {
  const n = S.nodes[i]; if (!n) return;
  modal = null; $('#modal').classList.remove('open'); selected = null;
  ghost = { t: n.t, node: n, x: n.x, y: n.y };
  updGhost();
  $('#placebar').hidden = false; $('#bottom').hidden = true;
  $('#placeName').textContent = `${NODE_MOVE[n.t].e} ${NODES[n.t].n}`;
}
function updGhost() {
  if (!ghost) return;
  const why = ghost.node ? nodeMoveBlock(ghost.node, ghost.x, ghost.y) : placeBlock(ghost.t, ghost.x, ghost.y, ghost.moveId);
  ghost.ok = !why;
  $('#placeHint').textContent = why || 'Arraste ou toque no mapa para posicionar';
  $('#placeOk').disabled = !!why;
}
function endPlacing() { ghost = null; $('#placebar').hidden = true; $('#bottom').hidden = false; }

// ======================================================
// AÇÕES
// ======================================================
let pickedAvatar = null;
const ACTIONS = {
  open: v => openModal(v), close: closeModal,
  place: v => startPlacing(v),
  placeOk: () => {
    if (!ghost) return;
    const ok = ghost.node ? moveNode(ghost.node, ghost.x, ghost.y) : ghost.moveId ? moveBld(bldById(ghost.moveId), ghost.x, ghost.y) : buildAt(ghost.t, ghost.x, ghost.y);
    if (!ok) return;
    assignBuilders();
    // decoração: continua colocando outra igual até tocar no ✕
    if (!ghost.node && !ghost.moveId && isDeco(ghost.t) && !buildBlock(ghost.t)) { updGhost(); $('#placeHint').textContent = '✅ Colocado! Arraste para pôr outro, ou toque em ✕ para terminar'; return; }
    endPlacing();
  },
  buildTab: v => openModal('build', v || null),
  removeDeco: v => { removeDeco(bldById(+v)); selected = null; closeModal(); },
  cust: (v, el) => { const b = bldById(+v); setCust(b, el.dataset.k, el.dataset.i != null ? +el.dataset.i : null); save(); if (modal && modal.name === 'bld') renderModal(true); },
  custToggle: () => { custOpen = !custOpen; renderModal(true); },
  placeCancel: endPlacing,
  move: v => startPlacing(bldById(+v).t, +v),
  moveNode: v => startMoveNode(+v),
  upgrade: v => { upgrade(bldById(+v)); assignBuilders(); },
  amp: (v, el) => useAmp(el.dataset.k, v),
  train: trainVillager,
  research: v => startResearch(v),
  job: (v, el) => setJob(el.dataset.k, +v),
  festa: useFesta,
  openCentro: () => { const c = centro(); if (c) { focusOn(c.x + 1.5, c.y + 1.5); openModal('bld', c.id); } },
  trade: (v, el) => trade(v, el.dataset.k),
  buy: v => buyBoost(v),
  deliver: v => deliver(+v), discard: v => discard(+v),
  expand: () => { expand(); },
  daily: claimDaily,
  eventGift: claimEventGift,
  claimQuest: () => claimQuest(),
  claimDM: v => claimDM(+v),
  claimChallenge: () => claimChallenge(),
  startExped: v => startExped(v),
  claimExped: () => { closeModal(); claimExped(); },
  claimLove,
  donate: (v, el) => donate(el.dataset.k, +v),
  setPartner: v => { setPartner(v); openModal('amigos'); },
  visitorAct: (v, el) => { visitorAct(el.dataset.k, v); const vv = W.visitors.find(x => x.id === +el.dataset.k); if (!vv || vv.done) closeModal(); },
  sendGift: async () => {
    const k = $('#gfRes').value, q = Math.floor(+$('#gfQty').value || 0), m = $('#gfMsg').value.trim();
    if (q <= 0) { toast('Escolha uma quantidade', 'bad'); return; }
    if (S.res[k] < q) { toast('Você não tem tudo isso', 'bad'); return; }
    if (!confirm(`Embrulhar ${fmtN(q)} ${RES[k].e}? Os recursos saem da sua vila agora.`)) return;
    const url = makeGift(k, q, m); if (!url) return;
    save(); closeModal();
    if (navigator.share) { try { await navigator.share({ title: 'Um presente pra você 🎁', text: `${S.name} te mandou um presente no Vale do Sossego! 💌`, url }); return; } catch (e) { if (e.name === 'AbortError') { copyText(url, 'Link do presente copiado! 🎁'); return; } } }
    copyText(url, 'Link do presente copiado! Mande para seu amor 🎁');
  },
  acceptGift: () => { const g = modal.arg; closeModal(); openGift(g); },
  claimAch,
  visit: v => { const f = S.friends[v]; if (!f) return; modal = null; $('#modal').classList.remove('open'); startVisit(v); },
  gift: () => { if (W.visitId) friendGift(W.visitId); renderVisitBar(); },
  backHome: endVisit,
  removeFriend: v => { if (confirm(`Remover ${S.friends[v]?.d.n} da lista de amigos?`)) { delete S.friends[v]; if (S.partner === v) S.partner = null; openModal('amigos'); } },
  addFriend: () => { const v = $('#friendCode')?.value || ''; if (parseLink(v)) { closeModal(); openLink(parseLink(v)); } else if (addFriend(parseCode(v))) openModal('amigos'); },
  pasteLink: async () => {
    const t = await readClip(); const L = parseLink(t);
    if (!L) { toast(t ? 'O que está copiado não é um link do Vale 😕' : 'Não consegui ler. Cole no campo abaixo 👇', 'bad'); $('#friendCode')?.focus(); return; }
    closeModal(); openLink(L);
  },
  pasteSave: async () => {
    let t = (await readClip() || $('#importBox')?.value || '').trim();
    if (!t || t.length < 40) t = (prompt('Cole aqui o backup da sua vila:') || '').trim();
    if (!t) return;
    if (noSave || confirm('Substituir o progresso atual por este backup?')) importText(t);
  },
  copyPendingLink: () => { if (modal && modal.arg) { copyText(modal.arg.url, 'Link copiado! Agora abra o app pela tela inicial 📲'); } },
  stayHere: () => {
    const L = modal.arg; modal = null; $('#modal').classList.remove('open');
    if (noSave) { pendingLink = L; openModal('start', oldProfile()); } else openLink(L);
  },
  usePasted: () => { const L = modal.arg; modal = null; $('#modal').classList.remove('open'); openLink(L); },
  acceptFriend: () => { const d = modal.arg; addFriend(d); modal = null; $('#modal').classList.remove('open'); startVisit(d.id); },
  shareLink: async () => {
    const url = myLink();
    if (navigator.share) { try { await navigator.share({ title: 'Vale do Sossego', text: `Venha ver a minha vila ${S.farm}! 🌻`, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    copyText(url, 'Link copiado! Mande para seu amor 💛');
  },
  copyCode: () => copyText(myCode(), 'Código copiado! 📋'),
  downloadSave: () => {
    const blob = new Blob([exportText()], { type: 'text/plain' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `vale-do-sossego-${dayStr()}.txt`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  copySave: () => copyText(exportText(), 'Backup copiado! Guarde em lugar seguro 💾'),
  importSave: () => { if (confirm('Substituir o progresso atual por este backup?')) importText($('#importBox')?.value); },
  reset: () => {
    if (!confirm('Tem certeza? Todo o progresso será apagado.')) return;
    if (!confirm('Última chance! Apagar mesmo? (Dica: baixe um backup antes)')) return;
    window.removeEventListener('pagehide', save); clearInterval(saveIv);
    localStorage.removeItem(SAVE_KEY); S = null; location.reload();
  },
  gfx: v => { setGfx(v); document.querySelectorAll('.gfxb').forEach(b => b.classList.toggle('sel', b.dataset.v === GFX)); toast(GFX === 'pixel' ? '👾 Modo pixel art!' : '🖼️ Modo detalhado'); },
  pickAv: (v, el) => { pickedAvatar = v; document.querySelectorAll('.avb').forEach(b => b.classList.toggle('sel', b === el)); },
  saveSettings: () => {
    S.name = ($('#cfgName').value.trim() || S.name).slice(0, 20);
    S.farm = ($('#cfgFarm').value.trim() || S.farm).slice(0, 28);
    if (pickedAvatar) S.avatar = pickedAvatar;
    const an = ($('#cfgAnniv')?.value || '').trim().match(/^(\d{1,2})\/(\d{1,2})$/);
    if (an && +an[1] >= 1 && +an[1] <= 31 && +an[2] >= 1 && +an[2] <= 12) S.anniv = `${+an[1]}/${+an[2]}`;
    else if (!($('#cfgAnniv')?.value || '').trim()) S.anniv = '';
    pickedAvatar = null; toast('Salvo! ✅', 'good'); closeModal();
  },
  startGame: () => {
    const old = oldProfile();
    const name = ($('#stName').value.trim() || 'Fazendeiro(a)').slice(0, 20);
    const farm = ($('#stFarm').value.trim() || 'Vale do Sossego').slice(0, 28);
    S = newState(name, farm, pickedAvatar || old?.avatar || AVATARS[0]);
    if (old && old.friends) for (const id in old.friends) { /* vilas antigas não são compatíveis */ }
    pickedAvatar = null;
    refreshOrders(); save();
    modal = null; $('#modal').classList.remove('open');
    setOwnWorld(); focusOn(C0 + 0.5, C0 + 1);
    noSave = false; save();
    toast('🌻 Toque nas construções e nos aldeões para interagir!', 'good');
    if (pendingLink) { const L = pendingLink; pendingLink = null; openLink(L); }
  },
  ...VACTIONS,
};
async function copyText(t, msg) {
  try { await navigator.clipboard.writeText(t); toast(msg || 'Copiado! 📋', 'good'); }
  catch (e) { prompt('Copie o texto abaixo:', t); }
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) { if (e.target.id === 'modal' && modal && modal.name !== 'start') closeModal(); return; }
  if (el.disabled) return;
  const fn = ACTIONS[el.dataset.a];
  if (!fn) return;
  const r = fn(el.dataset.v, el);
  const after = () => { if (S) { renderHUD(); renderModal(); showPending(); } };
  if (r && r.then) r.then(after); else after();
});

// ======================================================
// VISITAR AMIGOS
// ======================================================
let homeCam = null, visitStart = 0;
function startVisit(id) {
  const f = S.friends[id]; if (!f) return;
  homeCam = { ...cam }; selected = null; endPlacing(); visitStart = now();
  setFriendWorld(f.d); W.visitId = id;
  focusOn(C0 + 0.5, C0 + 1);
  document.body.classList.add('visiting');
  renderVisitBar();
}
function renderVisitBar() {
  if (!W.visitId) return;
  const f = S.friends[W.visitId], d = f.d, gifted = f.gift === dayStr();
  $('#visitbar').innerHTML = `<div><b>${esc(d.a || '🧑‍🌾')} ${esc(d.f)}</b><br><small>Vila de ${esc(d.n)} · Nível ${d.l} · Vila nível ${villageLevelOf(d.b)} (${villageTitle(villageLevelOf(d.b))})</small></div>
    <div class="row"><button class="btn small ${gifted ? '' : 'go'}" data-a="gift" ${gifted ? 'disabled' : ''}>${gifted ? '💛 Ajudou hoje' : '💛 Ajudar'}</button><button class="btn small" data-a="backHome">🏠 Voltar</button></div>`;
}
function endVisit() {
  W.visitId = null; document.body.classList.remove('visiting');
  setOwnWorld(); if (homeCam) Object.assign(cam, homeCam);
  // a vila continuou trabalhando enquanto você visitava
  if (visitStart) { completeTimers(); const got = applyOffline(now() - visitStart); visitStart = 0; if (Object.keys(got).length) toast(`Enquanto você visitava: ${rewardText(got)}`, 'good'); assignBuilders(); }
  renderHUD();
}
// ---------- links de vila e presente ----------
// No iPhone o link sempre abre no Safari (que tem outro save, separado do app da tela inicial).
// Então o Safari avisa e copia o link, e no app é só tocar em Amigos → Colar link.
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let pendingLink = null;
function parseLink(text) {
  text = String(text || '');
  const g = text.match(/presente=([A-Za-z0-9_-]+)/);
  if (g) return { kind: 'gift', code: g[1], url: location.href.split('#')[0] + '#presente=' + g[1] };
  const v = text.match(/vila=([A-Za-z0-9_-]+)/);
  if (v) return { kind: 'vila', code: v[1], url: location.href.split('#')[0] + '#vila=' + v[1] };
  return null;
}
async function readClip() {
  try { return navigator.clipboard && navigator.clipboard.readText ? await navigator.clipboard.readText() : ''; } catch (e) { return ''; }
}
// app aberto (ou voltando para a frente): o link copiado no Safari está na área de transferência
let clipAsked = '';
async function checkClipboardLink() {
  if (!isStandalone() || isIOS() || !S || noSave || W.visitId || modal || pending.length) return;
  // (no iPhone ler a área de transferência sem um toque não funciona: lá o caminho é o botão Colar link)
  let t = '';
  try { if (navigator.clipboard && navigator.clipboard.readText) t = await navigator.clipboard.readText(); } catch (e) { t = ''; }
  const L = parseLink(t); if (!L || L.code === clipAsked) return;
  clipAsked = L.code;
  if (L.kind === 'gift') { const g = parseGift(L.code); if (!g || g.f === S.id || S.gotGifts.includes(g.g)) return; }
  if (L.kind === 'vila') { const d = parseCode(L.code); if (!d || d.id === S.id || (S.friends[d.id] && S.friends[d.id].d.t >= d.t)) return; }
  openModal('pastedLink', L);
}
function takeHashLink() {
  const L = parseLink(location.hash);
  if (L) history.replaceState(null, '', location.pathname + location.search);
  return L;
}
function openLink(L) {
  if (!L) return;
  if (L.kind === 'gift') {
    const g = parseGift(L.code);
    if (!g) { toast('Link de presente inválido 😕', 'bad'); return; }
    if (g.f === S.id) { toast('Esse é um presente que você mandou 😄'); return; }
    if (S.gotGifts.includes(g.g)) { toast('Esse presente já foi aberto 🎁'); return; }
    pending.unshift({ name: 'giftOpen', arg: g });
    showPending(); return;
  }
  const d = parseCode(L.code);
  if (!d) { toast('Link de vila inválido 😕', 'bad'); return; }
  if (d.id === S.id) { toast('Esse é o link da sua própria vila 😄'); return; }
  pending.unshift({ name: 'addFriendPrompt', arg: d });
  showPending();
}

// ======================================================
// CÂMERA E CONTROLES
// ======================================================
const cv = $('#map'), ctx = cv.getContext('2d');
let dpr = 1, cw = 0, ch = 0;
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  cw = cv.clientWidth; ch = cv.clientHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
}
window.addEventListener('resize', resize);
// o mapa muda de tamanho quando o topo da tela cresce ou encolhe (sem a janela mudar):
// sem isto o desenho ficava esticado e o toque caía no lugar errado
if (window.ResizeObserver) new ResizeObserver(() => { if (cv.clientWidth !== cw || cv.clientHeight !== ch) resize(); }).observe(cv);
const screenToWorld = (sx, sy) => ({ x: cam.x + (sx - cw / 2) / cam.z, y: cam.y + (sy - ch / 2) / cam.z });
function clampCam() {
  cam.z = clamp(cam.z, ZMIN, ZMAX);
  cam.x = clamp(cam.x, 0, MAP * TS); cam.y = clamp(cam.y, 0, MAP * TS);
}
function focusOn(tx, ty) { cam.x = tx * TS; cam.y = ty * TS; clampCam(); }
function zoomAt(sx, sy, f) {
  const before = screenToWorld(sx, sy);
  cam.z = clamp(cam.z * f, ZMIN, ZMAX);
  const after = screenToWorld(sx, sy);
  cam.x += before.x - after.x; cam.y += before.y - after.y; clampCam();
}
const ptrs = new Map();
let drag = null, pinch = null;
function localXY(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId);
  const p = localXY(e); ptrs.set(e.pointerId, p);
  if (ptrs.size === 1) {
    let onGhost = false;
    if (ghost) {
      const w = screenToWorld(p.x, p.y), D = ghostDim();
      onGhost = w.x >= ghost.x * TS && w.x <= (ghost.x + D.w) * TS && w.y >= (ghost.y - (ghost.node ? 1.2 : 0)) * TS && w.y <= (ghost.y + D.h) * TS; // árvore: dá para pegar pela copa
    }
    drag = { sx: p.x, sy: p.y, cx: cam.x, cy: cam.y, moved: false, ghost: onGhost, tol: e.pointerType === 'mouse' ? 6 : 14 };
  } else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    drag = null;
  }
});
cv.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  const p = localXY(e); ptrs.set(e.pointerId, p);
  if (pinch && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const before = screenToWorld(pinch.mx, pinch.my);
    cam.z = clamp(pinch.z * d / pinch.d, ZMIN, ZMAX);
    const after = screenToWorld(mx, my);
    cam.x += before.x - after.x; cam.y += before.y - after.y; clampCam();
    pinch.mx = mx; pinch.my = my; pinch.z = cam.z; pinch.d = d;
  } else if (drag) {
    const dx = p.x - drag.sx, dy = p.y - drag.sy;
    if (Math.hypot(dx, dy) > drag.tol) drag.moved = true;
    if (!drag.moved) return;
    if (drag.ghost && ghost) {
      const w = screenToWorld(p.x, p.y), D = ghostDim();
      const nx = Math.floor(w.x / TS - D.w / 2 + 0.5), ny = Math.floor(w.y / TS - D.h / 2 + 0.5);
      if (nx !== ghost.x || ny !== ghost.y) { ghost.x = nx; ghost.y = ny; updGhost(); }
    } else { cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; clampCam(); }
  }
});
function ptrUp(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch = null;
  if (drag && !drag.moved && ptrs.size === 0) onTap(drag.sx, drag.sy);
  if (ptrs.size === 0) drag = null;
}
cv.addEventListener('pointerup', ptrUp);
cv.addEventListener('pointercancel', ptrUp);
cv.addEventListener('wheel', e => { e.preventDefault(); const p = localXY(e); zoomAt(p.x, p.y, e.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
const keys = new Set();
window.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea')) return;
  keys.add(e.key.toLowerCase());
  if (e.key === 'Escape') { if (ghost) endPlacing(); else closeModal(); }
  if (e.key === '+' || e.key === '=') zoomAt(cw / 2, ch / 2, 1.15);
  if (e.key === '-') zoomAt(cw / 2, ch / 2, 1 / 1.15);
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
function keyPan(dt) {
  const sp = 600 * dt / cam.z;
  if (keys.has('arrowleft') || keys.has('a')) cam.x -= sp;
  if (keys.has('arrowright') || keys.has('d')) cam.x += sp;
  if (keys.has('arrowup') || keys.has('w')) cam.y -= sp;
  if (keys.has('arrowdown') || keys.has('s')) cam.y += sp;
  if (keys.size) clampCam();
}

function onTap(sx, sy) {
  if (!S) return;
  const w = screenToWorld(sx, sy);
  if (!ghost && tapVidaFirst(w, sx, sy)) { renderHUD(); return; }
  if (ghost) {
    const D = ghostDim();
    ghost.x = Math.floor(w.x / TS - D.w / 2 + 0.5); ghost.y = Math.floor(w.y / TS - D.h / 2 + 0.5);
    updGhost(); return;
  }
  const h = hitTest(w.x, w.y);
  if (!h) { selected = null; if (modal && !modal.static) closeModal(); tapVidaEmpty(w, sx, sy); renderHUD(); return; }
  if (huntOn && W.own && h.kind !== 'vill' && h.kind !== 'pet') { toast('🗺️ Aqui tem coisa em cima. O tesouro fica enterrado no chão livre!'); return; }
  if (tapVidaHit(h)) { renderHUD(); return; }
  if (h.kind === 'visitor') { if (W.own) openModal('visitor', h.ref.id); return; }
  if (h.kind === 'chest') { openChest(h.ref); renderHUD(); return; }
  if (h.kind === 'cat') { toast(`🐱 ${h.ref.name} ${h.ref.nap ? 'está tirando uma soneca 💤' : 'ronrona feliz 💕'}`); addPart('heart', h.ref.x, h.ref.y - 0.4); return; }
  if (h.kind === 'dog') { if (W.own) { petDog(); renderHUD(); } else toast('🐕 Au au!'); return; }
  if (h.kind === 'vill') {
    const v = h.ref;
    toast(`${v.name} está ${v.site ? 'construindo 🔨' : v.job ? JOB_ACT[v.job] : 'passeando 🌼'}`);
    return;
  }
  if (h.kind === 'bld') {
    selected = h;
    if (W.own) openModal('bld', h.ref.id);
    else toast(`${BUILDINGS[h.ref.t].e} ${BUILDINGS[h.ref.t].n} · nível ${h.ref.l}`);
    return;
  }
  if (h.kind === 'node') {
    selected = null;
    const D = NODES[h.ref.t];
    if (W.own) openModal('node', S.nodes.indexOf(h.ref));
    else toast(`${RES[D.res].e} ${D.n}`);
  }
}

// ======================================================
// LOOP
// ======================================================
let lastT = performance.now(), slowAcc = 0, saveIv = 0;
function frame(ts) {
  if (cv.clientHeight !== ch || cv.clientWidth !== cw) resize();
  let dt = (ts - lastT) / 1000; lastT = ts;
  if (S && W.own && dt > 5) {
    completeTimers();
    const got = applyOffline(dt * 1000);
    if (Object.keys(got).length) toast(`Enquanto você estava fora: ${rewardText(got)}`, 'good');
    dt = 0.016;
  }
  dt = Math.min(dt, 0.1);
  keyPan(dt);
  if (S) {
    simStep(dt, ts / 1000);
    slowAcc += dt;
    if (slowAcc >= 0.5) { slowTick(slowAcc); slowAcc = 0; }
  }
  renderFrame(ctx, cw, ch, ts / 1000, dpr);
  requestAnimationFrame(frame);
}
function slowTick(dt) {
  if (W.own) {
    const done = completeTimers();
    if (done.length) assignBuilders();
    refreshOrders();
    if (!(modal && modal.name === 'start')) moodTick(dt);
    S.cf = (S.cf || 0) + (curralRate() / 60) * dt;
    if (S.cf >= 1) { const n = Math.floor(S.cf); S.cf -= n; addRes('comida', n); }
    vidaTick();
    S.hf = (S.hf || 0) + (honeyRate() / 60) * dt;
    if (S.hf >= 1) { const n = Math.floor(S.hf); S.hf -= n; addRes('ouro', n); }
    assignBuilders();
    for (const b of S.blds) if (b.t === 'coreto' && b.l > 0 && !b.up) b.l = Math.max(b.l, 1 + S.loveClaimed);
    renderHUD();
    renderModal();
    showPending();
  }
  updateTimers();
}

function welcomeLines(got, done) {
  const lines = [];
  for (const k in got) lines.push(`${RES[k].e} Os aldeões juntaram ${fmtN(got[k])} de ${RES[k].n.toLowerCase()}`);
  done.forEach(b => lines.push(`✅ ${BUILDINGS[b.t].e} ${BUILDINGS[b.t].n} ${b.l === 1 ? 'ficou pronto(a)' : 'chegou ao nível ' + b.l}`));
  if (S.exp && expReady()) lines.push(`🧭 A expedição para ${EXPEDS[S.exp.k].n} voltou! Toque no botão 🧭 para ver o tesouro`);
  if (challengeReady()) lines.push('🏆 Tem medalha do desafio da semana esperando por você');
  if (!lines.length) lines.push('🌤️ A vila descansou tranquila');
  return lines;
}

function init() {
  resize();
  const L = takeHashLink();
  S = load();
  // aberto pelo link no Safari do iPhone: o save do app instalado não está aqui
  const askApp = L && isIOS() && !isStandalone();
  if (!S) {
    noSave = true;
    // mundo de fundo bonito enquanto escolhe o nome
    S = newState(); setOwnWorld(); const tmp = S; S = tmp; focusOn(C0 + 0.5, C0 + 1);
    if (askApp) openModal('openInApp', L); else { pendingLink = L; openModal('start', oldProfile()); }
    S = tmp;
  } else {
    const away = now() - (S.lastSeen || now());
    const done = completeTimers();
    const got = away > 60000 ? applyOffline(away) : {};
    refreshOrders();
    setOwnWorld();
    assignBuilders();
    const c = centro(); focusOn(c.x + 1.5, c.y + 2);
    if (away > 3 * MIN) pending.unshift({ name: 'welcome', arg: { away, lines: welcomeLines(got, done) } });
    renderHUD();
    showPending();
    if (askApp) openModal('openInApp', L); else if (L) openLink(L);
    else setTimeout(checkClipboardLink, 800);
  }
  cam.z = cw < 600 ? 1.1 : 1.4;
  requestAnimationFrame(frame);
}

saveIv = setInterval(() => { if (S && !(modal && modal.name === 'start')) save(); }, 5000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && S && !(modal && modal.name === 'start')) save();
  if (document.visibilityState === 'visible') setTimeout(checkClipboardLink, 500);
});
window.addEventListener('pagehide', () => { if (S && !(modal && modal.name === 'start')) save(); });
window.addEventListener('hashchange', () => { if (S && !noSave) openLink(takeHashLink()); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
// ---------- atualização automática ----------
// Ao abrir ou voltar para o app, ele confere se tem versão nova no site. Se tiver, salva a vila e recarrega sozinho.
let updateReady = false, lastUpdCheck = 0, lastInput = 0;
document.addEventListener('pointerdown', () => { lastInput = Date.now(); }, true);
function tryApplyUpdate(idleOnly) {
  if (!updateReady || document.visibilityState !== 'visible') return;
  if (idleOnly && (modal || Date.now() - lastInput < 15000)) return; // no meio do jogo, só quando ficar paradinho
  if (noSave || ghost || W.visitId || (modal && ['start', 'openInApp', 'pastedLink', 'giftOpen', 'addFriendPrompt'].includes(modal.name))) return; // espera um momento tranquilo
  updateReady = false;
  if (S) save();
  try { sessionStorage.setItem('valeDoSossego.updated', '1'); } catch (e) { /* tanto faz */ }
  location.reload();
}
function checkForUpdate() {
  if (!navigator.serviceWorker || Date.now() - lastUpdCheck < 20000) return;
  lastUpdCheck = Date.now();
  navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // a versão nova assumiu: só recarrega se já existia uma versão antiga rodando
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) { updateReady = true; tryApplyUpdate(Date.now() - lastInput < 15000); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { checkForUpdate(); tryApplyUpdate(); } });
  window.addEventListener('focus', checkForUpdate);
  setInterval(() => { if (document.visibilityState === 'visible') checkForUpdate(); }, 30 * 60000);
  setInterval(() => tryApplyUpdate(true), 3000);
}
try { if (sessionStorage.getItem('valeDoSossego.updated')) { sessionStorage.removeItem('valeDoSossego.updated'); setTimeout(() => toast('✨ Vale atualizado para a versão nova!', 'good'), 1200); } } catch (e) { /* tanto faz */ }
init();
