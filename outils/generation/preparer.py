# -*- coding: utf-8 -*-
"""
preparer.py — mettre un lot d'images brutes au format de l'app.

    python3 preparer.py <dossier_brut> <dossier_sortie>

Le dossier brut contient des PNG transparents nommés <personnage>-<pose>.png,
tels que les sort rembg. Le dossier de sortie reçoit les .webp que l'app
consomme, puis il suffit de lancer, dans le dépôt :

    node outils/indexer-peintures.js

CE QUE FAIT CE SCRIPT, ET POURQUOI

1. Il cale toutes les poses d'un personnage au MÊME ÉCART ENTRE LES YEUX.
   Mettre chaque pose à un pourcentage fixe de la hauteur du canevas ne
   marche pas : une pose assise est plus courte qu'une pose debout, et une
   coiffure dépasse plus qu'une autre. À hauteur égale, la tête grossit et
   rapetisse d'une case à l'autre — mesuré sur un premier lot : de -3 % à
   +40 %. L'écart entre les yeux, lui, ne dépend ni de la posture, ni des
   cheveux, ni des bras levés.

   L'écart visé est le même pour TOUS les personnages. Ce n'est pas une
   erreur : la taille relative de Peppa et d'Olaf n'est pas une mesure,
   c'est un jugement. Il se règle d'un seul endroit, la table PEINT_ECHELLE
   d'art.js, en regardant une planche.

2. Il pose les pieds sur le BORD DU BAS du canevas, qui est le point d'appui
   au sol du moteur. Une pose en l'air (jump) garde du vide sous ses pieds
   dans son propre canevas, et elle vole toute seule, sans cas particulier
   dans le code.

3. Il rogne le vide au-dessus de la tête. Sinon la boîte que l'app mesure
   déborde la figure.
"""
import os
import sys
import glob
import collections

import numpy as np
from PIL import Image

from calage import ecart_des_yeux

LARGEUR = 600          # largeur du canevas de sortie
ECART_CIBLE = 97.0     # écart entre les yeux visé, en pixels

# Les objets ne passent pas par les yeux, pour la raison évidente qu'ils n'en
# ont pas. Sans cas particulier, `ecart_des_yeux` ne rend rien sur les sept, le
# lot entier tombe dans « AUCUN OEIL TROUVÉ » et il est ignoré sans bruit.
#
# Un objet se cale sur autre chose, et c'est même plus simple : sa taille n'est
# pas un jugement, c'est une mesure. Les histoires ont été écrites contre le
# ballon de 60 unités et le toboggan de 214 que dessine art.js ; un ballon peint
# plus gros ne serait pas « un autre parti pris », il serait faux. Les hauteurs
# ci-dessous sont celles relevées au navigateur sur le dessin vectoriel.
OBJETS = {
    'ball': 60, 'slide': 214, 'cabane': 168, 'etagere': 92,
    'lantern': 54, 'car': 116, 'pool': 132,
}

# PEINT_K d'art.js, l'échelle appliquée à défaut d'entrée dans PEINT_ECHELLE.
# On redimensionne l'objet pour que cette valeur par défaut tombe juste : rien
# à ajouter dans art.js, l'objet arrive à la bonne taille tout seul.
K_OBJET = 0.26
AIR_SAUT = 0.10        # part de la hauteur laissée sous les pieds en vol
POSES_EN_VOL = {'jump'}
QUALITE = 86


def _boite(im):
    a = im.split()[3].point(lambda v: 255 if v > 140 else 0)
    return a.getbbox()


