#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Les prompts du casting du nouvel univers, prêts à coller dans Gemini.

    python3 lot-univers-neuf.py > prompts-univers-neuf.md

Le casting est celui de l'univers « copines » : les huit personnages de
l'app qui ne viennent d'aucune série existante. Les poses sont celles que
ces personnages prennent réellement dans les 300 pages de cet univers —
pas une liste souhaitée, une liste mesurée.

Livia a déjà six de ses neuf poses peintes ; elles ne sont pas réclamées ici.
"""

import sys
from prompts import PERSOS, POSES, prompt  # noqa: E402

# mesuré sur les 300 pages de l'univers « copines »
LOT = [
    ("livia",    ["armsup", "sleep", "stand"]),
    ("isadora",  ["hold", "point", "sit", "stand"]),
    ("mamie",    ["point", "sit", "stand"]),
    ("maman",    ["armsup", "hold", "point", "sit", "stand"]),
    ("juliette", ["armsup", "hold", "point", "run", "sit", "stand"]),
    ("pablo",    ["armsup", "hold", "quatrepattes", "sleep", "stand", "wave"]),
    ("papa",     ["hold", "point", "porte", "shrug", "sit", "stand"]),
    ("roxane",   ["armsup", "hold", "point", "run", "shrug", "sit", "stand", "wave"]),
]

DEJA = {"livia": ["hold", "jump", "point", "run", "shrug", "sit", "wave"]}


def verifier():
    """Refuse de produire un prompt pour un nom ou une pose qui n'existe pas."""
    for nom, poses in LOT:
        if nom not in PERSOS:
            sys.exit("personnage inconnu : " + nom)
        for p in poses:
            if p not in POSES:
                sys.exit("pose inconnue : " + nom + ":" + p)
            if p in DEJA.get(nom, []):
                sys.exit("déjà peint, à retirer du lot : " + nom + ":" + p)


def main():
    verifier()
    total = sum(len(p) for _, p in LOT)
    print("# Les %d dessins du nouvel univers\n" % total)
    print("Casting mesuré sur les 300 pages de l'univers « copines » : les huit")
    print("personnages de l'app qui ne viennent d'aucune série existante, dans les")
    print("poses qu'ils y prennent réellement.\n")
    print("**Un prompt, une image.** Enregistre chacune sous `<personnage>-<pose>.png`")
    print("— le nom est lu par la chaîne de préparation, une faute de frappe fait un")
    print("fichier mis en cache et jamais affiché.\n")
    print("Joindre une image déjà réussie en référence aide beaucoup, surtout pour")
    print("tenir un même visage d'une pose à l'autre.\n")
    print("Trois personnages ont un bloc de proportions différent : **mamie, maman")
    print("et papa sont des adultes**. Leur tête fait un quart de leur hauteur, pas")
    print("la moitié. Ne mélange pas les deux blocs, sinon tu obtiens des nains.\n")
    print("---\n")
    for nom, poses in LOT:
        adulte = " — *adulte*" if PERSOS[nom].get("adulte") else ""
        faits = DEJA.get(nom)
        note = ("  \n*%d pose(s) déjà peinte(s) : %s*" % (len(faits), ", ".join(faits))) if faits else ""
        print("## %s — %d dessin(s)%s%s\n" % (nom, len(poses), adulte, note))
        for pose in poses:
            print("### `%s-%s.png`\n" % (nom, pose))
            print("```")
            print(prompt(nom, pose))
            print("```\n")


if __name__ == "__main__":
    main()
