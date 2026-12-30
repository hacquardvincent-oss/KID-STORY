# Prompts décors

Les six décors du premier dossier ont été faits sans connaître deux choses que
l'app impose. Résultat : trois des six ne correspondent à aucun lieu de l'app
(`classe`, `cours ecole`, `parc enfant`), et `maison` a une clôture qui barre
tout le premier plan — les personnages n'auraient nulle part où se tenir.

Ce document donne les deux contraintes, puis les 37 images à produire.

---

## Contrainte 1 : le bas de l'image appartient aux personnages

C'est la règle qui change tout, et aucune des six premières ne la respecte
vraiment.

Une case de l'app, c'est **un décor avec des personnages posés dessus**. Les
personnages se tiennent dans le **tiers inférieur**, debout sur le sol. Si ce
tiers est occupé par une clôture, un massif de fleurs ou un meuble, ils
atterrissent dedans.

> **Le tiers inférieur de l'image doit être un sol dégagé et continu** — herbe
> rase, sable, plancher, neige, chemin — **sans objet, sans clôture, sans
> massif, sans mobilier.** Tout le décor intéressant se place dans les deux
> tiers du haut.

Des six images déjà faites, `parc enfant` est la seule qui l'applique
vraiment : son sable de premier plan est large et vide, et c'est exactement ce
qu'il faut. `maison` fait l'inverse — une clôture traverse toute la largeur à
hauteur de personnage. Les tiers inférieurs des cinq images examinées sont
découpés et mis bout à bout dans `docs/bas-des-decors.png`.

## Contrainte 2 : le format

**Paysage, rapport 3:2** — c'est déjà le format des six premières, rien à
changer. Les cases de l'app sont en 10:7, donc un recadrage de 5 % en largeur
suffit, fait à la préparation.

Et : **aucun personnage dans l'image.** Ni enfant, ni animal, ni silhouette.
Ils sont ajoutés par-dessus.

---

## Le bloc STYLE — à coller en tête de chaque demande

Le style des six premières est le bon. Les valeurs ci-dessous sont celles que
j'ai relevées sur elles, pour qu'un nouveau lot ne dérive pas.

```
Illustration de décor pour album jeunesse, aquarelle douce et crayon de
couleur, trait fin et irrégulier visible par endroits, lavis légers, grain de
papier apparent. Couleurs pastel lumineuses, jamais saturées.

LUMIÈRE : image claire et douce de bout en bout. Pas de noir, pas d'ombre
profonde, pas de contraste dur. Le trait lui-même est brun chaud, jamais noir.

COMPOSITION, à respecter strictement : le TIERS INFÉRIEUR de l'image est un sol
dégagé et continu, vide de tout objet — pas de clôture, pas de massif de
fleurs, pas de meuble, pas de chemin qui traverse. C'est l'espace où des
personnages seront ajoutés ensuite. Tout l'intérêt du décor est dans les deux
tiers supérieurs.

CADRAGE : paysage, rapport 3:2. Vue de face, à hauteur d'enfant. Pas de
personnage, pas d'animal, pas de silhouette humaine. Pas de texte, pas de
cadre, pas de bordure.
```

---

## Les douze lieux

Décrits d'après ce que `art.js` dessine aujourd'hui, pour que le décor peint
remplace le bon endroit.

**`garden`** — Un jardin de maison : pelouse verte qui ondule doucement, ciel
dégagé, quelques arbustes fleuris et un arbre sur les côtés. Pas de maison au
premier plan.

**`bedroom`** — Une chambre d'enfant : murs rose poudré, plancher de bois
chaud, une grande fenêtre à carreaux sur le mur du fond, un cadre accroché.
Lit et meubles repoussés sur les côtés.

**`village`** — Un hameau : deux ou trois maisons aux toits de tuiles, un arbre
entre elles, un chemin de terre clair qui passe devant. Les maisons sont **au
fond**, vues de loin, pas en façade.

**`snow`** — Un paysage de neige : trois sommets enneigés au fond, étendue
blanche, quelques sapins givrés sur les côtés.

