# Prompts personnages — version 2

Le premier lot a montré que le **style est juste**. Deux choses seulement sont à
corriger, et ce document ne corrige que celles-là. Tout le reste est repris tel
quel, parce que ça marchait.

---

## Ce qui n'allait pas, mesuré

**1. Les fillettes humaines sortent trop grandes.** Ramenés à la même hauteur,
Livia, Bluey, M. Câlin et la cochonne ont le menton à mi-hauteur du corps —
deux têtes. Isadora et Juliette l'ont au tiers — presque trois têtes. Côte à
côte dans une case, elles auraient trois ans de plus que Livia.

Les animaux ont obéi, les humaines non : « petite fille de 4 ans » tire le
modèle vers un enfant aux proportions réalistes. Il faut donc un repère
**visuel et vérifiable**, pas un ratio.

**2. Les descriptions ne sont pas suivies.** Juliette, demandée « peau mate,
cheveux bruns bouclés », est sortie blonde à peau claire — la jumelle de Livia.
Isadora, demandée « cheveux noirs au carré, robe violette », a des couettes
châtain et une robe vert d'eau. Dans un univers qui s'appelle « les copines »,
l'enfant doit pouvoir dire qui est qui.

Le modèle dérive vers son fillette-par-défaut dès que le trait distinctif est
noyé en milieu de phrase. D'où, ci-dessous : trait distinctif **en premier**,
**en majuscules**, et un **interdit explicite**.

---

## Le levier le plus efficace : donner une image de référence

Avant tout prompt, **joins une des images déjà réussies** (par exemple
`livia-wave.webp` ou la cochonne) et demande « mêmes proportions et même style
que cette image ». Un exemple visuel vaut mieux que trois phrases de consigne,
et c'est la seule façon fiable de tenir les proportions d'un lot à l'autre.

---

## Bloc STYLE — à coller en tête de chaque demande

```
Illustration pour album jeunesse, aquarelle douce et crayon de couleur, style
livre d'éveil, contour fin et chaleureux de la couleur du sujet, couleurs
pastel lumineuses.

PROPORTIONS, à respecter strictement : silhouette de tout-petit, pas d'enfant.
Le MENTON du personnage arrive exactement à la MOITIÉ de la hauteur totale,
cheveux compris. La tête fait donc la moitié du personnage. Les jambes font
moins d'un tiers de la hauteur. Joues très rondes, membres courts et potelés,
grands yeux. Si le personnage ressemble à un enfant de six ans élancé, c'est
raté : il doit ressembler à un bébé de deux ans.

CADRAGE : personnage ENTIER, du haut des cheveux jusqu'au bout des pieds, rien
de coupé. De face sauf indication contraire. Centré, avec de la marge de tous
les côtés. Debout, pieds posés, sauf indication contraire.

FOND : gris uni, sans ombre portée, sans décor, sans cadre, sans texte, sans
motif. UN SEUL personnage dans l'image.
```

Le fond gris du premier lot se détoure très bien — mesuré, il est uniforme et
sans halo clair autour des figures. Inutile d'en changer.

---

## Bloc PERSONNAGE — une ligne à ajouter

Le trait distinctif passe en premier et en majuscules ; l'interdit ferme la
porte à la dérive.

**`livia`** — fillette. cheveux BLONDS très bouclés mi-longs, nœud rose sur le côté, peau claire. robe bleu ciel à galon doré, chaussures marron à bride.

**`juliette`** — fillette. peau MATE/foncée, cheveux BRUNS FONCÉS très bouclés, courts. robe jaune soleil, chaussures blanches.

**`isadora`** — fillette. cheveux NOIRS coupés au CARRÉ net avec frange droite, peau claire. robe violette, chaussures noires.

**`roxane`** — fillette. cheveux CHÂTAIN CLAIR en deux COUETTES hautes, peau claire. robe corail, chaussures rouges.

**`coco`** — fillette. cheveux ROUX VIF en deux couettes basses, taches de rousseur, peau très claire. salopette verte sur t-shirt blanc.

**`liviaPrincess`** — fillette. la même que livia : cheveux BLONDS très bouclés, peau claire. robe de princesse LAVANDE à galon crème, petite couronne dorée.

**`maman`** — jeune femme. cheveux châtains mi-longs détachés. haut rose poudré, pantalon bleu.

**`papa`** — jeune homme. barbe courte châtaine, cheveux courts. pull bleu, pantalon gris-bleu.

**`mamie`** — femme âgée. cheveux BLANCS au carré, lunettes rondes. robe lavande, chaussures plates.

**`pablo`** — bébé garçon d'un an. fins cheveux blonds, peau claire, joues très rondes. grenouillère bleu ciel, pieds nus.

**`anna`** — jeune princesse. cheveux ROUX en DEUX TRESSES, une mèche blanche. robe vert sapin et bleu nuit, cape rose.

**`elsa`** — jeune reine des neiges. longue TRESSE unique blond PLATINE sur l'épaule. robe bleu glacier pailletée, cape translucide.

**`olaf`** — bonhomme de neige. trois boules blanches, nez carotte, brindilles pour bras, trois cailloux. aucun vêtement.

**`peppa`** — petite cochonne. museau rose, deux oreilles tombantes. robe rouge framboise, chaussures noires.

**`george`** — petit cochon plus jeune. museau rose, plus petit que sa sœur. haut bleu ciel, short bleu, chaussures noires.

**`mummy`** — maman cochonne. museau rose, cils. robe orange, chaussures noires.

**`daddy`** — papa cochon. museau rose, barbe courte. haut vert olive, lunettes rondes noires.

