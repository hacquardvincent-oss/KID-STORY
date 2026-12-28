# -*- coding: utf-8 -*-
"""
lot-peppa.py — générer les 52 dessins de l'univers Peppa.

    export OPENAI_API_KEY=...
    python3 lot-peppa.py brut/

Les images brutes atterrissent dans brut/, nommées <personnage>-<pose>.png.
Ensuite, et seulement ensuite :

    python3 preparer.py brut/ ../../assets/img/perso/
    cd ../.. && node outils/indexer-peintures.js

Ce découpage en deux temps n'est pas un détail. Caler une pose demande de
la comparer à ses sœurs : il faut donc que TOUTES les poses d'un personnage
soient sorties avant d'en caler une seule. C'est ce qui manquait au premier
script, et c'est pourquoi la tête de Livia variait de -3 % à +40 %.

Le lot : 52 dessins, 10 personnages, les 50 histoires de l'univers Peppa.
Livia y figure pour ses 4 poses manquantes seulement ; les 7 autres sont
déjà en place.

Dépendances : openai (ou requests), pillow, rembg, numpy.
"""
import os
import sys
import time

import requests
from PIL import Image
import io as _io

try:
    from rembg import remove as _detourer
except ImportError:
    _detourer = None

CLEF = os.environ.get("OPENAI_API_KEY")
MODELE = "dall-e-3"
TAILLE = "1024x1792"

STYLE = (
    "Illustration pour album jeunesse, aquarelle douce et crayon de couleur, "
    "style livre d'éveil, contour fin et chaleureux, couleurs pastel lumineuses. "
    "Proportions très enfantines : la tête fait environ la moitié de la hauteur "
    "du corps (deux têtes en tout), grands yeux expressifs, joues rondes. "
    "Personnage ENTIER, des cheveux jusqu'aux pieds, de face sauf indication, "
    "centré, sur FOND BLANC UNI, sans ombre portée, sans décor, sans cadre, "
    "sans texte. Un seul personnage dans l'image."
)

POSES = {
    "armsup": "les deux bras levés en l'air, grande joie, célébration",
    "hold": "debout de face, les deux mains ouvertes devant soi à hauteur de poitrine, prêtes à tenir un objet",
    "jump": "en plein saut joyeux, les deux pieds décollés du sol, bras levés",
    "magic": "les deux bras levés, en train de lancer un sort magique",
    "point": "debout, un bras tendu sur le côté qui montre du doigt quelque chose de précis",
    "porte": "debout, portant un objet invisible à deux mains contre la poitrine",
    "quatrepattes": "à quatre pattes, de profil trois-quarts",
    "run": "en train de courir, trois-quarts, une jambe en avant, dynamique",
    "shrug": "debout, épaules haussées, paumes ouvertes vers le haut, expression de doute innocent",
    "sit": "assis par terre de face, les petites jambes vers l'avant",
    "sleep": "debout, les yeux fermés, expression paisible et endormie",
    "stand": "debout de face, bras le long du corps, doux sourire accueillant",
    "swim": "vu de face dans l'eau, immergé jusqu'à la taille, bras écartés qui barbotent",
    "wave": "debout de face, une main levée qui fait un coucou chaleureux",
}

