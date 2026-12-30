# -*- coding: utf-8 -*-
"""
prompts.py — la source unique des prompts personnages.

Le premier lot a montré que le style était juste et que deux choses seulement
clochaient. Elles sont corrigées ici, et nulle part ailleurs : lot-peppa.py
importe ce fichier, et prompts-v2.md en est la version à coller à la main.

1. LES PROPORTIONS. Les animaux obéissaient, les fillettes humaines non :
   « petite fille de 4 ans » tire le modèle vers un enfant réaliste. Ramenés à
   la même hauteur, Livia et les animaux ont le menton à mi-hauteur — deux
   têtes ; Isadora et Juliette l'avaient au tiers — presque trois. D'où un
   repère visuel et vérifiable (« le menton arrive à la moitié ») plutôt qu'un
   ratio, et une phrase qui dit ce qui serait raté.

2. LES DESCRIPTIONS. Le modèle dérive vers sa fillette-par-défaut dès que le
   trait distinctif est noyé en milieu de phrase : Juliette, demandée à peau
   mate et cheveux bruns, est sortie blonde — la jumelle de Livia. D'où le
   trait distinctif en premier, en majuscules, et un interdit explicite pour
   les personnages qui se ressemblent.

Le plus efficace reste de joindre une image déjà réussie en référence.
"""

_TETE = (
    "Illustration pour album jeunesse, aquarelle douce et crayon de couleur, "
    "style livre d'éveil, contour fin et chaleureux de la couleur du sujet, "
    "couleurs pastel lumineuses.\n\n"
)

PROPORTIONS_ENFANT = (
    "PROPORTIONS, à respecter strictement : silhouette de tout-petit, pas "
    "d'enfant. Le MENTON du personnage arrive exactement à la MOITIÉ de la "
    "hauteur totale, cheveux compris. La tête fait donc la moitié du "
    "personnage. Les jambes font moins d'un tiers de la hauteur. Joues très "
    "rondes, membres courts et potelés, grands yeux. Si le personnage "
    "ressemble à un enfant de six ans élancé, c'est raté : il doit ressembler "
    "à un bébé de deux ans.\n\n"
)

# Les adultes du casting ne peuvent pas prendre le bloc ci-dessus : le menton
# à mi-hauteur donne une tête grosse comme la moitié du corps, ce qui lit
# « nain », pas « grand-mère ». Il leur faut leur propre repère.
#
# La STATURE, elle, n'est pas dans le prompt, et c'est volontaire : l'app règle
# la taille relative de chaque personnage dans PEINT_ECHELLE, après coup. Une
# peinture arrive dans son propre cadre, et seul le code sait de combien la
# réduire. Demander une hauteur au modèle ne servirait à rien et l'embrouillerait.
PROPORTIONS_ADULTE = (
    "PROPORTIONS, à respecter strictement : adulte de livre d'éveil, dessiné "
    "tout en rondeur. Le MENTON arrive au QUART de la hauteur totale depuis le "
    "haut du crâne : la tête fait donc un quart du personnage, pas la moitié. "
    "Épaules douces, membres arrondis, aucune silhouette élancée ni "
    "musclée. Grands yeux bienveillants. Si le personnage a la tête grosse "
    "comme la moitié du corps, c'est raté : ce serait un nain, pas un adulte. "
    "S'il est mince et réaliste, c'est raté aussi.\n\n"
)

_FIN = (
    "CADRAGE : personnage ENTIER, du haut des cheveux jusqu'au bout des pieds, "
    "rien de coupé. De face sauf indication contraire. Centré, avec de la "
    "marge de tous les côtés. Debout, pieds posés, sauf indication "
    "contraire.\n\n"

    "FOND : gris uni, sans ombre portée, sans décor, sans cadre, sans texte, "
    "sans motif. UN SEUL personnage dans l'image."
)

STYLE = _TETE + PROPORTIONS_ENFANT + _FIN
STYLE_ADULTE = _TETE + PROPORTIONS_ADULTE + _FIN