**`suzy`** — petite brebis blanche. laine blanche bouclée, museau clair. robe bleu ciel, chaussures noires.

**`bluey`** — chiot BLEU. museau clair, oreilles DRESSÉES, marque plus foncée sur le haut de la tête. aucun vêtement.

**`bingo`** — chiot ORANGE CLAIR. museau blanc, plus petit que son aînée, oreilles dressées. aucun vêtement.

**`bandit`** — chien adulte BLEU-GRIS. grandes oreilles dressées, museau clair, plus grand. aucun vêtement.

**`chilli`** — chienne adulte BEIGE-ORANGÉ. museau clair, oreilles dressées. aucun vêtement.

**`muffin`** — chiot BLANC ET GRIS. très petit, oreilles dressées. aucun vêtement.

**`dino`** — petit dinosaure VERT tout rond. ventre jaune pâle, petites épines douces sur le dos, grands yeux amicaux. aucun vêtement.

**`bonheur`** — petit personnage tout ROND JAUNE VIF. corps sphérique, bras et jambes fins, grand sourire. chapeau à fleur rouge.

**`chipie`** — petit personnage ROND ROUGE. corps rond, air espiègle, sourcils en biais. chapeau vert haut de forme.

**`rapide`** — petit personnage OVALE ORANGE. corps ovale penché en avant, toujours en mouvement. chapeau plat bleu.

**`grognon`** — petit personnage CARRÉ BLEU. corps carré, bras et jambes en trait fin, air bougon. chapeau plat bleu nuit.

**`lent`** — petit personnage VIOLET en forme de POIRE. corps en poire, paupières lourdes, air tranquille. chapeau mauve haut de forme.

**`timide`** — petit personnage ROND ROSE. corps rond, mèche châtain, regard baissé. chapeau à fleur rouge.

**`costaud`** — petit personnage CARRÉ ROUGE BRIQUE. corps carré et large, bras épais. chapeau plat jaune.

**`rangetout`** — petit personnage OVALE TURQUOISE. corps ovale, mèche brune. nœud papillon jaune.

**`curieux`** — petit personnage OVALE BLEU CIEL. corps ovale, sourcils levés, l'air de se poser une question. chapeau rouge haut de forme.

**`etourdi`** — petit personnage VERT en forme de POIRE. corps en poire, regard dans le vague. chapeau orange haut de forme.


### Les interdits qui comptent

Six fillettes humaines se ressemblent vite. À ajouter mot pour mot :

- `juliette` : « Ne PAS la dessiner blonde ni à peau claire. Sa peau est mate et
  ses cheveux bruns foncés. Elle ne doit PAS ressembler à Livia. »
- `isadora` : « Cheveux NOIRS, coupe au carré nette avec frange droite. Ni
  couettes, ni boucles, ni châtain. »
- `roxane` : « Deux couettes HAUTES, châtain clair. Ni boucles, ni carré. »
- `coco` : « Cheveux ROUX VIF et taches de rousseur, bien visibles. »
- `anna` : « DEUX tresses rousses. Elsa a UNE seule tresse blond platine : les
  deux sœurs ne doivent pas se confondre. »
- `bingo`, `bluey`, `bandit`, `chilli`, `muffin` : cinq chiens. La couleur du
  pelage est le seul moyen de les distinguer, elle doit être franche.

---

## Bloc POSE — une ligne à ajouter

**`armsup`** — les deux bras levés en l'air, grande joie, célébration

**`hold`** — debout de face, les deux mains ouvertes devant soi à hauteur de poitrine, prêtes à tenir un objet

**`jump`** — en plein saut joyeux, les deux pieds décollés du sol, bras levés

**`magic`** — les deux bras levés, en train de lancer un sort magique

**`point`** — debout, un bras tendu sur le côté qui montre du doigt quelque chose de précis

**`porte`** — debout, portant un objet invisible à deux mains contre la poitrine

**`quatrepattes`** — à quatre pattes, de profil trois-quarts

**`run`** — en train de courir, trois-quarts, une jambe en avant, dynamique

**`shrug`** — debout, épaules haussées, paumes ouvertes vers le haut, expression de doute innocent

**`sit`** — assis par terre de face, les petites jambes vers l'avant

**`sleep`** — debout, les yeux fermés, expression paisible et endormie

**`stand`** — debout de face, bras le long du corps, doux sourire accueillant

**`swim`** — vu de face dans l'eau, immergé jusqu'à la taille, bras écartés qui barbotent

**`wave`** — debout de face, une main levée qui fait un coucou chaleureux


---

## Le nommage

Demande une image à la fois et **enregistre-la aussitôt sous
`<personnage>-<pose>.png`** — `juliette-wave.png`, `bluey-sit.png`.

Le premier lot est arrivé en `Gemini_Generated_Image Bluey 2.png` : le numéro ne
dit pas quelle pose c'est, donc il faut rouvrir chaque image pour la renommer.
Sur 209 dessins, c'est une soirée perdue et des erreurs garanties — et une pose
mal nommée ne se voit pas : le personnage apparaît simplement dans la mauvaise
case, au milieu d'une histoire que personne ne relit.

## Et ensuite

```bash
cd outils/generation
python3 preparer.py brut/ ../../assets/img/perso/
python3 verifier.py ../../assets/img/perso/
cd ../.. && node outils/indexer-peintures.js
```

`preparer.py` cale toutes les poses d'un personnage au même écart entre les
yeux, `verifier.py` signale ce qui cloche. Les proportions ENTRE personnages se
règlent ensuite dans `PEINT_ECHELLE` d'`art.js`, avec
`node outils/comparer-echelles.js <personnage>`.
