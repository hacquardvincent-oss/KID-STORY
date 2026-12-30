#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Confronte un dossier d'images brutes au lot attendu, avant de rien préparer.

    python3 manifeste.py brut/                # dit ce qui manque et ce qui cloche
    python3 manifeste.py brut/ --renommer     # applique les renommages proposés

Pourquoi ce script. Les 41 images arrivent d'une session Gemini manuelle, et
le premier lot est arrivé nommé « Gemini_Generated_Image maison.jpeg ». Un nom
hors format n'est pas une gêne : `preparer.py` l'ignore en silence, et la pose
manque dans l'app sans que rien ne le dise. Autant le voir tout de suite.

Le renommage est proposé, jamais appliqué sans qu'on le demande : un nom mal
deviné collerait la mauvaise pose au bon personnage, ce qui est pire qu'un
fichier ignoré.
"""

import importlib.util
import os
import re
import sys
import unicodedata

# le lot vit dans un fichier à tirets, que `import` ne sait pas charger
_spec = importlib.util.spec_from_file_location(
    'lot_univers_neuf', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lot-univers-neuf.py'))
_lot = importlib.util.module_from_spec(_spec)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_spec.loader.exec_module(_lot)
LOT, DEJA = _lot.LOT, _lot.DEJA

EXTENSIONS = ('.png', '.jpg', '.jpeg', '.webp')

# Les noms ne disent rien du contenu. Un fichier « Roxane 5 » peut contenir une
# Isadora parfaite — c'est arrivé au premier envoi, et ce script l'avait laissé
# passer. La chevelure est le trait le plus facile à mesurer et le plus souvent
# confondu : on compare sa clarté à celle qu'annonce la description.
#
# C'est un signal, pas un verdict. Les bandes se chevauchent exprès, et seul un
# écart franc — un blond mesuré noir, un noir mesuré blond — est signalé.
CHEVEUX = {
    'mamie':    ('clair',  'blancs'),
    'livia':    ('clair',  'blonds'),
    'pablo':    ('clair',  'blonds fins'),
    'roxane':   ('moyen',  'châtain clair'),
    'maman':    ('moyen',  'châtains'),
    'papa':     ('moyen',  'châtains'),
    'juliette': ('sombre', 'bruns foncés'),
    'isadora':  ('sombre', 'noirs'),
}

# Les bornes sont calibrées sur ce qui a été mesuré, pas deviné : les sept
# peintures de Livia, blonde et acceptées, donnent 166 à 171 ; un Pablo blond
# 204 ; une chevelure noire 59.
#
# Distinguer un châtain clair d'un blond demanderait une finesse que ces trois
# points ne portent pas, et le prétendre serait inventer. On ne cherche donc
# qu'une chose : l'inversion franche, un personnage clair sorti brun ou un
# personnage brun sorti blond. Pour chaque classe, la plage HORS de laquelle
# on crie — large exprès, pour ne jamais crier à tort.
BORNES = {
    'clair':  (110, 256),
    'moyen':  (80, 215),
    'sombre': (0, 150),
}


def _classe(lum):
    return 'sombre' if lum < 110 else ('clair' if lum > 150 else 'moyen')
ATTENDU = [(n, p) for n, poses in LOT for p in poses]


def _normalise(s):
    """Minuscules, sans accent, séparateurs réduits à des espaces."""
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()
    s = re.sub(r'gemini[_ ]generated[_ ]image', ' ', s)
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def deviner(base):
    """Le couple (personnage, pose) que ce nom de fichier désigne, ou None.

    On cherche les deux jetons n'importe où dans le nom, parce que Gemini
    préfixe, suffixe et numérote à sa guise. On exige que le couple soit dans
    le lot attendu : deviner « livia:jump » alors que le lot ne la demande pas
    serait une erreur, pas une trouvaille.
    """
    mots = set(_normalise(base).split())
    persos = {n for n, _ in ATTENDU if n.lower() in mots}
    poses = {p for _, p in ATTENDU if p in mots}
    if len(persos) != 1 or len(poses) != 1:
        return None
    nom, pose = persos.pop(), poses.pop()
    return (nom, pose) if (nom, pose) in ATTENDU else None


def clarte_des_cheveux(chemin):
    """La clarté médiane de la chevelure, ou None si on ne sait pas la lire.

    On prend la bande haute de la figure — la chevelure et le front — et on en
    retient la MÉDIANE. Essayée sur les sept peintures de Livia : le quart le
    plus sombre mesure l'ombre des cheveux, pas leur couleur, et se confond
    avec une chevelure foncée. La médiane sépare proprement.

    Le masque de figure vient de l'alpha quand l'image en a un. Sans ce
    détour, un WebP transparent est converti en RVB avec un fond noir, pris
    pour de la chevelure : livia-wave sortait 72 au lieu de 168.
    """
    try:
        import numpy as np
        from PIL import Image
    except ImportError:
        return None
    try:
        im = Image.open(chemin)
    except Exception:
        return None
    im = im.convert('RGBA')
    a = np.asarray(im).astype(float)
    alpha = a[:, :, 3]
    rgb = a[:, :, :3]
    if alpha.min() < 250:                      # l'image a une vraie transparence
        fig = alpha > 40
    else:                                      # fond uni : on l'écarte par sa couleur
        coin = np.concatenate([rgb[:20, :20], rgb[:20, -20:]]).reshape(-1, 3).mean(axis=0)
        fig = np.sqrt(((rgb - coin) ** 2).sum(axis=2)) > 30
    lignes = np.where(fig.any(axis=1))[0]
    if len(lignes) < 50:
        return None
    haut = lignes[0]
    n = int((lignes[-1] - haut) * 0.18)        # la bande des cheveux et du front
    pix = rgb[haut:haut + n][fig[haut:haut + n]]
    if len(pix) < 200:
        return None
    return float(np.median(pix.mean(axis=1)))


def controler_cheveux(dossier, presents):
    """Signale les fichiers dont la chevelure ne correspond pas au personnage."""
    alertes = []
    for (nom, pose), f in sorted(presents.items()):
        if nom not in CHEVEUX:
            continue
        c = clarte_des_cheveux(os.path.join(dossier, f))
        if c is None:
            continue
        attendue, mot = CHEVEUX[nom]
        bas, haut = BORNES[attendue]
        if bas <= c <= haut:
            continue
        candidats = [(n, v[1]) for n, v in CHEVEUX.items() if v[0] == _classe(c)]
        alertes.append((f, nom, mot, c, candidats))
    return alertes


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 1
    dossier = sys.argv[1]
    renommer = '--renommer' in sys.argv[2:]
    if not os.path.isdir(dossier):
        print('dossier introuvable : ' + dossier)
        return 1

    deja = {(n, p) for n, poses in DEJA.items() for p in poses}
    fichiers = sorted(f for f in os.listdir(dossier) if f.lower().endswith(EXTENSIONS))
    presents, a_renommer, perdus, hors_lot = {}, [], [], []
    for f in fichiers:
        base, ext = os.path.splitext(f)
        m = re.fullmatch(r'([A-Za-z0-9_]+)-([a-z]+)', base)
        if m and (m.group(1), m.group(2)) in ATTENDU:
            presents[(m.group(1), m.group(2))] = f
            continue
        if m and (m.group(1), m.group(2)) in deja:
            hors_lot.append(f)
            continue
        devine = deviner(base)
        if devine and devine not in presents:
            a_renommer.append((f, '%s-%s%s' % (devine[0], devine[1], ext.lower()), devine))
        else:
            perdus.append(f)

    for _, neuf, cle in a_renommer:
        presents.setdefault(cle, neuf)

    manquants = [c for c in ATTENDU if c not in presents]

    print('%d fichier(s) dans %s, %d attendu(s)\n' % (len(fichiers), dossier, len(ATTENDU)))
    print('  reconnus   : %d' % (len(presents) - len(a_renommer)))
    print('  à renommer : %d' % len(a_renommer))
    print('  manquants  : %d' % len(manquants))
    print('  inclassés  : %d' % len(perdus))

    if a_renommer:
        print('\nrenommages proposés :')
        for vieux, neuf, _ in a_renommer:
            print('   %-46s -> %s' % (vieux, neuf))
        if renommer:
            for vieux, neuf, _ in a_renommer:
                os.rename(os.path.join(dossier, vieux), os.path.join(dossier, neuf))
            print('   %d fichier(s) renommé(s).' % len(a_renommer))
        else:
            print('   (relancer avec --renommer pour les appliquer)')

    if hors_lot:
        print('\nhors lot, déjà peint — à écarter du dossier :')
        for f in hors_lot:
            print('   ' + f)

    if perdus:
        print('\ninclassés — à renommer à la main :')
        for f in perdus:
            print('   ' + f)

    alertes = controler_cheveux(dossier, presents)
    if alertes:
        print('\nchevelure douteuse — le nom dit un personnage, l\'image en montre un autre :')
        for f, nom, mot, c, attendus in alertes:
            autres = ', '.join('%s (%s)' % a for a in attendus) or 'aucun du casting'
            print('   %-26s %s est annoncé %s, mesuré %.0f' % (f, nom, mot, c))
            print('   %-26s cette clarté correspond à : %s' % ('', autres))

    if manquants:
        print('\nmanquants, par personnage :')
        par = {}
        for n, p in manquants:
            par.setdefault(n, []).append(p)
        for n in sorted(par):
            print('   %-10s %d : %s' % (n, len(par[n]), ' '.join(sorted(par[n]))))
    else:
        print('\nle lot est complet.')

    if DEJA:
        print('\npour mémoire, déjà peint et hors lot : ' +
              ', '.join('%s (%s)' % (n, ' '.join(p)) for n, p in DEJA.items()))
    return 0


if __name__ == '__main__':
    sys.exit(main())
