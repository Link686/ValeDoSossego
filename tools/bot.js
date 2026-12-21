// Robô de calibragem: cole no console do jogo (ou injete) para simular um jogador.
// Uso: await botRun({ hours: 3, offlineHours: 0 })  -> devolve marcos de progresso.
window.botRun = async function ({ hours = 3, sessions = 1, offlineHours = 0, log = false } = {}) {
  const realNow = Date.now.bind(Date);
  let fake = realNow();
  Date.now = () => fake;
  window.removeEventListener('pagehide', save); clearInterval(saveIv);
  S = newState('Robô', 'Vila Robô', '🤖'); refreshOrders(); setOwnWorld();
  modal = null; document.querySelector('#modal').classList.remove('open');
  pending.length = 0;
  const marks = {}, t0 = fake, mark = (k) => { if (!(k in marks)) marks[k] = Math.round((fake - t0) / 60000); };
  let cappedT = 0, totT = 0;
  const DT = 0.25;
  const spiral = (t) => {
    const D = BUILDINGS[t];
    for (let r = 2; r < S.R; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = C0 + dx, y = C0 + dy;
      if (!placeBlock(t, x, y) && !placeBlock(t, x - 1, y - 1)) return [x, y];
    }
    return null;
  };
  function think() {
    // recompensas
    claimQuest();
    if (typeof ensureDaily === 'function') ensureDaily().list.forEach((_, i) => claimDM(i));
    if (dailyAvail()) claimDaily();
    ACHIEVEMENTS.forEach(a => claimAch(a.id));
    if (S.loveClaimed < loveStage()) claimLove();
    S.orders.forEach((o, i) => { if (!o.wait && has(o.items)) deliver(i); });
    if (petReady()) petDog();
    for (const v of W.visitors) if (!v.done) visitorAct(v.id, '1');
    if (S.chests.length) openChest(0);
    if (typeof claimChallenge === 'function') claimChallenge();
    if (typeof claimExped === 'function') { if (expReady()) claimExped(); if (!S.exp) for (const k of ['distante', 'rio', 'serra', 'bosque']) if (!expBlock(k)) { startExped(k); break; } }
    // aldeões
    if (S.pop + S.trainQ.length < popCap() && S.res.comida >= trainCost().comida + 60 && S.trainQ.length < 2) trainVillager();
    const want = S.level >= 3 ? { comida: 0.35, madeira: 0.35, pedra: 0.15, ferro: 0.08, ouro: 0.07 } : S.level >= 2 ? { comida: 0.4, madeira: 0.4, pedra: 0.2 } : { comida: 0.5, madeira: 0.5 };
    while (idleCount() > 0) {
      let best = 'madeira', gap = -1;
      for (const k in want) { const g = want[k] * S.pop - S.jobs[k]; if (g > gap) { gap = g; best = k; } }
      setJob(best, 1);
    }
    // obras
    if (inConstruction().length < builders()) {
      const c = centro();
      const tryBuild = t => { if (buildBlock(t)) return false; const p = spiral(t); return p && buildAt(t, p[0], p[1]); };
      const tryUp = b => !upgradeBlock(b) && (upgrade(b), true);
      if (S.pop + 2 >= popCap() && tryBuild('casa')) return;
      if (!built('fazenda').length && tryBuild('fazenda')) return;
      if (tryUp(c)) return;
      for (const t of ['serraria', 'moinho', 'mina', 'armazem', 'fazenda', 'curral', 'mercado', 'ferraria', 'poco', 'jardim', 'torre', 'estatua']) if (countType(t) < 1 && tryBuild(t)) return;
      const ups = S.blds.filter(b => b.l > 0 && !b.up && b.t !== 'centro' && b.t !== 'coreto').sort((a, b) => a.l - b.l);
      for (const b of ups) if (tryUp(b)) return;
      if (S.level >= expandLevel() && has(expandCost())) expand();
      for (const t of ['casa', 'fazenda', 'jardim', 'poco']) if (tryBuild(t)) return;
    }
    if (S.research === null && maxLvType('ferraria')) { const k = Object.keys(TECHS).sort((a, b) => techLv(a) - techLv(b))[0]; startResearch(k); }
    if (typeof shopLeft === 'function' && shopLeft('amp') > 0 && S.res.ouro > ampPrice() * 3) buyBoost('amp');
    if (S.boost.festa > 0 && !feastOn()) useFesta();
    if (S.boost.amp > 2) { const b = S.blds.find(x => x.up && x.up.e - now() > 20 * MIN); if (b) useAmp('bld', b.id); }
  }
  const cap = () => storageCap();
  for (let s = 0; s < sessions; s++) {
    const steps = Math.round(hours * 3600 / DT);
    let acc = 0, th = 0;
    for (let i = 0; i < steps; i++) {
      fake += DT * 1000;
      simStep(DT, (fake - t0) / 1000);
      acc += DT; th += DT;
      if (acc >= 0.5) { slowTick(acc); acc = 0; }
      if (th >= 5) { th = 0; think(); pending.length = 0; modal = null; }
      totT += DT; if (RES_KEYS.some(k => k !== 'ouro' && S.res[k] >= cap())) cappedT += DT;
      for (const L of [2, 3, 4, 5, 6, 8, 10, 12, 15]) if (S.level >= L) mark('lv' + L);
      for (const L of [2, 3, 4, 5, 6, 8]) if (cLv() >= L) mark('centro' + L);
      for (const P of [8, 12, 20, 30]) if (S.pop >= P) mark('pop' + P);
    }
    if (offlineHours && s < sessions - 1) {
      fake += offlineHours * 3600000;
      completeTimers(); applyOffline(offlineHours * 3600000); refreshOrders(); setOwnWorld(); assignBuilders();
      think();
    }
  }
  const res = { marks, level: S.level, centro: cLv(), pop: S.pop, vila: villageLevel(), res: Object.fromEntries(RES_KEYS.map(k => [k, Math.round(S.res[k])])), cap: cap(),
    cappedPct: Math.round(100 * cappedT / totT), blds: S.blds.length, mood: [mood().felV, mood().satV], gameMin: Math.round((fake - t0) / 60000) };
  Date.now = realNow;
  localStorage.removeItem(SAVE_KEY);
  S = newState(); setOwnWorld(); // mundo de fundo, sem salvar
  return res;
};
