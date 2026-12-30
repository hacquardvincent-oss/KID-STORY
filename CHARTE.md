# Charte graphique — « Aquarelle d'album »

Cette charte remplace « Conte de Fées Moderne & Tactile ». Elle ne propose rien :
tout ce qui suit est **relevé sur les images du dossier**, onze fichiers mesurés —
quatre décors (chambre, classe, jardin, parc) et sept personnages (Peppa debout et
bras levés, Bluey, Isadora, Juliette, Elsa, M. Câlin).

La règle de lecture : un chiffre donné ici a été mesuré. Quand je propose sans
avoir mesuré, c'est écrit.

---

## 1. Le constat qui commande tout le reste

**Cet univers n'a pas de sombre.**

Part des pixels sous la luminance 70, sur les onze images :

| image | part sombre | | image | part sombre |
|---|---|---|---|---|
| chambre | 0,0 % | | bluey | 2,8 % |
| classe | 0,0 % | | isadora | 2,6 % |
| parc | 0,1 % | | jardin | 1,8 % |
| elsa | 0,1 % | | les autres | < 1 % |

Le noir pur n'apparaît nulle part. Les seuls points vraiment sombres sont les
pupilles, et encore : `#1C1F1C` sur Bluey, `#2D1D13` sur Isadora — jamais `#000`.

Luminance moyenne du corpus : **180**. Saturation moyenne : **0,32**.

La charte actuelle travaille à contre-courant de ça. `--ink: #3A2E4C` cerne
chaque forme à la luminance 60, `--nuit-1: #1F294D` remplit l'écran de Bubble Pop
à la luminance 50, `--rose: #FF6B9E` et `--or: #FFC83D` saturent à 0,58 et 0,76
quand le corpus tient à 0,32. Ce n'est pas une question de goût : les deux
systèmes ne peuvent pas cohabiter dans la même case.

---

## 2. La palette

Sept teintes, relevées par quantification des couleurs dominantes.

| rôle | valeur | lum. | sat. | d'où elle vient |
|---|---|---|---|---|
| **Papier** | `#F9F7EC` | 244 | 0,05 | le blanc des quatre décors, identique à 1 près |
| **Encre** | `#5E4633` | 72 | 0,46 | moyenne du 1,5 % le plus sombre des onze images |
| **Rose** | `#E8A0B4` | 191 | 0,31 | les roses et cosmos du jardin |
| **Or** | `#F3C969` | 183 | 0,57 | le soleil, les boutons d'or, les pissenlits |
| **Bleu** | `#BBD4E2` | 208 | 0,17 | le ciel des extérieurs, la mare du parc |
| **Vert** | `#9BAF7E` | 152 | 0,28 | les feuillages, dominante des deux extérieurs |
| **Bois** | `#C49A6C` | 153 | 0,45 | le mobilier, les clôtures, le tronc, le plancher |

Les deux intérieurs sont **crème dominant** (`#EDDBC0`, `#EEDDBC` en tête des
deux, à une unité près), les deux extérieurs **olive dominant** (`#878C5A`,
`#B2B07E`). C'est une règle de composition, pas un hasard : dedans il fait clair
et chaud, dehors il fait vert et frais.

### Ce qui disparaît

- **Le noir pur**, déjà absent de la charte actuelle, et c'était juste.
- **`--ink: #3A2E4C`**, le prune froid. Remplacé par le brun chaud.
- **`--nuit-1` / `--nuit-2`**, le ciel de nuit de Bubble Pop.
- **Le rose et l'or saturés.** `#FF6B9E` et `#FFC83D` descendent à `#E8A0B4` et
  `#F3C969`.
- **`--lavande: #9B7EDE`.** Aucune des onze images ne contient de violet soutenu.
  Les hortensias du parc tirent sur `#C3B4D8`, bien plus pâle. Si un accent
  lavande reste nécessaire pour distinguer un état, c'est celui-là.

---

## 3. Le trait

C'est le point le plus mal compris de la charte actuelle, et le plus facile à
corriger.

**Le trait n'a pas une couleur. Il a la couleur de ce qu'il entoure, en plus
sombre et en plus chaud.** Mesuré :

| sujet | son trait | |
|---|---|---|
| Peppa (rose) | `#663B32` | brun rougi |
| Bluey (bleu-gris) | `#272723` | brun-gris froid |
| Isadora (cheveux bruns) | `#50311C` | brun soutenu |
| M. Câlin (jaune) | `#5C4029` | brun doré |
| Elsa (bleu pâle, blond) | `#856A50` | brun très clair |
| le jardin (vert) | `#48402C` | brun olive |

