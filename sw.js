// Service worker: deixa o jogo abrir offline. Aumente a versão a cada publicação.
const CACHE = 'sossego-v21';
const FILES = ['./', 'index.html', 'style.css', 'js/data.js', 'js/world.js', 'js/sim.js', 'js/extras.js', 'js/render.js', 'js/pixel.js', 'js/deco.js', 'js/vida.js', 'js/vidadraw.js', 'js/som.js', 'js/vidaui.js', 'js/jogos.js', 'js/praca.js', 'js/regioes.js', 'js/horta.js', 'js/mais.js', 'js/fazenda.js', 'js/explorar.js', 'js/ferramentas.js', 'js/casal.js', 'js/ui.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  // cache: 'reload' = baixa direto do site, sem reaproveitar arquivo velho do navegador
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Rede primeiro (pega atualizações), cache como reserva offline.
// 'no-cache' faz o navegador sempre perguntar ao site se o arquivo mudou (rápido quando não mudou).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const req = e.request.mode === 'navigate' ? e.request.url : e.request;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
