#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Les prompts du casting du nouvel univers, prêts à coller dans Gemini.

    python3 lot-univers-neuf.py            > prompts-univers-neuf.md
    python3 lot-univers-neuf.py --compact  > prompts-univers-neuf-compact.md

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

# Les décors qui manquent à cet univers, comptés sur ses 300 pages. Les sept
# déjà peints en couvrent 240 ; ceux-ci couvrent 56 des 60 qui restent. Les
# trois derniers (forest-sunset 2 pages, road-sunset 1, village-night 1) sont
# cités pour mémoire, pas demandés.
DECORS = [
    ("village", "sunset", 18),
    ("bedroom", "sunset", 13),
    ("road", "jour", 13),
    ("forest", "jour", 7),
    ("bedroom", "gris", 5),
]

LIEUX = {
    "village": "un hameau : deux ou trois maisons aux toits de tuiles, un arbre entre "
               "elles, un chemin de terre clair qui passe devant. Les maisons sont AU "
               "FOND, vues de loin, pas en façade.",
    "bedroom": "une chambre d'enfant : murs rose poudré, plancher de bois chaud, une "
               "grande fenêtre à carreaux sur le mur du fond, un cadre accroché. Lit et "
               "meubles repoussés sur les côtés, loin du centre.",
    "road":    "une petite route de campagne qui s'éloigne vers l'horizon, bordée "
               "d'herbe rase. La route arrive de face.",
    "forest":  "un sous-bois clair : sapins et feuillus espacés, lumière qui passe "
               "entre les troncs, sol de mousse.",
}

# Un intérieur n'a pas de ciel : la lumière lui arrive par la fenêtre. Dire
# « ciel orangé » à propos d'une chambre n'a pas de sens et mène le modèle à
# ouvrir un mur. La chambre a donc ses propres formulations.
MOMENTS_INTERIEUR = {
    "jour":   "plein jour, lumière claire qui entre par la fenêtre, ciel bleu et verdure visibles à travers les carreaux",
    "sunset": "fin d'après-midi, lumière chaude et dorée qui entre en biais par la fenêtre, ciel orangé derrière les carreaux ; la pièce reste claire",
    "gris":   "temps couvert dehors, ciel gris uniforme derrière les carreaux, lumière douce et diffuse dans la pièce, aucune ombre marquée",
    "night":  "nuit, ciel bleu nuit avec étoiles et croissant de lune derrière les carreaux ; la pièce elle-même reste claire et douce, jamais sombre",
}

INTERIEURS = {"bedroom"}

MOMENTS = {
    "jour":   "plein jour, ciel bleu clair qui pâlit vers l'horizon, quelques nuages blancs",
    "sunset": "fin d'après-midi, ciel orangé qui vire au doré bas sur l'horizon, lumière chaude et rasante",
    "gris":   "temps couvert, ciel gris doux et uniforme, lumière diffuse sans ombre",
    "night":  "nuit douce, ciel bleu nuit profond, étoiles et croissant de lune",
}

STYLE_DECOR = (
    "Illustration de décor pour album jeunesse, aquarelle douce et crayon de couleur, "
    "trait fin et irrégulier visible par endroits, lavis légers, grain de papier "
    "apparent. Couleurs pastel lumineuses, jamais saturées.\n\n"

    "LUMIÈRE : image claire et douce de bout en bout. Pas de noir, pas d'ombre "
    "profonde, pas de contraste dur. Le trait lui-même est brun chaud, jamais noir.\n\n"

    "COMPOSITION, à respecter strictement : le TIERS INFÉRIEUR de l'image est un sol "
    "dégagé et continu, vide de tout objet — pas de clôture, pas de massif de fleurs, "
    "pas de meuble, pas de chemin qui traverse. C'est l'espace où des personnages "
    "seront ajoutés ensuite. Tout l'intérêt du décor est dans les deux tiers "
    "supérieurs.\n\n"

    "CADRAGE : paysage, rapport 3:2. Vue de face, à hauteur d'enfant. Pas de "
    "personnage, pas d'animal, pas de silhouette humaine. Pas de texte, pas de cadre, "
    "pas de bordure."
)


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


