#!/usr/bin/env node
/* ============================================================
   comparer-echelles.js — choisir l'échelle d'un personnage peint

   Le calage ENTRE les poses d'un même personnage est automatique :
   outils/generation/preparer.py les met toutes au même écart entre les
   yeux. Le calage entre le PERSONNAGE PEINT et le reste du casting, lui,
   ne l'est pas, et ne peut pas l'être.

   On pourrait croire qu'il suffit de donner à la peinture le même écart
   entre les yeux qu'au dessin qu'elle remplace. Essayé, et faux : la
   peinture a une tête bien plus large autour des mêmes yeux. Sur Livia,
   cette règle donne 0,309 là où l'oeil demande 0,26 — 19 % d'écart, très
   visible dans la case.

   C'est donc un jugement. Ce script le rend rapide : il rend une vraie
   planche contenant le personnage, à plusieurs échelles, empilées dans
   une seule image. On regarde, on choisit, on reporte le chiffre dans
   PEINT_ECHELLE d'art.js.

   Emploi :  node outils/comparer-echelles.js [personnage...]
             (sans argument : tous ceux qui ont des peintures)
   ============================================================ */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const RACINE = path.dirname(path.dirname(path.resolve(process.argv[1])));
const SORTIE = path.join(RACINE, 'dist', 'echelles');
const ECHELLES = [0.22, 0.26, 0.30];
const PORT = process.env.PORT || 8899;

(async () => {
  const demandes = process.argv.slice(2);
  fs.mkdirSync(SORTIE, { recursive: true });

  const nav = await chromium.launch();
  const page = await nav.newPage({ viewport: { width: 860, height: 700 }, deviceScaleFactor: 2 });
  await page.goto('http://localhost:' + PORT + '/', { waitUntil: 'networkidle' });

  const persos = await page.evaluate(function (d) {
    var tous = {};
    for (var k in Art.peints) tous[k.split(':')[0]] = true;
    return d.length ? d : Object.keys(tous);
  }, demandes);

  if (!persos.length) {
    console.log('aucun personnage peint — rien à comparer');
    await nav.close();
    return;
  }

  for (const perso of persos) {
    /* une planche où le personnage côtoie quelqu'un d'autre : sans voisin,
       il n'y a pas d'échelle à juger */
    const trouve = await page.evaluate(function (perso) {
      var u, h, p, items, i, noms;
      for (u = 0; u < UNIVERSES.length; u++) {
        var un = UNIVERSES[u];
        var lst = un.stories || [];
        for (h = 0; h < lst.length; h++) {
          var hi = lst[h];
          var pgs = hi.pages || [];   /* les histoires à choix n'ont pas de pages */
          for (p = 0; p < pgs.length; p++) {
            var sc = pgs[p].scene || {};
            items = (sc.back || []).concat(sc.items || [], sc.front || []);
            noms = {};
            var a = false;
            for (i = 0; i < items.length; i++) {
              if (Art.chars()[items[i].t]) noms[items[i].t] = true;   /* les voisins : des personnages */
              if (items[i].t === perso) a = true;
            }
            if (a && Object.keys(noms).length >= 2) {
              return { u: un.id, h: hi.id, p: p };
            }
          }
        }
      }
      return null;
    }, perso);

    if (!trouve) {
      console.log(perso + ' : aucune planche avec un voisin — ignoré');
      continue;
    }

    const bouts = [];
    for (const k of ECHELLES) {
      await page.evaluate(function (a) {
        for (var key in Art.peints) {
          if (key.split(':')[0] === a.perso) Art.peints[key].k = a.k;
        }
      }, { perso: perso, k: k });
      await page.goto('http://localhost:' + PORT + '/#/u/' + trouve.u + '/' + trouve.h,
        { waitUntil: 'networkidle' });
      await page.waitForTimeout(900);
      const f = path.join(SORTIE, perso + '-' + k + '.png');
      await page.locator('.panel').nth(trouve.p).screenshot({ path: f });
      bouts.push({ f: f, k: k });
    }
    console.log(perso + ' : ' + bouts.length + ' échelles sur ' + trouve.u + '/' + trouve.h
      + ' planche ' + (trouve.p + 1));
  }

  await nav.close();
  console.log('');
  console.log('Images dans dist/echelles/. Choisis, puis reporte le chiffre dans');
  console.log('la table PEINT_ECHELLE d\'assets/js/art.js.');
})();
