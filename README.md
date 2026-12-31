# 📖 Les histoires de Livia

Un petit site (pensé pour le téléphone) qui répertorie les histoires du soir de Livia,
rangées par univers, feuilletables en **Cover Flow** façon iPod, et lisibles sous
forme de **bande dessinée**.

Tout est dessiné en SVG à la main par un petit moteur maison : **aucune image
externe, aucune dépendance, aucun build**. On ouvre `index.html` et ça marche.

La direction artistique reprend celle des magazines de lecture jeunesse :
papier crème et grain d'impression, bandeau rouge, titres ronds, palette gouache,
trait d'encre légèrement tremblé, et le texte des histoires composé dans un vrai
caractère de lecture. Chaque histoire porte son numéro, comme un numéro de revue.

---

## Ce qu'il y a dedans

* **Une couverture plein écran** — le site s'ouvre sur la une du mois : gros titre,
  illustration qui occupe tout l'écran, pastille du nombre d'histoires, et le mois
  courant qui se met à jour tout seul. L'illustration existe en deux compositions,
  une pour les écrans larges et une pour les écrans hauts, choisies à l'ouverture :
  un cadrage unique couperait les personnages sur un téléphone.
* **Le nom Kid Cartoon** en haut de chaque page, qui ramène à l'accueil d'un doigt
* **Deux rubriques** — Histoires et Jeux ; sous Histoires, les univers
  (Peppa Pig, La Reine des Neiges, Bluey, les Monsieur Madame, les cross-over,
  les copines, les histoires à choix… faciles à compléter)
* **Des onglets illustrés** — chaque univers est un rond dessiné (Peppa, Elsa,
  Bluey, Monsieur Bonheur, Olaf, Roxane) et non un mot : un enfant qui ne lit
  pas choisit son univers du premier coup d'œil. Le nom reste dessous, en petit.
* **Des histoires où l'enfant décide** — l'univers « Tu choisis ! ». Deux fois
  par histoire, la planche s'arrête et propose deux grands boutons dessinés :
  la cabane ou la rivière, la lampe ou Maman. Quatre fins par histoire, aucun
  choix qui punit — et on peut revenir en arrière pour prendre l'autre chemin.
* **Deux filtres** — par univers (les onglets) et par thème (Été, Amitié,
  Émotions, Grandir, Partager, Règles, Famille, Dehors, Nuit, Bêtises) ; les
  thèmes traversent les univers, et les onglets filtrent à l'intérieur d'un
  thème. Le filtre par thème est **replié** derrière un bouton discret : c'est
  un réglage d'adulte, il ne doit pas encombrer le chemin de l'enfant.
* **Trois langues, complètes** — français, espagnol, anglais, au choix derrière
  le **petit drapeau du bandeau** (en haut à droite, à côté du dé). Il ouvre un
  panneau de deux réglages, la langue et la voix : c'est un réglage d'adulte, il
  est accessible de partout mais reste hors du chemin de l'enfant.
  **Les 350 histoires et les douze jeux existent dans les trois** :
  titres, textes, étiquettes, consignes, félicitations, et la voix de synthèse
  qui suit (`fr-FR`, `es-ES`, `en-GB`). Le site vérifie qu'une histoire est
  entièrement traduite avant de la proposer dans une langue — une traduction à
  moitié faite reste invisible plutôt que de mélanger deux langues sur la même
  planche. `node outils/traductions.js` le contrôle.
* **Une voix féminine du bon pays** — le téléphone propose souvent plusieurs
  voix par langue, et la première venue est parfois canadienne quand on lit du
  français de France. L'app les classe : le bon pays d'abord (`fr-FR`, `es-ES`,
  `en-GB`), puis les voix **installées sur l'appareil** — une voix « distante »
  est fabriquée par un serveur : elle démarre avec un temps de retard, se coupe
  quand le réseau hésite, et ne dit rien du tout en avion —, puis un timbre
  féminin. Le panneau liste les autres si le classement ne convient pas, les
  distantes marquées d'un ☁. Le choix est retenu par langue, et il vaut aussi
  pour les jeux.
* **Un sélecteur de dessin** — le coloriage et le puzzle s'ouvrent sur une
  grille de seize dessins au trait. On choisit celui qu'on veut, ou 🎲 pour
  enchaîner au hasard. Ce sont des images, pas des titres : à quatre ans on
  reconnaît la planche bien avant de savoir la lire.
* **Cover Flow infini** — on fait tourner les pochettes au doigt, ça boucle sans fin,
  avec le reflet façon iPod
* **Lecteur de BD** — une planche par page, bulles de dialogue, bruitages,
  navigation au doigt (swipe), aux flèches, ou avec les boutons
* **Lecture à voix haute** (bouton 🔊) via la synthèse vocale du téléphone. Le
  texte est découpé en phrases, et chaque phrase n'est lancée **qu'à la fin de
  la précédente** : on gagne les respirations, et surtout on évite la file
  d'attente, que les moteurs des téléphones gèrent mal — empiler tout un
  paragraphe d'un coup marche sur un ordinateur et, sur un mobile, ne sort
  souvent que la première phrase.
* **Reprise de lecture** — le site se souvient de la page où on s'est arrêté
  et marque les histoires déjà lues d'un ✓
* **Bouton 🎲** — une histoire au hasard
* **Le compte du soir** — sur la couverture, on choisit combien d'histoires on
  lit ce soir (1 à 6). Un 🌙 dans le bandeau montre ce qu'il reste ; il diminue
  quand une histoire est terminée (relire la même n'en consomme pas une
  deuxième), et la dernière page annonce « C'était la dernière ». Les boutons
  **− et +** ajustent le total en cours de soirée, pour le « allez, encore
  une » — sans effacer ce qui a déjà été lu. Le compte disparaît tout seul le
  lendemain.
* **Des boutons d'abord visuels** — à quatre ans on ne lit pas encore : les
  boutons que l'enfant utilise portent une grande image (▶ ↻ ⌂), le mot reste
  dessous en petit pour l'adulte.
* **Onze jeux** pour les 3-5 ans, rangés en **cinq familles** :

  | Famille | Jeux |
  |---|---|
  | 🔍 Regarder | relier chaque personnage à son objet · les 6 différences |
  | 🔤 Les lettres | écrire les prénoms de la maison · apprendre l'alphabet |
  | 🔢 Les nombres | compter jusqu'à six · les points à relier |
  | 🎨 Créer | le coloriage · la grille de dessins |
  | 🧩 Réfléchir | le puzzle · le labyrinthe · la symétrie |

  Aucun texte à lire : tout est dit à voix haute. Un rang de boutons permet de
  passer d'un jeu à l'autre sans revenir en arrière, et les jeux de lettres
  commencent par un choix : quel prénom, quelle lettre.
