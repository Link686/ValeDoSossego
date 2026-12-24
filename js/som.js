// Vale do Sossego — som: música calminha, sons do ambiente e efeitos
// Tudo é feito na hora pelo aparelho (sem arquivos de áudio), bem baixinho.
'use strict';

const SND_KEY = 'valeDoSossego.som';
const SND = (() => {
  const d = { mus: 0.5, amb: 0.6, sfx: 0.7 };
  try { const o = JSON.parse(localStorage.getItem(SND_KEY)); if (o) for (const k in d) if (Number.isFinite(+o[k])) d[k] = clamp(+o[k], 0, 1); } catch (e) { /* padrão */ }
  return d;
})();
function saveSnd() { try { localStorage.setItem(SND_KEY, JSON.stringify(SND)); } catch (e) { /* tanto faz */ } applySnd(); }

let AC = null, gMaster, gMus, gAmb, gSfx, noiseBuf = null, rainNode = null, windNode = null;
function audioStart() {
  if (AC) { if (AC.state === 'suspended' && document.visibilityState === 'visible') AC.resume().catch(() => {}); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  try { AC = new Ctx(); } catch (e) { return; }
  gMaster = AC.createGain(); gMaster.gain.value = 0.9; gMaster.connect(AC.destination);
  // um pouquinho de eco deixa tudo mais macio
  const delay = AC.createDelay(1), fb = AC.createGain(), wet = AC.createGain();
  delay.delayTime.value = 0.32; fb.gain.value = 0.28; wet.gain.value = 0.22;
  delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(gMaster);
  gMus = AC.createGain(); gMus.connect(gMaster); gMus.connect(delay);
  gAmb = AC.createGain(); gAmb.connect(gMaster);
  gSfx = AC.createGain(); gSfx.connect(gMaster); gSfx.connect(delay);
  noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
  const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  applySnd();
  setInterval(audioTick, 250);
}
function applySnd() {
  if (!AC) return;
  const t = AC.currentTime;
  gMus.gain.setTargetAtTime(SND.mus * 0.16, t, 0.3);
  gAmb.gain.setTargetAtTime(SND.amb * 0.5, t, 0.3);
  gSfx.gain.setTargetAtTime(SND.sfx * 0.35, t, 0.1);
}
['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, audioStart, { passive: true }));
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.visibilityState === 'hidden') AC.suspend().catch(() => {}); else AC.resume().catch(() => {}); });

// ---------- notinhas ----------
function beep(freq, when, dur, { type = 'sine', vol = 0.3, out = gSfx, attack = 0.01, glide = 0 } = {}) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, when);
  if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * glide), when + dur);
  g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(vol, when + attack); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g); g.connect(out); o.start(when); o.stop(when + dur + 0.05);
}
function hiss(when, dur, { vol = 0.3, freq = 1200, q = 0.8, type = 'lowpass', out = gSfx, attack = 0.005 } = {}) {
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(vol, when + attack); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(when, Math.random()); s.stop(when + dur + 0.05);
}
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
const SFX = {
  tap:   t => beep(880, t, 0.06, { type: 'triangle', vol: 0.12 }),
  pop:   t => { beep(520, t, 0.12, { glide: 1.8, vol: 0.3 }); beep(1040, t + 0.06, 0.1, { type: 'triangle', vol: 0.15 }); },
  coin:  t => { beep(NOTE(88), t, 0.08, { type: 'square', vol: 0.08 }); beep(NOTE(93), t + 0.07, 0.25, { type: 'square', vol: 0.08 }); },
  good:  t => { beep(NOTE(76), t, 0.25, { type: 'triangle', vol: 0.12 }); beep(NOTE(83), t + 0.08, 0.35, { type: 'triangle', vol: 0.1 }); },
  win:   t => [72, 76, 79, 84].forEach((n, i) => beep(NOTE(n), t + i * 0.09, 0.45, { type: 'triangle', vol: 0.18 })),
  love:  t => { beep(NOTE(79), t, 0.3, { vol: 0.16 }); beep(NOTE(84), t + 0.12, 0.45, { vol: 0.14 }); },
  place: t => { hiss(t, 0.12, { vol: 0.25, freq: 600 }); beep(220, t, 0.12, { glide: 0.6, vol: 0.2 }); },
  dig:   t => { hiss(t, 0.18, { vol: 0.35, freq: 400 }); hiss(t + 0.15, 0.12, { vol: 0.2, freq: 900 }); },
  splash: t => { hiss(t, 0.4, { vol: 0.35, freq: 1800, type: 'bandpass', q: 0.6 }); beep(300, t, 0.2, { glide: 2, vol: 0.08 }); },
  reel:  t => beep(1400, t, 0.03, { type: 'square', vol: 0.04 }),
  bite:  t => { beep(660, t, 0.08, { vol: 0.25 }); beep(990, t + 0.08, 0.12, { vol: 0.2 }); },
  miss:  t => beep(330, t, 0.35, { type: 'triangle', glide: 0.5, vol: 0.18 }),
  star:  t => [84, 88, 91, 96, 100].forEach((n, i) => beep(NOTE(n), t + i * 0.06, 0.5, { vol: 0.1 })),
  boom:  t => { hiss(t, 0.5, { vol: 0.25, freq: 300 }); hiss(t + 0.05, 0.6, { vol: 0.06, freq: 4000, type: 'highpass' }); },
  click: t => beep(1200, t, 0.03, { type: 'square', vol: 0.03 }),
};
sfx = function (k) {
  if (!AC || AC.state !== 'running' || !SFX[k] || SND.sfx <= 0) return;
  try { SFX[k](AC.currentTime + 0.01); } catch (e) { /* sem som */ }
};

