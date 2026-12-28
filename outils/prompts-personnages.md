# Dossier de prompts — refaire tous les dessins de l’app

Tout est mesuré sur la bibliothèque réelle : **350 histoires, 2891 planches**.

| à produire | nombre |
|---|---|
| dessins personnage × pose | **209** |
| décors de fond | **12** |
| objets de décor | **55** |
| **total** | **276** |

Ce n’est pas 1196 comme je le craignais : seules 209 combinaisons personnage × pose
sont réellement employées dans les histoires. Les humeurs (content, triste, étonné,
fâché, endormi) ne changent que le visage — on les laisse de côté au premier tour,
quitte à les ajouter plus tard sur les personnages qui en ont vraiment besoin.

---

## 0. À lire avant de lancer quoi que ce soit

### Ne génère pas les 276 d’un coup

**Commence par Livia seule, ses 12 poses.** Elle représente **45 %** de toutes les
apparitions de personnage dans l’app. Si ses 12 poses s’intègrent bien, le reste suit
mécaniquement. Si elles ne vont pas, on aura perdu 12 images et pas 276.

### Le piège du « SVG » demandé à un générateur d’images

Les modèles d’images produisent nativement du **pixel**, pas du vectoriel. Quand on leur
demande du SVG, on reçoit souvent l’un de ces deux déchets :

1. un SVG qui **contient une image bitmap** encodée en base64 — c’est un PNG déguisé,
   avec tout son poids ;
2. un SVG **vectorisé automatiquement**, avec des dizaines de milliers de chemins, qui
   pèse plusieurs méga-octets et rame à l’affichage.

**Le test, en une seconde :** ouvre le fichier dans un éditeur de texte.

- S’il contient `<image` ou `base64` → c’est un PNG déguisé, refuse-le.
- S’il fait plus de 100 Ko → c’est une vectorisation automatique, refuse-la.
- Un bon SVG de personnage fait **10 à 40 Ko** et se lit en clair.

### Si le SVG ne donne rien, le PNG reste jouable

Je me suis trompé la dernière fois en annonçant 49 Mo : je comptais 1196 dessins.
Sur les 209 réellement utiles, en WebP à 520 px de haut (42 Ko pièce) :

- 209 personnages ≈ **8,8 Mo**
- 12 décors ≈ **1,8 Mo**
- 55 objets ≈ **0,8 Mo**
- l’app passerait de 2,9 Mo à **environ 14 Mo**

C’est lourd mais tenable pour une app installée. Donc : demande le SVG, et si le
résultat est mauvais, demande du **PNG à fond transparent** — c’est ce que ces modèles
font le mieux, et c’est exactement le rendu que tu m’as envoyé.

### Les personnages sous licence

23 des 34 personnages viennent d’univers protégés (le cochon, la reine des neiges, les
chiots bleus, les petits bonshommes ronds). Un générateur **refusera** souvent de les
dessiner si tu les nommes. Les descriptions ci-dessous sont donc volontairement
génériques — ne rajoute pas les noms de marque, ça fait échouer la demande.

---

## 1. Le prompt de style — à mettre en tête de CHAQUE demande

```
STYLE (identique pour toutes les illustrations de cette série) :

Illustration de livre d’éveil pour enfants de 3 à 6 ans, style aquarelle numérique
douce et chaleureuse. Traits fins et délicats, couleurs pastel lumineuses, légères
textures de papier aquarellé. Joues roses marquées, grands yeux ronds expressifs et
brillants, expression tendre et joyeuse.

PROPORTIONS : personnage très « bébé » — la tête fait LA MOITIÉ de la hauteur totale
(environ 2 têtes pour tout le corps). Joues pleines, membres courts et potelés,
petites mains dodues.

CADRAGE : personnage entier, de la tête aux pieds, vu de face, centré.
FOND : entièrement transparent, aucune ombre portée au sol, aucun décor.
Pas de texte, pas de cadre, pas de signature.
```

> Ces proportions viennent de la mesure de l’image que tu m’as envoyée : **1,9 tête**,
> la tête occupe 53 % du corps. C’est volontairement plus « bébé » que les dessins
> actuels de l’app, qui sont à 2,33 têtes.

## 2. Les contraintes techniques — à mettre en pied de CHAQUE demande

