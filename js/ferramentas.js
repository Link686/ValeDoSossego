// Vale do Sossego — modo foto, backup automático, avisos novos e botões da esquerda (carregado depois do explorar.js)
'use strict';

STATIC_EXTRA.push('caverna', 'interior', 'foto');

// ======================================================
// MODO FOTO
// ======================================================
const PHOTO = { on: false, drawing: false, h: 'agora', w: 'agora', f: 'nenhum' };
const PH_HOURS = [['agora', '🕒 Agora'], ['manha', '🌅 Manhã'], ['tarde', '☀️ Tarde'], ['por', '🌇 Pôr do sol'], ['noite', '🌙 Noite']];
const PH_WEATHER = [['agora', '🕒 Agora'], ['sol', '☀️ Sol'], ['arco', '🌈 Arco-íris'], ['chuva', '🌧️ Chuva'], ['neve', '❄️ Neve'], ['neblina', '🌫️ Neblina']];
const PH_FILTERS = [['nenhum', 'Normal'], ['sepia', 'Sépia'], ['antigo', 'Antigo'], ['pb', 'P&B'], ['vivo', 'Vivo'], ['sonho', 'Sonho']];
const PH_CSS = { nenhum: '', sepia: 'sepia(.75)', antigo: 'sepia(.35) contrast(1.08) saturate(.75) brightness(1.04)', pb: 'grayscale(1) contrast(1.08)', vivo: 'saturate(1.55) contrast(1.06)', sonho: 'saturate(1.25) hue-rotate(-14deg) brightness(1.08)' };
{
  const _nightAlpha = nightAlpha;
  nightAlpha = function () {
    if (PHOTO.on && PHOTO.drawing && PHOTO.h !== 'agora') return { manha: 0.1, tarde: 0, por: 0.2, noite: 0.42 }[PHOTO.h];
    return _nightAlpha();
  };
  const _weatherNow = weatherNow;
  weatherNow = function () {
    if (PHOTO.on && PHOTO.drawing && PHOTO.w !== 'agora') { const k = PHOTO.w === 'arco' ? 'sol' : PHOTO.w; return { k, rainbow: PHOTO.w === 'arco', into: 0.1, next: k }; }
    return _weatherNow();
  };
  // a hora e o clima escolhidos só valem enquanto desenha (não mexem no jogo, no álbum nem na produção)
  const _renderFrame = renderFrame;
  renderFrame = function (...a) { PHOTO.drawing = PHOTO.on; try { return _renderFrame(...a); } finally { PHOTO.drawing = false; } };
  const _vidaSkyHD = vidaSkyHD;
  vidaSkyHD = function (ctx, cw2, ch2, t, dpr2) {
    _vidaSkyHD(ctx, cw2, ch2, t, dpr2);
    if (PHOTO.on && PHOTO.h === 'por') { ctx.setTransform(dpr2, 0, 0, dpr2, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, ch2); g.addColorStop(0, 'rgba(255,120,60,.28)'); g.addColorStop(1, 'rgba(255,190,90,.12)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw2, ch2); }
    if (PHOTO.on && PHOTO.h === 'manha') { ctx.setTransform(dpr2, 0, 0, dpr2, 0, 0); ctx.fillStyle = 'rgba(255,220,180,.12)'; ctx.fillRect(0, 0, cw2, ch2); }
  };
  const _vidaSkyP = vidaSkyP;
  vidaSkyP = function (g, ox, oy, w, h, t) {
    _vidaSkyP(g, ox, oy, w, h, t);
    if (PHOTO.on && PHOTO.h === 'por') { g.fillStyle = 'rgba(255,130,60,.24)'; g.fillRect(ox, oy, w, h); }
  };
}
function photoBar() {
  const row = (lab, list, cur, act) => `<div class="phrow"><b>${lab}</b>${list.map(([k, n]) => `<button class="chip ${cur === k ? 'on' : ''}" data-a="${act}" data-v="${k}">${n}</button>`).join('')}</div>`;
  return `${row('Hora', PH_HOURS, PHOTO.h, 'phHour')}${row('Clima', PH_WEATHER, PHOTO.w, 'phWeather')}${row('Filtro', PH_FILTERS, PHOTO.f, 'phFilter')}
    <div class="phact"><button class="btn" data-a="phExit">✖ Sair</button><button class="btn" data-a="phHide">🙈 Esconder</button><button class="btn go" data-a="phSave">📸 Salvar foto</button></div>`;
}
function photoEnter() {
  closeModal();
  Object.assign(PHOTO, { on: true, h: 'agora', w: 'agora', f: 'nenhum' });
  photoMode = true; document.body.classList.add('photomode'); wCache = null;
  let bar = document.querySelector('#photobar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'photobar'; bar.className = 'card'; document.querySelector('#stage').appendChild(bar); }
  bar.hidden = false; bar.innerHTML = photoBar();
  toast('🎞️ Modo foto: arraste e aproxime o mapa, escolha hora, clima e filtro');
}
function photoUpd() { const bar = document.querySelector('#photobar'); if (bar) bar.innerHTML = photoBar(); document.querySelector('#map').style.filter = PH_CSS[PHOTO.f]; wCache = null; }
function photoExit() {
  PHOTO.on = false; photoMode = false; wCache = null;
  document.body.classList.remove('photomode', 'phhide');
  document.querySelector('#map').style.filter = '';
  const bar = document.querySelector('#photobar'); if (bar) bar.hidden = true;
}
// filtros feitos à mão (o Safari não tem ctx.filter)
function applyFilterPx(c, f) {
  if (f === 'nenhum') return;
  const g = c.getContext('2d'), img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], gg = d[i + 1], b = d[i + 2];
    const y = 0.299 * r + 0.587 * gg + 0.114 * b;
    if (f === 'pb') { const v = (y - 128) * 1.08 + 128; r = gg = b = v; }
    else if (f === 'sepia' || f === 'antigo') {
      const k = f === 'sepia' ? 0.75 : 0.35, sr = 0.393 * r + 0.769 * gg + 0.189 * b, sg = 0.349 * r + 0.686 * gg + 0.168 * b, sb = 0.272 * r + 0.534 * gg + 0.131 * b;
      r = r + (sr - r) * k; gg = gg + (sg - gg) * k; b = b + (sb - b) * k;
      if (f === 'antigo') { const yy = 0.299 * r + 0.587 * gg + 0.114 * b; r = yy + (r - yy) * 0.75; gg = yy + (gg - yy) * 0.75; b = yy + (b - yy) * 0.75; r = (r - 128) * 1.08 + 132; gg = (gg - 128) * 1.08 + 132; b = (b - 128) * 1.08 + 128; }
    } else if (f === 'vivo') { r = y + (r - y) * 1.55; gg = y + (gg - y) * 1.55; b = y + (b - y) * 1.55; r = (r - 128) * 1.06 + 128; gg = (gg - 128) * 1.06 + 128; b = (b - 128) * 1.06 + 128; }
    else if (f === 'sonho') { r = (y + (r - y) * 1.25) * 1.08 + 6; gg = (y + (gg - y) * 1.25) * 1.06; b = (y + (b - y) * 1.25) * 1.1 + 10; }
    d[i] = r; d[i + 1] = gg; d[i + 2] = b;
  }
  g.putImageData(img, 0, 0);
}
async function photoSave() {
  try { renderFrame(ctx, cw, ch, performance.now() / 1000, dpr); } catch (e) { /* sem foto */ }
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  c.getContext('2d').drawImage(cv, 0, 0);
  applyFilterPx(c, PHOTO.f);
  sfx('pop');
  const flash2 = document.createElement('div'); flash2.className = 'flash'; document.body.appendChild(flash2); setTimeout(() => flash2.remove(), 500);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (!blob) { toast('Não deu para salvar a foto 😕', 'bad'); return; }
  const name = `vila-${(S.farm || 'vale').replace(/[^\w]+/g, '-').toLowerCase()}-${dayStr()}-${Date.now() % 100000}.png`, file = new File([blob], name, { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: S.farm }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('📸 Foto salva!', 'good');
}
VMODALS.foto = () => `<h3>📷 Foto da vila</h3>
  <div class="card row"><span class="be">📸</span><div class="grow1"><b>Foto rápida</b><br><small>Tira agora, com moldura, nome da vila e data.</small></div><button class="btn go" data-a="phQuick">📸 Tirar</button></div>
  <div class="card row"><span class="be">🎞️</span><div class="grow1"><b>Modo foto</b><br><small>Esconde os botões e deixa escolher a hora do dia, o clima e um filtro antes de salvar.</small></div><button class="btn go" data-a="phEnter">🎞️ Abrir</button></div>`;

// ======================================================
// BACKUP AUTOMÁTICO NUM ARQUIVO
// ======================================================
const fsOK = () => 'showSaveFilePicker' in window && window.isSecureContext;
const IDB = { db: null };
function idb() {
  if (IDB.db) return Promise.resolve(IDB.db);
  return new Promise((ok, bad) => { const r = indexedDB.open('sossego-backup', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => { IDB.db = r.result; ok(r.result); }; r.onerror = () => bad(r.error); });
}
const idbGet = k => idb().then(db => new Promise(ok => { const q = db.transaction('h').objectStore('h').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }));
const idbSet = (k, v) => idb().then(db => new Promise(ok => { const tx = db.transaction('h', 'readwrite'); tx.objectStore('h').put(v, k); tx.oncomplete = () => ok(); tx.onerror = () => ok(); }));
let bkHandle = null, bkPerm = '', bkBusy = false;
async function bkLoad() { if (!fsOK()) return; try { bkHandle = await idbGet('file'); if (bkHandle && bkHandle.queryPermission) bkPerm = await bkHandle.queryPermission({ mode: 'readwrite' }); } catch (e) { bkHandle = null; } }
async function bkChoose() {
  try {
    const h = await window.showSaveFilePicker({ suggestedName: `vale-do-sossego-backup.json`, types: [{ description: 'Backup da vila', accept: { 'application/json': ['.json'] } }] });
    bkHandle = h; bkPerm = 'granted'; await idbSet('file', h); OPT.bkAuto = 1; saveOpt();
    await bkWrite(true);
  } catch (e) { if (e && e.name !== 'AbortError') toast('Não deu para escolher o arquivo 😕', 'bad'); }
}
async function bkResume() { if (!bkHandle) return; try { bkPerm = await bkHandle.requestPermission({ mode: 'readwrite' }); if (bkPerm === 'granted') await bkWrite(true); } catch (e) { /* tanto faz */ } renderModal(true); }
async function bkWrite(loud) {
  if (!bkHandle || bkPerm !== 'granted' || bkBusy || !S || noSave) return;
  bkBusy = true;
  try { const w = await bkHandle.createWritable(); await w.write(exportText()); await w.close(); OPT.bkLast = Date.now(); saveOpt(); if (loud) toast('💾 Backup salvo no arquivo!', 'good'); }
  catch (e) { bkPerm = ''; if (loud) toast('Não deu para salvar o backup no arquivo 😕', 'bad'); }
  bkBusy = false;
}
function bkStop() { bkHandle = null; bkPerm = ''; OPT.bkAuto = 0; saveOpt(); idbSet('file', null); renderModal(true); }
const agoTxt = ms => (ms ? (Date.now() - ms < 90 * 1000 ? 'agora há pouco' : 'há ' + fmtT(Date.now() - ms)) : 'nunca');
function backupHTML() {
  if (fsOK()) {
    const on = bkHandle && OPT.bkAuto;
    return `<hr><b>📁 Backup automático</b><br><small>${on ? `Salvando sozinho no arquivo <b>${esc(bkHandle.name || 'backup')}</b> a cada 10 minutos e quando você sai do jogo. Último: ${agoTxt(OPT.bkLast)}.` : 'Escolha um arquivo (por exemplo numa pasta do Google Drive ou OneDrive do computador) e o jogo salva o backup nele sozinho.'}</small>
      <div class="actions">${on ? (bkPerm === 'granted' ? '<button class="btn" data-a="bkNow">💾 Salvar agora</button>' : '<button class="btn go" data-a="bkResume">🔓 Continuar salvando</button>') + '<button class="btn small" data-a="bkStop">Parar</button>' : '<button class="btn go" data-a="bkChoose">📁 Escolher arquivo</button>'}</div>`;
  }
  return `<hr><b>🗓️ Lembrete de backup</b><br><small>Este navegador não deixa o jogo salvar sozinho num arquivo, então ele avisa uma vez por semana para você baixar um backup. Último backup: ${agoTxt(OPT.bkLast)}.</small>
    <div class="actions"><button class="btn ${OPT.bkRemind === 0 ? '' : 'go'}" data-a="bkRemind">${OPT.bkRemind === 0 ? '🔕 Lembrete desligado' : '🔔 Lembrete ligado'}</button></div>`;
}
function bkTick() {
  if (!S || noSave || !W.own) return;
  if (fsOK()) { if (OPT.bkAuto && bkPerm === 'granted' && Date.now() - (OPT.bkLast || 0) > 10 * 60 * 1000) bkWrite(false); return; }
  if (OPT.bkRemind === 0 || now() - S.created < 2 * 24 * H) return;
  const last = Math.max(OPT.bkLast || 0, OPT.bkAsk || 0);
  if (Date.now() - last > 7 * 24 * H) { OPT.bkAsk = Date.now(); saveOpt(); openModal('message', { t: '💾 Hora do backup', m: 'Faz uma semana sem backup. Que tal guardar um agora? Assim a vila fica segura se o navegador limpar os dados.<div class="actions center"><button class="btn go" data-a="downloadSave">⬇️ Baixar backup</button><button class="btn" data-a="copySave">📋 Copiar</button></div>' }); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && OPT.bkAuto) bkWrite(false); });

// ======================================================
// BOTÕES DA ESQUERDA (avisos novos)
// ======================================================
{
  const _vidaHUD = vidaHUD;
  vidaHUD = function () {
    _vidaHUD();
    if (!S) return;
    let box = document.querySelector('#fzBtns');
    if (!box) { const bc = document.querySelector('#buffCard'); if (!bc) return; bc.insertAdjacentHTML('afterend', '<span id="fzBtns" style="display:contents"></span>'); box = document.querySelector('#fzBtns'); }
    const own = W.own && !noSave, L = [];
    if (own) {
      if (boatBack()) L.push(['boat', '⛵', 'Barco voltou!', 'boatCollect']);
      if (S.tmap.spot) L.push(['tmap', '🗺️', 'Tesouro!', 'open', 'tesouromapa']);
      const bd = bdaysToday().filter(i => S.bdDone[i] !== new Date().getFullYear()); if (bd.length) L.push(['bday', '🎂', `Aniversário de ${esc(S.names[bd[0]])}`, 'openVill', bd[0]]);
      if (S.favor) L.push(['favor', '🤝', 'Favor', 'openVill', S.favor.a]);
      const eg = eggsLeft().length; if (eg) L.push(['eggs', '🥚', `Ovinhos ${10 - eg}/10`, 'eggHint']);
      if (beautyOpen() && S.level >= 5 && S.beauty[beautyMonth()] == null) L.push(['beauty', '🌸', 'Vila bonita', 'open', 'bonita']);
    }
    const html = L.map(([id, e, n, a, v]) => `<button class="floatbtn fz fz-${id}" data-a="${a}"${v != null ? ` data-v="${v}"` : ''}>${e}<span>${n}</span></button>`).join('');
    if (box.innerHTML !== html) box.innerHTML = html;
  };
}

// ======================================================
// LIGAÇÕES
// ======================================================
{
  const _configExtra = configExtra;
  configExtra = function () { return _configExtra() + backupHTML(); };
  const _vidaTick = vidaTick;
  let bkT = 0;
  vidaTick = function () { _vidaTick(); if (performance.now() - bkT > 30000) { bkT = performance.now(); try { bkTick(); } catch (e) { /* tanto faz */ } } };
}
Object.assign(HELP, {
  caverna: 'Toque nas pedras para iluminar com a tocha. O número mostra quantos tesouros estão em volta. Os 🦇 apagam 2 tochas!',
  bonita: 'Os jurados dão nota para a beleza da vila. Do dia 25 até o fim do mês você pode se inscrever uma vez e ganhar prêmios.',
  interior: 'Toque num cantinho da casa e escolha o móvel. Com 4 ou mais a casa fica aconchegante e os aldeões mais satisfeitos.',
});
Object.assign(VACTIONS, {
  phQuick: () => { closeModal(); takePhoto(); },
  phEnter: () => photoEnter(),
  phExit: () => photoExit(),
  phHide: () => { document.body.classList.toggle('phhide'); if (document.body.classList.contains('phhide')) toast('Toque no mapa com dois dedos... ou em qualquer canto da barra para voltar'); },
  phSave: () => photoSave(),
  phHour: v => { PHOTO.h = v; photoUpd(); },
  phWeather: v => { PHOTO.w = v; photoUpd(); },
  phFilter: v => { PHOTO.f = v; photoUpd(); },
  bkChoose: () => bkChoose(),
  bkResume: () => bkResume(),
  bkNow: () => bkWrite(true),
  bkStop: () => bkStop(),
  bkRemind: () => { OPT.bkRemind = OPT.bkRemind === 0 ? 1 : 0; saveOpt(); renderModal(true); },
  eggHint: () => { const e = eggsLeft(); if (!e.length) return; const c = wCentro(), f = e[0], dx = f.x - c.x - 1, dy = f.y - c.y - 1, dir = DIRS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]; toast(`🐰 Dica do coelhinho: tem um ovinho a uns ${Math.round(Math.hypot(dx, dy))} passos ao ${dir} do centro!`); },
});
function ferramentasLate() {
  ACTIONS.photo = () => openModal('foto');
  const _dl = ACTIONS.downloadSave, _cp = ACTIONS.copySave;
  if (_dl) ACTIONS.downloadSave = (...a) => { OPT.bkLast = Date.now(); saveOpt(); return _dl(...a); };
  if (_cp) ACTIONS.copySave = (...a) => { OPT.bkLast = Date.now(); saveOpt(); return _cp(...a); };
  // a barra do modo foto volta ao tocar nela escondida
  document.addEventListener('click', e => { if (document.body.classList.contains('phhide') && e.target.closest && e.target.closest('#photobar')) document.body.classList.remove('phhide'); }, true);
  bkLoad();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ferramentasLate); else setTimeout(ferramentasLate, 0);
