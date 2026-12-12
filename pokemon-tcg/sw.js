/* 포켓몬 카드 대전 — 서비스워커 (데스크톱 Chrome/Edge PWA 설치용)
 * 정적 호스팅(GitHub Pages, /artifacts/pokemon-tcg/) 기준.
 *  - index.html · data/*.json : network-first (최신 반영, 오프라인은 캐시 폴백)
 *  - img/ · packs/ · icons/   : cache-first (빠른 로딩)
 *  - 외부 CDN(pokemoncard.co.kr)·MQTT(shiftr.io 등) : 가로채지 않고 그대로 통과
 */
const VERSION = 'ptcg-v2';
const CACHE = VERSION + '-assets';
const SCOPE = new URL('./', self.location).pathname;   // 예: /artifacts/pokemon-tcg/
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

/* ---- 설치: 껍데기만 미리 담아 둔다(하나 실패해도 설치는 계속) ---- */
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(async (u) => {
      try {
        const r = await fetch(new Request(u, { cache: 'reload' }));
        if (r && r.ok) await c.put(u, r);
      } catch (_) { /* 개별 실패는 무시 — 다음 방문 때 채워진다 */ }
    }));
    await self.skipWaiting();
  })());
});

/* ---- 활성화: 옛 버전 캐시 정리 + 바로 제어 ---- */
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (k !== CACHE && k.startsWith('ptcg-')) ? caches.delete(k) : null));
    await self.clients.claim();
  })());
});

/* ---- 도우미 ---- */
async function put(cache, key, res) {
  try { if (res && res.ok && res.type === 'basic') await cache.put(key, res.clone()); } catch (_) {}
}

async function networkFirst(req, key, timeoutMs) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(key, { ignoreSearch: true });
  const net = fetch(req).then(async (res) => { await put(cache, key, res); return res; });
  if (!hit) {
    try { return await (timeoutMs ? Promise.race([net, new Promise((_, no) => setTimeout(no, timeoutMs))]) : net); }
    catch (_) { return hit || Response.error(); }
  }
  // 캐시가 있으면 조금만 기다렸다가 네트워크가 늦으면 캐시로 (빠른 첫 화면)
  try {
    const t = await Promise.race([
      net,
      new Promise((no) => setTimeout(() => no(new Error('timeout')), timeoutMs || 4000))
    ]);
    return t;
  } catch (_) { return hit; }
}

async function cacheFirst(req, key) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(key, { ignoreSearch: true });
  if (hit) return hit;
  try {
    const res = await fetch(req);
    await put(cache, key, res);
    return res;
  } catch (_) {
    return hit || Response.error();
  }
}

/* ---- 요청 가로채기 ---- */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // 쓰기 요청은 그대로

  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;        // 외부 CDN·MQTT·이미지 원본 → 통과
  if (url.pathname.indexOf(SCOPE) !== 0) return;          // 이 앱 폴더 밖 → 통과
  if (url.pathname.endsWith('/sw.js')) return;            // 서비스워커 자체는 캐시 금지(업데이트 보장)

  const path = url.pathname.slice(SCOPE.length);
  const key = url.origin + url.pathname;

  // 화면(내비게이션)과 index.html — 항상 최신 우선
  if (req.mode === 'navigate' || path === '' || path === 'index.html') {
    e.respondWith((async () => {
      try {
        return await networkFirst(req, key, 4500);
      } catch (_) {
        const cache = await caches.open(CACHE);
        return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // 데이터(도감·덱 정의) — 최신 우선, 오프라인은 캐시
  if (path.startsWith('data/') && path.endsWith('.json')) {
    e.respondWith(networkFirst(req, key, 4000));
    return;
  }

  // 그림·아이콘·팩 — 캐시 우선
  if (path.startsWith('img/') || path.startsWith('packs/') || path.startsWith('icons/') ||
      path === 'favicon.svg' || path === 'favicon-32.png' || path === 'manifest.webmanifest') {
    e.respondWith(cacheFirst(req, key));
    return;
  }

  // 그 밖의 같은 출처 요청은 그대로 네트워크(간섭 없음)
});
