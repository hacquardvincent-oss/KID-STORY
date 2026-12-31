# Produire les dessins des personnages

Treize fichiers, et un ordre à respecter.

| fichier | rôle |
|---|---|
| `prompts.py` | **la source unique des prompts** : style, poses, descriptions |
| `prompts-v2.md` | la même chose à coller à la main dans Gemini |
| `prompts-decors.md` | les 37 décors : contraintes, lieux, moments, ordre |
| `decor.py` | prépare un décor peint : marge de papier retirée, recadrage 10:7 |
| `lot-univers-neuf.py` | les 41 prompts du casting du nouvel univers |
| `prompts-univers-neuf.md` | ces 41 prompts en entier, un par un |
| `prompts-univers-neuf-compact.md` | **la forme à utiliser** : le style une fois, puis une ligne par image, décors compris |
| `manifeste.py` | confronte un dossier d'images brutes au lot attendu, noms **et** chevelures |
| `lot-peppa.py` | produit les images brutes, une par personnage et par pose |
| `detourer.py` | enlève le fond uni et rend l'image transparente |
| `calage.py` | mesure l'écart entre les yeux d'une figure |
| `echelle.py` | propose le k d'un personnage face au reste du casting |
| `preparer.py` | cale tout un lot et l'écrit au format de l'app |
| `verifier.py` | relit le lot et signale ce qui cloche |

```bash
export OPENAI_API_KEY=...
cd outils/generation
python3 lot-peppa.py brut/
python3 manifeste.py brut/                  # ce qui manque, ce qui est mal nommé
python3 manifeste.py brut/ --renommer       # applique les renommages proposés
python3 detourer.py brut/ detoure/          # si le fond n'est pas déjà transparent
python3 preparer.py detoure/ ../../assets/img/perso/
python3 verifier.py ../../assets/img/perso/
cd ../.. && node outils/indexer-peintures.js
```

Dépendances : `pip install requests pillow numpy`. Pas de `rembg` :
`detourer.py` suffit sur un fond uni, et pèse 170 Mo de moins.

## Le nom ne dit rien du contenu

`manifeste.py` a d'abord vérifié les noms seulement, et ça ne suffit pas : au
premier envoi, un fichier nommé « Roxane 5 » contenait une Isadora
irréprochable — bonne image, mauvais nom — et le script l'avait laissé passer.

Il mesure donc aussi la clarté de la chevelure et la compare à celle
qu'annonce la description. Trois classes seulement, et des bornes larges :
calibré sur les sept peintures de Livia (166 à 171), un Pablo blond (204) et
une chevelure noire (59), on sait séparer clair de sombre, pas un châtain
clair d'un blond. Le script ne signale donc que l'inversion franche.

Deux pièges rencontrés en l'écrivant. Le quart le plus sombre de la bande
mesure l'ombre des cheveux, pas leur couleur : c'est la médiane qu'il faut.
Et sans lire le canal alpha, un WebP transparent est converti avec un fond
noir pris pour de la chevelure — `livia-wave` sortait 72 au lieu de 171.

## Un lot à plusieurs personnages

`preparer.py` groupe par personnage et cale chaque groupe séparément : un lot
de huit personnages se traite d'une seule commande, sans précaution.

L'échelle, elle, est par personnage, et `echelle.py` ne la devine pas pour
tout le monde. Depuis que les adultes ont leur propre bloc de proportions —
tête au quart de la hauteur, pas à la moitié — le FACTEUR calibré sur Livia ne
vaut plus pour mamie, maman et papa. Le script les laisse sans chiffre plutôt
que d'en rendre un faux ; leur k se juge sur une planche.

## Pourquoi deux temps, et non un seul

Caler une pose demande de la comparer à ses sœurs. Il faut donc que **toutes
les poses d'un personnage soient sorties** avant d'en caler une seule.

Un script qui traite chaque image en isolation ne peut pas faire autrement que
de la caler sur elle-même — typiquement en la mettant à un pourcentage fixe de
la hauteur du canevas. C'est faux : une pose assise est plus courte qu'une pose
debout, et une coiffure dépasse plus qu'une autre. À hauteur égale, la tête du
personnage grossit et rapetisse d'une case à l'autre. Mesuré sur le premier lot
de Livia : **de −3 % à +40 %**.

## Le repère stable, c'est l'écart entre les yeux

Ni la posture, ni les cheveux, ni les bras levés ne le changent. `calage.py` le
mesure sans rien deviner : il ronge le bord de la silhouette pour écarter le
trait de contour, cherche les taches sombres du haut de la figure, et retient
la paire la plus plausible — deux taches de taille comparable, à la même
hauteur, ni trop près ni trop loin.

