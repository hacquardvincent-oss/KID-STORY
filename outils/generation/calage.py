# -*- coding: utf-8 -*-
"""
calage.py — caler toutes les poses d'un personnage à la même taille.

Le piège : mettre chaque pose à un pourcentage fixe de la hauteur du canevas.
Une pose assise est plus courte qu'une pose debout, et une coiffure dépasse
plus qu'une autre : à hauteur égale, la tête du personnage grossit et
rapetisse d'une case à l'autre. Mesuré sur un premier lot : de -3 % à +40 %.

Le seul repère stable d'une pose à l'autre est l'ECART ENTRE LES YEUX. Il ne
dépend ni de la posture, ni des cheveux, ni des bras levés. On le mesure, et
on met toutes les poses à la même valeur.

Dépendances : pillow, numpy.
"""
import numpy as np
from PIL import Image

SEUIL_ALPHA = 140      # au-dessus, le pixel appartient à la figure
SEUIL_SOMBRE = 95      # en dessous, le pixel est "sombre" (trait ou oeil)

# Un oeil est PETIT. Sans borne de taille, deux grosses taches sombres bien
# symetriques l'emportent sur deux petites : chez une femme aux cheveux
# chatains detaches, la paire retenue etait ses deux masses de cheveux, de
# 30 000 a 58 000 pixels contre 1 400 pour ses yeux, et la pose sortait deux
# fois trop petite. Mesure sur les dix peintures deja acceptees : un vrai oeil
# fait de 0,00011 a 0,00223 fois le carre de la hauteur de la figure. La borne
# laisse donc un facteur 2,7 au-dessus du plus gros oeil vu, et reste 1,45 fois
# sous la plus petite fausse tache rencontree.
AIRE_MAX_OEIL = 0.006


def _masque(im):
    """La silhouette : vrai là où la figure est opaque."""
    return np.array(im.split()[3]) > SEUIL_ALPHA


def _eroder(m, n=3):
    """Ronge le bord de la silhouette, pour écarter le trait de contour.

    Les yeux sont sombres, mais le contour du personnage l'est aussi. En
    rongeant la silhouette de quelques pixels, le contour sort du masque et
    il ne reste que les taches sombres intérieures — dont les yeux."""
    for _ in range(n):
        d = m.copy()
        d[1:, :] &= m[:-1, :]
        d[:-1, :] &= m[1:, :]
        d[:, 1:] &= m[:, :-1]
        d[:, :-1] &= m[:, 1:]
        m = d
    return m


def _taches(masque_sombre):
    """Les groupes de pixels sombres qui se touchent, par propagation.

    Écrit à la main pour ne pas dépendre de scipy."""
    h, w = masque_sombre.shape
    vu = np.zeros((h, w), dtype=bool)
    out = []
    ys, xs = np.nonzero(masque_sombre)
    for y0, x0 in zip(ys, xs):
        if vu[y0, x0]:
            continue
        pile = [(y0, x0)]
        vu[y0, x0] = True
        pts = []
        while pile:
            y, x = pile.pop()
            pts.append((y, x))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and masque_sombre[ny, nx] and not vu[ny, nx]:
                    vu[ny, nx] = True
                    pile.append((ny, nx))
        if len(pts) >= 30:
            a = np.array(pts)
            out.append({
                'n': len(pts),
                'y': float(a[:, 0].mean()),
                'x': float(a[:, 1].mean()),
                'h': int(a[:, 0].max() - a[:, 0].min() + 1),
                'w': int(a[:, 1].max() - a[:, 1].min() + 1),
            })
    return out


def ecart_des_yeux(im):
    """L'écart entre les centres des deux yeux, en pixels. None si introuvable."""
    p = paire_des_yeux(im)
    return p[0] if p else None