def compact():
    """La même chose en deux conversations : le style une fois, puis une ligne par dessin.

    Le format long répète le bloc de style 41 fois, ce qui est juste mais
    pénible à utiliser. Ici le bloc est posé une seule fois en tête de
    conversation, et chaque dessin tient sur une ligne. Deux conversations,
    parce que les enfants et les adultes n'ont pas le même bloc de
    proportions — c'est tout l'intérêt de les séparer.
    """
    verifier()
    from prompts import PROPORTIONS_ENFANT, PROPORTIONS_ADULTE, _TETE, _FIN  # noqa: E402

    enfants = [(n, p) for n, poses in LOT for p in poses if not PERSOS[n].get("adulte")]
    adultes = [(n, p) for n, poses in LOT for p in poses if PERSOS[n].get("adulte")]

    print("# Les %d images qui manquent au nouvel univers\n" % (len(enfants) + len(adultes) + len(DECORS)))
    print("**%d dessins de personnages** (%d enfants, %d adultes) **et %d décors.**\n"
          % (len(enfants) + len(adultes), len(enfants), len(adultes), len(DECORS)))
    print("Trois conversations Gemini séparées. Dans chacune, on colle le bloc de tête")
    print("une seule fois, puis on envoie les lignes une par une. Ne pas mélanger les")
    print("trois : les blocs de proportions sont différents, et c'est exprès.\n")
    print("Enregistrer chaque image sous le nom donné en début de ligne. Une faute de")
    print("frappe fait un fichier ignoré en silence — `manifeste.py` les rattrape.\n")

    for titre, bloc, lot in (
        ("1. Les enfants — %d dessins" % len(enfants), _TETE + PROPORTIONS_ENFANT + _FIN, enfants),
        ("2. Les adultes — %d dessins" % len(adultes), _TETE + PROPORTIONS_ADULTE + _FIN, adultes),
    ):
        print("---\n")
        print("## %s\n" % titre)
        print("### À coller une fois, en tête de conversation\n")
        print("```")
        print(bloc.rstrip())
        print("```\n")
        print("### Puis une ligne par image\n")
        print("```")
        for n, p in lot:
            print("%s-%s.png — %s — %s" % (n, p, PERSOS[n]["desc"].strip(), POSES[p]))
            if PERSOS[n].get("interdit"):
                print("    %s" % PERSOS[n]["interdit"].strip())
        print("```\n")

    print("---\n")
    print("## 3. Les décors — %d images\n" % len(DECORS))
    print("Les sept décors déjà peints couvrent 240 des 300 pages de cet univers.")
    print("Ceux-ci en couvrent 56 des 60 qui restent. Trois autres combinaisons")
    print("existent — `forest-sunset`, `road-sunset`, `village-night` — mais elles")
    print("font quatre pages à elles trois et peuvent attendre.\n")
    print("### À coller une fois, en tête de conversation\n")
    print("```")
    print(STYLE_DECOR)
    print("```\n")
    print("### Puis une ligne par image\n")
    print("```")
    for lieu, moment, pages in DECORS:
        table = MOMENTS_INTERIEUR if lieu in INTERIEURS else MOMENTS
        print("%s-%s.jpg — LIEU : %s — MOMENT : %s" % (lieu, moment, LIEUX[lieu], table[moment]))
    print("```\n")
    print("| image | pages |")
    print("|---|---|")
    for lieu, moment, pages in DECORS:
        print("| `%s-%s.jpg` | %d |" % (lieu, moment, pages))


if __name__ == "__main__":
    if "--compact" in sys.argv[1:]:
        compact()
    else:
        main()
