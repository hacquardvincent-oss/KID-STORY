# -*- coding: utf-8 -*-
"""
echelle.py — propose le k d'un personnage peint, par rapport au reste du casting.

    node outils/mesurer-tetes.js peppa bluey            # rend les vectoriels
    python3 outils/generation/echelle.py dist/tetes/ assets/img/perso/

Ce que ce fichier NE fait pas, et pourquoi.

L'écart entre les yeux cale les poses d'un MÊME personnage, et rien de plus :
il est propre à un visage. Entre deux personnages il ne dit rien — un cochon a
les yeux bien plus écartés qu'une fillette à taille égale. Normaliser tout le
casting sur l'écart des yeux mettrait Peppa à la moitié de la taille de Livia.

J'ai essayé de mesurer la tête des deux côtés pour en tirer le rapport. Ça ne
marche pas : les têtes vectorielles sont larges et basses — 151 unités de large
pour 98 de haut sur Livia — et les têtes peintes étroites et hautes. Caler sur
la largeur donne k = 0,43 là où caler sur la hauteur donne 0,26. Les deux
styles n'ont pas la même tête ; il n'existe pas de mesure qui tranche.

Ce qui reste vrai, et sur quoi on s'appuie.

Les peintures partagent un seul style. Leur rapport tête/corps est donc le même
d'un personnage à l'autre, et l'écart avec le style vectoriel est une constante
du style, pas du personnage. On la mesure une fois sur Livia, dont le k a été
jugé à l'œil et validé :

    k = FACTEUR x (hauteur de la boîte vectorielle / hauteur de la peinture)

À stature égale, Livia donnerait k = 269/768 = 0,350 ; la bonne valeur est
0,26, d'où FACTEUR = 0,74. Autrement dit : une peinture doit être rendue 26 %
plus petite que le dessin qu'elle remplace, parce que sa tête est plus grosse
et que c'est la tête qui se compare d'un personnage à l'autre.

Le chiffre rendu ici est un point de départ, pas un verdict :
`node outils/comparer-echelles.js <personnage>` le montre dans une vraie case,
et c'est là qu'on tranche.

LES ADULTES ÉCHAPPENT À CE CALCUL. Tout ce qui précède tient sur une phrase :
« les peintures partagent un seul style, donc un seul rapport tête/corps ».
Ce n'est plus vrai. Depuis que mamie, maman et papa sont demandés avec la tête
au QUART de leur hauteur au lieu de la moitié (voir PROPORTIONS_ADULTE dans
prompts.py), leur écart au style vectoriel n'est plus celui de Livia, et le
FACTEUR calibré sur elle ne s'applique pas à eux.

Le script les signale au lieu de rendre un chiffre faux. Leur k se juge à
l'œil, sur une planche, exactement comme celui de Livia l'a été — c'est une
mesure de moins, pas une approximation de plus.
"""

import os
import sys

import numpy as np
from PIL import Image

FACTEUR = 0.74           # l'écart de style, calibré sur Livia (voir plus haut)

# Ceux dont le rapport tête/corps n'est pas celui de Livia : le FACTEUR ne
# s'applique pas à eux. Tenu à la main, d'après le drapeau `adulte` de
# prompts.py — on ne l'importe pas, pour que ce script reste utilisable seul.
HORS_FACTEUR = {'maman', 'papa', 'mamie'}
ECHELLE_RENDU = 4.0      # pixels par unité de scène dans dist/tetes/


def _hauteur(im):
    """La hauteur de la figure en pixels, sur alpha ou sur fond uni."""
    if im.mode == 'RGBA' and np.array(im.split()[3]).min() < 250:
        m = np.array(im.split()[3]) > 140
    else:
        a = np.asarray(im.convert('RGB')).astype(int)
        m = np.abs(a - a[2, 2]).sum(axis=2) > 40
    if not m.any():
        return None
    ys = np.nonzero(m)[0]
    return float(ys.max() - ys.min() + 1)


def main():
    if len(sys.argv) < 3:
        print(__doc__.strip())
        return 2
    tetes, peints = sys.argv[1], sys.argv[2]

    poses = {}
    for f in sorted(os.listdir(peints)):
        if '-' in f and f.lower().endswith(('.webp', '.png')):
            poses.setdefault(f.rsplit('.', 1)[0].split('-')[0], []).append(f)

    print('%-14s %-11s %-11s %-8s %s' % ('personnage', 'vecteur', 'peinture', 'k', 'pose'))
    print('-' * 58)
    sorties = {}
    ajuger = []
    for nom in sorted(poses):
        vect = os.path.join(tetes, nom + '.png')
        if not os.path.exists(vect):
            print('%-14s pas de rendu — lance : node outils/mesurer-tetes.js %s' % (nom, nom))
            continue
        hv = _hauteur(Image.open(vect))
        if not hv:
            print('%-14s rendu vectoriel vide' % nom)
            continue
        hv /= ECHELLE_RENDU
        # une pose debout si possible : les bras levés ou le saut faussent la stature
        ordre = sorted(poses[nom], key=lambda f: ('stand' not in f, f))
        f = ordre[0]
        hp = _hauteur(Image.open(os.path.join(peints, f)))
        if not hp:
            print('%-14s peinture vide' % nom)
            continue
        if nom in HORS_FACTEUR:
            print('%-14s %-11.0f %-11.0f %-8s %s' % (nom, hv, hp, 'à l\'œil', f))
            ajuger.append(nom)
            continue
        k = FACTEUR * hv / hp
        sorties[nom] = k
        print('%-14s %-11.0f %-11.0f %-8.3f %s' % (nom, hv, hp, k, f))

    if ajuger:
        print('\n%d adulte(s) sans chiffre : %s' % (len(ajuger), ', '.join(sorted(ajuger))))
        print('Leur tête fait un quart de leur hauteur, pas la moitié : le FACTEUR')
        print('calibré sur Livia ne vaut pas pour eux. Partir de la valeur de Livia')
        print('et juger sur une planche :')
        print('  node outils/comparer-echelles.js ' + ' '.join(sorted(ajuger)))

    if sorties:
        print('\nÀ reporter dans PEINT_ECHELLE, dans assets/js/art.js :\n')
        for nom, k in sorted(sorties.items()):
            print('    %-14s %.2f,' % (nom + ':', k))
        print('\nPuis juger à l\'œil, ce que ce script ne fait pas :'
              '\n  node outils/comparer-echelles.js %s' % ' '.join(sorted(sorties)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
