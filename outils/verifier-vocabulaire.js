#!/usr/bin/env node
/* ============================================================
   verifier-vocabulaire.js

   Les contrôles précédents étaient trop polis. Le moteur de dessin
   retombe en silence sur ses valeurs par défaut :

       var bgFn = BG[s.bg] || BG.plain;     // décor inconnu -> fond vide
       var fn = ITEMS[it.t]; if (!fn) return '';   // objet inconnu -> rien

   Une faute de frappe dans un nom ne casse donc rien : elle efface
   simplement un personnage ou un décor, sans un mot. Et verifier-compo.js
   ne voyait rien non plus, puisqu'il ignorait les objets absents de
   boites.json. Ici, tout ce qui n'existe pas est une erreur.

       node outils/verifier-vocabulaire.js
   ============================================================ */
var fs = require('fs');
global.window = {};
eval(fs.readFileSync(__dirname + '/../assets/js/art.js', 'utf8'));
eval(fs.readFileSync(__dirname + '/../assets/js/stories.js', 'utf8'));
var Art = window.Art;

var DECORS = 'beach bedroom camp creek forest garden hill plain road sea snow village'.split(' ');
var TEMPS = 'day morning sunset night gris snow snownight'.split(' ');
/* Les vocabulaires sont relus dans art.js plutôt que recopiés ici : une liste
   écrite à la main se désynchronise, et elle accuse alors les histoires d'une
   faute qui est la sienne. C'est arrivé : « sleep » était donné pour une humeur
   inconnue alors que le moteur la dessine depuis toujours. */
var SRC = fs.readFileSync(__dirname + '/../assets/js/art.js', 'utf8');
function vocabulaire(champ) {
  var re = new RegExp(champ + " === '([a-z]+)'", 'g'), m, out = {};
  while ((m = re.exec(SRC))) out[m[1]] = 1;
  return Object.keys(out);
}
/* « stand » et « sleep » ne sont comparés nulle part : l'un est le défaut,
   l'autre une pose que seuls les décors de nuit utilisent. */
var POSES = vocabulaire('pose').concat(['stand', 'sleep']);
var HUMEURS = vocabulaire('mood');
var ITEMS = Art.items();

var soucis = 0, planches = 0;
function pb(ou, m) { console.log('  ✗ ' + ou + ' : ' + m); soucis++; }

function verifierScene(ou, sc) {
  if (!sc) return pb(ou, 'scène absente');
  planches++;
  if (sc.bg === undefined) pb(ou, 'pas de décor (bg)');
  else if (DECORS.indexOf(sc.bg) < 0) pb(ou, 'décor inconnu « ' + sc.bg + ' »');
  if (sc.time !== undefined && TEMPS.indexOf(sc.time) < 0)
    pb(ou, 'moment inconnu « ' + sc.time + ' »');

  ['back', 'items', 'front'].forEach(function (couche) {
    (sc[couche] || []).forEach(function (it, k) {
      var ou2 = ou + ' ' + couche + '[' + k + ']';
      if (!it.t) return pb(ou2, 'objet sans nom');
      if (!ITEMS[it.t]) return pb(ou2, 'objet inconnu « ' + it.t +' » (il ne se dessine pas)');
      if (it.pose !== undefined && POSES.indexOf(it.pose) < 0)
        pb(ou2, 'pose inconnue « ' + it.pose + ' » sur ' + it.t);
      if (it.mood !== undefined && HUMEURS.indexOf(it.mood) < 0)
        pb(ou2, 'humeur inconnue « ' + it.mood + ' » sur ' + it.t);
    });
  });

  /* le contrôle qui compte vraiment : la planche dessine-t-elle quelque chose ? */
  var svg = Art.scene(sc);
  var formes = (svg.match(/<(path|circle|ellipse|rect|polygon|polyline)\b/g) || []).length;
  if (sc.peint) {
    /* Une planche peinte ne se compte pas en formes mais en images : le
       décor en est une, chaque personnage une autre. Le seuil de douze
       formes n'y veut rien dire — une belle case peinte en a deux. On
       vérifie donc qu'il y a bien un décor ET quelqu'un dessus. */
    var images = (svg.match(/<image\b/g) || []).length;
    if (images < 2) pb(ou, 'planche peinte presque vide : ' + images + ' image(s)');
  } else if (formes < 12) {
    pb(ou, 'planche quasi vide : ' + formes + ' formes seulement');
  }
}

UNIVERSES.forEach(function (u) {
  u.stories.forEach(function (st) {
    var base = u.id + '/' + st.id;
    verifierScene(base + ' couverture', st.cover);
    if (st.blocs) {
      Object.keys(st.blocs).forEach(function (nom) {
        st.blocs[nom].pages.forEach(function (p, i) {
          verifierScene(base + ' ' + nom + '#' + i, p.scene);
          (p.choix ? p.choix.options : []).forEach(function (o) {
            if (!ITEMS[o.v]) pb(base + ' ' + nom + '#' + i, 'bouton de choix inconnu « ' + o.v + ' »');
          });
        });
      });
    } else {
      st.pages.forEach(function (p, i) { verifierScene(base + ' #' + i, p.scene); });
    }
  });
});

console.log('\n' + planches + ' planches relues sur leur vocabulaire');
console.log(soucis ? '\n' + soucis + ' problème(s)' : 'vocabulaire : rien à signaler');
process.exit(soucis ? 1 : 0);
