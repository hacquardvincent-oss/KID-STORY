#!/usr/bin/env node
/* ============================================================
   indexer-decors.js — tenir à jour le registre des décors peints

   Les décors peints vivent dans assets/img/decor/, nommés
   <lieu>-<moment>.jpg. Contrairement aux personnages, leur taille n'a
   pas à être connue : un décor remplit toute la case.

   Ce script relit le dossier et réécrit :
     — le bloc DECORS d'assets/js/art.js, entre ses deux repères ;
     — la liste des décors dans sw.js, pour le cache hors connexion.

   Il refuse un nom dont le lieu n'est pas l'un des douze de l'app, ou
   dont le moment n'est pas l'un des quatre : une faute de frappe
   donnerait un fichier mis en cache et jamais affiché.

   Emploi :  node outils/indexer-decors.js
   ============================================================ */
var fs = require('fs');
var chemin = require('path');

var RACINE = chemin.dirname(chemin.dirname(chemin.resolve(process.argv[1])));
var DOSSIER = chemin.join(RACINE, 'assets/img/decor');

var LIEUX = ['beach', 'bedroom', 'camp', 'creek', 'forest', 'garden',
  'hill', 'plain', 'road', 'sea', 'snow', 'village'];
var MOMENTS = ['jour', 'sunset', 'gris', 'night'];

var fichiers = fs.existsSync(DOSSIER)
  ? fs.readdirSync(DOSSIER).filter(function (f) { return /\.jpg$/i.test(f); }).sort()
  : [];

var entrees = [];
var refuses = [];
fichiers.forEach(function (f) {
  var m = /^([a-z]+)-([a-z]+)\.jpg$/.exec(f);
  if (!m) { refuses.push([f, 'nom hors format <lieu>-<moment>.jpg']); return; }
  if (LIEUX.indexOf(m[1]) < 0) { refuses.push([f, 'lieu inconnu : ' + m[1]]); return; }
  if (MOMENTS.indexOf(m[2]) < 0) { refuses.push([f, 'moment inconnu : ' + m[2]]); return; }
  entrees.push({ f: f, lieu: m[1], moment: m[2] });
});

/* ---------- le bloc DECORS d'art.js ---------- */
var DEBUT = '  /* <<< decors : bloc tenu par outils/indexer-decors.js >>> */';
var FIN = '  /* <<< fin des decors >>> */';

var lignes = entrees.map(function (e) { return "    '" + e.f + "': 1"; });
var bloc = DEBUT + '\n  var DECORS = {' +
  (lignes.length ? '\n' + lignes.join(',\n') + '\n  ' : '') + '};\n' + FIN;

var pArt = chemin.join(RACINE, 'assets/js/art.js');
var art = fs.readFileSync(pArt, 'utf8');
var i = art.indexOf(DEBUT), j = art.indexOf(FIN);
if (i < 0 || j < 0) {
  console.error('les repères du bloc DECORS sont absents d\'art.js — ajoute-les d\'abord');
  process.exit(2);
}
art = art.slice(0, i) + bloc + art.slice(j + FIN.length);
fs.writeFileSync(pArt, art);

/* ---------- la liste du service worker ---------- */
var pSw = chemin.join(RACINE, 'sw.js');
var sw = fs.readFileSync(pSw, 'utf8');
var sansDecors = sw.replace(/\n\s*'\.\/assets\/img\/decor\/[^']+',?/g, '');
var ancre = "  './assets/icons/apple-touch-icon.png'";
if (sansDecors.indexOf(ancre) < 0) {
  console.error('ancre introuvable dans sw.js');
  process.exit(2);
}
var liste = entrees.map(function (e) { return "  './assets/img/decor/" + e.f + "'"; });
sw = sansDecors.replace(ancre, ancre + (liste.length ? ',\n' + liste.join(',\n') : ''));
fs.writeFileSync(pSw, sw);

/* ---------- le compte rendu ---------- */
var poids = entrees.reduce(function (n, e) {
  return n + fs.statSync(chemin.join(DOSSIER, e.f)).size;
}, 0);
var parLieu = {};
entrees.forEach(function (e) { (parLieu[e.lieu] = parLieu[e.lieu] || []).push(e.moment); });
var noms = Object.keys(parLieu).sort();
console.log(entrees.length + ' décor(s) indexé(s), ' + noms.length + ' lieu(x), '
  + Math.round(poids / 1024) + ' Ko au total');
noms.forEach(function (n) {
  console.log('   ' + n + ' : ' + parLieu[n].sort().join(', '));
});
if (refuses.length) {
  console.log('');
  console.log(refuses.length + ' fichier(s) ignoré(s) :');
  refuses.forEach(function (r) { console.log('   ' + r[0] + ' — ' + r[1]); });
}
console.log('');
console.log('art.js et sw.js mis à jour. Pense à la version du service worker.');