```
FORMAT DE SORTIE :
- Un fichier SVG par pose, à fond transparent.
- Formes vectorielles réelles : AUCUNE balise <image>, AUCUN base64.
- Canevas 600 × 900, le personnage centré horizontalement,
  les PIEDS POSÉS SUR LE BORD DU BAS.
- Le personnage doit avoir LA MÊME TAILLE dans toutes ses poses
  (sauf « saut » et « nage »).
- Même visage, mêmes couleurs, mêmes vêtements d’une pose à l’autre :
  c’est le même enfant, pas un enfant qui se ressemble.
- Nomme les fichiers : <personnage>-<pose>.svg
```

> Le cadrage « pieds sur le bord du bas » n’est pas un détail : l’app place chaque
> personnage par son point d’appui au sol. Si les pieds flottent, tous les personnages
> léviteront dans les 2891 planches.

---

## 3. LE PILOTE — Livia, 12 poses (à faire en premier, seul)

```
[colle ici le PROMPT DE STYLE]

PERSONNAGE : Petite fille de 4 ans, peau claire, cheveux blonds dorés très bouclés mi-longs, gros nœud rose dans les cheveux, robe turquoise à manches ballon avec un galon jaune pâle en bas, socquettes blanches, chaussures marron à bride. C’est l’héroïne de toutes les histoires.

Produis ce personnage dans les 12 poses suivantes, une illustration par pose :

 1. armsup         — les deux bras levés en l’air, grande joie
 2. hold           — debout, les deux mains ouvertes devant soi, prêtes à tenir un objet
 3. jump           — en plein saut, les deux pieds décollés du sol
 4. point          — debout, un bras tendu sur le côté qui montre quelque chose
 5. quatrepattes   — à quatre pattes, de profil trois-quarts
 6. run            — en train de courir, trois-quarts, une jambe en avant
 7. shrug          — debout, épaules haussées, paumes ouvertes vers le haut
 8. sit            — assis par terre, les jambes vers l’avant
 9. sleep          — debout, les yeux fermés, paisible
10. stand          — debout de face, bras le long du corps, sourire
11. swim           — vu de face dans l’eau, immergé jusqu’à la taille, bras écartés
12. wave           — debout de face, une main levée qui fait coucou

[colle ici les CONTRAINTES TECHNIQUES]
```

---

## 4. Les 33 autres personnages

Classés par importance réelle dans les histoires. Pour chacun : reprends le prompt de
style, remplace la description et la liste de poses, garde les contraintes techniques.

