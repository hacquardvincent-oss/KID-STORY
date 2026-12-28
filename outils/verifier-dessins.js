#!/usr/bin/env node
/* ============================================================
   verifier-dessins.js — le contrôle des illustrations reçues

   On confie les dessins des personnages à un générateur d'images.
   Ces modèles produisent nativement du pixel : quand on leur demande
   du SVG, on reçoit souvent un PNG déguisé (une balise <image> en
   base64) ou une vectorisation automatique à cinquante mille chemins.
   Les deux passent pour du SVG et ruinent l'app — l'un par le poids,
   l'autre par la lenteur.

   Ce script relit un dossier de .svg et signale :
     — un faux SVG : une image bitmap encodée dedans ;
     — une vectorisation automatique : trop lourde, trop de chemins ;
     — un viewBox absent : le dessin ne se cadrera pas ;
     — les pieds qui ne touchent pas le bord du bas (le personnage
       léviterait dans les planches) ;
     — une taille qui saute d'une pose à l'autre ;
     — une pose manquante par rapport à ce que les histoires appellent.

   Emploi :  node outils/verifier-dessins.js <dossier> [personnage]
   ============================================================ */
var fs = require('fs');
var chemin = require('path');

var RACINE = chemin.dirname(chemin.dirname(chemin.resolve(process.argv[1])));
var dossier = process.argv[2];
var qui = process.argv[3];

if (!dossier) {
  console.error('emploi : node outils/verifier-dessins.js <dossier> [personnage]');
  process.exit(2);
}
if (!fs.existsSync(dossier)) {
  console.error('dossier introuvable : ' + dossier);
  process.exit(2);
}

/* ---------- ce que les histoires réclament vraiment ---------- */
function posesAttendues(perso) {
  var src = fs.readFileSync(RACINE + '/assets/js/stories.js', 'utf8');
  var blocs = src.match(/\{[^{}]*\bt:\s*'[A-Za-z0-9_]+'[^{}]*\}/g) || [];
  var vues = {};
  blocs.forEach(function (b) {
    var t = /\bt:\s*'([A-Za-z0-9_]+)'/.exec(b);
    if (!t || t[1] !== perso) return;
    var p = /\bpose:\s*'([a-z]+)'/.exec(b);
    vues[p ? p[1] : 'stand'] = true;
  });
  return Object.keys(vues).sort();
}

/* ---------- les contrôles qui ne demandent pas de navigateur ---------- */
var LOURD = 100 * 1024;          /* au-delà, c'est une vectorisation automatique */
var CHEMINS_MAX = 1500;          /* un dessin écrit à la main en a quelques dizaines */

var fichiers = fs.readdirSync(dossier).filter(function (f) { return /\.svg$/i.test(f); }).sort();
if (!fichiers.length) {
  console.error('aucun .svg dans ' + dossier);
  process.exit(2);
}

var soucis = [];
var fiche = {};

fichiers.forEach(function (f) {
  var p = chemin.join(dossier, f);
  var txt = fs.readFileSync(p, 'utf8');
  var poids = fs.statSync(p).size;
  var nChemins = (txt.match(/<path\b/g) || []).length;
  var d = { fichier: f, poids: poids, chemins: nChemins };

  if (/<image\b/i.test(txt) || /base64/i.test(txt)) {
    soucis.push([f, 'FAUX SVG : il contient une image bitmap encodée — c\'est un PNG déguisé']);
    d.faux = true;
  }
  if (poids > LOURD) {
    soucis.push([f, 'trop lourd : ' + Math.round(poids / 1024) + ' Ko (vectorisation automatique ?)']);
  }
  if (nChemins > CHEMINS_MAX) {
    soucis.push([f, nChemins + ' chemins : vectorisation automatique, illisible et lente']);
  }
  var vb = /viewBox\s*=\s*"([^"]+)"/.exec(txt);
  if (!vb) {
    soucis.push([f, 'pas de viewBox : le dessin ne pourra pas être cadré']);
    /* sans viewBox, toute mesure de géométrie est absurde : on s'arrête là
       pour ce fichier plutôt que d'empiler des reproches en cascade */
    d.faux = true;
  } else d.viewBox = vb[1].trim().split(/[\s,]+/).map(Number);

  fiche[f] = d;
});

