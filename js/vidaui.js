// Vale do Sossego — telas da vida na vila (carregado antes do ui.js, que junta tudo)
'use strict';

const hearts = (n, max = 10) => '♥'.repeat(Math.min(n, max)) + '<span class="muted">' + '♡'.repeat(Math.max(0, Math.min(5, max) - Math.min(n, max))) + '</span>';
const vFace = v => (v >= 80 ? '😄' : v >= 60 ? '🙂' : v >= 40 ? '😐' : v >= 20 ? '🙁' : '😢');
function villagerJob(i) {
  const v = W.vill.find(x => x.i === i);
  if (isKid(i)) return 'brincando 🪀';
  if (!v) return 'em expedição 🧭';
  return v.site ? 'construindo 🔨' : v.job ? JOB_ACT[v.job] : 'passeando 🌼';
}
const petOpts = sel => `<option value="-1" ${sel < 0 ? 'selected' : ''}>Ninguém (passeia sozinho)</option>` + S.names.slice(0, S.pop).map((n, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>${esc(n)}</option>`).join('');

// ---------- pescaria (minijogo) ----------
const FS = { st: 'idle', raf: 0 };
function fishHTML() {
  const F = ensureFish(), lv = maxLvType('lago'), se = seasonOf(), ice = se === 'inverno';
  return `<h3>🎣 ${ice ? 'Pesca no gelo' : 'Pescaria'}</h3>
    <div class="fishscene ${ice ? 'ice' : ''}" id="fScene"><div class="ripple"></div><span class="bobber" id="fBob">🔴</span><span class="fcatch" id="fCatch"></span></div>
    <div class="meter" id="fMeter" hidden><div class="zone" id="fZone"></div><div class="mark" id="fMark"></div></div>
    <p class="center fmsg" id="fMsg">${ice ? 'Fizeram um buraquinho no gelo. ' : ''}Lance a linha e espere o peixe morder!</p>
    <div class="actions center"><button class="btn go bigbtn" id="fBtn" data-a="fishBtn">🎣 Lançar a linha</button></div>
    <p class="center"><small>🪱 Iscas: <b id="fBait">${F.bait}/${baitMax()}</b> · ${F.bait < baitMax() ? `nova isca em <span id="fNext">${fmtT(BAIT_MS - (now() - F.t))}</span>` : 'cheio'} · Lago nível ${lv} (+${lv * 8}% de chance de peixe raro)</small><br>
    <small class="muted">${isRaining() ? '🌧️ Com chuva os peixes grandes ficam mais atiçados! ' : ''}${nightAlpha() > 0.2 ? '🌙 À noite aparece o Peixe-lua... ' : ''}Peixes diferentes em cada estação. Veja no 📖 Álbum.</small></p>`;
}
function fishSet(msg, btn) { const m = $('#fMsg'), b = $('#fBtn'); if (m && msg != null) m.innerHTML = msg; if (b && btn != null) b.textContent = btn; }
function fishLoop() {
  cancelAnimationFrame(FS.raf);
  if (!modal || modal.name !== 'pesca') { FS.st = 'idle'; return; }
  const t = now(), bob = $('#fBob');
  if (FS.st === 'wait') {
    if (bob) bob.style.transform = `translateY(${Math.sin(t / 300) * 3}px)`;
    if (t >= FS.until) { FS.st = 'bite'; FS.until = t + FS.biteMs; fishSet('❗ <b>Fisgou!</b> Toque em PUXAR, rápido!', '💪 PUXAR!'); sfx('bite'); if (navigator.vibrate) navigator.vibrate(60); }
  } else if (FS.st === 'bite') {
    if (bob) bob.style.transform = `translateY(${6 + Math.sin(t / 40) * 4}px)`;
    if (t >= FS.until) { FS.st = 'idle'; fishSet('Ah, o peixe soltou a isca e fugiu... 🐟💨 Tente de novo!', '🎣 Lançar a linha'); sfx('miss'); if (bob) bob.style.transform = ''; }
  } else if (FS.st === 'reel') {
    const p = fishPos(), mk = $('#fMark'); if (mk) mk.style.left = `calc(${p * 100}% - 3px)`;
    if (bob) bob.style.transform = `translate(${Math.sin(t / 90) * 6}px, ${4 + Math.cos(t / 70) * 3}px)`;
  }
  FS.raf = requestAnimationFrame(fishLoop);
}
const fishPos = () => (Math.sin((now() - FS.t0) / 1000 * FS.speed) + 1) / 2;
function fishPlaceZone() {
  const z = $('#fZone'); FS.za = Math.random() * (1 - FS.zw); if (z) { z.style.left = FS.za * 100 + '%'; z.style.width = FS.zw * 100 + '%'; }
}
function fishBtn() {
  const F = ensureFish();
  if (FS.st === 'idle' || FS.st === 'done') {
    if (F.bait < 1) { fishSet('Acabaram as iscas 🪱. Chega uma nova a cada 10 minutos.', null); return; }
    F.bait--; if (F.bait === baitMax() - 1) F.t = now();
    FS.st = 'wait'; FS.until = now() + 1200 + Math.random() * 3300; FS.early = 0; FS.biteMs = 1300 + maxLvType('lago') * 150;
    $('#fMeter').hidden = true; $('#fCatch').textContent = ''; $('#fScene').classList.remove('caught');
    fishSet('Esperando beliscar... 🤫', '⏳ Esperando...'); sfx('splash');
    const b = $('#fBait'); if (b) b.textContent = `${F.bait}/${baitMax()}`;
    fishLoop(); return;
  }
  if (FS.st === 'wait') {
    FS.early++; FS.until += 900;
    fishSet(FS.early > 2 ? 'Assim você espanta os peixes! 😅 Espere ele morder.' : 'Calma! Ainda não mordeu... 😅', null); return;
  }
  if (FS.st === 'bite') {
    FS.c = rollFish(); const f = FISH.find(x => x.id === FS.c.id);
    FS.st = 'reel'; FS.need = f.df; FS.hits = 0; FS.miss = 0; FS.t0 = now();
    FS.zw = [0, 0.34, 0.26, 0.18, 0.13][f.r]; FS.speed = 2.4 + f.r * 0.7;
    $('#fMeter').hidden = false; fishPlaceZone();
    fishSet(`Ele está puxando! Toque quando a marquinha estiver no <b class="good">verde</b> ${FS.need > 1 ? `(${FS.need} vezes)` : ''}`, '💪 PUXAR!');
    return;
  }
  if (FS.st === 'reel') {
    const p = FS.pos != null ? FS.pos : fishPos(); FS.pos = null;
    if (p >= FS.za - 0.02 && p <= FS.za + FS.zw + 0.02) {
      FS.hits++; sfx('reel'); if (navigator.vibrate) navigator.vibrate(25);
      if (FS.hits >= FS.need) return fishDone();
      fishPlaceZone(); FS.speed *= 1.12;
      fishSet(`Boa! Mais ${FS.need - FS.hits}... 💪`, null);
    } else {
      FS.miss++; sfx('miss');
      if (FS.miss >= 2) { FS.st = 'idle'; $('#fMeter').hidden = true; fishSet('A linha afrouxou e o peixe escapou... 😢 Na próxima você pega!', '🎣 Lançar a linha'); return; }
      fishSet('Quase! Cuidado, mais um erro e ele escapa 😬', null);
    }
  }
}
function fishDone() {
  const c = FS.c, f = FISH.find(x => x.id === c.id), res = keepFish(c);
  FS.st = 'done'; $('#fMeter').hidden = true; $('#fScene').classList.add('caught'); $('#fCatch').textContent = f.e;
  sfx(f.r >= 3 ? 'win' : 'pop'); if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
  const stars = '⭐'.repeat(f.r);
  let m = `<b>${f.e} ${f.n}</b> · ${c.size} cm · ${stars} ${RARE_N[f.r]}`;
  if (f.lixo) m = `🥾 Pescou uma bota velha... ${res.first ? 'mas é figurinha nova no álbum! 😂' : 'pelo menos limpou o lago 😂'}`;
  else if (f.solta) m += '<br>💚 Você soltou ela de volta na água. A vila ficou feliz!';
  else if (f.garrafa) m += `<br>📜 Dentro tinha um bilhete: ${res.msg}`;
  if (res.best && !f.lixo && !res.first) m += '<br>🏅 <b>Novo recorde de tamanho!</b>';
  if (res.first) m += '<br>📖 <b>Figurinha nova no álbum!</b>';
  if (Object.keys(res.r).length) m += `<br><small>+${rewardText(res.r)}</small>`;
  fishSet(m, '🎣 Pescar de novo');
  renderHUD();
}

// ---------- telas ----------
const VMODALS = {
  pesca() { cancelAnimationFrame(FS.raf); FS.st = 'idle'; return fishHTML(); },
  bichos() {
    const cap = petCap();
    const mine = S.pets.map(p => {
      const P = PET_KINDS[p.k], ready = petLoveReady(p);
      return `<div class="card petrow"><span class="be" style="color:${p.c}">${P.e}</span><div class="grow1">
        <input class="petname" data-id="${p.id}" maxlength="16" value="${esc(p.n)}" aria-label="Nome do bichinho">
        <div><small>${P.n} · carinho ${hearts(Math.ceil((p.love || 0) / 2), 5)}</small></div>
        <label class="mini">Segue: <select class="petfav" data-id="${p.id}">${petOpts(p.fav)}</select></label></div>
        <div class="col"><button class="btn small ${ready ? 'go' : ''}" data-a="petLove" data-v="${p.id}">${ready ? '💕 Carinho' : '💤 ' + fmtT(PET_LOVE_MS - (now() - p.last))}</button>
        <button class="btn small" data-a="petFind" data-v="${p.id}">🔎 Achar</button></div></div>`;
    }).join('');
    const cats = S.cats.map((c, i) => `<div class="card petrow"><span class="be">🐱</span><div class="grow1"><input class="catname" data-i="${i}" maxlength="16" value="${esc(c.name)}" aria-label="Nome do gatinho"><div><small>Gatinho que apareceu perdido e ficou</small></div></div></div>`).join('');
    const shop = Object.keys(PET_KINDS).map(k => {
      const P = PET_KINDS[k], lock = S.level < P.lv;
      return `<div class="card jobrow ${lock ? 'locked' : ''}"><span class="be">${P.e}</span><div class="grow1"><b>${P.n}</b><br>${lock ? `<small>🔒 nível ${P.lv}</small>` : `<div class="chips">${costChips(P.cost)}</div>`}</div>
        <button class="btn small ${!lock && has(P.cost) && S.pets.length < cap ? 'go' : ''}" data-a="adopt" data-v="${k}" ${lock ? 'disabled' : ''}>Adotar</button></div>`;
    }).join('');
    return `<h3>🐾 Bichinhos</h3>
      <p class="center"><small>Eles passeiam pela vila, seguem o aldeão favorito e deixam todo mundo mais feliz. Faça carinho de hora em hora 💕</small></p>
      <div class="card petrow"><span class="be">🐕</span><div class="grow1"><b>Caramelo</b><div><small>O cachorro da vila · ${petReady() ? 'quer carinho!' : 'feliz da vida'}</small></div></div>
        <button class="btn small ${petReady() ? 'go' : ''}" data-a="petDogBtn" ${petReady() ? '' : 'disabled'}>💛 Carinho</button></div>
      ${mine}${cats}
      <h4>🏡 Adotar <small class="muted">(${S.pets.length}/${cap} · cabe mais um a cada 3 níveis)</small></h4>${shop}`;
  },
  aldeao(i) {
    if (i >= S.pop) { setTimeout(closeModal); return ''; }
    const P = vp(i), m = vMood(i), L = LIKES[P.lk], D = LIKES[P.dk], kid = isKid(i);
    const spouse = P.sp >= 0 ? S.names[P.sp] : null, pets = S.pets.filter(p => p.fav === i);
    let h = `<h3>${vFace(m)} ${esc(S.names[i])}</h3>
      <p class="center"><small>${kid ? '👶 Criança' : esc(P.tr)} · ${villagerJob(i)}</small></p>
      <div class="card"><div class="row"><span>Humor</span><b>${m}%</b></div><div class="bar"><i style="width:${m}%"></i></div>
        <div class="row"><span>Amizade com você</span><span class="love">${hearts(P.h, 10)}</span></div>
        <small>${L.e} Gosta de <b>${L.n}</b> ${L.ok() ? '✅ tem na vila' : '· ainda não tem'}<br>${D.e} Não gosta de <b>${D.n}</b> ${D.ok() ? '😕 está acontecendo agora' : '· tudo tranquilo'}</small></div>
      <div class="card"><small>${spouse ? `💍 Casado(a) com <b>${esc(spouse)}</b>${P.kids ? ` · 👶 ${P.kids} filho(s)` : ''}` : kid ? `Cresce em ${fmtT(P.kid - now())} e aí já pode trabalhar` : '💛 Solteiro(a). Com 2♥ ou mais de amizade pode se apaixonar!'}
        ${pets.length ? `<br>🐾 Melhor amigo de: ${pets.map(p => PET_KINDS[p.k].e + ' ' + esc(p.n)).join(', ')}` : ''}</small></div>`;
    const o = S.vreq;
    if (o && o.i === i) {
      const ok = reqReady(o);
      h += `<div class="card req"><b>💬 Pedido</b><div class="letter">“${esc(reqText(o))}”</div><small>Desiste em ${fmtT(o.e - now())} · atender dá amizade, XP, 🪙 e alegria na vila</small>
        <div class="actions">${REQS.find(x => x.k === o.k).deco && !ok ? `<button class="btn" data-a="place" data-v="${o.x}">🔨 Colocar ${BUILDINGS[o.x].e}</button>` : ''}<button class="btn ${ok ? 'go' : ''}" data-a="doReq" ${ok ? '' : 'disabled'}>${ok ? '💗 Atender' : 'Ainda falta'}</button></div></div>`;
    }
    if (S.wed && (S.wed.a === i || S.wed.b === i)) h += wedCard();
    h += `<div class="card"><label class="mini">Mudar o nome <input id="vName" maxlength="16" value="${esc(S.names[i])}"></label><div class="actions"><button class="btn small" data-a="renameVill" data-v="${i}">Salvar nome</button>
      ${W.vill.find(v => v.i === i) ? `<button class="btn small" data-a="findVill" data-v="${i}">🔎 Achar na vila</button>` : ''}</div></div>`;
    return h;
  },
  album(page) {
    page = page || 'f';
    const pg = ALBUM_PAGES.find(p => p.id === page), items = pg.items(), n = albumCount(page), got = (S.albumGot || {})[page];
    const tabs = `<div class="tabs wrap">${ALBUM_PAGES.map(p => `<button class="tabb ${p.id === page ? 'sel' : ''}" data-a="albumTab" data-v="${p.id}">${p.e} ${p.n}${albumDone(p.id) && !(S.albumGot || {})[p.id] ? ' 🎁' : ''}</button>`).join('')}</div>`;
    const cards = items.map(it => {
      const A = S.album && S.album[page] && S.album[page][it.id];
      return A ? `<div class="stk"><span class="de">${it.e}</span><b>${esc(it.n)}</b><small>${page === 'f' && A.best ? `recorde ${A.best} cm · ` : ''}×${A.n}</small></div>`
        : `<div class="stk off"><span class="de">❓</span><b>???</b><small>${esc(it.x)}</small></div>`;
    }).join('');
    return `<h3>📖 Álbum de figurinhas</h3>${tabs}
      <div class="card"><div class="row"><b>${pg.e} ${pg.n}</b><span>${n}/${items.length}</span></div><div class="bar"><i style="width:${n / items.length * 100}%"></i></div>
      <small>Completar a página dá: <b>${rewardText(pg.r)}</b></small>${albumDone(page) ? `<div class="actions"><button class="btn ${got ? '' : 'go'}" data-a="claimAlbum" data-v="${page}" ${got ? 'disabled' : ''}>${got ? '✅ Prêmio pego' : '🎁 Pegar prêmio'}</button></div>` : ''}</div>
      <div class="stks">${cards}</div>`;
  },
  tesouro() {
    const h = ensureHunt();
    if (h.found) return `<h3>🗺️ Caça ao tesouro</h3><div class="card center"><div class="big">💰</div><p>Você já achou o tesouro de hoje!${h.tries ? ` Foram ${h.tries} buraco(s).` : ''}</p><small>Amanhã aparece um mapa novo 😉</small></div>`;
    return `<h3>🗺️ Caça ao tesouro</h3>
      <div class="card parchment"><div class="big">🗺️</div><div class="letter">“${huntHint()}”</div>
      <small>Toque no chão para cavar. Eu vou dizendo se está <b>quente 🔥</b> ou <b>frio ❄️</b>. Achar em até 3 buracos dá prêmio em dobro!</small>
      ${h.tries ? `<p><small>Buracos de hoje: ${h.tries}</small></p>` : ''}
      <div class="actions center"><button class="btn go" data-a="huntStart">🔎 Começar a procurar</button></div></div>`;
  },
  clima() {
    const w = weatherNow(), W2 = WEATHERS[w.k], se = SEASONS[seasonOf()], slot = Math.floor(now() / W_SLOT);
    const next = [1, 2, 3, 4].map(i => { const k = weatherAt((slot + i) * W_SLOT + 1000), d = new Date((slot + i) * W_SLOT); return `<div class="fc"><small>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</small><span>${WEATHERS[k].e}</span><small>${WEATHERS[k].n}</small></div>`; }).join('');
    return `<h3>${W2.e} ${W2.n}</h3>
      <div class="card center"><p>${W2.d}</p>${w.rainbow ? '<p>🌈 <b>Saiu um arco-íris!</b> Todo mundo está sorrindo.</p>' : ''}<small>O clima é o mesmo para todo mundo: seu par vê a mesma chuva que você 💕</small></div>
      <div class="card"><b>🔮 Previsão</b><div class="fcs">${next}</div></div>
      <div class="card"><b>${se.e} Estação: ${se.n}</b><br><small>${se.d.join('<br>')}</small></div>
      <div class="card"><small>🌠 À noite passam estrelas cadentes: toque nelas para fazer um pedido (até ${STAR_MAX} presentes por noite).${fireworksOn() ? '<br>🎆 Hoje à noite tem fogos!' : ''}</small></div>`;
  },
  recado({ from, a, m, t }) {
    return `<div class="celebrate"><div class="big">💌</div><h3>Recadinho de ${esc(from)}</h3><div class="letter big2">“${esc(m)}”</div><p><small>${esc(a || '')} · ${new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></p>
      <div class="actions center"><button class="btn go" data-a="replyNote">💌 Responder</button><button class="btn" data-a="close">Fechar</button></div></div>`;
  },
};
function wedCard() {
  const w = S.wed;
  return `<div class="card wed"><b>💍 ${esc(S.names[w.a])} e ${esc(S.names[w.b])} estão apaixonados!</b><br><small>Que tal fazer o casamento? A vila ganha 10 minutos de festa (todos 2× mais rápidos)${built('capela').length ? ' e na capela fica ainda mais bonito (+XP)' : ''}.</small>
    <div class="chips">${costChips(WED_COST())}</div><div class="actions"><button class="btn go" data-a="wedding">💒 Fazer o casamento</button><button class="btn small" data-a="noWedding">Agora não</button></div></div>`;
}
// pedaços que entram nas telas que já existiam
function aldeoesExtra() {
  const rows = [...Array(S.pop).keys()].map(i => {
    const P = vp(i), badges = (S.vreq && S.vreq.i === i ? '💬' : '') + (S.wed && (S.wed.a === i || S.wed.b === i) ? '💍' : '') + (P.sp >= 0 ? '💑' : '') + (isKid(i) ? '👶' : '');
    return `<button class="vrow" data-a="openVill" data-v="${i}"><span>${vFace(vMood(i))}</span><b>${esc(S.names[i])}</b><small>${LIKES[P.lk].e} ${badges}</small></button>`;
  }).join('');
  return `${S.wed ? wedCard() : ''}<div class="card"><b>🧑‍🤝‍🧑 Moradores</b> <small class="muted">toque para ver o jeitinho de cada um</small><div class="vrows">${rows}</div></div>
    <div class="actions center"><button class="btn" data-a="open" data-v="bichos">🐾 Bichinhos (${S.pets.length + S.cats.length + 1})</button></div>`;
}
function bldExtra(b) {
  if (b.t === 'lago' && b.l > 0) { const F = ensureFish(); return `<div class="card row"><span class="be">🎣</span><div class="grow1"><b>Pescaria</b><br><small>🪱 ${F.bait}/${baitMax()} iscas · peixes diferentes em cada estação</small></div><button class="btn go" data-a="open" data-v="pesca">🎣 Pescar</button></div>`; }
  if (isFruitTree(b.t)) { const ripe = fruitRipe(b); return `<div class="card row"><span class="be">🧺</span><div class="grow1"><b>Frutas</b><br><small>${ripe ? 'Maduras! Toque na árvore para colher' : `Amadurecem em ${fmtT(b.fr - now())}`}</small></div>${ripe ? `<button class="btn go" data-a="harvest" data-v="${b.id}">🧺 Colher</button>` : ''}</div>`; }
  return '';
}
function casalExtra() {
  const p = partner(), note = S.note, got = p && p.d.m;
  const mine = (S.dates || []).map((x, i) => `<div class="row trow"><span>${x.e} <b>${esc(x.n)}</b> · ${x.d}${x.y ? '/' + x.y : ''}</span><button class="btn small" data-a="delDate" data-v="${i}">🗑️</button></div>`).join('');
  const theirs = p && p.d.ds ? cleanDates(p.d.ds).map(x => `<div class="row trow"><span>${x.e} ${esc(x.n)} · ${x.d}${x.y ? '/' + x.y : ''}</span><small class="muted">de ${esc(p.d.n)}</small></div>`).join('') : '';
  return `<div class="card"><b>💌 Recadinho${p ? ` para ${esc(p.d.n)}` : ''}</b><br><small>Fica pendurado na sua vila. Quando ${p ? esc(p.d.n) : 'seu par'} abrir o seu link, aparece na tela dele(a).</small>
      <textarea id="noteBox" rows="2" maxlength="140" placeholder="Escreva algo fofo... 💕">${esc(note ? note.m : '')}</textarea>
      <div class="actions"><button class="btn go" data-a="saveNote">💌 Guardar recado</button>${note ? '<button class="btn" data-a="shareLink">📤 Mandar minha vila</button>' : ''}</div>
      ${got && got.m ? `<div class="letter">“${esc(got.m)}”<br><small>— ${esc(p.d.n)}</small></div>` : ''}</div>
    <div class="card"><b>📅 Datas especiais</b><br><small>No dia a vila faz festa, solta fogos à noite e dá um presente. As datas do seu par também contam!</small>
      ${mine}${theirs}
      <div class="daterow"><input id="dtName" maxlength="30" placeholder="Ex.: Primeiro encontro"><input id="dtDay" maxlength="5" placeholder="dia/mês" inputmode="numeric"><input id="dtYear" maxlength="4" placeholder="ano" inputmode="numeric">
      <select id="dtEmoji">${DATE_EMOJIS.map(e => `<option>${e}</option>`).join('')}</select></div>
      <div class="actions"><button class="btn" data-a="addDate">➕ Adicionar data</button></div></div>`;
}
function configExtra() {
  const sl = (k, n) => `<label class="slider">${n}<input type="range" min="0" max="100" value="${Math.round(SND[k] * 100)}" data-snd="${k}"></label>`;
  const nt = 'Notification' in window, on = notifyOn();
  return `<hr><b>🔊 Som</b>${sl('mus', '🎵 Música')}${sl('amb', '🐦 Sons da natureza')}${sl('sfx', '✨ Efeitos')}
    <hr><b>🔔 Avisos</b><br><small>${nt ? 'Avisa quando uma obra, pesquisa ou expedição termina enquanto o app está aberto em segundo plano.' : 'Este navegador não mostra avisos.'}${isIOS() ? ' No iPhone só funciona com o app instalado na tela inicial.' : ''}</small>
    ${nt ? `<div class="actions"><button class="btn ${on ? 'go' : ''}" data-a="toggleNotify">${on ? '🔔 Avisos ligados' : '🔕 Ligar avisos'}</button></div>` : ''}`;
}
function vidaHUD() {
  const hb = $('#huntBtn');
  if (hb) { hb.hidden = !W.own || noSave; const pz = typeof mgPrizesLeft === 'function' && S ? mgPrizesLeft() + (huntAvail() && !ensureHunt().found ? 1 : 0) : 0; hb.classList.toggle('ready', pz > 0); const sp = hb.querySelector('span'); if (sp) sp.textContent = pz ? `Jogos · ${pz}🎁` : 'Jogos'; }
  const hbar = $('#huntBar'); if (hbar) hbar.hidden = !huntOn || !W.own;
  showUndo();
}

// ---------- ações ----------
const VACTIONS = {
  fishBtn: () => { fishBtn(); return 'keep'; },
  adopt: v => { adoptPet(v); renderModal(true); },
  petLove: v => { const p = S.pets.find(x => x.id === v); if (p) lovePet(p, W.pets.find(e => e.p === p)); renderModal(true); },
  petDogBtn: () => { petDog(); renderModal(true); },
  petFind: v => { const e = W.pets.find(x => x.p.id === v); if (e) { closeModal(); focusOn(e.x, e.y); burst('sparkle', e.x, e.y - 0.5, 8); } },
  doReq: () => { const i = S.vreq && S.vreq.i; doRequest(); if (i != null) openModal('aldeao', i); },
  wedding: () => { doWedding(); },
  noWedding: () => { cancelWedding(); renderModal(true); },
  renameVill: v => { const n = ($('#vName')?.value || '').trim().slice(0, 16); if (!n) return; S.names[+v] = n; const vv = W.vill.find(x => x.i === +v); if (vv) vv.name = n; toast('Nome trocado! ✅', 'good'); renderModal(true); },
  findVill: v => { const vv = W.vill.find(x => x.i === +v); if (vv) { closeModal(); focusOn(vv.x, vv.y); burst('sparkle', vv.x, vv.y - 0.8, 8); } },
  albumTab: v => openModal('album', v),
  openVill: v => openModal('aldeao', +v),
  claimAlbum: v => { claimAlbum(v); renderModal(true); },
  huntStart: () => { huntOn = true; closeModal(); toast('🗺️ Toque no chão para cavar. Vou dizendo se está quente ou frio!'); vidaHUD(); },
  huntStop: () => { huntOn = false; vidaHUD(); },
  harvest: v => { const b = bldById(+v); if (b && harvestFruit(b)) closeModal(); },
  saveNote: () => { saveNote($('#noteBox')?.value); renderModal(true); },
  replyNote: () => { closeModal(); openModal('casal'); setTimeout(() => $('#noteBox')?.focus(), 200); },
  addDate: () => {
    const n = ($('#dtName')?.value || '').trim(), d = ($('#dtDay')?.value || '').trim().match(/^(\d{1,2})\/(\d{1,2})$/), y = +($('#dtYear')?.value || 0), e = $('#dtEmoji')?.value;
    if (!n) { toast('Dê um nome para a data', 'bad'); return; }
    if (!d || +d[1] < 1 || +d[1] > 31 || +d[2] < 1 || +d[2] > 12) { toast('Use o formato dia/mês, ex.: 14/02', 'bad'); return; }
    S.dates = cleanDates([...(S.dates || []), { n, d: `${+d[1]}/${+d[2]}`, y, e }]);
    toast(`📅 ${n} guardado! No dia vai ter festa 🎉`, 'good'); renderModal(true);
  },
  delDate: v => { S.dates.splice(+v, 1); renderModal(true); },
  toggleNotify: async () => {
    if (notifyOn()) { setNotify(false); toast('🔕 Avisos desligados'); renderModal(true); return; }
    try { const r = await Notification.requestPermission(); if (r === 'granted') { setNotify(true); toast('🔔 Pronto! Eu aviso quando as coisas ficarem prontas', 'good'); } else toast('O aparelho não deixou mostrar avisos 😕', 'bad'); } catch (e) { toast('Não deu para ligar os avisos', 'bad'); }
    renderModal(true);
  },
  photo: () => takePhoto(),
  undo: () => { undoLast(); renderHUD(); },
  zoom: v => { zoomAt(cw / 2, ch / 2, v === 'in' ? 1.3 : 1 / 1.3); },
};
// nomes e seleções dos bichinhos (sem redesenhar a tela enquanto digita)
document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches('.petname')) { const p = S.pets.find(x => x.id === el.dataset.id); if (p && el.value.trim()) { p.n = el.value.trim().slice(0, 16); save(); toast('Nome trocado! 🐾', 'good'); } }
  else if (el.matches('.catname')) { const c = S.cats[+el.dataset.i]; if (c && el.value.trim()) { c.name = el.value.trim().slice(0, 16); const k = W.cats[+el.dataset.i]; if (k) k.name = c.name; save(); toast('Nome trocado! 🐱', 'good'); } }
  else if (el.matches('.petfav')) { const p = S.pets.find(x => x.id === el.dataset.id); if (p) { p.fav = +el.value; save(); toast(p.fav >= 0 ? `${PET_KINDS[p.k].e} ${p.n} agora segue ${S.names[p.fav]} 💕` : `${p.n} vai passear sozinho(a)`, 'good'); } }
  else if (el.matches('[data-snd]')) { SND[el.dataset.snd] = (+el.value) / 100; saveSnd(); }
});
document.addEventListener('input', e => { const el = e.target; if (el.matches('[data-snd]')) { SND[el.dataset.snd] = (+el.value) / 100; applySnd(); } });

// ---------- desfazer ----------
let undoHide = 0;
function showUndo() {
  const b = $('#undoBtn'); if (!b) return;
  const show = undoStack.length > 0 && now() - undoT < 30000 && W.own && !ghost;
  b.hidden = !show;
  clearTimeout(undoHide); if (show) undoHide = setTimeout(showUndo, 30500 - (now() - undoT));
}

// ---------- foto da vila ----------
async function takePhoto() {
  if (!S) return;
  closeModal();
  photoMode = true;
  try { renderFrame(ctx, cw, ch, performance.now() / 1000, dpr); } finally { photoMode = false; }
  const pad = Math.round(18 * dpr), foot = Math.round(46 * dpr), c = document.createElement('canvas');
  c.width = cv.width + pad * 2; c.height = cv.height + pad + foot;
  const g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(cv, pad, pad);
  g.strokeStyle = '#e6dcc6'; g.lineWidth = 2 * dpr; g.strokeRect(pad, pad, cv.width, cv.height);
  g.fillStyle = '#3f3427'; g.font = `bold ${Math.round(17 * dpr)}px system-ui, sans-serif`; g.textBaseline = 'middle';
  const w = WEATHERS[weatherNow().k], d = new Date();
  g.fillText(`🏘️ ${S.farm}  ·  Vila nível ${villageLevel()}`, pad, cv.height + pad + foot / 2);
  g.textAlign = 'right'; g.font = `${Math.round(14 * dpr)}px system-ui, sans-serif`; g.fillStyle = '#8a7b68';
  g.fillText(`${w.e} ${d.toLocaleDateString('pt-BR')} · Vale do Sossego`, c.width - pad, cv.height + pad + foot / 2);
  sfx('pop');
  const flash = document.createElement('div'); flash.className = 'flash'; document.body.appendChild(flash); setTimeout(() => flash.remove(), 500);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (!blob) { toast('Não deu para tirar a foto 😕', 'bad'); return; }
  const name = `vila-${S.farm.replace(/[^\w]+/g, '-').toLowerCase()}-${dayStr()}.png`, file = new File([blob], name, { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: S.farm }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('📷 Foto salva!', 'good');
}

// ---------- avisos (notificações) ----------
const NOTIFY_KEY = 'valeDoSossego.avisos';
const notifyOn = () => { try { return localStorage.getItem(NOTIFY_KEY) === '1' && 'Notification' in window && Notification.permission === 'granted'; } catch (e) { return false; } };
function setNotify(v) { try { localStorage.setItem(NOTIFY_KEY, v ? '1' : '0'); } catch (e) { /* tanto faz */ } }
let notifyTimers = [];
function upcoming() {
  const L = [], t = now(), lim = t + 6 * H;
  for (const b of S.blds) if (b.up && b.up.e > t && b.up.e < lim) L.push({ at: b.up.e, m: `${BUILDINGS[b.t].e} ${BUILDINGS[b.t].n} ${b.l === 0 ? 'ficou pronto(a)!' : 'chegou ao nível ' + (b.l + 1) + '!'}` });
  if (S.research && S.research.e > t && S.research.e < lim) L.push({ at: S.research.e, m: `⚒️ Pesquisa de ${TECHS[S.research.k].n} terminou!` });
  if (S.exp && S.exp.e > t && S.exp.e < lim) L.push({ at: S.exp.e, m: `🧭 A expedição para ${EXPEDS[S.exp.k].n} voltou com tesouros!` });
  for (const q of S.trainQ) if (q.e > t && q.e < lim) L.push({ at: q.e, m: '👶 Um aldeão novo chegou na vila!' });
  const ripe = S.blds.filter(b => isFruitTree(b.t) && b.fr > t && b.fr < lim).map(b => b.fr).sort((a, b) => a - b)[0];
  if (ripe) L.push({ at: ripe, m: '🍎 Tem fruta madura no pé!' });
  return L.slice(0, 20);
}
async function scheduleNotify() {
  clearNotify();
  if (!notifyOn() || !S || noSave) return;
  const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration().catch(() => null) : null;
  for (const u of upcoming()) {
    notifyTimers.push(setTimeout(() => {
      const opt = { body: u.m, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'sossego-' + u.at };
      try { if (reg && reg.showNotification) reg.showNotification(S.farm, opt); else new Notification(S.farm, opt); } catch (e) { /* sem aviso */ }
    }, Math.max(0, u.at - now())));
  }
}
function clearNotify() { notifyTimers.forEach(clearTimeout); notifyTimers = []; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') scheduleNotify(); else clearNotify(); });

// ---------- toques no mapa (chamado pelo ui.js) ----------
let lastTapT = 0, lastTapX = 0, lastTapY = 0;
function tapVidaFirst(w, sx, sy) {
  // estrela cadente: toque perto dela
  if (W.star && W.own && Math.hypot(w.x / TS - W.star.x, w.y / TS - W.star.y) < 2.2) { catchStar(); return true; }
  return false;
}
function tapVidaEmpty(w, sx, sy) {
  if (huntOn && W.own) { huntDig(w.x / TS, w.y / TS); vidaHUD(); return true; }
  // toque duplo no chão: zoom
  const t = performance.now();
  if (t - lastTapT < 350 && Math.hypot(sx - lastTapX, sy - lastTapY) < 40) { zoomAt(sx, sy, 1.6); lastTapT = 0; return true; }
  lastTapT = t; lastTapX = sx; lastTapY = sy;
  return false;
}
function tapVidaHit(h) {
  if (h.kind === 'pet') { if (W.own) { const p = h.ref.p; if (petLoveReady(p)) lovePet(p, h.ref); else toast(`${PET_KINDS[p.k].e} ${esc(p.n)}${p.fav >= 0 ? ` está com ${esc(S.names[p.fav])}` : ' está passeando'} · carinho de novo em ${fmtT(PET_LOVE_MS - (now() - p.last))}`); } else toast(`${PET_KINDS[h.ref.p.k].e} ${esc(h.ref.p.n || PET_KINDS[h.ref.p.k].n)}`); return true; }
  if (h.kind === 'vill' && W.own) { openModal('aldeao', h.ref.i); return true; }
  if (h.kind === 'bld' && W.own && isFruitTree(h.ref.t) && fruitRipe(h.ref)) { harvestFruit(h.ref); renderHUD(); return true; }
  return false;
}
