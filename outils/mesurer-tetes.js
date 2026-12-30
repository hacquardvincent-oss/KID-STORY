#!/usr/bin/env node
/*
  mesurer-tetes.js — rend chaque personnage vectoriel seul, pour qu'on puisse
  mesurer sa tête et y caler la peinture correspondante.

      node outils/mesurer-tetes.js livia peppa bluey
      node outils/mesurer-tetes.js            (tout le casting)

  Pourquoi ce détour. L'écart entre les yeux cale les poses D'UN MÊME
  personnage, et rien de plus : il est propre à un visage. Entre deux
  personnages il ne dit rien — un cochon a les yeux plus écartés qu'une
  fillette, à taille égale. L'échelle d'un personnage peint par rapport au
  reste du casting est donc une mesure à part, et c'est la TÊTE qui sert de
  repère, pas la stature : à hauteur égale, une silhouette de deux têtes écrase
  une silhouette de deux têtes et demie.

  Le script écrit un PNG par personnage dans dist/tetes/, à une échelle connue
  (ECHELLE pixels pour une unité de scène). Un script Python mesure ensuite la
  largeur de la figure à la ligne des yeux, sur le vectoriel comme sur la
  peinture, et le rapport des deux donne le k à écrire dans PEINT_ECHELLE.

  Il faut un serveur local sur le port 8899.
*/

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const RACINE = path.join(__dirname, '..');
const SORTIE = path.join(RACINE, 'dist', 'tetes');
const PORT = 8899;
const ECHELLE = 4;            /* pixels par unité de scène */

async function main() {
  const voulus = process.argv.slice(2);
  fs.mkdirSync(SORTIE, { recursive: true });

  const nav = await chromium.launch();
  const page = await nav.newPage({ viewport: { width: 900, height: 700 } });
  const soucis = [];
  page.on('console', m => { if (m.type() === 'error') soucis.push(m.text()); });

  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });

  const noms = await page.evaluate(() => Object.keys(Art.chars()));
  const liste = voulus.length ? voulus.filter(n => noms.includes(n)) : noms;
  const inconnus = voulus.filter(n => !noms.includes(n));
  if (inconnus.length) console.log('inconnu(s) du casting :', inconnus.join(', '));
  if (!liste.length) { console.log('rien à mesurer.'); await nav.close(); return 1; }

  for (const nom of liste) {
    /* Le personnage SEUL, sur fond transparent. Surtout pas Art.scene, qui
       peint un décor complet même avec des listes vides : on n'aurait aucun
       moyen de distinguer la figure du ciel. On appelle donc directement sa
       fonction de dessin. Le dessin part des pieds et monte, d'où le
       translate en bas du cadre. */
    await page.evaluate(({ nom, ECHELLE, L, H }) => {
      const dessin = Art.items()[nom]({ t: nom, pose: 'stand' });
      document.body.style.margin = '0';
      /* Fond magenta pur : la feuille de style de l'app pose un fond opaque,
         donc une capture « sans fond » ressort quand même aplatie. Aucun
         personnage n'emploie cette teinte, elle se retire donc sans risque. */
      document.body.innerHTML =
        '<div id="cible" style="background:#ff00ff;width:' + L + 'px;height:' + H + 'px">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="' + L + '" height="' + H + '">' +
        '<g transform="translate(' + (L / 2) + ',' + (H - ECHELLE * 10) + ') scale(' + ECHELLE + ')">' +
        dessin + '</g></svg></div>';
    }, { nom, ECHELLE, L: 1400, H: 1400 });
    await page.locator("#cible").screenshot({ path: path.join(SORTIE, nom + ".png") });
    process.stdout.write('.');
  }

  await nav.close();
  console.log('\n%d personnage(s) rendu(s) dans dist/tetes/, à %d px par unité de scène.',
    liste.length, ECHELLE);
  if (soucis.length) {
    console.log('\n%d erreur(s) console :', soucis.length);
    soucis.slice(0, 5).forEach(s => console.log('  ' + s));
    return 1;
  }
  return 0;
}

main().then(c => process.exit(c || 0), e => { console.error(e); process.exit(1); });