// ---------- ambiente: passarinhos, grilos, chuva e vento ----------
function loopNoise(freq, type, q) {
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
  s.connect(f); f.connect(g); g.connect(gAmb); s.start();
  return { g, f };
}
function bird(t) {
  const base = 2200 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) beep(base * (1 + Math.random() * 0.2), t + i * 0.11, 0.09, { glide: 1.3 + Math.random() * 0.4, vol: 0.07, out: gAmb, attack: 0.005 });
}
function cricket(t) { for (let i = 0; i < 3; i++) beep(4400, t + i * 0.045, 0.03, { type: 'square', vol: 0.012, out: gAmb, attack: 0.003 }); }
function frog(t) { beep(140, t, 0.12, { type: 'square', glide: 1.4, vol: 0.03, out: gAmb }); beep(150, t + 0.18, 0.12, { type: 'square', glide: 1.4, vol: 0.025, out: gAmb }); }
let nextBird = 0, nextCricket = 0, nextNote = 0, beat = 0, chordI = 0;
// música: notinhas de caixinha de música numa escala pentatônica, sem pressa
const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
const PENTA = [0, 2, 4, 7, 9];
function musicStep(t) {
  const night = nightAlpha() > 0.2, winter = seasonOf() === 'inverno', bpm = night ? 54 : 66, step = 60 / bpm / 2;
  if (beat % 16 === 0) {
    chordI = (chordI + 1) % CHORDS.length;
    for (const n of CHORDS[chordI]) beep(NOTE(n - 12), t, step * 15, { vol: 0.05, out: gMus, attack: 0.8 });
  }
  if (Math.random() < (night ? 0.35 : 0.55)) {
    const root = CHORDS[chordI][0], oct = Math.random() < 0.3 ? 24 : 12;
    const n = root + oct + PENTA[Math.floor(Math.random() * PENTA.length)];
    beep(NOTE(n), t, winter ? 1.6 : 0.9, { type: winter ? 'sine' : 'triangle', vol: 0.12, out: gMus, attack: 0.008 });
    if (winter) beep(NOTE(n + 12), t, 0.8, { vol: 0.03, out: gMus });
  }
  beat++;
  return step;
}
function audioTick() {
  if (!AC || AC.state !== 'running' || !S) return;
  const t = AC.currentTime, w = typeof weatherNow === 'function' ? weatherNow().k : 'sol', na = nightAlpha();
  if (!rainNode) rainNode = loopNoise(1400, 'lowpass', 0.4);
  if (!windNode) windNode = loopNoise(500, 'bandpass', 0.7);
  rainNode.g.gain.setTargetAtTime(w === 'chuva' ? 0.22 : w === 'garoa' ? 0.08 : 0, t, 1.5);
  windNode.g.gain.setTargetAtTime(w === 'vento' ? 0.16 + Math.sin(t * 0.4) * 0.07 : w === 'neve' ? 0.06 : 0.015, t, 1.5);
  windNode.f.frequency.setTargetAtTime(w === 'vento' ? 380 + Math.sin(t * 0.3) * 200 : 500, t, 1);
  if (SND.amb > 0) {
    if (t > nextBird && na < 0.15 && w !== 'chuva' && w !== 'neve') { bird(t); nextBird = t + 2 + Math.random() * (seasonOf() === 'inverno' ? 14 : 6); }
    if (t > nextCricket && na > 0.2 && seasonOf() !== 'inverno') { if (Math.random() < 0.7) cricket(t); else frog(t); nextCricket = t + 0.4 + Math.random() * 1.6; }
  }
  if (SND.mus > 0) { if (t > nextNote) nextNote = t + musicStep(Math.max(t, nextNote)); }
  else nextNote = t;
}
// bipe suave ao tocar em botões e chime nos avisos bons
document.addEventListener('click', e => { if (e.target.closest('button, [data-a]')) sfx('click'); }, true);