**`plain`** — Une prairie nue : juste l'herbe et le ciel, l'horizon très haut.
Le plus simple des douze, et c'est voulu — il sert de fond neutre.

**`hill`** — Des collines vertes qui se chevauchent, molles et arrondies, sur
deux ou trois plans.

**`road`** — Une petite route de campagne qui s'éloigne vers l'horizon, bordée
d'herbe. La route arrive de face.

**`beach`** — Une plage : sable clair, mer calme en bandeau, ciel large,
quelques mouettes.

**`forest`** — Un sous-bois clair : sapins et feuillus espacés, lumière qui
passe entre les troncs, sol de mousse.

**`camp`** — Un bivouac en montagne : sommets dentelés au fond, prairie rase.
**Sans tente** — elle est posée par l'app.

**`creek`** — Un ruisseau peu profond au fond d'un pré, galets clairs, deux
arbres penchés au-dessus.

**`sea`** — La pleine mer vue du large, vagues douces, horizon dégagé. Une
seule page l'utilise.

---

## Les quatre moments

Chaque lieu se décline selon l'heure. Les teintes de ciel sont celles que l'app
emploie aujourd'hui — les reprendre tient la cohérence avec les écrans non
refaits.

| moment | ciel, du haut vers le bas | à dire dans le prompt |
|---|---|---|
| **jour** | `#9ECFE0` → `#E6F0E4` | « plein jour, ciel bleu clair qui pâlit vers l'horizon, quelques nuages blancs » |
| **sunset** | `#E8895C` → `#F5CF9C` | « fin d'après-midi, ciel orangé qui vire au doré bas sur l'horizon, lumière chaude et rasante » |
| **gris** | `#B4BFC4` → `#DDE2DE` | « temps couvert, ciel gris doux et uniforme, lumière diffuse sans ombre » |
| **night** | `#25304F` → `#4A5A7A` | « nuit douce, ciel bleu nuit profond, étoiles et croissant de lune » |

**La nuit est l'exception assumée.** Son ciel descend à la luminance 48, là où
le reste du corpus ne descend jamais sous 150. C'est normal : une nuit claire
ne serait pas une nuit. La consigne « pas de sombre » du bloc STYLE ne
s'applique donc pas au ciel nocturne — mais elle reste valable pour le sol,
qui doit rester lisible, et pour le trait, qui reste brun.

---

## Les 37 images, par ordre d'utilité

Comptées sur les 1841 pages illustrées de l'app.

### Les 16 premières couvrent 90 % des pages

| | lieu | moment | pages | cumul |
|---|---|---|---|---|
| 1 | garden | jour | 467 | 25,4 % |
| 2 | bedroom | jour | 358 | 44,8 % |
| 3 | village | jour | 120 | 51,3 % |
| 4 | garden | sunset | 110 | 57,3 % |
| 5 | snow | jour | 108 | 63,2 % |
| 6 | plain | jour | 78 | 67,4 % |
| 7 | bedroom | night | 65 | 70,9 % |
| 8 | hill | jour | 56 | 74,0 % |
| 9 | road | jour | 53 | 76,9 % |
| 10 | bedroom | sunset | 53 | 79,7 % |
| 11 | bedroom | gris | 39 | 81,9 % |
| 12 | village | sunset | 35 | 83,8 % |
| 13 | beach | jour | 34 | 85,6 % |
| 14 | forest | jour | 30 | 87,2 % |
| 15 | snow | sunset | 29 | 88,8 % |
| 16 | garden | gris | 23 | 90,1 % |

### Les 21 suivantes, pour la queue

camp/night 21 · plain/gris 21 · snow/night 20 · village/gris 19 ·
plain/sunset 19 · garden/night 13 · hill/sunset 12 · beach/sunset 9 ·
road/sunset 8 · camp/jour 6 · forest/sunset 6 · creek/jour 6 ·
village/night 5 · forest/gris 4 · camp/sunset 4 · road/gris 3 ·
road/night 2 · creek/sunset 2 · garden/morning 1 · sea/jour 1 ·
forest/night 1

