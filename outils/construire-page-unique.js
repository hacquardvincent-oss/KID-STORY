#!/usr/bin/env node
/* ============================================================
   construire-page-unique.js

   Fabrique une version du site en UN SEUL FICHIER HTML, avec le
   CSS, le JavaScript et la police embarqués. Pratique pour :
     - envoyer le site par mail / message,
     - le déposer sur n'importe quel hébergeur,
     - le garder sur le téléphone hors connexion.

   Usage :  node outils/construire-page-unique.js
   Sortie :  dist/histoires-de-livia.html
   ============================================================ */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

/* --- les peintures des personnages deviennent des data: URI ---
   art.js les charge depuis assets/img/perso/ ; dans un fichier unique ce
   dossier n'existe pas, alors on remplit sa table d'incrustation. */
function peinturesIncrustees() {
  const dir = path.join(ROOT, 'assets/img/perso');
  if (!fs.existsSync(dir)) return '';
  const fichiers = fs.readdirSync(dir).filter((f) => /\.(webp|png)$/i.test(f)).sort();
  if (!fichiers.length) return '';
  const table = fichiers.map((f) => {
    const type = /\.webp$/i.test(f) ? 'image/webp' : 'image/png';
    return JSON.stringify(f) + ':"data:' + type + ';base64,' + b64('assets/img/perso/' + f) + '"';
  }).join(',');
  return '\n;(function(){var d=Art&&Art.peintData;if(d){var t={' + table +
    '};for(var k in t)d[k]=t[k];}})();\n';
}

/* --- les décors peints, de même ---
   Attention au poids : un décor pèse ~320 Ko, et le base64 ajoute un tiers.
   Les 37 décors de la charte feraient donc à eux seuls ~16 Mo dans le
   fichier unique. Si ce chiffre devient gênant, c'est ce build-là qu'il
   faudra revoir, pas le dossier assets/ que sert GitHub Pages. */
function decorsIncrustes() {
  const dir = path.join(ROOT, 'assets/img/decor');
  if (!fs.existsSync(dir)) return '';
  const fichiers = fs.readdirSync(dir).filter((f) => /\.jpg$/i.test(f)).sort();
  if (!fichiers.length) return '';
  const table = fichiers.map((f) =>
    JSON.stringify(f) + ':"data:image/jpeg;base64,' + b64('assets/img/decor/' + f) + '"'
  ).join(',');
  return '\n;(function(){var d=Art&&Art.decorData;if(d){var t={' + table +
    '};for(var k in t)d[k]=t[k];}})();\n';
}

/* --- CSS : polices et images deviennent des data: URI --- */
let css = read('assets/css/style.css');
css = css.replace(/url\('\.\.\/fonts\/([^']+)'\)/g, (_, file) =>
  "url('data:font/woff2;base64," + b64('assets/fonts/' + file) + "')");
css = css.replace(/url\('\.\.\/img\/([^']+)'\)/g, (_, file) =>
  "url('data:image/png;base64," + b64('assets/img/' + file) + "')");

/* --- HTML : on ne garde que le contenu du <body> --- */
const html = read('index.html');
const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));
const content = body
  .replace(/<script src="[^"]*"><\/script>\s*/g, '')
  .trim();

/* --- JavaScript --- */
/* même ordre que dans index.html : app.js a besoin de Jeux au démarrage */
const js = ['assets/js/filet.js', 'assets/js/art.js'].map(read).join('\n')
  /* les peintures s'incrustent juste après art.js, qui expose la table */
  + peinturesIncrustees()
  + decorsIncrustes()
  + ['assets/js/stories.js', 'assets/js/games.js', 'assets/js/app.js'].map(read).join('\n');

/* --- assemblage ---
   Volontairement sans <html>/<head>/<body> : le fichier reste
   valide tel quel dans un navigateur, et il peut aussi être servi
   par un hébergeur qui fournit sa propre enveloppe. */
const out = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Les histoires de Livia</title>
<style>
${css}
</style>

${content}

<script>
${js}
<\/script>
`;

const dir = path.join(ROOT, 'dist');
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'histoires-de-livia.html');
fs.writeFileSync(file, out, 'utf8');

console.log('Écrit : ' + path.relative(ROOT, file) +
  '  (' + Math.round(out.length / 1024) + ' Ko)');
