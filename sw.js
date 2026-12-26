/* SL BLADE 서비스 워커 – 가벼운 앱 셸(HTML/CSS/JS/아이콘)만 캐싱한다.
   - 큰 이미지·음악은 서비스 워커가 가로채거나 Cache Storage에 복사하지 않는다(메모리·용량 부담 방지, 오디오 Range 스트리밍은 브라우저 기본 처리).
   - 등록은 index.html에서 https(또는 localhost) 보안 컨텍스트일 때만 한다. */
'use strict';

var SHELL_CACHE = 'sl-blade-shell-v1';
var SHELL = [
  './index.html',
  './style.css',
  './mobile.css',
  './manifest.json',
  './logo.js',
  './sound.js',
  './data.js',
  './data5.js',
  './grid.js',
  './game.js',
  './world.js',
  './cut.js',
  './fx3d.js',
  './boss.js',
  './fish.js',
  './card.js',
  './pv.js',
  './five.js',
  './ult.js',
  './ui.js',
  './mobile.js',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];
var INDEX_URL = new URL('./index.html', self.location.href).href;
var SHELL_PATHS = {};
SHELL.forEach(function (p) { SHELL_PATHS[new URL(p, self.location.href).pathname] = true; });

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf('sl-blade-') === 0 && key !== SHELL_CACHE) return caches.delete(key);
          return null;
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  /* 페이지 열기: 네트워크 우선, 오프라인이면 캐시된 index.html */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(SHELL_CACHE).then(function (cache) { cache.put(INDEX_URL, copy); }).catch(function () {});
          }
          return res;
        })
        .catch(function () {
          return caches.match(INDEX_URL).then(function (hit) {
            return hit || new Response(
              '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
              '<title>SL BLADE</title><body style="background:#04060c;color:#eceff5;font-family:sans-serif;text-align:center;padding:40px 20px">' +
              '<h1>SL BLADE</h1><p>오프라인 상태예요. 한 번 접속한 뒤 다시 열어 주세요.</p></body>',
              { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
            );
          });
        })
    );
    return;
  }

  /* 앱 셸(작은 코드/스타일/아이콘)만 캐시 우선으로 응답. 그 외 이미지·음악 등은 브라우저에 그대로 맡긴다. */
  if (!SHELL_PATHS[url.pathname]) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req);
    })
  );
});