* **Installable** sur l'écran d'accueil du téléphone : icône, plein écran, et
  **fonctionnement hors connexion** — un service worker garde tout le site en
  cache, y compris les polices et les images

### Les histoires déjà écrites

**357 histoires, 2583 planches : les sept univers d'origine à cinquante, plus
le huitième, peint, qui n'en compte que sept pour l'instant.** Le détail
histoire par histoire a cessé d'être tenable à la main vers la centième ; il
n'est donc plus recopié ici. Ce qui suit est la forme de chaque univers, et
`node outils/traductions.js` imprime la liste complète à jour quand on la veut.

| Univers | Histoires | Planches | Par histoire | Ce qu'il raconte |
|---|---|---|---|---|
| **Peppa Pig** | 50 | 320 | 6,4 | l'été, puis *grandir* : une émotion nommée et une réparation concrète par épisode |
| **La Reine des Neiges** | 50 | 305 | 6,1 | la nuit, le froid, et les grandes émotions qu'on n'arrive pas à cacher |
| **Bluey** | 50 | 311 | 6,2 | le jardin, les bêtises, et les jeux que les parents acceptent de jouer |
| **Les Monsieur Madame** | 50 | 300 | 6,0 | une humeur chacun, tenue jusqu'au bout sans jamais devenir une leçon |
| **Le grand mélange** | 50 | 305 | 6,1 | les cross-over : les amis de Livia ne viennent pas du même dessin animé |
| **Les copines de Livia** | 50 | 300 | 6,0 | Roxane, Juliette, Isadora et Pablo le petit frère : l'amitié au ras du sol |
| **Tu choisis !** | 50 | 700 | 14,0 | des histoires à embranchements, quatre fins chacune |
| **Livia en aquarelle** | 7 | 42 | 6,0 | les copines repeintes à la main, décors photographiques compris |

#### Deux mondes, et un seul à la fois

Les deux chartes ne se côtoient jamais. Le menu des réglages porte un bloc
**Univers** à deux pastilles : « ✏️ Au trait », les 350 histoires d'origine,
et « 🎨 Peint », le monde à l'aquarelle. Choisir l'un cache l'autre — barre
d'onglets, sommaire, histoire au hasard et compte de la couverture suivent.

Ce n'est pas une coquetterie. Pendant quelques semaines, Livia a été le seul
personnage peint, et elle l'était dans les sept univers d'origine : dans « les
copines », une Livia à l'aquarelle se tenait à côté d'une Juliette au trait,
dans la même case. Sur un téléphone, le mélange saute aux yeux. `PEINT_PARTOUT`
est donc vide, et le restera : un personnage peint se voit dans le monde peint,
et nulle part ailleurs.

Le réglage est rangé dans le menu avec la langue et la voix : c'est un choix de
parent, pris une fois, pas un bouton que l'enfant doit rencontrer en naviguant.
Il est gardé d'une soirée à l'autre.

#### Les deux mondes n'ont pas la même matière

Ce ne sont pas deux nuances, ce sont deux opposés. Le monde au trait est du
**papier** : grain, encre, bandeau rouge de couverture, ombres pleines décalées
de 2 px qui imitent la surimpression, Fredoka. Le monde peint est un **écran** :
bleu de nuit, or, halos, filets fins, Literata, et l'aquarelle qui s'allume
dessus comme une page éclairée.

La leçon de la refonte abandonnée est dans cette séparation. Elle avait échoué
en posant du crème sur du crème ; ici le fond sombre fait exactement l'inverse,
et les peintures — mesurées entre 88 et 97 % de clarté — ressortent d'autant
plus. Les contrastes du monde peint vont de 8,3:1 à 14,1:1, là où le rouge du
kiosque est à 4,7:1.

Tout tient dans un bloc `[data-charte="peint"]` de `style.css`, l'attribut étant
posé sur `<html>` par `app.js`. **Le monde au trait est la valeur par défaut** :
si ce bloc n'était jamais lu, l'app resterait exactement ce qu'elle est. Vérifié
après coup : 2898 planches rendues de part et d'autre, zéro différence.

#### Où la magie a le droit de bouger

Le ciel étoilé est porté par le `.grain-layer` — le calque qui portait le grain
de papier dans le monde au trait. Il est à `z-index: 40` : au-dessus des écrans
de navigation, et **sous le lecteur (50) et le menu (70)**. Une enfant qui lit
une histoire ne voit donc aucune étoile. C'est la règle principale, et elle est
structurelle, pas déclarative : il n'y a rien à penser à désactiver.

Les deux autres : aucun cycle plus court que la respiration (7 à 14 s ; une
étoile qui clignote vite réveille), et uniquement `opacity` et `transform`, les
deux propriétés que le navigateur anime sans redessiner la page. Trois calques
animés au total, et zéro sous `prefers-reduced-motion` — vérifié au navigateur :
3 animations en navigation peinte, 0 en mouvement réduit, 0 dans le monde au
trait.

Deux choses ne changent pas d'un monde à l'autre, et c'est voulu : la lettrine
en tête de page et le cadre autour de la planche. C'est ce qui fait que les deux
restent la même app, et pas deux applications collées.

La une suit aussi : en monde peint, elle montre la couverture aquarelle
(`COUVERTURE.peint`) et non la plage vectorielle, et le logo devient
« Livia / L'ALBUM ». Sans quoi la couverture afficherait des personnages au
trait dans un cadre de nuit — le mélange même qu'on cherche à éviter.

#### Le monde peint n'a pas d'histoires à lui

« Livia en aquarelle » ne réécrit rien : il reprend les histoires des
« copines », qui ne doivent rien à aucune série sous licence, et les rend dans
la charte peinte — décors à l'aquarelle, personnages à l'aquarelle. Le seul
dessin emprunté de cet univers, la maman de Peppa sur deux cases, est remplacé
par `maman`.

Il ne les reprend pas toutes, et c'est voulu. Une case n'entre que si **tout**
y est peint : le décor, chaque personnage dans sa pose, et jusqu'au moindre
accessoire. `Art.scenePeinte` en juge, et une histoire n'est retenue que si sa
couverture et ses six pages passent toutes. La raison tient en une image :
l'essai mené sur les décors (`docs/essai-decor-peint-perso-vectoriel.png`) a
montré qu'une case mélangeant aquarelle et trait vectoriel est plus laide que
la même case entièrement dans l'un ou l'autre style. Vingt-deux histoires
nettes valent mieux que cinquante bancales.

