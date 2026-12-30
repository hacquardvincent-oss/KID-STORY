# Deux versions de l'app — ce que ça coûte vraiment

Note de décision. Rien n'est développé : ce document mesure, il ne construit pas.

## La question

Faire deux applications : celle d'aujourd'hui, à l'ancienne charte, et une
seconde à la nouvelle — avec ses propres histoires, ses décors peints, ses
personnages peints, et les jeux.

## Ce que coûterait la conversion de l'app entière

Mesuré sur les 2541 pages, en comptant les couples personnage × pose distincts.

| univers | histoires | personnages | dessins |
|---|---|---|---|
| peppa | 50 | 10 | 58 |
| monsieurmadame | 50 | 12 | 56 |
| melange | 50 | 23 | 63 |
| copines | 50 | 9 | 48 |
| bluey | 50 | 7 | 46 |
| frozen | 50 | 7 | 42 |
| choix | 50 | 0 | 0 |
| **total** | **350** | **34** | **205** |

Plus 37 décors. Soit **242 images**. Il y en a 14 (7 personnages, 7 décors).

C'est le chiffre qui rend l'idée de « tout convertir » irréaliste, et c'est
pour ça que la question des deux versions se pose.

## Ce que la mesure a trouvé d'autre

**L'univers « copines » est déjà, à un dessin près, la nouvelle app.**

50 histoires, 300 pages, 8 personnages : livia, juliette, isadora, roxane,
maman, papa, mamie, pablo. Tous originaux — aucun ne vient d'une série
existante.

Un seul dessin de tout l'univers sort de ce cadre : **`mummy:sit`**, la maman
de Peppa, sur une seule page. `maman:sit` existe déjà et la remplace.

| | dessins | déjà faits | restent |
|---|---|---|---|
| personnages | 47 | 6 (Livia) | **41** |
| décors | 13 | 5 | **8**, dont 5 utiles |

**46 images** pour une app complète, cohérente et sans personnage sous
licence — contre 242 pour convertir l'app entière. Un facteur cinq.

Les cinq décors qui comptent : `village-sunset` (18 pages),
`bedroom-sunset` (13), `road-jour` (13), `forest-jour` (7), `bedroom-gris` (5).
Les trois derniers (`forest-sunset`, `road-sunset`, `village-night`) font
quatre pages à eux trois et peuvent attendre.

Les 41 dessins, par personnage :

```
livia      3   armsup sleep stand          (6 des 9 sont faits)
isadora    4   hold point sit stand
mamie      3   point sit stand
maman      5   armsup hold point sit stand
juliette   6   armsup hold point run sit stand
pablo      6   armsup hold quatrepattes sleep stand wave
papa       6   hold point porte shrug sit stand
roxane     8   armsup hold point run shrug sit stand wave
```

## Les trois façons de s'y prendre

**Un dépôt, deux déploiements.** Un interrupteur dans le code, les mêmes
histoires rendues des deux façons. Ne marche pas : tant que tout n'est pas
peint, chaque case mélange les deux styles, et l'essai des décors montre que
ce mélange est pire que l'un ou l'autre pur. Ne règle pas non plus la
question des licences.

**Un second dépôt, sans historique commun.** On y porte « copines », on
remplace `mummy:sit`, on réoriente les jeux vers ses histoires. L'app
d'aujourd'hui n'est pas touchée du tout. C'est ce qui a déjà été décidé pour
une app libre de droits, et « copines » en est la matière.

**Un univers de plus dans l'app actuelle.** Le moins risqué, mais il fait
cohabiter les deux chartes dans la même app, ce que l'essai déconseille, et
il ne sépare pas les licences.

## Ce qu'il ne faut pas faire

**Écrire de nouvelles histoires.** Les 50 de « copines » existent, sont
relues, traduites en trois langues et vérifiées par les six contrôles. En
écrire d'autres serait refaire un travail déjà fait, et retarder le seul
travail qui bloque : les 41 dessins.

## Les jeux

Les douze jeux ne dessinent rien en propre : ils rejouent les couvertures et
les cases des histoires (`Art.scene`, `Art.sticker`). Ils désignent leurs
histoires par univers, comme `{ u: 'peppa', s: 'plage', p: 6 }`. Les porter
revient à réécrire ces références vers « copines » — une édition de données,
pas de nouvelles images. Une liste de vignettes cite aussi `peppa` et
`bluey` nommément ; même chose.

## Ce qui reste à vérifier

- L'échelle des personnages contre les meubles des décors peints. L'essai
  `docs/essai-decors-peints.png` montre Peppa qui touche le plafond : les
  tailles ont été calées contre un fond sans repère.
- Le poids du cache hors connexion : 46 images à ~300 Ko font ~14 Mo.
- Le dépôt du second projet n'existe pas encore, et cette session n'a accès
  qu'à `hacquardvincent-oss/kid-story`.
