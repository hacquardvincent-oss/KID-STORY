# Produire les dessins des personnages

Trois fichiers, et un ordre à respecter.

| fichier | rôle |
|---|---|
| `lot-peppa.py` | produit les images brutes, une par personnage et par pose |
| `calage.py` | mesure l'écart entre les yeux d'une figure |
| `preparer.py` | cale tout un lot et l'écrit au format de l'app |

```bash
export OPENAI_API_KEY=...
cd outils/generation
python3 lot-peppa.py brut/
python3 preparer.py brut/ ../../assets/img/perso/
cd ../.. && node outils/indexer-peintures.js
```

Dépendances : `pip install requests pillow rembg numpy`.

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