Le tri se fait au chargement, à partir de ce qui est réellement peint ce
jour-là. L'univers s'étoffe donc tout seul : déposer les dessins manquants
dans `assets/img/perso/`, lancer `node outils/indexer-peintures.js`, et les
histoires qui les attendaient s'ajoutent sans qu'une ligne de `stories.js`
change.

#### Mesurer avant de produire

Le dossier Drive contenait **92 images, dont 64 jamais intégrées** : deux
générations s'y mélangent, reconnaissables à leur poids (≈ 1,5 Mo pour celle
qui est en place, ≈ 5 Mo pour une plus ancienne). Les six Juliette étaient dans
la seconde, au bon style, et attendaient là depuis le début.

La mesure a réservé une surprise, et c'est elle qui a dicté l'ordre du travail.
Les six Juliette, une fois posées, n'ont débloqué **qu'une seule histoire**
(7 → 8). Une prévision antérieure annonçait 34 : elle supposait Juliette *et*
les deux décors du couchant réunis, pas Juliette seule. Une histoire n'est
jouable que si **toutes** ses cases le sont ; ajouter une pièce sur trois ne
débloque rien.

Le vrai levier était un décor. `village-sunset`, lui seul, fait passer de 8 à
**22**. Les six autres décors manquants en ajoutent **zéro chacun** aujourd'hui,
parce qu'ils sont co-bloqués par Papa et par les objets — les produire
maintenant alourdirait le cache sans ajouter une histoire.

D'où la règle qu'on applique ici : **mesurer le déblocage réel avant de
produire**, et par ajout isolé, jamais par lot. Le script est dans l'historique
du dépôt ; il compte, pour chaque pièce manquante, les histoires dont elle est
le dernier verrou.

Il manque aujourd'hui **21 images** : sept poses — Papa (6) et `isadora-point`
—, sept décors, et sept objets (ballon, toboggan, cabane, étagère, lanterne,
voiture, piscine). `outils/generation/prompts-les-28-qui-manquent.md` les range
par ce qu'elles débloquent. Le prochain chiffre qui compte : **`bedroom-sunset`
à lui seul fait passer de 22 à 31**, et c'est la seule image qui manque pour
cela. Puis les six Papa mènent à 38, et les sept objets à 50.

Les sept univers d'origine ne bougent pas d'un pixel : les histoires sont
copiées avant d'être marquées `peint`, et le drapeau n'est posé que sur la
copie. Vérifié contre l'état du dépôt juste avant que le premier personnage
soit peint — 2898 planches rendues de part et d'autre, zéro différence.

Les dix thèmes traversent les univers et servent de second filtre : Été,
Amitié, Nuit, Dehors, Émotions, Famille, Partager, Grandir, Bêtises, Règles.
Les plus denses sont Amitié (154 histoires), Émotions (133) et Famille (111) —
c'est ce qui se joue réellement à quatre ans.

**Tu choisis !** — la forme est fixe, et c'est ce qui la rend sûre : sept blocs
de deux planches, **quatorze planches écrites pour six planches lues**, deux
choix par lecture, quatre fins. Tous les chemins font la même longueur ; aucun
n'est plus court parce qu'on aurait « mal » choisi.

**Aucun choix n'est un piège** — c'est la règle du genre ici. Celui qui a l'air
moins sage ne fait pas perdre l'enfant : il raconte autre chose, et un adulte y
répare quelque chose sans gronder. Une branche peut finir de travers — un pull
taché pour de bon, un ticket de manège qui ne sert plus — mais jamais en
punition, et l'enfant peut revenir en arrière pour voir l'autre route.
`node outils/verifier-choix.js` contrôle le réseau de chaque histoire : un
`vers` qui ne mène nulle part, un bloc devenu inatteignable après une
réécriture, une boucle, un chemin plus court que les autres — rien de tout ça
ne se voit en lisant une seule branche.

