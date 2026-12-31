// Copia del gioco per l'uso senza connessione. VERSION e FILES sono scritti da
// `npm run offline`: non vanno modificati a mano.

const VERSION = '4347d49c8000';
const FILES = [
  'css/base.css',
  'css/screens.css',
  'css/tile.css',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'index.html',
  'js/core/board.js',
  'js/core/daily.js',
  'js/core/dates.js',
  'js/core/difficulty.js',
  'js/core/game.js',
  'js/core/generator.js',
  'js/core/layoutGenerator.js',
  'js/core/rng.js',
  'js/core/scoring.js',
  'js/core/session.js',
  'js/core/solver.js',
  'js/core/timing.js',
  'js/data/daily.js',
  'js/data/layouts.js',
  'js/data/levels.js',
  'js/i18n/index.js',
  'js/i18n/it.js',
  'js/main.js',
  'js/services/haptics.js',
  'js/services/install.js',
  'js/services/matches.js',
  'js/services/sound.js',
  'js/services/storage.js',
  'js/services/themes.js',
  'js/ui/boardView.js',
  'js/ui/dialog.js',
  'js/ui/dom.js',
  'js/ui/fit.js',
  'js/ui/installDialog.js',
  'js/ui/router.js',
  'js/ui/screens/daily.js',
  'js/ui/screens/game.js',
  'js/ui/screens/levels.js',
  'js/ui/screens/menu.js',
  'js/ui/screens/settings.js',
  'js/ui/screens/stats.js',
  'js/ui/screens/themes.js',
  'js/ui/stars.js',
  'js/ui/tabs.js',
  'js/ui/tileView.js',
  'js/ui/toggle.js',
  'js/version.js',
  'manifest.webmanifest',
  'themes/index.json',
  'themes/tiles/figures/anchor.svg',
  'themes/tiles/figures/apple.svg',
  'themes/tiles/figures/bell.svg',
  'themes/tiles/figures/circle-1.svg',
  'themes/tiles/figures/circle-2.svg',
  'themes/tiles/figures/circle-3.svg',
  'themes/tiles/figures/circle-4.svg',
  'themes/tiles/figures/circle-5.svg',
  'themes/tiles/figures/circle-6.svg',
  'themes/tiles/figures/circle-7.svg',
  'themes/tiles/figures/circle-8.svg',
  'themes/tiles/figures/circle-9.svg',
  'themes/tiles/figures/collection.json',
  'themes/tiles/figures/crown.svg',
  'themes/tiles/figures/diamond-1.svg',
  'themes/tiles/figures/diamond-2.svg',
  'themes/tiles/figures/diamond-3.svg',
  'themes/tiles/figures/diamond-4.svg',
  'themes/tiles/figures/diamond-5.svg',
  'themes/tiles/figures/diamond-6.svg',
  'themes/tiles/figures/diamond-7.svg',
  'themes/tiles/figures/diamond-8.svg',
  'themes/tiles/figures/diamond-9.svg',
  'themes/tiles/figures/drop.svg',
  'themes/tiles/figures/fish.svg',
  'themes/tiles/figures/flower.svg',
  'themes/tiles/figures/heart.svg',
  'themes/tiles/figures/house.svg',
  'themes/tiles/figures/key.svg',
  'themes/tiles/figures/leaf.svg',
  'themes/tiles/figures/moon.svg',
  'themes/tiles/figures/square-1.svg',
  'themes/tiles/figures/square-2.svg',
  'themes/tiles/figures/square-3.svg',
  'themes/tiles/figures/square-4.svg',
  'themes/tiles/figures/square-5.svg',
  'themes/tiles/figures/square-6.svg',
  'themes/tiles/figures/square-7.svg',
  'themes/tiles/figures/square-8.svg',
  'themes/tiles/figures/square-9.svg',
  'themes/tiles/figures/star.svg',
  'themes/tiles/figures/sun.svg',
  'themes/tiles/figures/umbrella.svg',
  'themes/tiles/traditional/bamboo-1.svg',
  'themes/tiles/traditional/bamboo-2.svg',
  'themes/tiles/traditional/bamboo-3.svg',
  'themes/tiles/traditional/bamboo-4.svg',
  'themes/tiles/traditional/bamboo-5.svg',
  'themes/tiles/traditional/bamboo-6.svg',
  'themes/tiles/traditional/bamboo-7.svg',
  'themes/tiles/traditional/bamboo-8.svg',
  'themes/tiles/traditional/bamboo-9.svg',
  'themes/tiles/traditional/characters-1.svg',
  'themes/tiles/traditional/characters-2.svg',
  'themes/tiles/traditional/characters-3.svg',
  'themes/tiles/traditional/characters-4.svg',
  'themes/tiles/traditional/characters-5.svg',
  'themes/tiles/traditional/characters-6.svg',
  'themes/tiles/traditional/characters-7.svg',
  'themes/tiles/traditional/characters-8.svg',
  'themes/tiles/traditional/characters-9.svg',
  'themes/tiles/traditional/collection.json',
  'themes/tiles/traditional/dots-1.svg',
  'themes/tiles/traditional/dots-2.svg',
  'themes/tiles/traditional/dots-3.svg',
  'themes/tiles/traditional/dots-4.svg',
  'themes/tiles/traditional/dots-5.svg',
  'themes/tiles/traditional/dots-6.svg',
  'themes/tiles/traditional/dots-7.svg',
  'themes/tiles/traditional/dots-8.svg',
  'themes/tiles/traditional/dots-9.svg',
  'themes/tiles/traditional/dragon-green.svg',
  'themes/tiles/traditional/dragon-red.svg',
  'themes/tiles/traditional/dragon-white.svg',
  'themes/tiles/traditional/flower-1.svg',
  'themes/tiles/traditional/flower-2.svg',
  'themes/tiles/traditional/flower-3.svg',
  'themes/tiles/traditional/flower-4.svg',
  'themes/tiles/traditional/season-1.svg',
  'themes/tiles/traditional/season-2.svg',
  'themes/tiles/traditional/season-3.svg',
  'themes/tiles/traditional/season-4.svg',
  'themes/tiles/traditional/wind-east.svg',
  'themes/tiles/traditional/wind-north.svg',
  'themes/tiles/traditional/wind-south.svg',
  'themes/tiles/traditional/wind-west.svg',
  'themes/ui/bosco.json',
  'themes/ui/petrolio.json',
  'themes/ui/prugna.json',
];

// Il prefisso distingue questa copia da quelle di altri progetti github.io.
const PREFIX = 'mahjong-solitaire-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  // Se manca anche un solo file la copia non viene usata e resta la precedente.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(
    FILES.map((file) => new Request(file, { cache: 'reload' })),
  )));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key)),
  )).then(() => self.clients.claim()));
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request.mode === 'navigate' ? 'index.html' : request);
    return saved ?? fetch(request);
  })());
});