| # | fichier | emplois | poses | description à donner au générateur |
|---|---|---|---|---|
| 2 | `bluey` 🔒 | 376 | 12 | Chiot bleu de dessin animé, museau clair, oreilles dressées, marque plus foncée sur le haut de la tête. |
| 3 | `peppa` 🔒 | 352 | 11 | Petite cochonne de dessin animé, museau rose, robe rouge framboise, chaussures noires. |
| 4 | `roxane` | 234 | 8 | Petite fille de 4 ans, peau claire, cheveux châtains en couettes, robe corail. |
| 5 | `bingo` 🔒 | 155 | 9 | Chiot orange clair de dessin animé, museau blanc, plus petit que son aînée. |
| 6 | `anna` 🔒 | 149 | 10 | Jeune princesse rousse, deux tresses, robe vert sapin et bleu nuit, cape rose. |
| 7 | `maman` | 142 | 5 | Jeune maman souriante, cheveux châtains mi-longs, haut rose poudré, pantalon bleu. |
| 8 | `juliette` | 137 | 6 | Petite fille de 4 ans, peau mate, cheveux bruns bouclés, robe jaune soleil. |
| 9 | `elsa` 🔒 | 116 | 8 | Jeune reine des neiges, longue tresse blond platine, robe bleu glacier pailletée, cape translucide. |
| 10 | `pablo` | 113 | 7 | Bébé garçon d’un an, peau claire, fins cheveux blonds, grenouillère bleu ciel. |
| 11 | `mamie` | 113 | 5 | Grand-mère douce, cheveux blancs au carré, lunettes rondes, robe lavande. |
| 12 | `olaf` 🔒 | 109 | 5 | Petit bonhomme de neige joyeux, trois boules blanches, nez carotte, brindilles pour bras. |
| 13 | `isadora` | 106 | 6 | Petite fille de 4 ans, peau claire, cheveux noirs au carré, robe violette. |
| 14 | `papa` | 103 | 6 | Jeune papa souriant, barbe courte châtain, pull bleu, pantalon gris-bleu. |
| 15 | `liviaPrincess` | 101 | 9 | La même petite fille blonde bouclée, en robe de princesse lavande avec un galon crème et une petite couronne dorée. |
| 16 | `bandit` 🔒 | 78 | 9 | Chien adulte bleu-gris de dessin animé, grandes oreilles, museau clair. |
| 17 | `george` 🔒 | 77 | 6 | Petit cochon de dessin animé, plus jeune, haut bleu ciel et short bleu. |
| 18 | `mummy` 🔒 | 77 | 5 | Maman cochonne, robe orange. |
| 19 | `chipie` 🔒 | 61 | 6 | Petit personnage rond rouge, chapeau vert haut de forme, air espiègle. |
| 20 | `rapide` 🔒 | 60 | 7 | Petit personnage ovale orange, chapeau plat bleu, toujours en mouvement. |
| 21 | `grognon` 🔒 | 58 | 4 | Petit personnage rond bleu carré, bras et jambes en trait fin, chapeau plat bleu nuit, air bougon. |
| 22 | `lent` 🔒 | 47 | 3 | Petit personnage violet en forme de poire, chapeau mauve haut de forme, air tranquille. |
| 23 | `timide` 🔒 | 45 | 3 | Petit personnage rond rose, chapeau à fleur rouge, mèche châtain, air timide. |
| 24 | `daddy` 🔒 | 44 | 7 | Papa cochon, haut vert olive, lunettes rondes noires. |
| 25 | `costaud` 🔒 | 41 | 5 | Petit personnage carré rouge brique, chapeau plat jaune, costaud. |
| 26 | `rangetout` 🔒 | 40 | 5 | Petit personnage ovale turquoise, nœud papillon jaune, mèche brune. |
| 27 | `coco` | 39 | 2 | Petite fille de 4 ans, peau claire, cheveux roux en couettes, salopette verte. |
| 28 | `bonheur` 🔒 | 35 | 7 | Petit personnage rond jaune vif, chapeau à fleur rouge, grand sourire. |
| 29 | `curieux` 🔒 | 31 | 2 | Petit personnage ovale bleu ciel, chapeau rouge haut de forme, l’air de se poser une question. |
| 30 | `etourdi` 🔒 | 28 | 5 | Petit personnage vert en forme de poire, chapeau orange haut de forme. |
| 31 | `suzy` 🔒 | 27 | 7 | Petite brebis blanche de dessin animé, robe bleu ciel. |
| 32 | `chilli` 🔒 | 21 | 5 | Chienne adulte beige-orangé de dessin animé, museau clair. |
| 33 | `muffin` 🔒 | 17 | 1 | Chiot blanc et gris de dessin animé, très petit. |
| 34 | `dino` | 9 | 1 | Petit dinosaure vert tout rond et gentil, ventre jaune pâle, petites épines douces sur le dos. |

🔒 = univers protégé, ne nomme pas la marque dans ta demande.

### Le détail des poses, personnage par personnage