/* ---------- la géométrie, si un navigateur est disponible ---------- */
function geometrie(suite) {
  var pw;
  try { pw = require('playwright'); } catch (e) { return suite(null); }
  pw.chromium.launch().then(function (nav) {
    return nav.newPage().then(function (page) {
      var hors = [];
      var suivant = function (i) {
        if (i >= fichiers.length) return nav.close().then(function () { suite(hors); });
        var f = fichiers[i];
        var txt = fs.readFileSync(chemin.join(dossier, f), 'utf8');
        if (fiche[f].faux) return suivant(i + 1);
        return page.setContent('<body style="margin:0">' + txt + '</body>')
          .then(function () {
            return page.evaluate(function () {
              var s = document.querySelector('svg');
              if (!s) return null;
              var vb = s.viewBox.baseVal;
              var b;
              try { b = s.getBBox(); } catch (e) { return null; }
              return { vx: vb.x, vy: vb.y, vw: vb.width, vh: vb.height,
                       bx: b.x, by: b.y, bw: b.width, bh: b.height };
            });
          })
          .then(function (m) {
            if (m) { fiche[f].mesure = m; hors.push([f, m]); }
            return suivant(i + 1);
          }, function () { return suivant(i + 1); });
      };
      return suivant(0);
    });
  }).catch(function () { suite(null); });
}

geometrie(function (mesures) {
  console.log(fichiers.length + ' fichier(s) relus dans ' + dossier);

  if (mesures === null) {
    console.log('(géométrie non contrôlée : playwright absent)');
  } else {
    /* les pieds doivent toucher le bord du bas du canevas */
    var hauteurs = [];
    fichiers.forEach(function (f) {
      var d = fiche[f], m = d.mesure;
      if (!m) return;
      var basCanevas = m.vy + m.vh;
      var basDessin = m.by + m.bh;
      var ecart = basCanevas - basDessin;              /* >0 : le dessin flotte */
      var tolerance = m.vh * 0.02;
      if (ecart > tolerance) {
        soucis.push([f, 'les pieds flottent à ' + Math.round(ecart) +
          ' unités du bord du bas (le personnage lévitera dans les planches)']);
      }
      if (basDessin > basCanevas + tolerance) {
        soucis.push([f, 'le dessin déborde sous le canevas de ' + Math.round(basDessin - basCanevas) + ' unités']);
      }
      /* la taille doit être stable : le saut et la nage ont le droit de sortir du lot */
      if (!m.vh) return;
      if (!/-(jump|swim)\.svg$/i.test(f)) hauteurs.push([f, m.bh / m.vh]);
    });

    if (hauteurs.length > 1) {
      var vals = hauteurs.map(function (h) { return h[1]; });
      var med = vals.slice().sort(function (a, b) { return a - b; })[Math.floor(vals.length / 2)];
      hauteurs.forEach(function (h) {
        var d = Math.abs(h[1] - med) / med;
        if (d > 0.10) {
          soucis.push([h[0], 'taille décalée de ' + Math.round(d * 100) +
            ' % par rapport aux autres poses (le personnage changera de taille d\'une case à l\'autre)']);
        }
      });
    }
  }

  /* les poses manquantes */
  if (qui) {
    var veut = posesAttendues(qui);
    if (!veut.length) {
      console.log('« ' + qui + ' » n\'apparaît dans aucune histoire — nom inconnu ?');
    } else {
      var a = {};
      fichiers.forEach(function (f) {
        var m = /^(.+?)-([a-z]+)\.svg$/i.exec(f);
        if (m) a[m[2].toLowerCase()] = true;
      });
      var manque = veut.filter(function (p) { return !a[p]; });
      console.log(qui + ' : ' + (veut.length - manque.length) + '/' + veut.length + ' poses fournies');
      if (manque.length) console.log('   manquantes : ' + manque.join(', '));
    }
  }

  console.log('');
  var poidsTotal = fichiers.reduce(function (s, f) { return s + fiche[f].poids; }, 0);
  console.log('poids total : ' + Math.round(poidsTotal / 1024) + ' Ko, soit ' +
    Math.round(poidsTotal / fichiers.length / 1024) + ' Ko en moyenne');

  if (!soucis.length) {
    console.log('dessins : rien à signaler — intégrables tels quels');
    process.exit(0);
  }
  console.log('');
  console.log(soucis.length + ' point(s) à corriger :');
  soucis.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
  soucis.forEach(function (s) { console.log('   ' + s[0] + ' — ' + s[1]); });
  process.exit(1);
});
