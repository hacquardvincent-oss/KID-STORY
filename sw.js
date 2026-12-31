/* ============================================================
   sw.js — le service worker

   Il n'y a pas de serveur derrière ce site : tout tient dans une
   poignée de fichiers. On les met donc tous en cache à l'installation,
   et on sert désormais depuis le cache. Résultat : le site s'ouvre
   instantanément, et il fonctionne dans le train comme dans l'avion.

   Pour publier une mise à jour : changer VERSION. L'ancien cache est
   effacé, le nouveau se remplit, et la page se recharge d'elle-même.
   ============================================================ */
var VERSION = 'livia-2026-12-31e';

var FICHIERS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/style.css',
  './assets/js/filet.js',
  './assets/js/art.js',
  './assets/js/stories.js',
  './assets/js/games.js',
  './assets/js/app.js',
  './assets/fonts/fredoka-latin.woff2',
  './assets/fonts/fredoka-latin-ext.woff2',
  './assets/fonts/literata-latin.woff2',
  './assets/img/grain.png',
  './assets/icons/icone-192.png',
  './assets/icons/icone-512.png',
  './assets/icons/icone-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/img/decor/bedroom-jour.jpg',
  './assets/img/decor/bedroom-night.jpg',
  './assets/img/decor/garden-jour.jpg',
  './assets/img/decor/garden-sunset.jpg',
  './assets/img/decor/plain-jour.jpg',
  './assets/img/decor/snow-jour.jpg',
  './assets/img/decor/village-jour.jpg',
  './assets/img/decor/village-sunset.jpg',
  './assets/img/perso/isadora-hold.webp',
  './assets/img/perso/isadora-sit.webp',
  './assets/img/perso/isadora-stand.webp',
  './assets/img/perso/juliette-armsup.webp',
  './assets/img/perso/juliette-point.webp',
  './assets/img/perso/juliette-run.webp',
  './assets/img/perso/juliette-shrug.webp',
  './assets/img/perso/juliette-sit.webp',
  './assets/img/perso/juliette-stand.webp',
  './assets/img/perso/livia-armsup.webp',
  './assets/img/perso/livia-hold.webp',
  './assets/img/perso/livia-jump.webp',
  './assets/img/perso/livia-point.webp',
  './assets/img/perso/livia-run.webp',
  './assets/img/perso/livia-shrug.webp',
  './assets/img/perso/livia-sit.webp',
  './assets/img/perso/livia-sleep.webp',
  './assets/img/perso/livia-stand.webp',
  './assets/img/perso/livia-wave.webp',
  './assets/img/perso/maman-armsup.webp',
  './assets/img/perso/maman-hold.webp',
  './assets/img/perso/maman-point.webp',
  './assets/img/perso/maman-sit.webp',
  './assets/img/perso/maman-stand.webp',
  './assets/img/perso/mamie-point.webp',
  './assets/img/perso/mamie-sit.webp',
  './assets/img/perso/mamie-stand.webp',
  './assets/img/perso/pablo-armsup.webp',
  './assets/img/perso/pablo-hold.webp',
  './assets/img/perso/pablo-quatrepattes.webp',
  './assets/img/perso/pablo-sleep.webp',
  './assets/img/perso/pablo-stand.webp',
  './assets/img/perso/pablo-wave.webp',
  './assets/img/perso/roxane-armsup.webp',
  './assets/img/perso/roxane-hold.webp',
  './assets/img/perso/roxane-point.webp',
  './assets/img/perso/roxane-run.webp',
  './assets/img/perso/roxane-shrug.webp',
  './assets/img/perso/roxane-sit.webp',
  './assets/img/perso/roxane-stand.webp',
  './assets/img/perso/roxane-wave.webp',
];

/* addAll() est tout ou rien, et on y tient : si un seul fichier manquait,
   l'installation échoue, l'ancien cache n'est pas supprimé, et l'enfant garde
   la version précédente qui marche. Mettre en cache fichier par fichier
   donnerait une app à moitié installée, donc cassée hors connexion. */
/* Et surtout : on relit les fichiers sur le réseau, pas dans le cache HTTP du
   navigateur. Sans ce « reload », addAll() passe par le cache ordinaire, qui
   garde chaque fichier le temps que l'hébergeur a demandé. Une mise à jour
   pouvait donc installer le nouveau stories.js à côté d'un art.js resté vieux
   de dix minutes — deux versions mélangées dans le même cache, et des planches
   qui se dessinent de travers sans que rien ne signale d'erreur. C'est le genre
   de panne qui ne se voit que sur le téléphone, jamais en développement. */
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION)
      .then(function (c) {
        return c.addAll(FICHIERS.map(function (u) {
          return new Request(u, { cache: 'reload' });
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms.map(function (n) {
        return n === VERSION ? null : caches.delete(n);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* Si le site est servi derrière une porte d'authentification — c'est le cas
   sur Cloudflare Access —, une session expirée ne répond pas par une erreur :
   elle répond par la page de connexion, parfois avec un franc code 200. Mise
   en cache à la place de stories.js, cette page casserait l'app jusqu'au
   prochain changement de VERSION, hors connexion comprise. On ne garde donc
   qu'une réponse qui est bien ce qu'on avait demandé : un fichier same-origin
   n'a aucune raison de rediriger, et seule une navigation attend du HTML. */
function utilisable(requete, r) {
  if (!r || !r.ok || r.type === 'opaque' || r.redirected) return false;
  var navigation = requete.mode === 'navigate' || requete.destination === 'document';
  var type = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  return navigation || type !== 'text/html';
}

/* Cache d'abord : c'est un site figé entre deux mises à jour. On rafraîchit
   la copie en arrière-plan pour que la prochaine ouverture soit à jour. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (rep) {
      var reseau = fetch(e.request).then(function (r) {
        if (utilisable(e.request, r)) {
          var copie = r.clone();
          caches.open(VERSION).then(function (c) { c.put(e.request, copie); });
        }
        return r;
      }).catch(function () { return rep; });
      return rep || reseau;
    })
  );
});
