# -*- coding: utf-8 -*-
"""
verifier.py — relire un lot de peintures avant de le laisser entrer dans l'app.

    python3 verifier.py <dossier>

Un générateur d'images rate régulièrement, et pas toujours de façon visible
au premier coup d'oeil sur une vignette : un pied coupé par le bord, un
second personnage dans le fond, un halo de fond blanc que le détourage a
laissé, une pose deux fois plus grande que ses sœurs. Sur 52 images, les
chercher à l'oeil est un travail ingrat et peu fiable.

Ce script les cherche à la place. Il sort 0 si le lot est propre, 1 sinon.

Il ne juge pas le dessin — seulement ce qui se mesure.
"""
import os
import sys
import glob
import collections

import numpy as np
from PIL import Image

from calage import ecart_des_yeux

SEUIL_ALPHA = 140
POSES_EN_VOL = {'jump'}
MARGE_BORD = 4          # pixels de tolérance au bord
ECART_TOLERE = 0.12     # écart toléré au rapport médian du personnage


def _masque(im):
    return np.array(im.split()[3]) > SEUIL_ALPHA


def _plus_grosse_tache(m):
    """Taille de la plus grosse composante connexe, et nombre de composantes
    notables. Sert à repérer un second personnage dans l'image."""
    h, w = m.shape
    # on sous-échantillonne : la propagation sur 600x800 est lente, et un
    # second personnage reste visible à l'échelle 1/4
    p = m[::4, ::4]
    vu = np.zeros_like(p)
    tailles = []
    ys, xs = np.nonzero(p)
    for y0, x0 in zip(ys, xs):
        if vu[y0, x0]:
            continue
        pile = [(y0, x0)]
        vu[y0, x0] = True
        n = 0
        while pile:
            y, x = pile.pop()
            n += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < p.shape[0] and 0 <= nx < p.shape[1] \
                        and p[ny, nx] and not vu[ny, nx]:
                    vu[ny, nx] = True
                    pile.append((ny, nx))
        tailles.append(n)
    if not tailles:
        return 0, 0
    tailles.sort(reverse=True)
    gros = [t for t in tailles if t > tailles[0] * 0.12]
    return tailles[0], len(gros)


def relire(chemin):
    """Les reproches que l'on peut faire à une image, chacun en une phrase."""
    nom = os.path.basename(chemin)
    base = nom.rsplit('.', 1)[0]
    ennuis = []
    if '-' not in base:
        return [u"nom hors format <personnage>-<pose>"], None
    perso, pose = base.split('-', 1)

    im = Image.open(chemin).convert('RGBA')
    m = _masque(im)
    if not m.any():
        return [u"image entièrement transparente"], None
    ys, xs = np.nonzero(m)
    haut, bas, gauche, droite = ys.min(), ys.max(), xs.min(), xs.max()
    hauteur = bas - haut + 1

    # le fond doit être parti : les quatre coins transparents
    coins = [m[0, 0], m[0, -1], m[-1, 0], m[-1, -1]]
    if any(coins):
        ennuis.append(u"le fond n'est pas détouré (un coin est opaque)")

    # les pieds posent sur le bord du bas, sauf les poses en vol
    au_sol = bas >= im.height - 1 - MARGE_BORD
    if pose in POSES_EN_VOL:
        if au_sol:
            ennuis.append(u"pose en vol mais les pieds touchent le bas : elle ne volera pas")
    elif not au_sol:
        ennuis.append(u"les pieds ne touchent pas le bord du bas (%d px de vide)"
                      % (im.height - 1 - bas))

    # rien ne doit toucher les bords latéraux : un bras coupé ne se voit pas
    # en vignette, mais se voit dans la planche
    if gauche <= MARGE_BORD or droite >= im.width - 1 - MARGE_BORD:
        ennuis.append(u"la figure touche un bord latéral : elle est sans doute rognée")

    # un seul personnage
    _, nb = _plus_grosse_tache(m)
    if nb > 1:
        ennuis.append(u"%d formes séparées : second personnage, ou morceau détaché" % nb)

    ecart = ecart_des_yeux(im)
    if ecart is None:
        ennuis.append(u"yeux introuvables — à regarder à l'oeil")

    return ennuis, {'perso': perso, 'pose': pose, 'h': int(hauteur),
                    'ecart': ecart, 'im': im.size}


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    dossier = sys.argv[1]
    fichiers = sorted(glob.glob(os.path.join(dossier, '*.webp')) +
                      glob.glob(os.path.join(dossier, '*.png')))
    if not fichiers:
        print(u"aucune image dans %s" % dossier)
        return 2

    reproches = []
    mesures = collections.defaultdict(list)
    for f in fichiers:
        ennuis, m = relire(f)
        for e in ennuis:
            reproches.append((os.path.basename(f), e))
        if m and m['ecart']:
            mesures[m['perso']].append(m)

    # à l'intérieur d'un personnage, l'écart des yeux doit être le même
    for perso, lot in sorted(mesures.items()):
        if len(lot) < 3:
            continue
        med = float(np.median([x['ecart'] for x in lot]))
        for x in lot:
            d = abs(x['ecart'] - med) / med
            if d > ECART_TOLERE:
                reproches.append((
                    '%s-%s' % (perso, x['pose']),
                    u"écart des yeux à %.0f %% du reste du personnage : le calage a glissé"
                    % (d * 100)))

    print(u"%d image(s) relue(s), %d personnage(s)" % (len(fichiers), len(mesures)))
    print('')
    if not reproches:
        print(u"rien à signaler.")
        return 0
    reproches.sort()
    print(u"%d point(s) à regarder :" % len(reproches))
    for nom, e in reproches:
        print(u"   %-24s %s" % (nom, e))
    print('')
    print(u"Relance la génération des images fautives : supprime-les du dossier")
    print(u"brut, puis rejoue lot-peppa.py — il ne refait que ce qui manque.")
    return 1


if __name__ == '__main__':
    sys.exit(main())