LOT = {
    "livia":   {
        "desc": "Une petite fille de 4 ans, peau claire, cheveux blonds bouclés mi-longs, un nœud rose dans les cheveux, robe bleu ciel à galon doré, chaussures marron à bride.",
        "poses": ["armsup", "sleep", "stand", "swim"],
    },
    "peppa":   {
        "desc": "Une petite cochonne de dessin animé, museau rose sur le côté, robe rouge framboise, chaussures noires.",
        "poses": ["armsup", "hold", "jump", "point", "run", "shrug", "sit", "sleep", "stand", "swim", "wave"],
    },
    "daddy":   {
        "desc": "Un papa cochon de dessin animé, museau rose, haut vert olive, lunettes rondes noires, barbe courte.",
        "poses": ["armsup", "hold", "point", "shrug", "sit", "stand", "swim"],
    },
    "suzy":    {
        "desc": "Une petite brebis blanche de dessin animé, museau clair, robe bleu ciel, chaussures noires.",
        "poses": ["armsup", "hold", "jump", "point", "shrug", "stand", "wave"],
    },
    "george":  {
        "desc": "Un petit cochon de dessin animé, plus jeune et plus petit, haut bleu ciel et short bleu, chaussures noires.",
        "poses": ["armsup", "hold", "run", "shrug", "stand", "swim"],
    },
    "mummy":   {
        "desc": "Une maman cochonne de dessin animé, museau rose, robe orange, chaussures noires.",
        "poses": ["hold", "point", "shrug", "sit", "stand"],
    },
    "pablo":   {
        "desc": "Un bébé garçon d'un an, peau claire, fins cheveux blonds, grenouillère bleu ciel, pieds nus.",
        "poses": ["hold", "quatrepattes", "sit", "stand", "wave"],
    },
    "mamie":   {
        "desc": "Une grand-mère douce, cheveux blancs au carré, lunettes rondes, robe lavande, chaussures plates.",
        "poses": ["hold", "point", "sit", "stand", "wave"],
    },
    "dino":    {
        "desc": "Un petit dinosaure vert tout rond et gentil, ventre jaune pâle, petites épines douces sur le dos, grands yeux amicaux.",
        "poses": ["stand"],
    },
    "maman":   {
        "desc": "Une jeune maman souriante, cheveux châtains mi-longs, haut rose poudré, pantalon bleu.",
        "poses": ["stand"],
    },
}


def generer(desc, pose, dest):
    """Une image, du prompt au PNG détouré."""
    prompt = "%s %s %s" % (STYLE, desc, POSES[pose])
    r = requests.post(
        "https://api.openai.com/v1/images/generations",
        headers={"Authorization": "Bearer %s" % CLEF},
        json={"model": MODELE, "prompt": prompt, "size": TAILLE,
              "quality": "hd", "n": 1},
        timeout=180,
    )
    r.raise_for_status()
    url = r.json()["data"][0]["url"]
    brut = requests.get(url, timeout=180).content

    if _detourer is None:
        raise SystemExit("rembg manquant :  pip install rembg")
    im = Image.open(_io.BytesIO(_detourer(brut))).convert("RGBA")
    im.save(dest, "PNG")


def main():
    if not CLEF:
        raise SystemExit("pose ta clef :  export OPENAI_API_KEY=...")
    sortie = sys.argv[1] if len(sys.argv) > 1 else "brut"
    os.makedirs(sortie, exist_ok=True)

    todo = [(n, p) for n, d in LOT.items() for p in d["poses"]]
    print("%d dessin(s) à produire" % len(todo))
    rates = []
    for i, (nom, pose) in enumerate(todo, 1):
        dest = os.path.join(sortie, "%s-%s.png" % (nom, pose))
        if os.path.exists(dest):
            print("[%2d/%d] %-22s déjà là" % (i, len(todo), "%s-%s" % (nom, pose)))
            continue
        try:
            generer(LOT[nom]["desc"], pose, dest)
            print("[%2d/%d] %-22s ok" % (i, len(todo), "%s-%s" % (nom, pose)))
        except Exception as e:
            rates.append(("%s-%s" % (nom, pose), str(e)[:90]))
            print("[%2d/%d] %-22s RATÉ — %s" % (i, len(todo), "%s-%s" % (nom, pose), str(e)[:60]))
        time.sleep(1.5)

    print("")
    if rates:
        print("%d raté(s), à relancer (le script saute ce qui existe déjà) :" % len(rates))
        for n, e in rates:
            print("   %-22s %s" % (n, e))
    else:
        print("lot complet.")
    print("")
    print("Ensuite :  python3 preparer.py %s ../../assets/img/perso/" % sortie)


if __name__ == "__main__":
    main()