POSES = {
    "armsup":        "les deux bras levés en l'air, grande joie, célébration",
    "hold":          "debout de face, les deux mains ouvertes devant soi à hauteur de poitrine, prêtes à tenir un objet",
    "jump":          "en plein saut joyeux, les deux pieds décollés du sol, bras levés",
    "magic":         "les deux bras levés, en train de lancer un sort magique",
    "point":         "debout, un bras tendu sur le côté qui montre du doigt quelque chose de précis",
    "porte":         "debout, portant un objet invisible à deux mains contre la poitrine",
    "quatrepattes":  "à quatre pattes, de profil trois-quarts",
    "run":           "en train de courir, trois-quarts, une jambe en avant, dynamique",
    "shrug":         "debout, épaules haussées, paumes ouvertes vers le haut, expression de doute innocent",
    "sit":           "assis par terre de face, les petites jambes vers l'avant",
    "sleep":         "debout, les yeux fermés, expression paisible et endormie",
    "stand":         "debout de face, bras le long du corps, doux sourire accueillant",
    "swim":          "vu de face dans l'eau, immergé jusqu'à la taille, bras écartés qui barbotent",
    "wave":          "debout de face, une main levée qui fait un coucou chaleureux",
}

PERSOS = {
    "livia": {
        "desc": "Fillette. Cheveux BLONDS très bouclés mi-longs, nœud rose sur le côté, peau claire. Robe bleu ciel à galon doré, chaussures marron à bride.",
    },
    "juliette": {
        "desc": "Fillette. Peau MATE/foncée, cheveux BRUNS FONCÉS très bouclés, courts. Robe jaune soleil, chaussures blanches.",
        "interdit": "Ne PAS la dessiner blonde ni à peau claire. Sa peau est mate et ses cheveux bruns foncés. Elle ne doit PAS ressembler à Livia.",
    },
    "isadora": {
        "desc": "Fillette. Cheveux NOIRS coupés au CARRÉ net avec frange droite, peau claire. Robe violette, chaussures noires.",
        "interdit": "Cheveux NOIRS, coupe au carré nette avec frange droite. Ni couettes, ni boucles, ni châtain.",
    },
    "roxane": {
        "desc": "Fillette. Cheveux CHÂTAIN CLAIR en deux COUETTES hautes, peau claire. Robe corail, chaussures rouges.",
        "interdit": "Deux couettes HAUTES, châtain clair. Ni boucles, ni carré.",
    },
    "coco": {
        "desc": "Fillette. Cheveux ROUX VIF en deux couettes basses, taches de rousseur, peau très claire. Salopette verte sur t-shirt blanc.",
        "interdit": "Cheveux ROUX VIF et taches de rousseur, bien visibles.",
    },
    "liviaPrincess": {
        "desc": "Fillette. La même que livia : cheveux BLONDS très bouclés, peau claire. Robe de princesse LAVANDE à galon crème, petite couronne dorée.",
    },
    "maman": {
        "adulte": True,
        "desc": "Jeune femme. Cheveux châtains mi-longs détachés. Haut rose poudré, pantalon bleu.",
        "interdit": "Cheveux châtains DÉTACHÉS, mi-longs. Ni couettes, ni chignon, ni blonde. Ce n'est pas une adolescente.",
    },
    "papa": {
        "adulte": True,
        "desc": "Jeune homme. Barbe courte châtaine, cheveux courts. Pull bleu, pantalon gris-bleu.",
        "interdit": "Barbe courte châtaine, toujours. Ni glabre, ni moustachu seul, ni barbe longue.",
    },
    "mamie": {
        "adulte": True,
        "desc": "Femme âgée. Cheveux BLANCS au carré, lunettes rondes. Robe lavande, chaussures plates.",
        "interdit": "Cheveux BLANCS et lunettes rondes, toujours. Femme âgée au visage doux, ce n'est pas une jeune femme.",
    },
    "pablo": {
        "desc": "Bébé garçon d'un an. Fins cheveux blonds, peau claire, joues très rondes. Grenouillère bleu ciel, pieds nus.",
        "interdit": "Bébé d'un an : il ne marche pas encore assuré. Grenouillère et pieds nus, jamais de chaussures.",
    },
    "anna": {
        "desc": "Jeune princesse. Cheveux ROUX en DEUX TRESSES, une mèche blanche. Robe vert sapin et bleu nuit, cape rose.",
        "interdit": "DEUX tresses rousses. Elsa a UNE seule tresse blond platine : les deux sœurs ne doivent pas se confondre.",
    },
    "elsa": {
        "desc": "Jeune reine des neiges. Longue TRESSE unique blond PLATINE sur l'épaule. Robe bleu glacier pailletée, cape translucide.",
        "interdit": "UNE seule tresse blond platine ramenée sur l'épaule. Anna a deux tresses rousses : ne pas les confondre.",
    },
    "olaf": {
        "desc": "Bonhomme de neige. Trois boules blanches, nez carotte, brindilles pour bras, trois cailloux. Aucun vêtement.",
    },
    "peppa": {
        "desc": "Petite cochonne. Museau rose, deux oreilles tombantes. Robe rouge framboise, chaussures noires.",
    },
    "george": {
        "desc": "Petit cochon plus jeune. Museau rose, plus petit que sa sœur. Haut bleu ciel, short bleu, chaussures noires.",
    },
    "mummy": {
        "desc": "Maman cochonne. Museau rose, cils. Robe orange, chaussures noires.",
    },
    "daddy": {
        "desc": "Papa cochon. Museau rose, barbe courte. Haut vert olive, lunettes rondes noires.",
    },
    "suzy": {
        "desc": "Petite brebis blanche. Laine blanche bouclée, museau clair. Robe bleu ciel, chaussures noires.",
    },
    "bluey": {
        "desc": "Chiot BLEU. Museau clair, oreilles DRESSÉES, marque plus foncée sur le haut de la tête. Aucun vêtement.",
    },
    "bingo": {
        "desc": "Chiot ORANGE CLAIR. Museau blanc, plus petit que son aînée, oreilles dressées. Aucun vêtement.",
    },
    "bandit": {
        "desc": "Chien adulte BLEU-GRIS. Grandes oreilles dressées, museau clair, plus grand. Aucun vêtement.",
    },
    "chilli": {
        "desc": "Chienne adulte BEIGE-ORANGÉ. Museau clair, oreilles dressées. Aucun vêtement.",
    },
    "muffin": {
        "desc": "Chiot BLANC ET GRIS. Très petit, oreilles dressées. Aucun vêtement.",
    },
    "dino": {
        "desc": "Petit dinosaure VERT tout rond. Ventre jaune pâle, petites épines douces sur le dos, grands yeux amicaux. Aucun vêtement.",
    },
    "bonheur": {
        "desc": "Petit personnage tout ROND JAUNE VIF. Corps sphérique, bras et jambes fins, grand sourire. Chapeau à fleur rouge.",
    },
    "chipie": {
        "desc": "Petit personnage ROND ROUGE. Corps rond, air espiègle, sourcils en biais. Chapeau vert haut de forme.",
    },
    "rapide": {
        "desc": "Petit personnage OVALE ORANGE. Corps ovale penché en avant, toujours en mouvement. Chapeau plat bleu.",
    },
    "grognon": {
        "desc": "Petit personnage CARRÉ BLEU. Corps carré, bras et jambes en trait fin, air bougon. Chapeau plat bleu nuit.",
    },
    "lent": {
        "desc": "Petit personnage VIOLET en forme de POIRE. Corps en poire, paupières lourdes, air tranquille. Chapeau mauve haut de forme.",
    },
    "timide": {
        "desc": "Petit personnage ROND ROSE. Corps rond, mèche châtain, regard baissé. Chapeau à fleur rouge.",
    },
    "costaud": {
        "desc": "Petit personnage CARRÉ ROUGE BRIQUE. Corps carré et large, bras épais. Chapeau plat jaune.",
    },
    "rangetout": {
        "desc": "Petit personnage OVALE TURQUOISE. Corps ovale, mèche brune. Nœud papillon jaune.",
    },
    "curieux": {
        "desc": "Petit personnage OVALE BLEU CIEL. Corps ovale, sourcils levés, l'air de se poser une question. Chapeau rouge haut de forme.",
    },
    "etourdi": {
        "desc": "Petit personnage VERT en forme de POIRE. Corps en poire, regard dans le vague. Chapeau orange haut de forme.",
    },
}


def prompt(nom, pose):
    """Le prompt complet pour un personnage dans une pose."""
    p = PERSOS[nom]
    bouts = [STYLE_ADULTE if p.get("adulte") else STYLE, p["desc"], POSES[pose]]
    if p.get("interdit"):
        bouts.append(p["interdit"])
    return "\n\n".join(bouts)