def paire_des_yeux(im):
    """(écart, x du milieu, y des yeux) en pixels, ou None.

    Même mesure que `ecart_des_yeux`, mais qui rend aussi la position : les
    outils d'échelle en ont besoin pour mesurer la largeur de la tête à la
    bonne hauteur.
    """
    m = _masque(im)
    ys, xs = np.nonzero(m)
    if not len(ys):
        return None
    haut, bas = ys.min(), ys.max()
    gauche, droite = xs.min(), xs.max()
    hauteur = bas - haut + 1

    # Les yeux sont dans le haut de la figure. On garde 45 % : assez large
    # pour une pose assise, assez étroit pour exclure les mains levées.
    y1, y2 = haut, haut + int(hauteur * 0.45)
    gris = np.array(im.convert('L'))
    interieur = _eroder(m, 3)

    zone = np.zeros_like(m)
    zone[y1:y2, gauche:droite + 1] = True
    sombre = (gris < SEUIL_SOMBRE) & interieur & zone

    t = _taches(sombre)
    if len(t) < 2:
        return None

    def largeur_a(y, x):
        """La largeur de la TÊTE à cette hauteur, et non celle de toute la ligne.

        Ne mesurer qu'un bord à l'autre de la ligne donne la largeur du corps
        entier, bras compris, et le garde-fou qui s'en sert devient inutile :
        chez une femme aux cheveux détachés, la ligne des yeux traverse aussi
        les épaules, et la paire retenue était ses deux mèches ; en pose bras
        levés, les mains sont à hauteur de tête, et c'étaient les mains.

        On ne garde donc que le SEGMENT CONTINU qui contient x. À hauteur de
        visage, ce segment est la tête : les mains levées en sont détachées, et
        les cheveux, eux, y restent collés mais ne l'élargissent que d'un tiers.

        Médiane sur quelques lignes : une mèche ou une oreille isolée ne doit
        pas décider à elle seule.
        """
        y = int(max(haut, min(bas, y)))
        x = int(max(gauche, min(droite, x)))
        lignes = []
        for dy in (-6, -3, 0, 3, 6):
            r = y + dy
            if not (haut <= r <= bas) or not m[r].any():
                continue
            if not m[r, x]:                     # x tombe dans un trou de la ligne
                continue
            g = x
            while g > gauche and m[r, g - 1]:
                g -= 1
            d = x
            while d < droite and m[r, d + 1]:
                d += 1
            lignes.append(d - g + 1)
        return float(np.median(lignes)) if lignes else float(droite - gauche + 1)

    # Deux yeux : deux taches de taille comparable, à la même hauteur,
    # côte à côte, et pas démesurées. On essaie toutes les paires et on
    # garde la plus plausible.
    best = None
    for i in range(len(t)):
        for j in range(i + 1, len(t)):
            a, b = t[i], t[j]
            if a['x'] > b['x']:
                a, b = b, a
            ecart = b['x'] - a['x']
            if ecart < hauteur * 0.04:          # trop près : une seule tache
                continue
            if ecart > hauteur * 0.45:          # trop loin : ce ne sont pas les yeux
                continue
            # Les yeux sont DANS la tête. La borne sur la hauteur du corps est
            # trop lâche : sur une fillette de 2212 px elle autorisait 995 px
            # d'écart, et la paire retenue était en fait les deux couettes.
            # On la compare donc à la largeur de la figure à sa propre hauteur.
            if ecart > largeur_a((a['y'] + b['y']) / 2, (a['x'] + b['x']) / 2) * 0.55:
                continue
            if abs(a['y'] - b['y']) > ecart * 0.5:   # pas à la même hauteur
                continue
            petit, grand = sorted((a['n'], b['n']))
            if grand > petit * 3.2:             # tailles trop différentes
                continue
            if grand > AIRE_MAX_OEIL * hauteur * hauteur:   # trop grosses pour des yeux
                continue
            # score : on préfère deux taches grosses, bien alignées et symétriques
            score = petit - abs(a['y'] - b['y']) * 12
            if best is None or score > best[0]:
                best = (score, ecart, (a['x'] + b['x']) / 2.0, (a['y'] + b['y']) / 2.0)
    return best[1:] if best else None