Vérifié sur les sept poses de Livia : rapport hauteur/écart de **7,71 à 8,04**
sur les poses debout, et 6,65 pour la pose assise, qui est bien plus courte.
Après calage, l'écart tient dans **2,8 %**.

Si les yeux d'une pose sont introuvables (personnage endormi, de dos), elle est
calée sur le rapport médian de ses sœurs. Moins juste, jamais absurde. Le
script le signale.

### Deux taches sombres qui ne sont pas des yeux

Le lot des huit personnages a fait tomber la première version de cette mesure
deux fois, et toujours de la même façon : *deux taches sombres bien
symétriques qui ne sont pas des yeux*. Le contrôle qui les attrape est simple
— à écart d'yeux égal, toutes les peintures doivent avoir à peu près le même
rapport hauteur/écart. Les bonnes tiennent entre 8 et 15 % ; les fausses
sortaient à 16, 20, 25 %.

**Les mains levées.** Un garde-fou comparait l'écart à la largeur de la figure
à hauteur des yeux. En pose `armsup` les mains sont à hauteur de tête : la
largeur explosait, le garde-fou ne mordait plus, et la paire retenue était les
deux mains — 517 pixels au lieu de 233, la pose sortait deux fois trop petite.
`largeur_a` ne mesure donc plus la ligne entière mais **le seul segment
continu qui contient le point visé**. À hauteur de visage, ce segment est la
tête ; les mains levées en sont détachées et n'y entrent pas.

**Les cheveux détachés.** Même symptôme chez la maman, mais sans les bras :
ses deux mèches châtaines font 30 000 et 58 000 pixels contre 1 400 pour ses
yeux, et rien ne bornait la TAILLE d'une tache. Le score préférant les grosses
taches bien symétriques, les mèches gagnaient. `maman-point` n'était juste que
par chance — le garde-fou précédent y mordait à huit pixels près. Mesure sur
les dix peintures acceptées : un vrai œil fait de 0,00011 à 0,00223 fois le
carré de la hauteur de la figure. La borne est posée à **0,006**, soit un
facteur 2,7 au-dessus du plus gros œil vu et 1,45 sous la plus petite fausse
tache rencontrée.

Les dix peintures déjà validées servent de témoin : elles mesurent 93 à 99
pour une cible de 97, avant comme après les deux corrections.

## L'écart visé est le même pour tous les personnages

Ce n'est pas un oubli. La taille relative de Peppa et d'Olaf n'est pas une
mesure, c'est un jugement : les yeux de l'un ne sont pas écartés comme ceux de
l'autre. Il se règle d'un seul endroit — la table `PEINT_ECHELLE` d'`art.js` —
en regardant une planche, une fois par personnage.

## Le canevas

Largeur fixe de 600 pixels, hauteur libre. Le **bord du bas est le point
d'appui au sol**, exactement là où le moteur pose un personnage. Une pose en
l'air garde du vide sous ses pieds dans son propre canevas, et elle vole toute
seule, sans cas particulier dans le code. Le vide au-dessus de la tête est
rogné : sinon la boîte que l'app mesure déborde la figure.

## Les objets ne passent pas par les yeux

Un ballon n'en a pas. Sans cas particulier, `ecart_des_yeux` ne rend rien sur
les sept objets, le lot entier tombe dans « AUCUN OEIL TROUVÉ » et il est
ignoré **sans bruit** — on croit avoir branché la piscine, et la case reste
bloquée. C'est exactement le genre de panne silencieuse que le reste de cette
chaîne cherche à éviter, d'où la table `OBJETS` de `preparer.py`.

Pour un objet, la taille n'est pas un jugement mais une mesure. Les histoires
ont été écrites contre le ballon de 60 unités et le toboggan de 214 que
dessine `art.js` ; un ballon peint plus gros ne serait pas un autre parti
pris, il serait faux. Les hauteurs de la table sont celles relevées au
navigateur sur le dessin vectoriel, et `preparer.py` redimensionne l'image
pour que l'échelle par défaut d'`art.js` tombe juste — rien à ajouter dans
`PEINT_ECHELLE`.

Deuxième différence : **pas de canevas de 600**. L'app lit la largeur du
fichier et dessine `w × k` ; un bassin large de 480 unités enfermé dans un
canevas de 600 pixels ressortirait à 156, trois fois trop étroit. On rogne
donc au plus près, et la largeur du fichier est la vraie largeur de l'objet.
Conséquence pour le dessin demandé : il doit **remplir son cadre**, sans
marge, sinon son rapport largeur/hauteur est faux et l'app le rétrécit.