- **`bluey`** (12 poses) : armsup, hold, jump, point, quatrepattes, run, shrug, sit, sleep, stand, swim, wave
- **`peppa`** (11 poses) : armsup, hold, jump, point, run, shrug, sit, sleep, stand, swim, wave
- **`roxane`** (8 poses) : armsup, hold, point, run, shrug, sit, stand, wave
- **`bingo`** (9 poses) : armsup, hold, jump, point, run, shrug, sit, sleep, stand
- **`anna`** (10 poses) : armsup, hold, jump, point, quatrepattes, run, shrug, sit, stand, wave
- **`maman`** (5 poses) : armsup, hold, point, sit, stand
- **`juliette`** (6 poses) : armsup, hold, point, run, sit, stand
- **`elsa`** (8 poses) : armsup, hold, jump, magic, point, sit, stand, wave
- **`pablo`** (7 poses) : armsup, hold, quatrepattes, sit, sleep, stand, wave
- **`mamie`** (5 poses) : hold, point, sit, stand, wave
- **`olaf`** (5 poses) : hold, point, sit, stand, wave
- **`isadora`** (6 poses) : armsup, hold, jump, point, sit, stand
- **`papa`** (6 poses) : hold, point, porte, shrug, sit, stand
- **`liviaPrincess`** (9 poses) : armsup, hold, jump, point, run, shrug, sit, stand, wave
- **`bandit`** (9 poses) : armsup, hold, jump, point, quatrepattes, run, shrug, sit, stand
- **`george`** (6 poses) : armsup, hold, run, shrug, stand, swim
- **`mummy`** (5 poses) : hold, point, shrug, sit, stand
- **`chipie`** (6 poses) : armsup, hold, point, sit, stand, wave
- **`rapide`** (7 poses) : armsup, hold, point, run, shrug, sit, stand
- **`grognon`** (4 poses) : hold, shrug, sit, stand
- **`lent`** (3 poses) : hold, sit, stand
- **`timide`** (3 poses) : shrug, stand, wave
- **`daddy`** (7 poses) : armsup, hold, point, shrug, sit, stand, swim
- **`costaud`** (5 poses) : armsup, hold, shrug, sit, stand
- **`rangetout`** (5 poses) : hold, jump, point, shrug, stand
- **`coco`** (2 poses) : point, stand
- **`bonheur`** (7 poses) : armsup, hold, point, shrug, sit, stand, wave
- **`curieux`** (2 poses) : point, stand
- **`etourdi`** (5 poses) : hold, point, shrug, stand, wave
- **`suzy`** (7 poses) : armsup, hold, jump, point, shrug, stand, wave
- **`chilli`** (5 poses) : hold, point, shrug, sit, stand
- **`muffin`** (1 poses) : stand
- **`dino`** (1 poses) : stand

### Le dictionnaire des poses

| pose | ce qu’il faut demander |
|---|---|
| `armsup` | les deux bras levés en l’air, grande joie |
| `hold` | debout, les deux mains ouvertes devant soi, prêtes à tenir un objet |
| `jump` | en plein saut, les deux pieds décollés du sol |
| `magic` | les deux bras levés, en train de lancer un sort |
| `point` | debout, un bras tendu sur le côté qui montre quelque chose |
| `porte` | debout, portant un objet à deux mains contre la poitrine |
| `quatrepattes` | à quatre pattes, de profil trois-quarts |
| `run` | en train de courir, trois-quarts, une jambe en avant |
| `shrug` | debout, épaules haussées, paumes ouvertes vers le haut |
| `sit` | assis par terre, les jambes vers l’avant |
| `sleep` | debout, les yeux fermés, paisible |
| `stand` | debout de face, bras le long du corps, sourire |
| `swim` | vu de face dans l’eau, immergé jusqu’à la taille, bras écartés |
| `wave` | debout de face, une main levée qui fait coucou |

---

## 5. Les 12 décors de fond

Les décors ne sont PAS détourés : ils remplissent toute la planche, derrière les
personnages. Prompt de style identique, mais :

```
CADRAGE : décor en plan large, format paysage 800 × 560, qui remplit tout le cadre.
FOND : opaque, pas de transparence.
AUCUN personnage, aucun animal, aucun texte.
Laisse la MOITIÉ BASSE relativement vide et dégagée :
c’est là que les personnages seront posés.
La moitié haute peut porter le ciel, les arbres, les toits.
Couleurs un peu désaturées : le décor ne doit pas manger les personnages.
```

| fichier | emplois | à demander |
|---|---|---|
| `garden` | 895 | un jardin de maison, pelouse, quelques fleurs, ciel clair |
| `bedroom` | 857 | une chambre d’enfant douce, lit, étagère, fenêtre |
| `village` | 386 | une rue de village paisible, petites maisons colorées |
| `road` | 188 | une petite route de campagne qui s’éloigne |
| `snow` | 187 | un paysage de neige, sapins enneigés, ciel pâle |
| `plain` | 144 | un fond uni très simple, dégradé doux, sans détail |
| `hill` | 93 | une colline verte sous un grand ciel |
| `beach` | 53 | une plage, sable clair, mer calme, ciel d’été |
| `forest` | 47 | une forêt douce, troncs clairs, feuillage rond |
| `camp` | 36 | un terrain de camping le soir, tente, feu de camp |
| `creek` | 13 | un ruisseau peu profond entre les arbres |
| `sea` | 1 | la pleine mer calme, vue depuis l’eau |