def preparer_personnage(nom, fichiers, sortie):
    """Cale toutes les poses d'un personnage et les écrit."""
    mesures = {}
    for f in fichiers:
        im = Image.open(f).convert('RGBA')
        e = ecart_des_yeux(im)
        mesures[f] = (im, e)

    trouves = [e for _, e in mesures.values() if e]
    if not trouves:
        print('   %-14s AUCUN OEIL TROUVÉ — lot ignoré' % nom)
        return []

    # Une pose dont les yeux sont introuvables (de dos, endormie) est calée
    # sur le rapport médian des autres : moins juste, mais jamais absurde.
    med_ecart = float(np.median(trouves))
    rapports = []
    for f, (im, e) in mesures.items():
        if e:
            bb = _boite(im)
            rapports.append((bb[3] - bb[1]) / e)
    med_rapport = float(np.median(rapports))

    ecrits = []
    for f in sorted(mesures):
        im, e = mesures[f]
        pose = os.path.basename(f).rsplit('.', 1)[0].split('-', 1)[1]
        bb = _boite(im)
        if e:
            k = ECART_CIBLE / e
            note = ''
        else:
            # faute de mieux : on suppose le rapport habituel du personnage
            k = ECART_CIBLE / ((bb[3] - bb[1]) / med_rapport)
            note = '  (yeux introuvables, calée sur le rapport médian)'

        fig = im.crop(bb)
        nw, nh = max(1, round(fig.width * k)), max(1, round(fig.height * k))
        fig = fig.resize((nw, nh), Image.LANCZOS)

        air = round(nh * AIR_SAUT) if pose in POSES_EN_VOL else 0
        canevas = Image.new('RGBA', (LARGEUR, nh + air), (0, 0, 0, 0))
        canevas.alpha_composite(fig, ((LARGEUR - nw) // 2, 0))

        dest = os.path.join(sortie, '%s-%s.webp' % (nom, pose))
        canevas.save(dest, 'WEBP', quality=QUALITE, method=6)
        ecrits.append(dest)
        print('   %-18s %3dx%-4d  %4d Ko  écart %.0f→%.0f%s'
              % (pose, canevas.width, canevas.height,
                 os.path.getsize(dest) // 1024, e or 0, ECART_CIBLE, note))
    return ecrits


def preparer_objet(nom, fichiers, sortie):
    """Un objet : pas de canevas de 600, la boîte EST l'image.

    Les personnages sont posés au centre d'un canevas large et fixe, pour que
    les bras levés d'une pose ne décalent pas la pose d'à côté. Un objet n'a
    pas ce problème, et ce canevas lui nuirait : l'app lit la largeur du
    fichier et dessine `w × k`. Un bassin large de 480 unités enfermé dans
    600 pixels ressortirait à 156, soit trois fois trop étroit.

    En rognant au plus près, la largeur du fichier est la vraie largeur de
    l'objet, et une seule échelle suffit à régler les deux dimensions.
    """
    cible = OBJETS[nom]
    ecrits = []
    for f in sorted(fichiers):
        im = Image.open(f).convert('RGBA')
        bb = _boite(im)
        if not bb:
            print('   %-18s IMAGE VIDE — ignorée' % nom)
            continue
        fig = im.crop(bb)
        h = max(1, round(cible / K_OBJET))
        w = max(1, round(fig.width * h / fig.height))
        fig = fig.resize((w, h), Image.LANCZOS)

        dest = os.path.join(sortie, '%s-stand.webp' % nom)
        fig.save(dest, 'WEBP', quality=QUALITE, method=6)
        ecrits.append(dest)
        print('   %-18s %4dx%-4d  %4d Ko  → %d x %d unités dans la case'
              % ('stand', w, h, os.path.getsize(dest) // 1024,
                 round(w * K_OBJET), round(h * K_OBJET)))
    return ecrits


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    brut, sortie = sys.argv[1], sys.argv[2]
    os.makedirs(sortie, exist_ok=True)

    lots = collections.defaultdict(list)
    for f in sorted(glob.glob(os.path.join(brut, '*.png')) +
                    glob.glob(os.path.join(brut, '*.webp'))):
        base = os.path.basename(f).rsplit('.', 1)[0]
        if '-' not in base:
            print('ignoré (nom hors format <personnage>-<pose>) : %s' % base)
            continue
        lots[base.split('-', 1)[0]].append(f)

    total = 0
    for nom in sorted(lots):
        if nom in OBJETS:
            print('%s — objet, calé sur sa taille vectorielle (%d unités de haut)'
                  % (nom, OBJETS[nom]))
            total += len(preparer_objet(nom, lots[nom], sortie))
        else:
            print('%s — %d pose(s)' % (nom, len(lots[nom])))
            total += len(preparer_personnage(nom, lots[nom], sortie))
        print('')
    print('%d image(s) écrite(s) dans %s' % (total, sortie))
    print('Lance maintenant, dans le dépôt :  node outils/indexer-peintures.js')
    return 0


if __name__ == '__main__':
    sys.exit(main())
