#!/usr/bin/env node
/* ============================================================
   verifier-version.js

   Les quatre fichiers de l'app tamponnent leur version à leur dernière
   ligne, et filet.js compare ces tampons au démarrage pour détecter un
   cache à moitié renouvelé. Encore faut-il qu'ils disent tous la même
   chose, et la même que le service worker — sinon le filet crie au loup
   à chaque chargement, l'app se vide toute seule, et on a fabriqué la
   panne qu'on voulait détecter.

       node outils/verifier-version.js
   ============================================================ */
var fs = require('fs'), p = require('path');
var racine = p.join(__dirname, '..');
var soucis = 0;

function lire(f) { return fs.readFileSync(p.join(racine, f), 'utf8'); }

var sw = (lire('sw.js').match(/var VERSION = '([^']+)'/) || [])[1];
if (!sw) { console.log('  ✗ sw.js : VERSION introuvable'); process.exit(1); }
console.log('service worker : ' + sw);

['art', 'stories', 'games', 'app'].forEach(function (nom) {
  var src = lire('assets/js/' + nom + '.js');
  var m = src.match(/\(window\.VERSIONS = window\.VERSIONS \|\| \{\}\)\['([a-z]+)'\] = '([^']+)';\s*$/);
  if (!m) { console.log('  ✗ ' + nom + '.js : pas de tampon en dernière ligne'); soucis++; return; }
  if (m[1] !== nom) { console.log('  ✗ ' + nom + '.js : tampon au nom de « ' + m[1] + ' »'); soucis++; }
  if (m[2] !== sw) { console.log('  ✗ ' + nom + '.js : ' + m[2] + ' au lieu de ' + sw); soucis++; }
});

/* filet.js doit être chargé avant les autres, sinon il n'attrape rien */
var html = lire('index.html');
var ordre = (html.match(/assets\/js\/[a-z]+\.js/g) || []);
if (ordre[0] !== 'assets/js/filet.js') {
  console.log('  ✗ index.html : filet.js n\'est pas le premier script (' + ordre[0] + ')');
  soucis++;
}
if (lire('sw.js').indexOf('./assets/js/filet.js') < 0) {
  console.log('  ✗ sw.js : filet.js absent de la liste des fichiers'); soucis++;
}

console.log(soucis ? '\n' + soucis + ' problème(s)' : 'versions : tout concorde');
process.exit(soucis ? 1 : 0);