> `plain` est un fond quasi uni : c’est le plus simple et il sert 144 fois. Fais-le en
> premier pour caler le rendu.

---

## 6. Les 55 objets de décor

Petits éléments détourés, posés sur le décor. Mêmes contraintes techniques que les
personnages (fond transparent, point d’appui en bas du canevas), mais canevas carré
400 × 400.

```
Petit objet isolé, même style aquarelle douce, fond transparent,
vu de face, posé au sol, sans ombre portée, sans décor autour.
```

| objet | emplois | | objet | emplois | | objet | emplois |
|---|---|---|---|---|---|---|---|
| `ball` | 31 | | `slide` | 27 | | `tent` | 24 |
| `tree` | 24 | | `lantern` | 20 | | `snowpine` | 20 |
| `pool` | 19 | | `mudpuddle` | 18 | | `campfire` | 16 |
| `star` | 15 | | `cabane` | 15 | | `parasol` | 14 |
| `flower` | 14 | | `sparkle` | 14 | | `car` | 13 |
| `icecream` | 12 | | `bush` | 12 | | `cube` | 12 |
| `wave` | 11 | | `etagere` | 11 | | `sandcastle` | 10 |
| `crab` | 10 | | `splash` | 10 | | `kite` | 10 |
| `rock` | 10 | | `suitcase` | 9 | | `towel` | 9 |
| `sled` | 9 | | `bucket` | 8 | | `log` | 8 |
| `castleIce` | 8 | | `cabanearbre` | 8 | | `sprinkler` | 7 |
| `tourcubes` | 6 | | `snowflake` | 6 | | `tether` | 5 |
| `shell` | 4 | | `house` | 4 | | `watermelon` | 4 |
| `butterfly` | 4 | | `snowball` | 4 | | `mangue` | 4 |
| `sun` | 3 | | `starfish` | 3 | | `float` | 3 |
| `marshmallow` | 3 | | `aurora` | 3 | | `esky` | 3 |
| `trampoline` | 3 | | `hedgehog` | 2 | | `moon` | 2 |
| `balloon` | 2 | | `seagull` | 1 | | `fish` | 1 |
| `spade` | 1 | |  |  | |  |  |

### Glossaire des objets dont le nom ne parle pas de lui-même

| nom du fichier | ce que c’est |
|---|---|
| `tether` | un jeu de tetherball : un poteau avec une balle au bout d’une corde |
| `esky` | une glacière de pique-nique à poignée |
| `cabane` | une cabane de jardin en bois |
| `cabanearbre` | une cabane perchée dans un arbre |
| `tourcubes` | une tour de cubes en bois empilés |
| `etagere` | une étagère de chambre d’enfant avec quelques livres |
| `mangue` | une mangue, le fruit |
| `mudpuddle` | une flaque de boue |
| `snowpine` | un sapin couvert de neige |
| `castleIce` | un palais de glace, au loin |
| `aurora` | une aurore boréale dans le ciel |
| `float` | une bouée gonflable |
| `sprinkler` | un arroseur de jardin qui tourne |
| `sparkle` | un petit éclat scintillant, une étincelle |
| `splash` | une gerbe d’eau qui éclabousse |
| `spade` | une pelle de plage pour enfant |
| `log` | un tronc couché, pour s’asseoir |
| `sled` | une luge |
| `hedgehog` | un petit hérisson |
| `seagull` | une mouette |

> Les autres noms sont transparents (`ball`, `tree`, `sun`, `crab`…) : une balle,
> un arbre, un soleil, un crabe.

---

## 7. Ce que tu me renvoies

Un dossier par lot, les fichiers nommés `<personnage>-<pose>.svg`. Je m’occupe du
reste : détourage, calage du point d’appui, intégration dans le moteur de scènes,
nouveau relevé des 1288 boîtes, et contrôle des 2891 planches.

**Commence par Livia.** Douze fichiers, et on saura tout de suite si ça marche.