# La lumière rasante — ce qui a été mesuré

> Relevé de la tâche 9 du plan `2026-12-18-lumiere-rasante.md`, branche
> `feat/vitrine`. Les critères de §9 de la conception ne se déduisent pas du
> code : ils se mesurent. Voici les chiffres, et ce qui n'a pas pu l'être.

Mesuré le 18 décembre 2026 dans le navigateur intégré, sur la page servie par
`npm run dev` (Vite 7), thème `creme` — le seul servi.

---

## 1. Le poids

| | |
|---|---|
| Premier affichage | **334 Ko / 500 Ko** |
| `index.html` prérendu | 66,8 Ko brut, **8,75 Ko** compressé |
| Feuille de style | 29,9 Ko brut, 8,0 Ko compressé |
| Script | 38,4 Ko brut, 13,4 Ko compressé |
| Dépendances ajoutées | **aucune** — ni Three.js, ni GSAP, ni Lenis |

Le HTML a presque triplé en brut : la page porte quatre copies du SVG du globe
(la scène fixée et les trois bandes du téléphone). Quasi identiques, elles se
compressent à presque rien.

**Non compté par `scripts/check-budget.ts`** : la feuille Google Fonts, qui est
une URL absolue externe. Le script ne compte que les chemins `/…`. C'est une
limite connue du garde-fou, pas un oubli de cette tâche.

---

## 2. Les contrastes

Relevés dans le navigateur : couleur calculée de chaque rôle de texte, composée
sur son fond réel (toutes les couches opaques empilées), puis le rapport WCAG
2.1. Plancher 4,5:1, ou 3:1 pour le grand texte (≥ 24 px, ou ≥ 18,66 px gras).

| Rôle | px | Rapport | Plancher |
|---|---:|---:|---:|
| Destination (nom de pays) | 15,2 | **17,12** | 4,5 |
| `h1` | 36,8 | **16,71** | 3 |
| Prix | 17,9 | **16,71** | 4,5 |
| Rôle du dimanche | 16,0 | **16,71** | 4,5 |
| Promesse | 16,0 | **16,71** | 4,5 |
| Bouton fantôme | 14,4 | **15,46** | 4,5 |
| Sur-titre, devise, jeton, numéro | 10,6–12,8 | **8,07** | 4,5 |
| Nom de certification | 17,0 | **8,07** | 4,5 |
| Légende du tableau | 12,5 | **8,07** | 4,5 |
| Avertissement | 13,4 | **7,77** | 4,5 |
| Activité (jeton) | 13,8 | **7,77** | 4,5 |
| Formule | 12,8 | **7,77** | 4,5 |
| Texte courant | 16,8 | **7,58** | 4,5 |
| Note de certification | 14,7 | **7,58** | 4,5 |
| En-tête du tableau | 13,1 | **7,58** | 4,5 |
| Ancre du bandeau | 14,4 | **7,58** | 4,5 |
| Bouton principal | 14,1 | **7,58** | 4,5 |
| Ce que l'adhésion donne | 14,1 | **7,58** | 4,5 |
| Revenir en haut | 13,8 | **7,08** | 4,5 |
| `h2` — seconde ligne en or | 33,8 | **3,63** | 3 |

**24 rôles mesurés, aucun sous son plancher.** Le pire est 3,63:1 à 33,8 px,
pour un plancher de 3.

La seconde ligne des titres est peinte par un dégradé découpé dans les glyphes
(`background-clip: text`), donc sa couleur calculée est `transparent` : une
sonde naïve y lit un rapport de 1. La valeur ci-dessus est celle du **stop le
plus clair du dégradé** — `rgb(179,121,0)` — sur le fond de page
`rgb(255,252,245)`. Les deux autres stops donnent 5,44 et 8,07.

---

## 3. Le recouvrement texte-globe

Rectangles des **lignes** de texte (`Range.getClientRects()`, pas les boîtes des
blocs — un bloc fait toute la largeur même quand son texte tient en trois mots)
contre la sphère. Chaque position de défilement est vérifiée atteinte
(`Math.abs(scrollY − cible) ≤ 2`) : `scroll-behavior: smooth` fausse les sondes
synchrones, et c'est une erreur qui a déjà été commise sur ce projet.

