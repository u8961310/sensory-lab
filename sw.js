// Service Worker：線上優先（使用者 2026-12-13：「以線上為主，不然離線很難更新」）
// - 每個請求都先抓網路；成功就順手更新快取並回傳最新版
// - 網路失敗（斷網、校內 Wi-Fi 卡住）才用快取頂著
// - 新版 sw.js 一裝好就接手（skipWaiting＋clients.claim），不用手動清快取
// 只處理同網域的 GET；第三方請求一律不碰。
const CACHE = 'sensory-lab';
const PRECACHE = ['./', './index.html', './app/style.css', './app/shell.js', './app/speech.js',
  './app/input.js', './app/feedback.js', './app/scaffold.js', './fonts/bpmf-huninn.woff2',
  './manifest.webmanifest', './icons/icon.svg', './app/tokens.css',
  './levels/frog-number-line/', './levels/frog-number-line/index.html', './levels/frog-number-line/frog.js',
  './levels/frog-number-line/frog.css', './levels/frog-number-line/questions.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || Response.error())),
  );
});
