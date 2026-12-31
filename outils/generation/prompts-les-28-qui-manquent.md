# Les 28 images qui manquent, par ordre d'utilité

L'univers peint tient **7 histoires sur 50**. Il en tiendrait **50** avec
28 images de plus : 13 poses de personnages, 8 décors, 7 objets.

Mais elles ne pèsent pas du tout le même poids, et c'est le point de ce
document. Mesuré sur les 50 histoires des « copines », le 31 décembre 2026 :

| si on ajoute… | histoires jouables |
|---|---|
| rien (aujourd'hui) | **7 / 50** |
| les 13 poses de personnages seules | 9 / 50 |
| les 7 objets seuls | 9 / 50 |
| les 8 décors seuls | 21 / 50 |
| **Juliette (6 poses) + 2 décors** | **34 / 50** |
| personnages **et** décors | 42 / 50 |
| les 28 | **50 / 50** |

Lis bien la ligne en gras du milieu. **Huit images font passer de 7 à 34.**
Les vingt autres en apportent seize à elles toutes. Si tu n'as qu'une soirée
devant toi, c'est le lot 1 et rien d'autre.

La raison est simple : Juliette est dans presque toutes les histoires des
copines, et une seule case qui la contient suffit à bloquer l'histoire entière
— la règle est au tout ou rien, exprès, pour qu'aucune case ne mélange un
personnage peint et un personnage au trait.

---

## Comment s'y prendre

**Quatre conversations Gemini séparées**, une par bloc de tête. Ne pas les
mélanger : les blocs de proportions sont différents, et c'est voulu.

Dans chaque conversation, coller le bloc de tête **une seule fois**, puis
envoyer les lignes une par une.

Enregistrer chaque image sous le nom donné en début de ligne. Une faute de
frappe fait un fichier ignoré en silence — `manifeste.py` les rattrape.

---

# LOT 1 — les huit qui comptent (7 → 34 histoires)

## 1a. Juliette, six poses

### À coller une fois, en tête de conversation

```
Illustration pour album jeunesse, aquarelle douce et crayon de couleur, style livre d'éveil, contour fin et chaleureux de la couleur du sujet, couleurs pastel lumineuses.

PROPORTIONS, à respecter strictement : silhouette de tout-petit, pas d'enfant. Le MENTON du personnage arrive exactement à la MOITIÉ de la hauteur totale, cheveux compris. La tête fait donc la moitié du personnage. Les jambes font moins d'un tiers de la hauteur. Joues très rondes, membres courts et potelés, grands yeux. Si le personnage ressemble à un enfant de six ans élancé, c'est raté : il doit ressembler à un bébé de deux ans.

CADRAGE : personnage ENTIER, du haut des cheveux jusqu'au bout des pieds, rien de coupé. De face sauf indication contraire. Centré, avec de la marge de tous les côtés. Debout, pieds posés, sauf indication contraire.

FOND : gris uni, sans ombre portée, sans décor, sans cadre, sans texte, sans motif. UN SEUL personnage dans l'image.
```

### Puis une ligne par image

```
juliette-stand.png — Fillette. Peau MATE/foncée, cheveux BRUNS FONCÉS très bouclés, courts. Robe jaune soleil, chaussures blanches. — debout de face, bras le long du corps, doux sourire accueillant
    Ne PAS la dessiner blonde ni à peau claire. Sa peau est mate et ses cheveux bruns foncés. Elle ne doit PAS ressembler à Livia.
juliette-hold.png — Fillette. Peau MATE/foncée, cheveux BRUNS FONCÉS très bouclés, courts. Robe jaune soleil, chaussures blanches. — debout de face, les deux mains ouvertes devant soi à hauteur de poitrine, prêtes à tenir un objet
    Ne PAS la dessiner blonde ni à peau claire. Sa peau est mate et ses cheveux bruns foncés. Elle ne doit PAS ressembler à Livia.
juliette-point.png — Fillette. Peau MATE/foncée, cheveux BRUNS FONCÉS très bouclés, courts. Robe jaune soleil, chaussures blanches. — debout, un bras tendu sur le côté qui montre du doigt quelque chose de précis
    Ne PAS la dessiner blonde ni à peau claire. Sa peau est mate et ses cheveux bruns foncés. Elle ne doit PAS ressembler à Livia.
juliette-sit.png — Fillette. Peau MATE/foncée, cheveux BRUNS FONCÉS très bouclés, courts. Robe jaune soleil, chaussures blanches. — assis par terre de face, les petites jambes vers l'avant
    Ne PAS la dessiner blonde ni à peau claire. Sa peau est mate et ses cheveux bruns foncés. Elle ne doit PAS ressembler à Livia.
juliette-run.png — Fillette. Peau MATE/foncée, cheveux BRUNS FONCÉS très bouclés, courts. Robe jaune soleil, chaussures blanches. — en train de courir, trois-quarts, une jambe en avant, dynamique
    Ne PAS la dessiner blonde ni à peau claire. Sa peau est mate et ses cheveux bruns foncés. Elle ne doit PAS ressembler à Livia.
juliette-armsup.png — Fillette. Peau MATE/foncée, cheveux BRUNS FONCÉS très bouclés, courts. Robe jaune soleil, chaussures blanches. — les deux bras levés en l'air, grande joie, célébration
    Ne PAS la dessiner blonde ni à peau claire. Sa peau est mate et ses cheveux bruns foncés. Elle ne doit PAS ressembler à Livia.
```

**La ligne de rappel compte.** Sur le lot précédent, Gemini a tiré deux
personnages vers le même visage dès qu'on ne le reprenait pas à chaque image.
Juliette est la plus exposée : elle est la seule à peau mate du casting.

## 1b. Les deux décors qui débloquent le plus

`village-sunset` figure parmi les bloqueurs de 18 histoires, `bedroom-sunset`
de 13. (Une histoire peut avoir plusieurs bloqueurs : ces nombres se
recouvrent, et c'est pour ça que la table du haut mesure des lots entiers
plutôt que d'additionner les lignes.)

### À coller une fois, en tête de conversation

```
Illustration de décor pour album jeunesse, aquarelle douce et crayon de couleur, trait fin et irrégulier visible par endroits, lavis légers, grain de papier apparent. Couleurs pastel lumineuses, jamais saturées.

LUMIÈRE : image claire et douce de bout en bout. Pas de noir, pas d'ombre profonde, pas de contraste dur. Le trait lui-même est brun chaud, jamais noir.

COMPOSITION, à respecter strictement : le TIERS INFÉRIEUR de l'image est un sol dégagé et continu, vide de tout objet — pas de clôture, pas de massif de fleurs, pas de meuble, pas de chemin qui traverse. C'est l'espace où des personnages seront ajoutés ensuite. Tout l'intérêt du décor est dans les deux tiers supérieurs.

CADRAGE : paysage, rapport 3:2. Vue de face, à hauteur d'enfant. Pas de personnage, pas d'animal, pas de silhouette humaine. Pas de texte, pas de cadre, pas de bordure.
```

### Puis une demande par image

```
LIEU : un hameau. Deux ou trois maisons aux toits de tuiles AU FOND, vues de loin, un arbre entre elles. Pas de façade au premier plan. Le chemin de terre clair du bas est large et vide.
MOMENT : fin d'après-midi, ciel orangé qui vire au doré bas sur l'horizon, lumière chaude et rasante.
```
→ `village-sunset.jpg`

```
LIEU : une chambre d'enfant. Murs rose poudré, plancher de bois chaud, une grande fenêtre à carreaux sur le mur du fond, un cadre accroché. Lit et meubles repoussés sur les côtés. La bande de plancher du bas est large et vide.
MOMENT : fin d'après-midi, lumière orangée et rasante qui entre par la fenêtre, ciel doré au travers des carreaux.
```
→ `bedroom-sunset.jpg`

---

# LOT 2 — le reste des personnages et des décors (34 → 42)

## 2a. Les six autres décors

Même bloc de tête que le 1b. Dans l'ordre d'utilité : `road-jour` (4),
`forest-jour` (2), `forest-sunset` (2), `road-sunset` (2), `bedroom-gris` (1),
`village-night` (1).

```
LIEU : une petite route de campagne qui s'éloigne vers l'horizon, bordée d'herbe. La route arrive de face et le bas de l'image est son revêtement, large et vide.
MOMENT : plein jour, ciel bleu clair qui pâlit vers l'horizon, quelques nuages blancs.
```
→ `road-jour.jpg`

```
LIEU : un sous-bois clair. Sapins et feuillus espacés, lumière qui passe entre les troncs. Le sol de mousse du bas est dégagé, sans racine ni fougère.
MOMENT : plein jour, ciel bleu clair qui pâlit vers l'horizon, quelques nuages blancs.
```
→ `forest-jour.jpg`

```
LIEU : un sous-bois clair. Sapins et feuillus espacés, lumière qui passe entre les troncs. Le sol de mousse du bas est dégagé, sans racine ni fougère.
MOMENT : fin d'après-midi, ciel orangé qui vire au doré bas sur l'horizon, lumière chaude et rasante entre les troncs.
```
→ `forest-sunset.jpg`

```
LIEU : une petite route de campagne qui s'éloigne vers l'horizon, bordée d'herbe. La route arrive de face et le bas de l'image est son revêtement, large et vide.
MOMENT : fin d'après-midi, ciel orangé qui vire au doré bas sur l'horizon, lumière chaude et rasante.
```
→ `road-sunset.jpg`

```
LIEU : une chambre d'enfant. Murs rose poudré, plancher de bois chaud, une grande fenêtre à carreaux sur le mur du fond, un cadre accroché. Lit et meubles repoussés sur les côtés. La bande de plancher du bas est large et vide.
MOMENT : temps couvert, ciel gris doux et uniforme derrière la fenêtre, lumière diffuse sans ombre.
```
→ `bedroom-gris.jpg`

```
LIEU : un hameau. Deux ou trois maisons aux toits de tuiles AU FOND, vues de loin, un arbre entre elles, quelques fenêtres éclairées. Pas de façade au premier plan. Le chemin de terre du bas est large et vide.
MOMENT : nuit douce, ciel bleu nuit profond, étoiles et croissant de lune.
```
→ `village-night.jpg`

> **La nuit est l'exception assumée.** Son ciel est franchement sombre, là où
> tout le reste du corpus reste clair. C'est normal : une nuit claire ne serait
> pas une nuit. La consigne « pas de sombre » ne vaut donc pas pour le ciel
> nocturne — mais elle reste valable pour le sol, qui doit rester lisible, et
> pour le trait, qui reste brun.

## 2b. Papa, six poses

### À coller une fois, en tête de conversation

```
Illustration pour album jeunesse, aquarelle douce et crayon de couleur, style livre d'éveil, contour fin et chaleureux de la couleur du sujet, couleurs pastel lumineuses.

PROPORTIONS, à respecter strictement : adulte de livre d'éveil, dessiné tout en rondeur. Le MENTON arrive au QUART de la hauteur totale depuis le haut du crâne : la tête fait donc un quart du personnage, pas la moitié. Épaules douces, membres arrondis, aucune silhouette élancée ni musclée. Grands yeux bienveillants. Si le personnage a la tête grosse comme la moitié du corps, c'est raté : ce serait un nain, pas un adulte. S'il est mince et réaliste, c'est raté aussi.

CADRAGE : personnage ENTIER, du haut des cheveux jusqu'au bout des pieds, rien de coupé. De face sauf indication contraire. Centré, avec de la marge de tous les côtés. Debout, pieds posés, sauf indication contraire.

FOND : gris uni, sans ombre portée, sans décor, sans cadre, sans texte, sans motif. UN SEUL personnage dans l'image.
```

### Puis une ligne par image

```
papa-stand.png — Jeune homme. Barbe courte châtaine, cheveux courts. Pull bleu, pantalon gris-bleu. — debout de face, bras le long du corps, doux sourire accueillant
papa-point.png — Jeune homme. Barbe courte châtaine, cheveux courts. Pull bleu, pantalon gris-bleu. — debout, un bras tendu sur le côté qui montre du doigt quelque chose de précis
papa-hold.png — Jeune homme. Barbe courte châtaine, cheveux courts. Pull bleu, pantalon gris-bleu. — debout de face, les deux mains ouvertes devant soi à hauteur de poitrine, prêtes à tenir un objet
papa-shrug.png — Jeune homme. Barbe courte châtaine, cheveux courts. Pull bleu, pantalon gris-bleu. — debout, épaules haussées, paumes ouvertes vers le haut, expression de doute innocent
papa-sit.png — Jeune homme. Barbe courte châtaine, cheveux courts. Pull bleu, pantalon gris-bleu. — assis par terre de face, les jambes vers l'avant
papa-porte.png — Jeune homme. Barbe courte châtaine, cheveux courts. Pull bleu, pantalon gris-bleu. — debout, portant un objet invisible à deux mains contre la poitrine
```

## 2c. Isadora, la pose qui manque

Dans la même conversation que Juliette (bloc de tête « tout-petit »).

```
isadora-point.png — Fillette. Cheveux NOIRS coupés au CARRÉ net avec frange droite, peau claire. Robe violette, chaussures noires. — debout, un bras tendu sur le côté qui montre du doigt quelque chose de précis
    Cheveux NOIRS, coupe au carré nette avec frange droite. Ni couettes, ni boucles, ni châtain.
```

---

# LOT 3 — les sept objets (42 → 50)

Ce lot est différent des autres : ce ne sont pas des personnages, et leur
taille n'est pas un parti pris, c'est une mesure. Les histoires ont été écrites
contre le ballon de 60 unités et le toboggan de 214 que dessine `art.js`.
L'outil s'en charge — mais il faut que le dessin soit **cadré au plus près**,
sans marge, pour que son rapport largeur/hauteur soit le bon.

### À coller une fois, en tête de conversation

```
Illustration d'objet pour album jeunesse, aquarelle douce et crayon de couleur, contour fin et chaleureux de la couleur de l'objet, couleurs pastel lumineuses, grain de papier apparent.

CADRAGE, à respecter strictement : l'objet SEUL, vu de face, qui REMPLIT le cadre bord à bord, sans marge autour. Rien d'autre dans l'image : pas de sol, pas d'ombre portée, pas de décor, pas de personnage, pas de main, pas de texte, pas de cadre.

FOND : gris uni, parfaitement plat.

L'objet est posé droit, comme dans un catalogue d'album illustré — ni en perspective forte, ni en plongée, ni de trois-quarts.
```

### Puis une ligne par image

```
ball-stand.png — Un ballon de jeu pour enfant, rond, aux quartiers colorés pastel. Cadre carré.
slide-stand.png — Un petit toboggan de jardin : échelle à gauche, glissière qui descend vers la droite. Vu de côté. Un peu plus large que haut.
cabane-stand.png — Une cabane d'enfant en bois clair, toit à deux pentes, une porte et une petite fenêtre. Vue de face. Un peu plus large que haute.
etagere-stand.png — Une étagère basse d'enfant, deux niveaux, bois clair, quelques livres et un cube dessus. Vue de face. Deux fois plus large que haute.
lantern-stand.png — Une petite lanterne de camping, anse en haut, verre ambré allumé d'une lueur douce. Plus haute que large.
car-stand.png — Une petite voiture familiale de livre d'éveil, vue de côté, carrosserie arrondie et douce. Deux fois plus large que haute.
pool-stand.png — Une piscine gonflable ronde de jardin, bord boudiné, eau bleu clair dedans. Vue de face, très aplatie : près de quatre fois plus large que haute.
```

Les rapports largeur/hauteur demandés ne sont pas une coquetterie : ce sont
ceux du dessin vectoriel qu'ils remplacent. Un toboggan dessiné deux fois trop
haut arriverait à la bonne hauteur dans la case, mais deux fois trop étroit.

---

## Après la génération

```
cd outils/generation
python3 manifeste.py <dossier_brut>          # dit ce qui manque et ce qui cloche
python3 detourer.py <dossier_brut> <detoure> # retire le fond gris
python3 preparer.py <detoure> ../../assets/img/perso
python3 verifier.py ../../assets/img/perso   # relecture avant de brancher
cd ../..
node outils/indexer-peintures.js             # écrit PEINTS et sw.js
node outils/indexer-decors.js                # idem pour les décors
```

**`manifeste.py` ne connaît que les personnages** : il attend les 41 poses du
casting et rangerait les sept objets en « inclassés ». Le passer sur les lots 1
et 2, pas sur le lot 3 — les objets vont directement à `detourer.py`.

`preparer.py` les reconnaît, lui : il les voit à leur nom, saute le calage sur
les yeux (ils n'en ont pas) et les met à la taille du dessin vectoriel qu'ils
remplacent. Il l'annonce ligne par ligne, en unités de la case :

```
pool — objet, calé sur sa taille vectorielle (132 unités de haut)
   stand              1847x508      → 480 x 132 unités dans la case
```

Les décors ne passent ni par `detourer.py` ni par `preparer.py` : ils n'ont ni
fond à retirer ni yeux à caler. Ils vont directement dans
`assets/img/decor/`, nommés `<lieu>-<moment>.jpg`.

**Il n'y a rien à écrire dans `stories.js`.** L'univers peint se recompose au
chargement à partir de ce qui est réellement peint ce jour-là : les histoires
qui attendaient ces images s'ajoutent toutes seules, et le compte de la
couverture suit.
