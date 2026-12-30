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

# Les prompts vivent dans prompts.py, qui est aussi la source de prompts-v2.md :
# une seule version à corriger quand le modèle dérive.
from prompts import STYLE, POSES, PERSOS, prompt as prompt_perso  # noqa: E402

LOT = {
    "livia":     {"poses": ["armsup", "sleep", "stand", "swim"]},
    "peppa":     {"poses": ["armsup", "hold", "jump", "point", "run", "shrug", "sit", "sleep", "stand", "swim", "wave"]},
    "daddy":     {"poses": ["armsup", "hold", "point", "shrug", "sit", "stand", "swim"]},
    "suzy":      {"poses": ["armsup", "hold", "jump", "point", "shrug", "stand", "wave"]},
    "george":    {"poses": ["armsup", "hold", "run", "shrug", "stand", "swim"]},
    "mummy":     {"poses": ["hold", "point", "shrug", "sit", "stand"]},
    "pablo":     {"poses": ["hold", "quatrepattes", "sit", "stand", "wave"]},
    "mamie":     {"poses": ["hold", "point", "sit", "stand", "wave"]},
    "dino":      {"poses": ["stand"]},
    "maman":     {"poses": ["stand"]},
}


def generer(nom, pose, dest):
    """Une image, du prompt au PNG détouré."""
    prompt = prompt_perso(nom, pose)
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
            generer(nom, pose, dest)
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