## Relire le lot

Un générateur rate régulièrement, et pas toujours de façon visible sur une
vignette. `verifier.py` cherche à votre place : fond non détouré, pieds qui ne
touchent pas le bord du bas, pose en vol posée au sol, figure rognée par un
bord latéral, second personnage dans l'image, yeux introuvables, et pose dont
le calage a glissé de plus de 12 % par rapport à ses sœurs.

Il sort 0 si le lot est propre, 1 sinon. Il ne juge pas le dessin — seulement
ce qui se mesure. Pour relancer les images fautives, supprimez-les du dossier
brut et rejouez `lot-peppa.py` : il ne refait que ce qui manque.

## Régler l'échelle d'un nouveau personnage

Depuis la racine du dépôt, un serveur local tournant sur le port 8899 :

```bash
node outils/comparer-echelles.js peppa george
```

Il rend une vraie planche contenant le personnage à trois échelles, dans
`dist/echelles/`. On regarde, on choisit, on reporte le chiffre dans la table
`PEINT_ECHELLE` d'`assets/js/art.js`.

Pourquoi à l'oeil : on pourrait croire qu'il suffit de donner à la peinture le
même écart entre les yeux qu'au dessin qu'elle remplace. Essayé, et faux — la
peinture a une tête bien plus large autour des mêmes yeux. Sur Livia, cette
règle donne 0,309 là où l'oeil demande 0,26, soit 19 % d'écart, très visible
dans la case.


## Corriger un prompt

Tout ce qui décrit un personnage ou une pose est dans **`prompts.py`**, et nulle
part ailleurs : `lot-peppa.py` l'importe, `prompts-v2.md` en est la copie à
coller. Pour corriger une dérive du modèle, on touche ce seul fichier.

Le premier lot généré à la main a montré deux dérives, toutes deux corrigées
là :

**Les proportions.** Les animaux obéissaient à la consigne « deux têtes », les
fillettes humaines non : « petite fille de 4 ans » tire le modèle vers un
enfant aux proportions réalistes. Ramenés à la même hauteur, Livia et les
animaux ont le menton à mi-hauteur ; Isadora et Juliette l'avaient au tiers.
La consigne est donc devenue un repère visuel vérifiable — « le menton arrive à
la MOITIÉ de la hauteur totale » — assorti d'une phrase qui dit ce qui serait
raté.

**Les descriptions.** Le modèle dérive vers sa fillette-par-défaut dès que le
trait distinctif est noyé en milieu de phrase : Juliette, demandée à peau mate
et cheveux bruns, est sortie blonde à peau claire, la jumelle de Livia. D'où le
trait distinctif en tête, en majuscules, et un champ `interdit` pour les
personnages qui se ressemblent — les six fillettes, les deux sœurs d'Arendelle,
les cinq chiens.

Le plus efficace reste de **joindre une image déjà réussie en référence** :
un exemple visuel tient les proportions mieux que trois phrases de consigne.

## Le nommage, qui n'est pas un détail

Enregistrer chaque image sous `<personnage>-<pose>.png` **au moment où elle
sort**. Le premier lot est arrivé en `Gemini_Generated_Image Bluey 2.png` : le
numéro ne dit pas quelle pose c'est, donc il faut rouvrir chaque fichier pour
le renommer. Sur 209 dessins c'est une soirée perdue — et une pose mal nommée
ne se voit pas : le personnage apparaît simplement dans la mauvaise case, au
milieu d'une histoire que personne ne relit.


## L'échelle entre personnages, qui ne se mesure pas

L'écart entre les yeux cale les poses d'un même personnage. Entre deux
personnages il ne dit rien : un cochon a les yeux bien plus écartés qu'une
fillette à taille égale, et normaliser tout le casting dessus mettrait Peppa à
la moitié de la taille de Livia.

J'ai essayé de mesurer la tête des deux côtés pour en tirer le rapport. Ça ne
marche pas : les têtes vectorielles sont larges et basses — 151 unités de large
pour 98 de haut sur Livia — et les têtes peintes étroites et hautes. Caler sur
la largeur donne k = 0,43 là où caler sur la hauteur donne 0,26, et rien ne
tranche entre les deux.

`echelle.py` s'appuie donc sur ce qui reste vrai : les peintures partagent un
seul style, l'écart avec le vectoriel est une constante du style. Mesurée une
fois sur Livia, elle vaut 0,74 — une peinture se rend 26 % plus petite que le
dessin qu'elle remplace. Le chiffre rendu est un point de départ ; c'est
`comparer-echelles.js` et l'œil qui tranchent.
