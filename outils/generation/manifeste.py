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
