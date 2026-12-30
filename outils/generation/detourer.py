# -*- coding: utf-8 -*-
"""
detourer.py — enlève un fond uni et rend une image à fond transparent.

    python3 detourer.py brut/ detoure/

Pourquoi ce fichier plutôt que rembg : les images sortent du générateur sur un
fond uni, mesuré uniforme (écart-type d'environ 5 sur 255). Un réseau de
segmentation n'apporte rien sur un cas aussi simple, pèse 170 Mo et devine là
où un seuil sait. Il reste utile pour une photo ; pas ici.

Deux pièges, et ce qu'on fait contre.

LE PREMIER, c'est le personnage qui porte la couleur du fond. Un seuil sur la
couleur seule percerait des trous dans un chiot gris-bleu sur gris. On ne rend
donc transparent que ce qui est de la couleur du fond ET relié au bord de
l'image : le ventre du chiot est entouré de son propre contour, il ne touche
jamais le bord, il reste opaque. La zone reliée au bord est trouvée sur une
image réduite — quelques centaines de dilatations suffisent, contre plusieurs
milliers à pleine taille.

LE SECOND, c'est le bord net. Un alpha binaire laisse un escalier qui se voit
sur les fonds clairs de l'app. L'alpha suit donc une rampe sur la distance à la
couleur du fond : franchement dedans à partir de HAUT, franchement dehors en
dessous de BAS, progressif entre les deux.
"""

import os
import sys

import numpy as np
from PIL import Image

BAS = 30.0        # en dessous : c'est le fond
HAUT = 70.0       # au-dessus : c'est la figure
REDUC = 4         # facteur de réduction pour chercher la zone reliée au bord


def _couleur_du_fond(a):
    """La couleur des quatre coins, en médiane : robuste à un pixel aberrant."""
    h, w = a.shape[:2]
    c = 12
    coins = np.concatenate([
        a[:c, :c].reshape(-1, 3), a[:c, -c:].reshape(-1, 3),
        a[-c:, :c].reshape(-1, 3), a[-c:, -c:].reshape(-1, 3),
    ])
    return np.median(coins, axis=0)


def _relie_au_bord(candidat):
    """La part de `candidat` qui communique avec le bord de l'image."""
    zone = np.zeros_like(candidat)
    zone[0, :] = candidat[0, :]
    zone[-1, :] = candidat[-1, :]
    zone[:, 0] = candidat[:, 0]
    zone[:, -1] = candidat[:, -1]
    while True:
        avant = zone.sum()
        z = zone.copy()
        z[1:, :] |= zone[:-1, :]
        z[:-1, :] |= zone[1:, :]
        z[:, 1:] |= zone[:, :-1]
        z[:, :-1] |= zone[:, 1:]
        zone = z & candidat
        if zone.sum() == avant:
            return zone


def detourer(chemin):
    """Rend l'image en RGBA, fond transparent."""
    im = Image.open(chemin).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    fond = _couleur_du_fond(a)
    dist = np.abs(a - fond).sum(axis=2) / 3.0

    # la zone de fond, cherchée en réduit puis remise à la taille
    petit = np.asarray(
        Image.fromarray((dist < BAS).astype(np.uint8) * 255)
        .resize((im.width // REDUC, im.height // REDUC), Image.BILINEAR)
    ) > 127
    zone = Image.fromarray((_relie_au_bord(petit).astype(np.uint8)) * 255) \
        .resize(im.size, Image.BILINEAR)
    zone = np.asarray(zone) > 60        # on élargit un peu, le bord est traité après

    alpha = np.clip((dist - BAS) / (HAUT - BAS), 0.0, 1.0)
    alpha[~zone] = 1.0                  # tout ce qui n'est pas relié au bord reste opaque

    out = im.convert('RGBA')
    out.putalpha(Image.fromarray((alpha * 255).astype(np.uint8)))
    return out


def main():
    if len(sys.argv) < 3:
        print(__doc__.strip())
        return 2
    brut, sortie = sys.argv[1], sys.argv[2]
    os.makedirs(sortie, exist_ok=True)
    fichiers = sorted(f for f in os.listdir(brut)
                      if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')))
    if not fichiers:
        print('aucune image dans %s' % brut)
        return 1
    for f in fichiers:
        im = detourer(os.path.join(brut, f))
        a = np.asarray(im.split()[3])
        part = (a > 127).mean()
        dest = os.path.join(sortie, os.path.splitext(f)[0] + '.png')
        im.save(dest)
        print('%-24s figure : %4.1f %% de l\'image' % (f, part * 100))
    print('\n%d image(s) détourée(s) dans %s' % (len(fichiers), sortie))
    return 0


if __name__ == '__main__':
    sys.exit(main())