`garden/morning` (1 page) peut être servi par `garden/jour` : l'écart ne se
verra pas. Idem `forest/night` et `road/night`, qui peuvent attendre.

### Ce que les six images déjà faites couvrent

Jugé en regardant le tiers inférieur de chacune, découpé et mis bout à bout —
voir `docs/bas-des-decors.png`. (J'avais d'abord essayé de le mesurer par la
densité de détail : ça ne marche pas, l'herbe et le sable sont texturés sans
être encombrés pour autant. C'est un jugement visuel.)

| image | correspond à | le tiers du bas |
|---|---|---|
| `parc enfant` | aucun lieu de l'app | **dégagé** — large sable vide au centre. La référence. |
| `Jardin balancoire` | garden / jour | **passable** — herbe libre au centre-gauche, mais un bandeau de fleurs mange le bord bas |
| `chambre enfant` | bedroom / jour | **juste** — un tapis, des cubes, un bout de lit ; il reste une bande de plancher |
| `classe` | aucun lieu de l'app | **juste** — tables et coussins, plancher libre à droite |
| `maison` | aucun — façade unique, pas un hameau | **inutilisable** — une clôture barre toute la largeur, à hauteur de personnage |
| `cours ecole` | aucun lieu de l'app | non examinée |

Donc **deux des six sont exploitables** (`chambre enfant` en `bedroom/jour`,
`Jardin balancoire` en `garden/jour`), et les deux gagneraient à être refaites
avec la contrainte du bas. Il reste **35 à 37 images** à produire.

Les trois lieux sans équivalent (classe, cour d'école, parc) sont de belles
images, mais aucune histoire ne s'y passe. Les garder voudrait dire **écrire
des histoires pour eux** — c'est une autre décision, pas un sujet de décor.

---

## Le nommage

Une image à la fois, enregistrée aussitôt sous **`<lieu>-<moment>.jpg`** :
`garden-jour.jpg`, `bedroom-night.jpg`, `snow-sunset.jpg`.

Le premier lot est arrivé en `Gemini_Generated_Image maison.jpeg`, ce qui ne
dit ni le lieu de l'app ni le moment. Sur 37 images c'est tenable à la main,
mais autant le faire bien dès le départ.

JPEG convient pour les décors : ils n'ont pas de transparence, et le fichier
pèse deux fois moins qu'un PNG.

---

## Un exemple complet

> Illustration de décor pour album jeunesse, aquarelle douce et crayon de
> couleur, trait fin et irrégulier visible par endroits, lavis légers, grain de
> papier apparent. Couleurs pastel lumineuses, jamais saturées.
>
> LUMIÈRE : image claire et douce de bout en bout. Pas de noir, pas d'ombre
> profonde, pas de contraste dur. Le trait lui-même est brun chaud, jamais noir.
>
> COMPOSITION, à respecter strictement : le TIERS INFÉRIEUR de l'image est un
> sol dégagé et continu, vide de tout objet — pas de clôture, pas de massif de
> fleurs, pas de meuble, pas de chemin qui traverse. C'est l'espace où des
> personnages seront ajoutés ensuite. Tout l'intérêt du décor est dans les deux
> tiers supérieurs.
>
> CADRAGE : paysage, rapport 3:2. Vue de face, à hauteur d'enfant. Pas de
> personnage, pas d'animal, pas de silhouette humaine. Pas de texte, pas de
> cadre, pas de bordure.
>
> LIEU : un jardin de maison. Pelouse verte qui ondule doucement, quelques
> arbustes fleuris et un arbre sur les côtés, ciel dégagé. Pas de maison au
> premier plan. La pelouse du bas est rase et vide.
>
> MOMENT : plein jour, ciel bleu clair qui pâlit vers l'horizon, quelques
> nuages blancs.

→ à enregistrer en `garden-jour.jpg`.

---

## Après la génération

Les décors n'ont pas besoin de `detourer.py` ni de `preparer.py` — ils n'ont
ni fond à retirer ni yeux à caler. Il reste à les recadrer en 10:7 et à les
brancher dans `art.js`, ce qui n'est pas encore outillé.