| Largeur | Positions atteintes | Lignes mesurées | Sphère (x) | **Texte nu sur la sphère** |
|---:|---:|---:|---|---:|
| 768 px | 31 / 31 | 6 820 | 551 → 847 | **0** |
| 800 px | 31 / 31 | 6 758 | 581 → 876 | **0** |
| 900 px | 31 / 31 | 6 665 | 673 → 968 | **0** |
| 960 px | 31 / 31 | 6 541 | 728 → 1024 | **0** |
| 1024 px | 31 / 31 | 6 417 | 777 → 1072 | **0** |
| 1280 px | 31 / 31 | 6 634 | 905 → 1200 | **0** |
| 1440 px | 31 / 31 | 6 665 | 985 → 1280 | **0** |

**Comment la sphère est bornée.** Non pas d'après son rectangle à l'instant de
la mesure, mais d'après le **pire cas** : la boîte non transformée de
`.globe-place`, multipliée par l'échelle maximale que `globeState` peut
atteindre (1 + 0,16 = **1,16**), dont on garde les 75 % centraux — la sphère a
`r=150` dans un `viewBox` de 400. Aucun texte ne croise cette borne à aucune
position ; il ne peut donc en croiser aucune sphère réelle, quel que soit le
moment du défilement.

**Les lignes qui croisent et ne comptent pas.** Entre 7 et 17 lignes par largeur
croisent la sphère, toutes à l'intérieur d'une surface opaque. Vérifié que
chacune de ces surfaces peint bien **au-dessus** du globe : la scène est à
`z-index: 1`, et les abris sont `.wrap` (`position: relative; z-index: 2`), qui
contient les cartes, ou la bande `.destinations` (`z-index: 2`). Un fond de
section sans `z-index` passerait *sous* le globe et ne protégerait rien — c'est
arrivé sur ce projet, d'où la vérification.

**Un défaut trouvé et corrigé pendant cette mesure.** À 768 et 800 px, deux
lignes de la section d'appel à l'action — `Pas de test d'entrée…` et
`La première séance ne coûte rien…` — franchissaient la borne (de 17 px et
14 px à 768). Les boutons de cette section avaient `--globe-clear-mid`, les deux
paragraphes au-dessus ne l'avaient pas. Au-dessus de 960 px le texte est assez
court pour que ça ne se voie pas : c'est précisément ce qui le rendait fragile,
une phrase plus longue aurait suffi. Corrigé, et un test le tient.

### Un second défaut, trouvé après coup

Les arrivées (`data-arrive`) descendent chaque élément de 60 px avant de le
poser. Elles sont liées au **défilement**, pas au temps : à l'arrêt, elles ne se
terminent jamais. Un groupe qui finit à moins de 60 px du bloc suivant écrit
donc par-dessus lui aussi longtemps que le lecteur s'arrête pour lire.

Quatre paires étaient dans ce cas, toutes créées par ce travail — les quatre
blocs ajoutés suivent un groupe qui s'anime :

| Groupe | Bloc suivant | Réserve avant | Après |
|---|---|---:|---:|
| `.promises` | la note du test de niveau | 11 px | **64 px** |
| `.grid-6` (destinations) | l'avertissement | 20 px | **64 px** |
| `.roles` | les activités | 27 px | **64 px** |
| `.grid-4` (offres) | le tableau des certifications | 50 px | **64 px** |

Vu à l'écran : « Gérer ton stress quand c'est à toi de parler » écrivait
par-dessus « On commence par un test de niveau à 2 000 F CFA ». Corrigé par une
règle unique, `[data-arrive-group]:not(:last-child) { margin-bottom: 64px }`,
et la course est désormais une constante partagée entre `depth.ts` et la
feuille de style, qu'un test confronte.