**Les traductions** — **tout est traduit**, en espagnol et en anglais : les
350 histoires (2541 planches, plus les mots des boutons de choix), les onze
jeux (75 entrées : consignes, encouragements, félicitations, noms des formes,
mots des nombres, pluriels des objets qu'on compte) et l'interface entière.

| | français | espagnol | anglais |
|---|---|---|---|
| histoires | 350 / 350 | 350 / 350 | 350 / 350 |
| jeux | 75 / 75 | 75 / 75 | 75 / 75 |
| lexique | 30 / 30 | 30 / 30 | 30 / 30 |

`node outils/traductions.js` le vérifie et signale toute histoire qu'on
commencerait sans la finir — celles-là restent invisibles.

---

## Lancer le site

En local, un simple serveur statique suffit :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

(Ouvrir `index.html` directement en `file://` marche aussi dans la plupart des cas.)

### Une seule page à partager

Pour envoyer le site par message, le déposer sur n'importe quel hébergeur ou le
garder sur le téléphone sans connexion, on peut tout replier dans un seul fichier
(CSS, JavaScript et police compris) :

```bash
node outils/construire-page-unique.js
# → dist/histoires-de-livia.html  (~2,8 Mo, aucune requête vers l'extérieur)
```

Le fichier est déjà présent dans `dist/` ; il suffit de relancer la commande après
avoir ajouté une histoire.

### L'installer sur un téléphone

Le site est une **PWA** : il s'installe sans passer par un store.

* **iPhone** — ouvrir le lien dans **Safari** (pas Chrome), bouton Partager,
  « Sur l'écran d'accueil ».
* **Android** — ouvrir dans Chrome ; une bannière « Installer » apparaît, ou
  menu ⋮ → « Installer l'application ».

Chacun l'installe depuis le même lien, sur autant d'appareils qu'il veut : il
n'y a ni compte, ni licence, ni synchronisation. En revanche, la progression de
lecture et le compte du soir vivent dans le téléphone : chaque appareil a le
sien.

Après une mise à jour, il faut changer `VERSION` en tête de `sw.js`, sinon les
appareils déjà installés continuent de servir l'ancienne version depuis leur
cache.

### Le mettre en ligne

Le dépôt est privé — les personnages de ces histoires appartiennent à leurs
auteurs, et cette app reste un cadeau pour une seule enfant. GitHub Pages ne
convient donc plus : il est gratuit sur un dépôt public, et demande un compte
Pro sur un dépôt privé.

La mise en ligne passe par **Cloudflare Pages avec Access devant** : le site est
en ligne, mais seules les adresses autorisées peuvent l'ouvrir. La marche à
suivre, les réglages et les pièges sont dans **[DEPLOIEMENT.md](DEPLOIEMENT.md)**.

```bash
node outils/construire-deploiement.js
# → public/   (seulement ce que l'app a besoin de servir, avec ses en-têtes)
```

Pour s'en passer tout à fait, `dist/histoires-de-livia.html` reste la solution
la plus simple : un seul fichier, posé sur le téléphone, qui n'a besoin ni
d'hébergeur ni de réseau.

---

## Ajouter une nouvelle histoire

Tout se passe dans **`assets/js/stories.js`**. Une histoire, c'est un objet à coller
dans le tableau `stories` de l'univers voulu :

```js
{
  id: 'ma-nouvelle-histoire',        // identifiant unique dans l'univers (sert à l'URL)
  title: 'Livia et le grand toboggan',
  subtitle: 'Un mercredi au parc',
  tag: 'Été',                        // l'étiquette affichée sur la vignette
  themes: ['Été', 'Amitié'],         // les thèmes du filtre (voir THEMES dans stories.js)
  minutes: 5,
  cover: { /* une scène, sert de pochette */ },
  pages: [
    {
      scene: { /* le dessin */ },
      text: "Le texte lu à voix haute, 2 à 4 phrases simples."
    }
    // …autant de pages que voulu
  ]
}
```

**La traduire.** Trois champs facultatifs par langue : `title_es`,
`subtitle_es`, et un `es:` à côté du `text:` de **chaque** page (`title_en`,
`subtitle_en`, `en:` pour l'anglais). L'histoire n'apparaît dans une langue que
si les trois y sont, page par page — une traduction à moitié faite reste
invisible plutôt que de mélanger deux langues sur la même planche.

Ce qui n'est pas du texte d'histoire — étiquettes, thèmes, noms d'univers —
passe par le **lexique**, une simple table du français vers les autres langues
en haut de `stories.js`. Les consignes des jeux vivent dans leur propre
dictionnaire, en haut de `games.js`. Dans les deux cas, ce qui manque ressort en
français plutôt que de casser l'affichage, et `node outils/traductions.js` liste
précisément ce qui reste à faire.

### Écrire vite, et beaucoup

À la main, l'objet ci-dessus prend quelques minutes ; trois cents histoires en
trois langues, non. `outils/ecrire-histoires.py` lit un format compact, une
ligne par chose, et sort le JavaScript dans le style du fichier :

```
STORY copines|le-pull-de-roxane
TITLE Le pull de Roxane
TITLE_EN Roxane's jumper
TITLE_ES El jersey de Roxane
SUB Une tache sur une chose prêtée
SUB_EN A stain on a borrowed thing
SUB_ES Una mancha en algo prestado
META Copines|Amitié,Émotions|6
COVER garden|day|roxane@300,516,1|livia@600,518,1
PAGE bedroom|day|roxane@300,516,1|livia@600,518,1,mood=happy
FR Roxane a prêté à Livia son pull jaune, celui avec le renard devant.
ES Roxane le prestó a Livia su jersey amarillo, el del zorro delante.
EN Roxane lent Livia her yellow jumper, the one with the fox on the front.
```

`BACK` et `FRONT` posent les plans arrière et avant, `BUB x,y,w|texte|tx,ty`
une bulle, `SFX x,y,taille,rotation,couleur|TEXTE` un bruitage. Les histoires à
choix ajoutent `BLOC <nom>` et `CHOIX dessin|mot|mot_es|mot_en|vers`.

```bash
python3 outils/ecrire-histoires.py lot.txt            # vérifie seulement
python3 outils/ecrire-histoires.py lot.txt --inserer  # écrit dans stories.js
```

Le convertisseur refuse un décor, une pose ou une humeur qui n'existent pas, un
champ de langue manquant, une histoire de moins de cinq planches, et — pour les
histoires à choix — tout réseau de blocs mal formé. Le format n'est pas une
abstraction en plus : c'est le même objet, écrit sans accolades, et contrôlé
avant d'entrer dans le fichier.

### Écrire une histoire à choix

Au lieu d'un tableau `pages`, on écrit des **blocs** nommés. Une histoire à
choix remplace `pages:` par `debut:` et `blocs:` — tout le reste (titre,
thèmes, couverture) ne change pas.

```js
{
  id: 'la-cabane-ou-la-riviere',
  title: 'La cabane ou la rivière',
  themes: ['Règles', 'Dehors'],
  cover: { /* … */ },

  debut: 'depart',        // le bloc par lequel on commence
  blocs: {
    depart: {
      pages: [
        { scene: { /* … */ }, text: "…" },
        {
          scene: { /* … */ }, text: "Alors ? On va où ?",
          /* un choix se pose TOUJOURS sur la dernière page d'un bloc */
          choix: {
            options: [
              { v: 'cabanearbre', mot: 'La cabane',  vers: 'cabane' },
              { v: 'splash',      mot: 'La rivière', vers: 'riviere' }
            ]
          }
        }
      ]
    },
    cabane:  { pages: [ /* …, dernière page avec un second choix */ ] },
    riviere: { pages: [ /* … */ ] },
    cab_papa: { pages: [ /* pas de choix : c'est une fin */ ] }
    // …
  }
}
```

Une option porte trois choses : `v`, le **nom** de l'élément à dessiner dans le
bouton (le moteur sait le cadrer tout seul, voir *les vignettes* plus bas),
`mot`, le mot écrit dessous pour l'adulte, et `vers`, le bloc qui suit.
`fond: 'nuit'` pose le dessin sur un rond bleu nuit — une lune crème sur du
papier crème ne se voit pas.

Trois règles tiennent l'ensemble, et l'outil de contrôle les vérifie :

1. **tous les chemins font la même longueur.** C'est ce qui permet d'afficher
   « 4 / 6 » et les points de progression sans mentir ;
2. **un choix est toujours sur la dernière page de son bloc** — sinon l'enfant
   reste bloquée sur des boutons qui ne mènent nulle part ;
3. **un bloc sans choix est une fin**, et aucun bloc écrit ne doit être
   inatteignable.

Le contrôle se lance avec `node outils/verifier-choix.js` (il liste les blocs,
les fins, la longueur des chemins, et refuse les boucles).

Deux détails de comportement, côté lecteur : une histoire à choix **repart
toujours du début** (reprendre au milieu d'un chemin oublié n'a pas de sens), et
revenir sur une planche de choix pour prendre l'autre bouton **efface la suite
et réécrit le chemin** — c'est la moitié du plaisir.

### Écrire une scène

```js
scene: {
  bg: 'beach',          // le décor
  time: 'sunset',       // day (défaut) | morning | sunset | night | gris (ciel couvert)
  neige: 24,            // il neige : nombre de flocons (true = 26)
  aurora: true,         // (décor 'snow' de nuit uniquement) affiche une aurore boréale

  back:  [ /* éléments dessinés derrière les personnages */ ],
  items: [ /* le plan principal */ ],
  front: [ /* éléments dessinés par-dessus (vagues, éclaboussures…) */ ],

  sfx: [ { t: 'PLOUF !', x: 620, y: 240, fs: 50, rot: -8, color: '#ffd93d' } ],

  bubbles: [
    { x: 330, y: 40, w: 300, t: 'On y va !',
      tx: 430, ty: 218,     // pointe de la bulle : vers la tête de qui parle
      think: false,         // true = bulle de pensée
      fill: '#fff' }
  ]
}
```

Le repère va de **0 à 800 en largeur** et de **0 à 560 en hauteur**, l'origine en haut
à gauche. Pour un personnage, `x` / `y` désignent **le point où ses pieds touchent le
sol** (en général `y` entre 470 et 520 selon le décor).

Chaque élément s'écrit :

```js
{ t: 'peppa', x: 330, y: 500, s: 1, flip: true, pose: 'wave', mood: 'wow', rot: 0, op: 1 }
```

* `s` — échelle (1 ≈ 230 px de haut pour un personnage)
* `flip` — retourne l'élément (les personnages regardent vers la droite par défaut)
* `rot` — rotation en degrés, `op` — opacité

### Les briques disponibles

**Décors (`bg`)**
`beach`, `sea`, `garden`, `hill`, `creek` *(le ruisseau)*, `camp`, `forest`, `snow`,
`village`, `road`, `bedroom`, `plain`

**Personnages**
`peppa`, `george`, `mummy`, `daddy`, `suzy`, `livia`, `liviaPrincess`, `elsa`, `anna`,
`olaf`, `dino`, la famille bouvier : `bluey`, `bingo`, `bandit`, `chilli`,
`muffin`, `coco`, et les Monsieur Madame : `grognon`, `chipie`, `etourdi`,
`timide`, `rapide`, `lent`, `rangetout`, `costaud`, `bonheur`, `curieux`
*(ces derniers acceptent `sansChapeau: true` quand l'histoire leur fait perdre
leur chapeau)*, les vraies copines : `roxane` *(brune au carré)*, `juliette`
*(blonde, queue de cheval haute)*, `isadora` *(châtain, queue de cheval)*,
`mamie` *(carré gris et lunettes)*, et `pablo`, le petit frère *(un bébé :
plus petit, grosse tête, cheveux très courts ; poses `stand`, `sit`, `wave`,
`armsup`, `hold`, `quatrepattes`)*, enfin les parents : `papa` *(grand et
large, barbe rousse qui suit la mâchoire, débardeur, et un tatouage sur le bras
gauche)* et `maman` *(rousse, un peu plus petite, queue de cheval en bataille)*

**Poses** (`pose`)
`stand`, `wave`, `armsup`, `jump`, `run`, `sit`, `point`, `hold`, `shrug`, `swim`,
`magic` *(pour Elsa)*

**Humeurs** (`mood`)
`happy` (défaut), `wow`, `sad`, `sleep`, `fache`

**Objets et décors secondaires**
`sun`, `moon`, `cloud`, `palm`, `parasol`, `ball`, `sandcastle`, `bucket`, `spade`,
`starfish`, `shell`, `seagull`, `crab`, `towel`, `icecream`, `watermelon`, `float`,
`tent`, `campfire`, `log`, `tree`, `pine`, `snowpine`, `bush`, `flower`, `butterfly`,
`kite`, `tether` *(la ficelle d'un cerf-volant)*, `boat`, `car`, `suitcase`,
`marshmallow`, `hedgehog`, `snowball`, `star`, `snowflake`, `rock`, `fish`, `slide`,
`pool`, `sled`, `castleIce`, `house`, `sparkle`, `splash`, `lantern`, `balloon`,
`mudpuddle`, `wave`, `aurora`, `sprinkler`, `trampoline`, `mangue`, `esky`,
`cube`, `tourcubes`, `etagere` *(une rangée de livres)*, `cabane`
*(le portique de branches du jardin ; `toit: '#bfe8f7'` pour le toit de glace,
`ecroulee: true` pour le tas de branches)*, `cabanearbre` *(la vraie cabane
perchée, avec son échelle ; `feuilles` et `toit` se règlent)*

La plupart acceptent une `color` (`{ t: 'flower', x: 90, y: 520, color: '#ffd93d' }`),
`tether` prend `dx` / `dy` (et éventuellement `qx` / `qy` pour la courbure).

**Les vignettes.** Un élément est dessiné à l'échelle d'une planche de
800 × 560 : un ballon y fait soixante pixels, une cabane trois cents. Sorti de
là et posé seul dans un bouton, il faut le recadrer — et le faire à l'œil donne
des dessins minuscules ou tronqués. `Art.vignette('cabanearbre')` rend le
cadrage juste, prêt à passer à `Art.sticker()`. La table qui le porte a été
**mesurée** : on relève la vraie boîte de chaque dessin dans le navigateur, puis
on calcule l'échelle et le décalage qui le font remplir un carré de 200. Les
quatre-vingt-onze éléments y sont.

### Changer la couverture

L'illustration de la une est la scène `COUVERTURE`, tout en haut de
`stories.js`. C'est une scène ordinaire : on y met les personnages du moment.
Attention au cadrage, elle est recadrée en 4/3 — gardez l'essentiel entre
`x = 30` et `x = 770`.

### Ajouter un univers

Toujours dans `stories.js`, un nouvel objet en haut du tableau `UNIVERSES` :

```js
{
  id: 'pat-patrouille',
  name: 'Pat\' Patrouille',
  tagline: 'Livia part en mission',
  emoji: '🐶',
  c1: '#4ea8f0',            // les deux couleurs du dégradé de l'univers
  c2: '#ffd166',
  vignette: { t: 'stella', ds: 1, dy: 0 },   // le personnage du rond illustré
  cover: { /* une scène */ },
  stories: [ /* … */ ]
}
```

`vignette` désigne le personnage qui représente l'univers dans les onglets :
`t` est son nom, `ds` ajuste l'échelle et `dy` le recentre verticalement (le
rond cadre sur le visage, un personnage plus grand demande un `ds` plus petit).

Le menu, la page d'accueil et les couleurs se mettent à jour tout seuls.

### Voir ses planches pendant qu'on écrit

`outils/apercu-histoire.html` affiche toutes les planches côte à côte —
pratique pour régler les positions sans relancer le lecteur à chaque fois :

```
http://localhost:8000/outils/apercu-histoire.html
http://localhost:8000/outils/apercu-histoire.html?u=peppa&s=plage
```

### Les personnages peints

Un personnage peut être servi par une **illustration peinte** plutôt que par son
dessin vectoriel. Le registre `PEINTS` d'`art.js` associe un `personnage:pose` à
un fichier de `assets/img/perso/` ; tant qu'une pose n'y figure pas, c'est le
dessin qui répond. On migre donc personnage par personnage sans jamais casser les
2891 planches.

Chaque peinture est un canevas de **600 pixels de large** dont le **bord du bas est le
point d'appui au sol** — exactement là où le moteur pose un personnage. Un personnage en
l'air laisse du vide sous ses pieds dans son propre canevas, et il vole tout seul. Le vide
au-dessus de la tête, lui, est rogné : sinon la boîte mesurée déborde la figure.

**L'échelle se cale sur la tête du casting, pas sur la stature.** Une figure à deux têtes
a une tête bien plus grosse qu'une figure à deux têtes et demie ; à hauteur égale, elle
écrase le reste de la distribution. Le facteur est `PEINT_K = 0,26` : la tête peinte fait
105 unités contre 98 pour les dessins, et la stature 200 — Livia reste une petite fille à
côté de Peppa au lieu de lui disputer la case.

Les dessins se produisent avec `outils/generation/` — voir son `LISEZMOI.md`. En deux
temps obligatoirement : tout un personnage est sorti, **puis** calé, parce que caler une
pose demande de la comparer à ses sœurs.

Le registre n'est **pas tenu à la main** : `node outils/indexer-peintures.js` relit le
dossier, lit l'en-tête de chaque image pour en connaître le canevas, et réécrit le bloc
`PEINTS` d'`art.js` et la liste du service worker. C'est la seule commande à lancer après
avoir déposé de nouvelles peintures. Elle ne touche pas la version du service worker : ça
reste à faire à la main.

**Le calage se fait sur l'écart entre les yeux, pas sur la hauteur.** C'est le seul
repère constant d'une pose à l'autre : la hauteur varie légitimement (Livia assise
est plus courte que debout) et le sommet du crâne dépend de la coiffure du jour.
Normaliser sur la hauteur ferait grossir et rapetisser sa tête d'une case à
l'autre — mesuré sur le premier lot : de −3 % à +40 %.

La page unique n'a pas de dossier à côté d'elle : `construire-page-unique.js`
incruste les peintures en `data:` URI dans la table `PEINT_DATA`.

### Relire des dessins venus d'ailleurs

Les personnages peuvent être confiés à un générateur d'images plutôt que dessinés
à la main dans `art.js`. Ces modèles produisent nativement du pixel : quand on leur
demande du SVG, on reçoit souvent un **PNG déguisé** — une image bitmap encodée en
base64 à l'intérieur d'un fichier `.svg` — ou une **vectorisation automatique** à
plusieurs dizaines de milliers de chemins. Les deux passent pour du SVG, et ruinent
l'app : l'un par le poids, l'autre par la lenteur à l'affichage.

```bash
node outils/verifier-dessins.js <dossier> [personnage]
```

Le script relit un dossier de `.svg` et signale le faux SVG, la vectorisation
automatique, le `viewBox` absent, les pieds qui ne touchent pas le bord du bas du
canevas — un personnage qui flotte lévitera dans les 2891 planches, puisque le
moteur le pose par son point d'appui au sol — et une taille qui saute d'une pose à
l'autre. En lui donnant un nom de personnage, il dit aussi quelles poses manquent
par rapport à ce que les histoires appellent réellement.

Il rend 0 si tout est intégrable, 1 sinon.

### Le filet

Une app installée sur un téléphone ne se débogue pas. Quand elle casse, elle
casse en silence : l'écran reste vide, et l'adulte n'a rien à raconter sinon
« ça ne marche pas ». On ne peut pas poser un point d'arrêt dans la chambre
d'un enfant à 20 h 30.

`assets/js/filet.js` est donc chargé **avant** tous les autres fichiers. Il
attrape les erreurs et les écrit à l'écran — message, fichier, ligne, version
en cache — de sorte qu'une photo de l'écran suffise à comprendre. Il offre un
bouton qui vide le cache et recharge, seule réparation possible depuis un
téléphone.

Il vérifie aussi que les quatre fichiers de l'app viennent de la même version.
Chacun tamponne la sienne **à sa dernière ligne**, et c'est délibéré : un
fichier tronqué ou mal mis en cache ne s'exécute pas jusqu'au bout, donc il ne
tamponne pas, et son absence le dénonce. Si les tampons divergent, l'app se
répare toute seule — une fois par session, et jamais hors connexion, parce que
vider le cache sans réseau laisserait l'enfant devant une page blanche, ce qui
est pire que l'app de travers.

Enfin, une planche qui échoue n'emporte plus le livre : avant, une seule
exception dans `Art.scene()` interrompait la boucle, aucune page n'était
construite, et il ne restait que le titre en haut d'un lecteur vide.

### Les six contrôles

Deux mille cinq cents planches ne se relisent pas à l'œil. Six programmes
s'en chargent, et on les passe tous avant de publier :

```bash
node outils/verifier-version.js      # les tampons concordent avec le service worker
node outils/verifier-vocabulaire.js  # décors, objets, poses et humeurs qui existent
node outils/verifier-compo.js        # cadrage et chevauchements
node outils/verifier-langue.js       # la copie des trois langues
node outils/verifier-choix.js        # le réseau des histoires à choix
node outils/traductions.js           # ce qui reste à traduire
```

**Le vocabulaire** est le contrôle le plus bête et le plus nécessaire, parce que
le moteur de dessin est trop poli : `BG[s.bg] || BG.plain` remplace un décor
inconnu par un fond vide, et `if (!fn) return ''` efface un objet dont le nom
est mal orthographié. Une faute de frappe ne casse donc rien — elle fait
seulement disparaître un personnage, en silence. `verifier-compo.js` ne voyait
rien non plus, puisqu'il ignorait les objets absents de `boites.json`. Ce
contrôle refuse tout nom qui n'existe pas, et signale toute planche qui dessine
moins de douze formes.

Il lit les noms valides **dans `art.js`** au lieu de les recopier : une liste
écrite à la main se désynchronise et accuse alors les histoires d'une faute qui
est la sienne. C'est arrivé dès le premier essai — dix-huit planches dénoncées
pour une humeur « sleep » que le moteur dessine depuis toujours.

**La composition** se vérifie par le calcul, pas à l'œil. `outils/mesurer-boites.html`
dessine chaque personnage et chaque objet seul, à l'origine, et relève sa boîte
réelle avec `getBBox()` — 93 dessins fois les poses qui les changent, soit 1288
boîtes, rangées dans `outils/boites.json`. `verifier-compo.js` applique ensuite
la position et l'échelle de chaque planche à ces boîtes et signale ce qui sort
du cadre 800×560 ou ce qui recouvre un voisin de plus de la moitié. C'est ainsi
qu'on a retrouvé dix personnages coupés de trois à six unités sur le bord
droit — invisibles sur un grand écran, bien coupés sur un téléphone.

**La copie** est relue par `verifier-langue.js` : guillemets dépareillés,
espaces doubles, mots redoublés, espace manquante avant `! ? ; :` en français,
`¿` et `¡` manquants en espagnol, espace à la française devant une ponctuation
anglaise ou espagnole, texte identique dans deux langues (donc oublié), bulle
trop longue pour son cadre, et planche trop courte ou trop longue par rapport à
la moyenne. Une note pour qui touchera au fichier : `\b` de JavaScript ne
connaît pas les lettres accentuées — les frontières de mots y sont écrites à la
main, sinon `subía a` ressort comme un mot redoublé.

---

## Comment c'est fait

```
index.html                  la coquille (accueil, cover flow, lecteur)
manifest.webmanifest        pour l'installation sur l'écran d'accueil
assets/css/style.css        toute la mise en page, mobile d'abord
assets/js/art.js            le moteur de dessin SVG (décors, personnages, objets, bulles)
assets/js/stories.js        les histoires (c'est ici qu'on écrit)
assets/js/games.js          les douze jeux, leurs familles et leur cadre commun
assets/js/app.js            navigation, couverture, Cover Flow, lecteur
assets/fonts/               Fredoka et Literata (SIL Open Font License 1.1)
assets/img/grain.png        le grain du papier, en surimpression
sw.js                       le service worker : mise en cache et hors connexion
assets/icons/               les icônes de l'application (visage de Livia)
outils/ecrire-histoires.py  le format d'écriture compact, et son convertisseur
outils/apercu-histoire.html planche de contrôle pour les dessins
outils/mesurer-boites.html  relève la boîte de chaque dessin, pose par pose
outils/boites.json          le résultat du relevé : 93 dessins, 1288 boîtes
outils/verifier-version.js    les tampons de version concordent
outils/verifier-vocabulaire.js    décors et objets qui existent vraiment
outils/verifier-compo.js    personnages hors cadre ou l'un sur l'autre
outils/verifier-langue.js   relit la copie des trois langues
outils/verifier-choix.js    contrôle le réseau des histoires à choix
outils/verifier-dessins.js  relit les illustrations reçues d'un générateur
outils/indexer-peintures.js tient à jour le registre des personnages peints
outils/comparer-echelles.js rend une planche à plusieurs échelles, pour régler un peint
outils/traductions.js       où en sont l'espagnol et l'anglais
outils/essai-service-worker.js    teste le garde-fou du cache (voir DEPLOIEMENT.md)
outils/construire-page-unique.js  replie tout le site dans un fichier
outils/construire-deploiement.js  choisit ce qui part en ligne, et ses en-têtes
dist/histoires-de-livia.html      le résultat, prêt à partager
DEPLOIEMENT.md              mettre l'app en ligne, en privé
```

Rien n'est chargé depuis un serveur extérieur : ni police, ni script, ni image.
Le site fonctionne hors connexion une fois la page ouverte.

Le moteur de dessin repose sur une astuce simple : chaque forme est tracée deux fois,
d'abord en gros trait d'encre puis remplie par-dessus. Le contour obtenu épouse
l'**union** des formes, ce qui permet de coller une tête, un museau et deux oreilles
sans jamais voir les traits de construction.

Le grain de papier est un carré de bruit de 64 pixels, répété et posé en
`multiply` par-dessus la page ; le tremblé du trait vient d'un `feTurbulence`
qui déplace légèrement chaque contour. Deux effets qui coûtent presque rien et
qui suffisent à sortir le dessin du rendu vectoriel trop lisse.

#### La refonte « conte de fées » a été essayée, puis défaite

En décembre 2026, l'app a basculé pendant quelques jours vers une tout autre
identité : fond crème rosé, Rose Enchanté et Or Étoilé, cartes très arrondies,
boutons à l'ombre pleine, Nunito pour le texte et Andika pour le tracé, ciel de
nuit pour le jeu des bulles. Elle a été défaite et le kiosque est revenu.

La leçon tient en une ligne, et vaut pour la prochaine fois : sur un téléphone,
dans la pénombre d'une chambre, le bandeau rouge et le grain de papier se
reconnaissent d'un coup d'œil. Le crème sur crème, non. Ce qui se lisait bien
sur une planche de contrôle ne se lisait pas dans la main.

Le travail n'est pas perdu pour autant : il est entier dans les commits
`6a7957d` et `df21f26`, et le défaire a tenu en un seul, qui n'a touché que
l'habillage. Les histoires, les jeux et les 2898 planches n'ont pas bougé.

Les adresses suivent la lecture : `#/` la couverture, `#/histoires` les univers,
`#/theme/emotions` un thème, `#/theme/emotions/peppa` un thème dans un univers,
`#/u/peppa` le présentoir d'un univers, `#/u/peppa/plage` une histoire ouverte,
`#/jeux/compter` un jeu. Chaque page a donc son lien direct, partageable tel quel.

Les jeux partagent un même cadre (`jouer()` dans `games.js`) qui gère les manches,
les étoiles et les félicitations ; un jeu n'a qu'à fournir sa fonction `manche()`
et appeler `api.reussi()`. Trois principes les gouvernent : on ne perd jamais, on
n'a rien à lire, et une manche se joue en un seul geste.

### Sept pastilles, pas cinquante

Une pastille par histoire sous le carrousel marchait bien à dix-sept. À
cinquante, la rangée débordait sur deux lignes de points minuscules qui ne
disaient plus rien — surtout pas à un enfant de quatre ans — et qui mangeaient
la place du pouce.

On n'en montre donc qu'une fenêtre de sept, glissée autour de l'histoire
courante. Les pastilles du bord ne sont rapetissées que s'il reste vraiment
quelque chose au-delà : c'est ainsi qu'elles disent « ça continue » plutôt que
de mentir en bout de course. Le rang exact reste écrit en toutes lettres sur la
carte — « N° 251 » — et dans l'`aria-label` de la rangée.

### Monter, ou rester

Le numéro de manche et le niveau de difficulté étaient le même nombre. C'était
commode et c'était faux : un enfant n'a pas besoin que ça monte à chaque fois.
Répéter au même niveau, avec un contenu neuf, est une façon d'apprendre au moins
aussi bonne.

Les deux sont donc séparés. `n` reste le numéro de manche — il fait tourner le
contenu, pour qu'on ne revoie pas deux fois le même dessin. `api.niveau` porte la
difficulté, et c'est lui qu'une pastille permet de figer : on tape, ça tourne —
« ça monte », puis 1, 2, 3… Le réglage est propre à chaque jeu et se retient d'un
soir à l'autre. Par défaut rien ne change.

La pastille vit dans la barre d'étoiles, à portée **pendant** la partie et non
seulement à la fin : un enfant qui bute sur une manche trop dure n'atteint jamais
l'écran de fin, et le réglage qui l'aurait aidé y serait enfermé derrière la
difficulté qu'il doit corriger.

Elle ne s'affiche que sur les six jeux dont la difficulté varie vraiment
(`echelle: true`) : compter, le puzzle, le labyrinthe, les points, la grille et
les bulles. Les six autres — l'alphabet, les prénoms, le coloriage, la symétrie,
les différences, relier — traitent déjà toutes leurs manches sur le même pied.
Proposer d'y figer un niveau serait offrir un bouton qui ne fait rien.

Deux d'entre eux méritent un mot. **Écrire un prénom** : chaque lettre est une
suite de tracés SVG, et c'est le navigateur qui échantillonne le chemin
(`getPointAtLength`) pour poser les points de passage — les courbes sont donc de
vraies courbes, et un enfant qui apprend le S n'apprend pas un polygone. Pour
ajouter un prénom, il suffit de l'écrire en majuscules dans `PRENOMS` ; les 26
lettres plus `É` et `È` sont déjà tracées.

**Les 6 différences** ne sont pas dessinées à la main : le jeu prend une case
existante et la retouche lui-même (un objet retiré, un autre agrandi, un
personnage retourné, une humeur ou une pose changée, un élément ajouté), en
veillant à ne poser qu'une retouche par élément et à les espacer. Ajouter une
planche au jeu tient donc en une ligne dans `PLANCHES` :
`{ u: 'bluey', s: 'crabes', p: 6 }`.

L'ordre des opérations y compte : le jeu choisit **d'abord la fenêtre** — la
portion de case qu'il va montrer — et ne retouche ensuite que ce qui s'y
trouve. C'est l'inverse de l'intuition, mais c'est ce qui garantit un dessin
assez grand sur un téléphone : une fenêtre de 520 unités sur 800, c'est un
dessin une fois et demie plus gros. Si six différences n'y tiennent pas, la
fenêtre s'élargit d'un cran.

Ce jeu se joue **à l'écran entier** (`plein: true` dans sa définition) : ni
bandeau, ni titre, ni défilement. Les deux cases vides sont posées d'abord, on
mesure la place réellement disponible, et la fenêtre prend ce format-là — sur
un téléphone elle est donc plus haute que large. Un enfant de quatre ans ne
fait pas défiler une page pour trouver le reste du jeu.

**Le coloriage** ne demande pas de dessins supplémentaires : le moteur sait
rendre n'importe quelle case **en mode contour** (`contour: true`), c'est-à-dire
en remplaçant tous les remplissages de couleur par du blanc et en ne gardant que
le trait d'encre. Une histoire de plus, c'est donc un coloriage de plus, sans
rien redessiner. L'enfant touche une zone, elle prend la couleur de la palette.

**Le puzzle** découpe la même case en morceaux grâce au cadrage libre du moteur
(`cadre`), chaque pièce étant simplement la même scène vue par une autre
fenêtre. On échange deux pièces en les touchant l'une après l'autre — pas de
glisser-déposer, qui demande une précision qu'on n'a pas à quatre ans.

**Le labyrinthe** est engendré à chaque partie (parcours en profondeur avec
retour arrière), donc jamais deux fois le même. On **pose le doigt et on
glisse** : Livia colle au doigt et le suit dans les couloirs, sans jamais
lâcher l'écran. C'est le geste le plus direct qui soit, et le seul qui marche
vraiment à quatre ans — toucher une case, même sans viser, reste un geste
indirect : on désigne, on attend, on regarde marcher.

Pour qu'elle ne traverse jamais un mur, sa position n'est pas un point libre
sur le plateau : elle vit **sur le réseau des couloirs**. Elle est soit au
centre d'une case, soit quelque part entre deux cases voisines et reliées. Le
doigt ne fait que projeter sa position sur ce réseau — un mur devient alors
infranchissable par construction, sans un seul calcul de collision.

Reste le geste réel, celui d'un enfant : il tremble et il coupe les angles.
Exiger le centre exact d'une case avant d'autoriser un virage, c'était bloquer
le personnage à un cheveu du croisement. Alors plus le doigt s'écarte sur le
côté du couloir, plus elle accepte de se ranger au bout le plus proche : à
cinquante unités d'écart, les deux tiers du couloir suffisent. Et l'étoile
étant une grande case jaune, y poser le pied suffit à gagner. Le jeu, lui,
reste entier : à chaque croisement, c'est toujours l'enfant qui choisit la
direction — rien ici ne cherche la sortie à sa place.

**Les points à relier** n'acceptent que le point suivant : se tromper ne fait
rien, ni bruit ni pénalité, et le prochain point est toujours celui qui
clignote en jaune. Chaque figure est un polygone de six à onze sommets, et
aucune arête ne descend sous douze unités sur les cent que compte la feuille —
deux points plus proches que ça se toucheraient du même doigt. Quand le tour
est bouclé, les numéros s'effacent et la forme se remplit de couleur.

**La grille de dessins** et **la symétrie** partagent le même damier, dessiné
en SVG comme le reste : d'un côté on recopie un modèle case par case, de
l'autre on complète une moitié de papillon derrière un miroir en pointillés.
Les deux se corrigent tout seuls — la manche est gagnée à l'instant où la
grille est juste, et une case posée en trop s'enlève en la retouchant.

Ces trois-là ne dépendent d'aucune histoire : ce sont des tableaux de nombres
et de coordonnées, et une figure de plus tient en une ligne dans `FIGURES`,
`MODELES` ou `SYMETRIES`.

**Les histoires à choix** ne préparent pas les quatre chemins d'avance : le
lecteur ne contient à tout instant que **le chemin suivi**. Choisir ajoute le
bloc suivant à la suite des planches déjà là ; revenir en arrière et prendre
l'autre bouton coupe tout ce qui suivait et réécrit la fin. C'est ce qui permet
de garder le défilement horizontal, les points de progression et le compte du
soir sans rien changer au reste du lecteur — une histoire ordinaire est le cas
particulier où il n'y a qu'un seul chemin.

Le Cover Flow, lui, calcule pour chaque pochette son **écart circulaire** à la
position courante : c'est ce qui le rend infini dans les deux sens, avec aussi peu
d'éléments que d'histoires.

---

## Note

Les histoires et les dessins de ce dépôt sont des créations originales faites à la
maison pour une seule enfant, en hommage aux personnages qu'elle aime. Ce ne sont pas
des produits officiels, et il n'y a derrière aucune intention commerciale.
