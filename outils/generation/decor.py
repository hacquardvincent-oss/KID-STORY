#!/usr/bin/env python3
"""Prépare un décor peint pour l'app : retire la marge de papier, recadre en 10:7.

    python3 decor.py brut/garden-jour.jpg assets/img/decor/

Gemini rend ses décors en 2496x1664, soit du 3:2, et pose souvent autour de
l'image une marge de papier à bord déchiré. Les cases de l'app sont en 800x560,
soit du 10:7. Ce script fait les deux corrections d'un coup.

Deux pièges, tous les deux rencontrés :

1. La marge n'est pas blanche, elle est crème, et le papier est texturé. Un
   seuil binaire sur la clarté la rate ou mord dans l'image. On cherche donc,
   ligne par ligne, la proportion de pixels qui s'écartent de la couleur du
   coin, et on coupe là où cette proportion franchit la moitié.

2. Il ne faut pas recadrer au centre. Les personnages se tiennent dans le bas,
   et c'est le bas qu'il faut garder en entier ; c'est le ciel qui peut être
   rogné. On garde donc toute la hauteur quand elle suffit, et on ne rogne
   qu'en largeur, au centre.
"""

import sys
import os
from PIL import Image
import numpy as np

LARGEUR, HAUTEUR = 800, 560          # la case de l'app
RAPPORT = LARGEUR / HAUTEUR          # 1.4286, contre 1.5 pour l'image brute
ECART_MARGE = 26.0                   # distance RVB au-delà de laquelle un pixel est « peint »
PART_MARGE = 0.5                     # il en faut cette proportion pour que la ligne compte
SORTIE = (1600, 1120)                # 2x la case, assez pour un écran dense


def _sans_marge(im):
    """Renvoie l'image rognée de sa marge de papier, si elle en a une."""
    a = np.asarray(im.convert('RGB')).astype(float)
    h, w, _ = a.shape
    # la couleur du coin : moyenne des quatre coins, sur 24 px
    c = np.concatenate([a[:24, :24], a[:24, -24:], a[-24:, :24], a[-24:, -24:]])
    coin = c.reshape(-1, 3).mean(axis=0)
    peint = np.sqrt(((a - coin) ** 2).sum(axis=2)) > ECART_MARGE

    def borne(part, debut):
        n = len(part)
        rg = range(n) if debut else range(n - 1, -1, -1)
        for i in rg:
            if part[i] >= PART_MARGE:
                return i
        return 0 if debut else n - 1

    lignes, colonnes = peint.mean(axis=1), peint.mean(axis=0)
    haut, bas = borne(lignes, True), borne(lignes, False)
    gauche, droite = borne(colonnes, True), borne(colonnes, False)
    # une marge plausible ne dépasse pas 15 % du côté ; au-delà on n'a pas
    # trouvé une marge mais un ciel uni, et on ne touche à rien
    if haut > h * .15 or (h - bas) > h * .15 or gauche > w * .15 or (w - droite) > w * .15:
        return im, False
    if haut == 0 and bas == h - 1 and gauche == 0 and droite == w - 1:
        return im, False
    return im.crop((gauche, haut, droite + 1, bas + 1)), True


def preparer(src, dossier):
    im = Image.open(src).convert('RGB')
    avant = im.size
    im, rogne = _sans_marge(im)
    w, h = im.size

    # recadrage en 10:7 : on garde toute la hauteur et on rogne en largeur,
    # au centre, pour ne pas perdre le sol du bas
    if w / h > RAPPORT:
        cible = round(h * RAPPORT)
        x = (w - cible) // 2
        im = im.crop((x, 0, x + cible, h))
    else:
        cible = round(w / RAPPORT)          # image trop haute : on coupe le ciel
        im = im.crop((0, h - cible, w, h))

    im = im.resize(SORTIE, Image.LANCZOS)
    os.makedirs(dossier, exist_ok=True)
    nom = os.path.splitext(os.path.basename(src))[0] + '.jpg'
    dest = os.path.join(dossier, nom)
    im.save(dest, quality=88, optimize=True)
    print('%-18s %sx%s -> %sx%s  marge %s  %d Ko'
          % (nom, avant[0], avant[1], SORTIE[0], SORTIE[1],
             'retirée' if rogne else 'aucune', os.path.getsize(dest) // 1024))
    return dest


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    for f in sys.argv[1:-1]:
        preparer(f, sys.argv[-1])
