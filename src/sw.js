// Guarda o app inteiro no navegador para ele abrir sem servidor e sem internet.
// O vite.config.ts preenche a versão e a lista de arquivos no build.
const CACHE = 'exivatask-__VERSION__';
const FILES = '__FILES__';
// O servidor responde com "Vary: Origin", o que faria a busca no cache falhar para scripts e fontes.
const find = (request) => caches.match(request, { ignoreVary: true });

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('exivatask-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // Página: tenta a versão nova primeiro. Resto: usa o que está guardado.
  event.respondWith(
    request.mode === 'navigate'
      ? fetch(request).catch(() => find('./index.html'))
      : find(request).then((saved) => saved ?? fetch(request)),
  );
});