L'écart entre le plus clair (Elsa, 106) et le plus sombre (Bluey, 38) est d'un
facteur trois. Un trait unique pour tout le monde, c'est précisément ce qui donne
l'aspect « dessin animé vectoriel » à l'app actuelle.

**Épaisseur.** Les personnages portent un trait net et continu. Les décors ont un
trait **plus fin et plus lâche**, par endroits interrompu, visiblement au crayon.
Deux traitements distincts, à ne pas confondre.

**Conséquence pour `art.js` :** la constante `INK = '#3a2a22'` et la fonction
`U(parts, fill, w)` qui cerne tout d'un trait unique sont à revoir. Le contour
doit se déduire de `fill` — un assombrissement et un réchauffement, pas une
couleur fixe. La fonction `shade()` existe déjà et fait presque ça.

---

## 4. Les personnages

### Proportions

Mesuré en ramenant chaque figure à la même hauteur et en relevant la position du
menton :

| | têtes | |
|---|---|---|
| Livia (dessin vectoriel actuel) | ~2,0 | la référence |
| Bluey, M. Câlin, Peppa | ~2,0–2,2 | **conformes** |
| Juliette, Isadora, Elsa | ~2,7–3,0 | **trop élancées** |

Les animaux et les créatures ont obéi à la consigne « deux têtes ». Les trois
figures humaines dérivent, et toutes dans le même sens. C'est traité dans
`outils/generation/prompts.py`.

### Cadrage

Portrait 1664 × 2496, figure entière, pieds compris, marge de tous les côtés. Fond
gris uni mesuré à un écart-type de 5 — il se détoure proprement, et il n'y a pas
de halo clair autour des silhouettes. `outils/generation/detourer.py` le fait sans
rembg.

### Ce qui n'est pas réglé

**Les descriptions ne sont pas suivies.** Juliette, demandée à peau mate et
cheveux bruns, est blonde à peau claire. Isadora, demandée en carré noir, a des
couettes châtain. Elsa, demandée avec une tresse platine unique, a les cheveux
lâchés sous un diadème. Trois personnages sur trois. Dans « les copines », où
l'enfant doit reconnaître qui est qui, c'est bloquant.

**Les Monsieur Madame sont des créatures, pas des formes.** M. Câlin est une
boule de poils jaune, pas un rond jaune à bras filiformes. C'est très bien pour
les licences, mais les neuf personnages de cet univers sont à redéfinir — leur
forme géométrique était leur seule caractéristique.

---

## 5. Les décors

C'est la nouveauté, et elle change la structure des cases.

Les décors actuels sont **construits** : `art.js` empile un ciel, un sol, des
items posés aux coordonnées voulues. Les décors du dossier sont **peints d'un
seul tenant** — le jardin a déjà sa balançoire, son banc, son arroseur ; le parc
a son toboggan, son bac à sable, sa mare.

Deux conséquences.

**On ne peut plus poser d'objets dessus.** Un banc vectoriel sur un banc peint,
c'est absurde. Les scènes qui utilisent `back` et `front` pour meubler le décor
doivent passer à un décor peint entier, et `items` ne garde que les personnages.

**Le sol est utilisable.** Les deux extérieurs réservent un premier plan vide —
le sable du parc, l'herbe du jardin — sur le tiers inférieur. C'est là que les
personnages se posent. Les deux intérieurs sont plus encombrés mais gardent un
plancher libre au centre.

**Format :** paysage 2496 × 1664, soit 3:2. Les cases de l'app sont en 800 × 560,
soit 10:7. L'écart est faible (1,50 contre 1,43) mais réel : un recadrage de 5 %
en largeur suffit, à faire au moment de la préparation, pas au rendu.

---

## 6. L'interface

Mesures non faites ici — les images sont des illustrations, pas des écrans. Ce
qui suit se déduit de la palette et demande une validation à l'œil.

**Le fond.** `--page: #FFF9F2` reste juste : il est à une unité du papier mesuré
(`#F9F7EC`). Rien à changer.

**Le texte.** Le prune `--ink: #3A2E4C` sur crème donne un contraste de 9,7:1.
Le brun `#5E4633` donne **7,8:1** — toujours bien au-dessus du seuil AA de 4,5.
Le changement est donc sans risque de lisibilité. *(Calculé, pas mesuré sur
écran.)*

**Les boutons.** Le relief `border-bottom: 4px` et `active:translate-y-1` ne sont
pas en cause : c'est du geste, pas de la couleur. Seules les teintes descendent —
`--ombre-rose` et compagnie se recalculent sur les nouvelles valeurs.

