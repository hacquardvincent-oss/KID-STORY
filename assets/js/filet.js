/* ============================================================
   filet.js — le filet de sécurité

   Une app installée sur un téléphone ne se débogue pas. Quand elle casse,
   elle casse en silence : l'écran reste vide, et l'adulte n'a rien à
   raconter sinon « ça ne marche pas ». On ne peut pas poser un point
   d'arrêt dans la chambre d'un enfant à 20 h 30.

   Ce fichier est donc chargé en premier, avant tous les autres, et il fait
   trois choses :

     1. il attrape les erreurs et les écrit à l'écran, lisiblement, avec la
        version en cache — une photo de l'écran suffit alors à comprendre ;
     2. il vérifie que les quatre fichiers de l'app viennent bien de la même
        version, parce qu'un cache à moitié renouvelé en mélange deux ;
     3. il offre un bouton pour tout vider et recharger, qui est la seule
        réparation possible depuis un téléphone.

   Le tampon de version est écrit à la DERNIÈRE ligne de chaque fichier.
   C'est délibéré : un fichier tronqué ou mal mis en cache ne s'exécute pas
   jusqu'au bout, donc il ne tamponne pas, et son absence le dénonce.
   ============================================================ */
(function () {
  'use strict';

  var ATTENDUS = ['art', 'stories', 'games', 'app'];
  var affiche = false;

  function texte(n) { return document.createTextNode(n); }

  function bande(titre, lignes) {
    if (affiche) return;           /* une seule bande : la première erreur est la bonne */
    affiche = true;
    var d = document.createElement('div');
    d.setAttribute('role', 'alert');
    d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;' +
      'background:#c0392b;color:#fff;font:13px/1.45 ui-monospace,Menlo,Consolas,monospace;' +
      'padding:12px 14px;max-height:55vh;overflow:auto;box-shadow:0 -4px 16px rgba(0,0,0,.35)';

    var h = document.createElement('strong');
    h.appendChild(texte(titre));
    h.style.cssText = 'display:block;font-size:14px;margin-bottom:6px';
    d.appendChild(h);

    lignes.forEach(function (l) {
      var p = document.createElement('div');
      p.style.cssText = 'white-space:pre-wrap;word-break:break-word';
      p.appendChild(texte(l));
      d.appendChild(p);
    });

    var b = document.createElement('button');
    b.appendChild(texte('Vider le cache et recharger'));
    b.style.cssText = 'margin-top:10px;padding:9px 14px;font:inherit;font-weight:700;' +
      'border:0;border-radius:8px;background:#fff;color:#c0392b';
    b.onclick = function () { b.disabled = true; vider(true); };
    d.appendChild(b);

    (document.body || document.documentElement).appendChild(d);
  }

  /* Vider veut dire : les caches du service worker, puis le service worker
     lui-même. Sans la désinscription, celui qui est déjà installé remettrait
     aussitôt les mêmes fichiers en place. */
  function vider(recharger) {
    var travaux = [];
    if (window.caches && caches.keys) {
      travaux.push(caches.keys().then(function (n) {
        return Promise.all(n.map(function (c) { return caches.delete(c); }));
      }));
    }
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      travaux.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
        return Promise.all(rs.map(function (r) { return r.unregister(); }));
      }));
    }
    return Promise.all(travaux)['catch'](function () {})
      .then(function () { if (recharger) location.reload(true); });
  }

  function versions() {
    var v = window.VERSIONS || {};
    return ATTENDUS.map(function (n) { return n + '=' + (v[n] || 'ABSENT'); }).join('  ');
  }

  /* ---------------- 1. les erreurs ---------------- */
  window.addEventListener('error', function (e) {
    var ou = (e.filename || '?').split('/').pop() + ':' + (e.lineno || '?');
    bande('L\u2019app a rencontr\u00e9 une erreur', [
      String((e.error && e.error.message) || e.message || e),
      ou,
      versions()
    ]);
  });

  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    bande('L\u2019app a rencontr\u00e9 une erreur', [
      String((r && r.message) || r),
      'promesse non rattrap\u00e9e',
      versions()
    ]);
  });

  /* ---------------- 2. la cohérence du cache ---------------- */
  /* Un cache à moitié renouvelé mélange deux versions de l'app : le nouveau
     stories.js à côté de l'ancien art.js, par exemple. Rien ne plante
     forcément — ça dessine seulement de travers. On le détecte au tampon. */
  function verifier() {
    var v = window.VERSIONS || {};
    var manquants = ATTENDUS.filter(function (n) { return !v[n]; });
    var trouvees = ATTENDUS.map(function (n) { return v[n]; }).filter(Boolean);
    var melange = trouvees.length > 1 && trouvees.some(function (x) { return x !== trouvees[0]; });
    if (!manquants.length && !melange) return;

    /* On ne se répare qu'une fois par session, et jamais hors connexion :
       vider le cache sans réseau laisserait l'enfant devant une page blanche,
       ce qui est pire que l'app de travers. */
    var dejaTente = false;
    try { dejaTente = sessionStorage.getItem('livia.reparation') === '1'; } catch (e) {}

    if (!dejaTente && navigator.onLine !== false) {
      try { sessionStorage.setItem('livia.reparation', '1'); } catch (e) {}
      vider(true);
      return;
    }

    bande(manquants.length ? 'Un fichier de l\u2019app manque' : 'Deux versions m\u00e9lang\u00e9es',
      [versions(), navigator.onLine === false ? 'hors connexion' : 'la r\u00e9paration automatique n\u2019a pas suffi']);
  }

  window.addEventListener('load', function () { setTimeout(verifier, 0); });

  /* ---------------- 3. la porte de sortie ---------------- */
  window.Filet = { vider: vider, versions: versions, bande: bande };
})();
