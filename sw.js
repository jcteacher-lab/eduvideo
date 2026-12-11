/* EduVideo · Service Worker (PWA)
   - App shell del propio sitio: cache-first (funciona sin conexión).
   - Chart.js desde CDN: stale-while-revalidate (las gráficas cargan sin
     conexión después de la primera visita en línea).
   - Todas las rutas son RELATIVAS al scope del service worker, así que
     funciona igual en https://jcteacher-lab.github.io/eduvideo/ que en
     un servidor local. Para invalidar la caché al publicar cambios,
     sube el número de versión (eduvideo-v2, v3, ...). */
"use strict";

var CACHE = "eduvideo-v1";
var CDN_CACHE = "eduvideo-cdn-v1";

var APP_SHELL = [
  "./",
  "index.html",
  "styles.css",
  "site.webmanifest",
  "logo-dgeti.png",
  "favicon.svg",
  "favicon.ico",
  "favicon-96x96.png",
  "apple-touch-icon.png",
  "web-app-manifest-192x192.png",
  "web-app-manifest-512x512.png",
  "data/demo.csv",
  "js/core.js",
  "js/csv.js",
  "js/data.js",
  "js/config.js",
  "js/state.js",
  "js/utils.js",
  "js/storage.js",
  "js/ui-form.js",
  "js/ui-results.js",
  "js/ui-views.js",
  "js/ui-io.js",
  "js/app.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(function (cache) {
        return cache.addAll(APP_SHELL);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (k) {
              return k !== CACHE && k !== CDN_CACHE;
            })
            .map(function (k) {
              return caches.delete(k);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url = new URL(request.url);

  // Recursos de otro origen (el CDN de Chart.js): stale-while-revalidate.
  if (url.origin !== self.location.origin) {
    event.respondWith(
      caches.open(CDN_CACHE).then(function (cache) {
        return cache.match(request).then(function (cached) {
          var network = fetch(request)
            .then(function (resp) {
              if (resp && resp.status === 200) {
                cache.put(request, resp.clone());
              }
              return resp;
            })
            .catch(function () {
              return cached;
            });
          return cached || network;
        });
      })
    );
    return;
  }

  // Mismo origen: cache-first; lo que no esté se trae de la red y se guarda.
  event.respondWith(
    caches
      .match(request, { ignoreSearch: true })
      .then(function (cached) {
        if (cached) return cached;
        return fetch(request)
          .then(function (resp) {
            if (resp && resp.status === 200) {
              var copy = resp.clone();
              caches.open(CACHE).then(function (cache) {
                cache.put(request, copy);
              });
            }
            return resp;
          })
          .catch(function () {
            // Sin conexión: las navegaciones caen en la app cacheada.
            if (request.mode === "navigate") {
              return caches.match("index.html");
            }
            return Response.error();
          });
      })
  );
});