**Bubble Pop** est le seul écran vraiment contredit. Son ciel de nuit à la
luminance 50 n'a aucun équivalent dans le corpus. Deux sorties possibles :
en faire une **exception assumée** — c'est un jeu, pas une histoire — ou le
repasser en ciel de jour, ce qui coûte le contraste sur lequel les bulles sont
lisibles. **À trancher ; je recommande l'exception**, parce que le jeu fonctionne
et que la nuit y a un sens.

**Les polices.** Fredoka, Nunito et Andika ne sont pas remises en cause : aucune
des images ne porte de texte, donc rien ne les contredit. Fredoka reste très
ronde et géométrique là où l'univers est manuscrit — si un jour il faut ouvrir ce
chantier, c'est le titre qu'il faudra regarder, pas le corps.

---

## 7. Ce que ça coûte

| | |
|---|---|
| `assets/css/style.css`, bloc `:root` | 7 valeurs à changer, le reste suit |
| `assets/js/art.js`, `INK` et `U()` | le trait déduit du remplissage |
| `art.js`, les décors | `back`/`front` vidés au profit d'un décor peint |
| les 209 dessins de personnages | à produire au prompt corrigé |
| les décors | **37 images**, voir ci-dessous |
| le mobilier vectoriel à reloger | 252 objets, sur 196 pages (11 %) |
| Bubble Pop | une décision, pas du code |

### Les décors sont le petit chantier, pas le gros

Compté sur les 1841 pages illustrées : **12 décors distincts**, déclinés en
**37 combinaisons décor × moment** réellement utilisées.

| décor × moment | pages | part |
|---|---|---|
| garden / jour | 467 | 25,4 % |
| bedroom / jour | 358 | 19,4 % |
| village / jour | 120 | 6,5 % |
| garden / sunset | 110 | 6,0 % |
| snow / jour | 108 | 5,9 % |
| plain / jour | 78 | 4,2 % |
| bedroom / night | 65 | 3,5 % |
| … | | |

**Les 16 premières couvrent 90 % des pages.** Et deux des trois premières sont
déjà faites : `chambre enfant` est `bedroom / jour`, `Jardin balancoire` est
`garden / jour` — 45 % des pages à elles deux.

Le mobilier n'est pas non plus un obstacle : seules **196 pages sur 1841** (11 %)
posent des objets non-personnages dans `back` ou `front`, pour 252 objets au
total. Les 89 % restants n'ont que des personnages par-dessus le décor.

Donc le point dur n'est **pas** les décors — ce sont les **209 dessins de
personnages**, parce qu'ils ne peuvent pas être livrés par morceaux.

---

## 8. L'ordre que je recommande

1. **Basculer la palette et le trait.** Sept valeurs CSS et la déduction du
   contour dans `art.js`. Peu coûteux, visible tout de suite, réversible.
2. **Produire les 209 personnages** au prompt corrigé, en une seule fois.
3. **Les 16 décors qui couvrent 90 %**, dont deux sont déjà là.
4. **Les 21 décors restants**, pour les 10 % de queue.
5. **Trancher Bubble Pop.**

### Pourquoi les personnages avant les décors

J'ai d'abord recommandé l'inverse, en me disant qu'un décor peint sous des
personnages vectoriels passerait. J'ai composé le cas pour vérifier : **c'est
faux**, et assez nettement. Sur l'aquarelle du jardin, les personnages
vectoriels ont l'air d'autocollants en plastique posés sur une peinture — le
décor est si détaillé qu'il fait paraître les figures grossières.

Le mélange inverse — personnages peints sur décor vectoriel — a été rendu dans
une vraie case de l'app, et tient bien mieux : le décor paraît pauvre, mais
l'ensemble se lit.

Les deux états intermédiaires ne se valent donc pas. Si l'un doit durer
quelques semaines, c'est celui où les personnages sont déjà peints.

---

## Les planches

| fichier | ce qu'il montre |
|---|---|
| `docs/charte-palette.png` | les sept teintes, l'encre, et ce qui disparaît |
| `docs/essai-perso-peint-decor-vectoriel.png` | personnages peints sur décor construit — tient |
| `docs/essai-decor-peint-perso-vectoriel.png` | personnages vectoriels sur décor peint — ne tient pas |

*Mesures reproductibles : les scripts qui ont servi sont dans
`outils/generation/` (`detourer.py`, `calage.py`, `echelle.py`) et
`outils/mesurer-tetes.js`. Les décomptes de décors et de poses sortent de
`assets/js/stories.js` lu directement.*
