#!/usr/bin/env node
/* ============================================================
   indexer-peintures.js — tenir à jour le registre des peintures

   Les personnages peints vivent dans assets/img/perso/, nommés
   <personnage>-<pose>.webp. Le moteur a besoin de connaître la taille
   de chaque canevas : son bord du bas est le point d'appui au sol, et
   un personnage en l'air laisse du vide sous ses pieds à l'intérieur.

   Tenir ce registre à la main ne tient pas la distance — il y a 209
   dessins à produire. Ce script relit le dossier, lit l'en-tête de
   chaque image, et réécrit :
     — le bloc PEINTS d'assets/js/art.js, entre ses deux repères ;
     — la liste des peintures dans sw.js, pour le cache hors connexion.

   Emploi :  node outils/indexer-peintures.js
   ============================================================ */
var fs = require('fs');
var chemin = require('path');

var RACINE = chemin.dirname(chemin.dirname(chemin.resolve(process.argv[1])));
var DOSSIER = chemin.join(RACINE, 'assets/img/perso');

/* ---------- lire la taille d'un WebP sans le décoder ----------
   Un WebP est un conteneur RIFF. Trois formes existent : VP8X (étendu,
   celui que produit un export avec transparence), VP8L (sans perte) et
   VP8 (avec perte). Chacune range ses dimensions ailleurs. */
function tailleWebp(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  var tag = buf.toString('ascii', 12, 16);
  if (tag === 'VP8X') {
    return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  }
  if (tag === 'VP8L') {
    var b = buf.readUInt32LE(21);
    return { w: 1 + (b & 0x3fff), h: 1 + ((b >> 14) & 0x3fff) };
  }
  if (tag === 'VP8 ') {
    return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

function tailePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

if (!fs.existsSync(DOSSIER)) {
  console.log('aucun dossier assets/img/perso — rien à indexer');
  process.exit(0);
}

var fichiers = fs.readdirSync(DOSSIER)
  .filter(function (f) { return /\.(webp|png)$/i.test(f); })
  .sort();

var entrees = [];
var refuses = [];
fichiers.forEach(function (f) {
  var m = /^([A-Za-z0-9_]+)-([a-z]+)\.(webp|png)$/.exec(f);
  if (!m) { refuses.push([f, 'nom hors format <personnage>-<pose>']); return; }
  var buf = fs.readFileSync(chemin.join(DOSSIER, f));
  var t = /\.webp$/i.test(f) ? tailleWebp(buf) : tailePng(buf);
  if (!t) { refuses.push([f, 'en-tête illisible']); return; }
  entrees.push({ f: f, perso: m[1], pose: m[2], w: t.w, h: t.h });
});

/* ---------- le bloc PEINTS d'art.js ---------- */
var DEBUT = '  /* <<< peintures : bloc tenu par outils/indexer-peintures.js >>> */';
var FIN = '  /* <<< fin des peintures >>> */';

var lignes = entrees.map(function (e) {
  return "    '" + e.perso + ':' + e.pose + "': { f: '" + e.f + "', w: " + e.w + ', h: ' + e.h + ' }';
});
var bloc = DEBUT + '\n  var PEINTS = {' +
  (lignes.length ? '\n' + lignes.join(',\n') + '\n  ' : '') + '};\n' + FIN;

var pArt = chemin.join(RACINE, 'assets/js/art.js');
var art = fs.readFileSync(pArt, 'utf8');
var i = art.indexOf(DEBUT), j = art.indexOf(FIN);
if (i < 0 || j < 0) {
  console.error('les repères du bloc PEINTS sont absents d\'art.js — ajoute-les d\'abord');
  process.exit(2);
}
art = art.slice(0, i) + bloc + art.slice(j + FIN.length);
fs.writeFileSync(pArt, art);

/* ---------- la liste du service worker ---------- */
var pSw = chemin.join(RACINE, 'sw.js');
var sw = fs.readFileSync(pSw, 'utf8');
var sansPeintures = sw.replace(/\n\s*'\.\/assets\/img\/perso\/[^']+',?/g, '');
var ancre = "  './assets/icons/apple-touch-icon.png'";
if (sansPeintures.indexOf(ancre) < 0) {
  console.error('ancre introuvable dans sw.js');
  process.exit(2);
}
var liste = entrees.map(function (e) { return "  './assets/img/perso/" + e.f + "'"; });
sw = sansPeintures.replace(ancre, ancre + (liste.length ? ',\n' + liste.join(',\n') : ''));
fs.writeFileSync(pSw, sw);

/* ---------- le compte rendu ---------- */
var parPerso = {};
entrees.forEach(function (e) { (parPerso[e.perso] = parPerso[e.perso] || []).push(e.pose); });
var noms = Object.keys(parPerso).sort();
console.log(entrees.length + ' peinture(s) indexée(s), ' + noms.length + ' personnage(s)');
noms.forEach(function (n) {
  console.log('   ' + n + ' : ' + parPerso[n].length + ' pose(s) — ' + parPerso[n].sort().join(', '));
});
if (refuses.length) {
  console.log('');
  console.log(refuses.length + ' fichier(s) ignoré(s) :');
  refuses.forEach(function (r) { console.log('   ' + r[0] + ' — ' + r[1]); });
}
console.log('');
console.log('art.js et sw.js mis à jour. Pense à la version du service worker.');
