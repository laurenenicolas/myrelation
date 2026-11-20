/* MyLoveLab - Service worker minimal.
 *
 * Rôle : rendre le site installable et afficher une page « hors ligne »
 * quand le réseau est coupé. Il ne met en cache QUE des fichiers statiques
 * immuables (les fichiers /_next/static/ portent une empreinte dans leur nom)
 * et les icônes.
 *
 * Ce qui n'est JAMAIS mis en cache ni même intercepté :
 *   - les pages connectées et personnelles (/compte, /programme, /duo/rejoindre, et leurs versions /en) ;
 *   - les appels API (/api/) ;
 *   - tout ce qui part vers un autre domaine : Supabase, Stripe, Clarity, Google Analytics...
 *     (seules les requêtes vers notre propre domaine sont regardées) ;
 *   - les pages HTML en général : elles sont toujours demandées au réseau.
 *     Sans réseau, on affiche public/offline.html (français et anglais).
 *
 * Enregistré par components/pwa/PwaRegister.tsx.
 */
const VERSION = 'mll-pwa-v3';
const CACHE_STATIC = VERSION + '-static';
const CACHE_PAGES = VERSION + '-offline';

const OFFLINE_PAGE = '/offline.html'; // fichier statique autonome (français + anglais)
const PRECACHE = [OFFLINE_PAGE, '/logo.png', '/icons/icon-192.png'];

/* Chemins personnels ou dynamiques : on laisse passer sans y toucher. */
const NEVER_TOUCH = /^\/(en\/)?(api\/|compte|programme|duo\/rejoindre)/;

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_PAGES).then(function (cache) {
      // Chaque fichier est ajouté séparément : un échec n'empêche pas l'installation.
      return Promise.allSettled(PRECACHE.map(function (url) { return cache.add(url); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k.indexOf(VERSION) !== 0; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

/* Mise à jour discrète de la page hors ligne quand on est en ligne. */
function refreshOfflinePages() {
  return caches.open(CACHE_PAGES).then(function (cache) {
    return cache.add(OFFLINE_PAGE).catch(function () { /* hors ligne : on garde l'ancienne version */ });
  });
}

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'mll-refresh-offline') {
    event.waitUntil(refreshOfflinePages());
  }
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // Supabase, Stripe, mesure d'audience : jamais touchés.

  // Navigation vers une page (connectée ou non) : toujours le réseau, la
  // réponse n'est jamais stockée ; sans réseau, la page hors ligne en secours.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(function () {
        return caches.match(OFFLINE_PAGE).then(function (res) {
          return res || new Response('Hors ligne', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        });
      })
    );
    return;
  }

  if (NEVER_TOUCH.test(url.pathname)) return; // données des espaces personnels et API : réseau direct.

  // Fichiers immuables (empreinte dans le nom) et icônes : cache d'abord, réseau sinon.
  var isStatic = url.pathname.indexOf('/_next/static/') === 0
    || url.pathname.indexOf('/icons/') === 0
    || url.pathname === '/logo.png'
    || url.pathname === '/logo-full.png';
  if (!isStatic) return; // tout le reste (données du site, images, RSC...) : réseau direct.

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_STATIC).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});

/* ------------------------------------------------------------------
 * Notifications push (voir lib/push/ et app/api/push/)
 * ------------------------------------------------------------------ */
self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { title: 'MyLoveLab', body: event.data ? event.data.text() : '' }; }
  var title = data.title || 'MyLoveLab';
  var options = {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    tag: data.tag || 'mylovelab',
    renotify: false,
    data: { url: data.url || '/programme' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || '/programme';
  var target = new URL(url, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if ('focus' in c) {
          try { c.navigate(target); } catch (e) { /* ignore */ }
          return c.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