**Méthode.** La première mesure donnait un cinquième cas (`.grid-6` à 49 px)
qui n'existait pas : les cartes portent `data-tilt`, dont la transformation
résiste au gel appliqué à `[data-arrive]`. La mesure part maintenant du
**conteneur** du groupe, qui ne porte aucune transformation et dont le bord bas
est exactement où les éléments se posent.

---

## 4. Le téléphone (375 × 812)

| | |
|---|---|
| Positions atteintes | **31 / 31** |
| Débordement horizontal | **0 px** |
| Texte par-dessus un globe | **0** |
| Éléments collants à l'écran | **1** — la barre basse seule, jamais le bandeau |
| Bandes visibles | **3 / 3** |

Chaque bande joue bien son acte, mesuré à l'entrée, au centre, en haut et à la
sortie de l'écran :

| Bande | `--wire` | `--texture` | `--arcs` | `--bubble` |
|---|---|---|---|---|
| Acte 1 — le fil de fer | 1 → 0,11 | 0 → 0,81 | 0 | 0 |
| Acte 2 — les arcs | 0,24 → 0 | 0,71 → 1 | 0,04 → **0,93** | 0 |
| Acte 3 — la bulle | 0 | 1 | 1 | 0,04 → **0,93** |

Cibles tactiles : barre basse 46 px, liste des sections 44 px, retour en haut
44 px. Plancher 44.

---

## 5. Le clavier et la navigation

| | |
|---|---|
| Premier élément focalisable | **`.skip`** — le lien d'évitement, avant le bandeau |
| Focus visible | `:focus-visible { outline: 3px solid var(--gold-deep); outline-offset: 3px }`, global |
| Ancres de la page | **13 / 13** mènent à un `id` qui existe |
| Dépliant de la barre basse | `aria-expanded` passe à `true`, 4 ancres, **Échap referme** |
| Bandeau | masqué sur l'accueil, visible ensuite — 4 positions vérifiées |
| Erreurs console | **aucune** |

---

## 6. Le mouvement, et son repli

La source de lumière descend bien pendant le défilement, mesurée à 1280 px :

| Position | `--sun-x` | `--sun-y` | `--sun-len` |
|---|---:|---:|---:|
| Haut de page | 0,82 | 0,08 | 1,00 |
| Après l'accueil | 0,8169 | 0,1007 | 1,054 |
| Milieu | 0,78 | 0,3501 | 1,70 |
| Bas de page | 0,74 | 0,62 | **2,40** |

L'ombre s'allonge d'un facteur 2,4 du haut au bas de la page.

**Arrivées.** 45 éléments portent `data-arrive`. Tous atteignent l'opacité 1 :
**0 élément reste invisible ou partiel** une fois son groupe lu.

**Ce qui n'a PAS été mesuré dans le navigateur.** `prefers-reduced-motion:
reduce` ne peut pas être émulé par les outils de ce panneau. Vérifié
autrement, et c'est une vérification plus faible :

- les valeurs de repli de `:root` valent bien `.82 / .08 / 1`, c'est-à-dire
  exactement `sunAt(0)` — relevé dans le navigateur après retrait des
  propriétés écrites par le script ;
- `mountMotion` sort avant d'écrire quoi que ce soit sous mouvement réduit
  (lecture du code), et un test unitaire garde que les replis de `:root` sont
  égaux à `sunAt(0)`.

Autrement dit : la conséquence est vérifiée, la condition ne l'est pas.

---

## 7. Ce qui reste hors de portée de cette mesure

- **Un vrai téléphone Android.** Tout ce qui précède est une émulation de
  375 × 812 dans un navigateur de bureau. Le navigateur interne de WhatsApp,
  par lequel le public du club ouvrira la page, n'a jamais été essayé.
- **`prefers-reduced-motion`**, voir §6.
- **Les quatre thèmes non servis** (`ivoire`, `ciel`, `sable`, `nuit`) : la
  conception §7.7 les laisse volontairement non accordés à la lumière. Seul
  `creme` est mesuré ici.
- **La police Google Fonts**, hors du garde-fou de poids (§1).
