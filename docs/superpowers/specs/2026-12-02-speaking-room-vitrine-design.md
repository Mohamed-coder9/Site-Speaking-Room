# Speaking Room — site vitrine

**Date :** 2026-12-02
**État :** validé par le client le 2026-12-03

---

## 1. Intention

Speaking Room est un club d'apprentissage de l'anglais. Le site a **un seul but : transformer un visiteur en membre.**

Trois portes, toutes ouvertes à tout le monde, sans public privilégié — étudiant, adulte qui travaille, grand débutant ou déjà à l'aise :

1. **s'inscrire**
2. **contacter le club**
3. **passer au local**

Le club n'est pas qu'une salle de conversation. C'est une porte de sortie : l'anglais est le moyen, la destination est une certification puis une bourse d'études à l'étranger. Le site doit raconter ce chemin :

> **on parle → on se certifie → on part**

Deux sentiments à produire en même temps, et c'est toute la difficulté :

- **personne ne sera jugé ici** (sinon le débutant ne pousse pas la porte) ;
- **ça mène quelque part de sérieux** (sinon la promesse de bourse n'est pas crédible).

## 2. Objectifs

- Le visiteur comprend en moins de dix secondes ce qu'est le club et ce qu'il peut en obtenir.
- Les trois actions sont atteignables à tout moment, sur ordinateur comme sur téléphone.
- Le site est mémorable : on doit avoir envie d'en parler à quelqu'un. Un site vitrine ordinaire ne suffit pas.
- Il tient sur un téléphone de milieu de gamme en données mobiles.

## 3. Non-objectifs

- Pas d'inscription en ligne avec compte, espace membre, paiement ou suivi de progression. C'est une vitrine.
- Pas de blog, pas de catalogue de cours, pas de calendrier de séances.
- Pas de multilingue au lancement.
- **Les tarifs ne sont pas affichés** (décision du client, 2026-12-02). Le site présente l'offre ; le prix se discute au contact.

## 4. Anti-objectifs

Ce qui ferait échouer le projet même s'il fonctionne techniquement :

- **Que le site ait l'air d'un modèle.** Le client a explicitement écarté les sites vitrines classiques et les esthétiques plates et illustrées (références type Duolingo rejetées le 2026-12-02).
- **Qu'un grand débutant se sente intimidé** et n'ose pas entrer.
- **Que ça rame ou que ça chauffe sur un téléphone Android de milieu de gamme.** Un effet magnifique qui saccade est pire qu'une page sobre.
- Que le visiteur perde le contrôle du défilement ou ne sache plus où il en est.

## 5. Contraintes

| Contrainte | Détail |
|---|---|
| Public | Tout le monde, tous niveaux, pas de segmentation |
| Langue | Français, avec des touches d'anglais assumées dans les titres et accroches |
| Identité | Imposée par le logo : bleu nuit + or, lettres en relief, brillant |
| Logos | `assets/logos/speaking-room.png` et `balys-group.png` (fonds détourés, transparents) |
| Réseau | Visiteurs majoritairement en données mobiles — le poids est un sujet de premier ordre |
| Appareils | Android milieu de gamme fréquent ; pas de GPU puissant garanti |
| Pas de vidéo filmée | Le client ne filmera pas le local, qu'il ne juge pas assez photogénique |
| Outils absents | Ni Blender, ni ffmpeg, ni générateur d'images/vidéo. Node 24 et Python 3.14 présents |

## 6. Approches envisagées

Le cœur du site est une scène : **le visiteur entre dans la Speaking Room en scrollant.** Trois façons de la fabriquer ont été étudiées.

### A. Séquence d'images pré-rendues sur canvas

La technique d'Apple : 120 à 350 images fixes dessinées une par une dans un `canvas`, pilotées par la position du scroll.

- **Pour :** lumière riche (rendu hors ligne, ray tracing), rendu identique partout, pas de GPU 3D requis à l'exécution.
- **Contre :** plusieurs méga-octets à télécharger — rédhibitoire pour le public visé ; risque mémoire réel (décoder 150 images pleine résolution peut dépasser 1 Go et faire planter l'onglet sur mobile) ; **surtout, impossible à produire ici** : aucun moteur de rendu installé, et le contenu serait figé (changer un mot dans la salle imposerait de tout refabriquer).

### B. Vidéo générée par IA, défilée au scroll

- **Pour :** photoréalisme.
- **Contre :** non productible dans cette session ; impossible d'y intégrer les vrais textes du club ; incohérence visuelle d'une scène à l'autre ; et faire avancer une vidéo avec `currentTime` au scroll est précisément ce qui provoque les saccades, particulièrement sur iOS.

### C. Scène 3D temps réel en WebGL — **retenue**

Le navigateur construit la salle à la volée : géométrie, lumière, matière. Le scroll pilote l'avancée dans la pièce.

- **Pour :** rien à télécharger hormis le code (quelques centaines de kilo-octets contre plusieurs méga-octets) ; contenu modifiable en éditant une ligne ; le défilement reste réversible et s'arrête exactement où l'on veut ; les panneaux d'avantages sont de vrais objets de la scène ; c'est la technique qu'emploient réellement les sites primés que le client a en tête.
- **Contre :** le rendu ne sera pas photoréaliste. Ce sera une salle *dessinée* : lumière douce, matière, profondeur — élégante plutôt que photographique. Et il faut un repli pour les appareils faibles.

**Choix du client, 2026-12-02 : approche C.**

## 7. Ce qui est décidé

### 7.1 La scène

Le visiteur **entre dans une salle d'apprentissage** en scrollant. Déroulé :

1. **Devant la porte** — le logo, la promesse, un appel à l'action. La salle se devine derrière.
2. **On avance dans la pièce.** La caméra entre. Mouvement unique, court, **entièrement commandé par le pouce ou la molette du visiteur** — il avance à son rythme, il peut revenir en arrière. Ce n'est pas une promenade subie.
3. **Les avantages du club sont dans la salle**, sur des panneaux qui s'éclairent au passage : ce qu'on y fait, les formations, les certifications, les bourses.
4. **Au fond, des chaises.** Et une seule, éclairée, de face : **celle qui attend le visiteur.** C'est le point d'arrivée du scroll et le moment de l'appel à l'action final.

> Le client a d'abord écarté les mouvements de caméra (2026-11-30), puis demandé explicitement cette entrée dans la salle (2026-12-02). La différence retenue : **un seul mouvement court que le visiteur commande**, et non une visite guidée imposée.

### 7.2 Les effets

- **Effets au curseur** : curseur personnalisé, boutons qui s'aimantent à l'approche, lumière qui suit le pointeur dans la scène.
- **Scroll réactif** : le défilement pilote l'animation, dans les deux sens.
- **Relief 3D hors de la scène** : cartes avec épaisseur et inclinaison au survol, blocs qui arrivent depuis la profondeur. Pas de parallaxe gratuite.

### 7.3 Identité visuelle

Bleu nuit et or, tirés du logo. Matière, lumière, profondeur. Registre premium et réaliste — **explicitement pas** l'esthétique plate et illustrée écartée par le client.

### 7.4 Contenu de l'offre

- **Formations** — Speaking Room Formation, Baly's Group
- **Certifications** — TOEFL, EFSET
- **Bourses d'études** — Chine, Indonésie, Russie, France, Angleterre, Allemagne

Sans tarifs affichés.

### 7.5 Technique

| Choix | Décision | Raison |
|---|---|---|
| Rendu 3D | **Three.js** | Standard de fait du WebGL, écosystème mature |
| Défilement | **Lenis** (MIT) | Défilement lissé sans détourner le contrôle ; licence sans ambiguïté |
| Build | **Vite + TypeScript** | Nécessaire pour empaqueter Three.js ; TypeScript pour tenir une scène 3D dans la durée |
| Hébergement | Statique (Netlify, Vercel ou équivalent) | Aucun serveur à maintenir |
| Contact | **Lien WhatsApp pré-rempli**, numéro en valeur de configuration unique | Pas de service de formulaire, pas de stockage, pas de mentions de données à gérer ; et c'est le canal réel de ce public |
| Contenu | Un fichier de contenu unique (`content.ts`) | Les panneaux de la salle sont disposés **à partir des données**, jamais à la main : ajouter un pays ne doit pas obliger à refaire la géométrie |
| Rendu du repli | **Playwright en tête libre, au moment du build** | Seule façon de produire l'image fixe depuis la scène sans Blender ; vérifié disponible (playwright 1.65) |

> Ces choix techniques sont les miens, pas des décisions du client.
> Vérifié le 2026-12-03 : le registre npm est joignable depuis cette machine (three 0.187.0, playwright 1.65.2). L'absence d'outils citée en §5 concerne les logiciels de création, pas l'installation de paquets.

### 7.6 Performance et repli

Règle : **la beauté ne passe jamais avant la fluidité.**

- Détection des appareils faibles et de `prefers-reduced-motion`.
- **Repli** : une image fixe de la salle, rendue en haute qualité depuis la scène elle-même, avec un défilement classique et les mêmes contenus. Personne ne voit une page cassée.
- **Budget précisé :** moins de 500 Ko pour le premier affichage *y compris le repli* — coquille, textes, image de la salle, logo ré-encodé. La 3D (Three.js + Lenis, de l'ordre de 150 à 200 Ko compressés) n'est chargée **qu'après** la décision d'aptitude, et n'entre donc pas dans ce budget. Le logo actuel pèse 336 Ko à lui seul : il sera ré-encodé.
- 60 images par seconde sur un Android de milieu de gamme en mode complet, ou bascule automatique vers le repli.
- À tester sur un vrai téléphone, pas seulement en émulation.

### 7.7 Frontière entre la scène et la page — *mon arbitrage*

Le document pouvait se lire de deux façons : la salle est-elle toute la page, ou seulement son ouverture ? Je tranche ainsi :

**La salle couvre le trajet, pas le site entier.** Elle occupe un segment épinglé en haut de la page : devant la porte → on avance → les panneaux d'avantages → la chaise qui attend. Ce segment se termine, et la page continue en HTML classique : témoignages, informations pratiques, pied de page.

Raisons : c'est fidèle au « mouvement unique, court » décidé en §7.1 ; le repli reste une seule image au lieu d'une page entière à redessiner ; les textes des panneaux existent aussi en HTML, donc lisibles par les moteurs de recherche et les lecteurs d'écran ; et §7.2 prévoit déjà du relief « hors de la scène ».

### 7.8 Autres arbitrages pris après relecture

| Sujet | Décision | Raison |
|---|---|---|
| Ordre de construction | **Le repli d'abord**, la salle ensuite | Si une part importante du trafic arrive par les navigateurs intégrés de Facebook ou WhatsApp, où le WebGL est capricieux, le repli est l'expérience principale et non un cas limite. Il doit donc être beau en lui-même. |
| Point de validation | **Une image fixe de la salle, validée avant toute chorégraphie** | Le client a approuvé une *technique*, pas encore une esthétique. C'est l'assurance la moins chère contre un rejet tardif. |
| Panneaux | Disposés à partir du fichier de contenu | Voir §7.5 |
| Polices et HDRI | Uniquement des ressources libres (SIL OFL, CC0, MIT), consignées dans le dépôt | L'or sans carte d'environnement rend comme du plastique jaune ; il faut une petite HDRI |
| Mesure d'audience | **Aucune au lancement, donc aucun bandeau de consentement** | Un bandeau par-dessus le moment d'entrée abîmerait précisément ce que le site cherche à produire |
| Accessibilité | Les trois portes atteignables au clavier ; curseur personnalisé et boutons aimantés conditionnés à la présence d'une souris ; contraste vérifié pour l'or | Plancher non négociable |
| Tarifs | Les composants d'offre gardent un emplacement de prix inutilisé | Pour qu'un retour des tarifs soit une ligne à remplir, pas une refonte |

## 8. Structure de la page (proposition à valider)

L'architecture de contenu ci-dessous est **ma proposition**, pas une décision du client. Elle reprend ce qui a été validé sur le fond mais n'a pas encore été approuvée visuellement.

1. Entrée dans la salle (scène 3D) — logo, promesse, appel à l'action
2. Les trois étapes : on parle → on se certifie → on part
3. Formations et certifications
4. Bourses et destinations
5. Témoignages de membres
6. La chaise qui attend — appel à l'action final, adresse, contact
7. Pied de page, mention du partenaire Baly's Group

Sur téléphone : barre d'action fixée en bas de l'écran.

## 9. Laissé au constructeur

- Le détail de la géométrie, des matériaux et de l'éclairage de la salle.
- Le choix des polices, dans le registre imposé par le logo.
- Le découpage des composants et l'organisation des fichiers.
- La courbe d'accélération du scroll et le calage précis des étapes.
- Les textes exacts (propositions à faire valider).

## 10. Questions ouvertes

Classées par ce qu'elles coûtent si on se trompe. Seul le client peut y répondre.

1. ~~Deux ou trois liens de sites de référence.~~ **Réglé le 2026-12-03 : le client n'en a aucun sous la main.** Le risque esthétique subsiste donc entier — il reste couvert par le point de validation de §7.8 : une image fixe de la salle, montrée et validée avant toute chorégraphie. Tant qu'elle n'est pas validée, on ne construit pas le scroll.
2. **Le numéro WhatsApp**, et l'adresse du local avec les horaires. Sans eux, aucune des trois portes n'existe, et la chaise finale ne mène nulle part.
3. **Témoignages et chiffres réels.** Si aucun n'existe, la section saute et la crédibilité passe par autre chose (organismes de certification, destinations). Cela change le nombre de panneaux dans la salle : à décider avant de disposer la pièce, pas après.
4. **Le logo en vectoriel** (.ai, .svg, .eps ou .psd). Avec un fichier vectoriel, le logo devient un vrai objet en relief au-dessus de la porte. À partir d'une image de 818 pixels, je ne peux qu'imiter le relief — et c'est le tout premier regard du visiteur.
5. **Par où arrivent les visiteurs** : WhatsApp, Facebook, Instagram, QR code, recherche Google ? S'ils arrivent par les navigateurs intégrés des réseaux sociaux, le WebGL y est capricieux et le repli devient l'expérience principale.
6. **Une date de lancement**, s'il y en a une.
7. ~~Baly's Group : partenaire ou programme du club ?~~ **Réglé le 2026-12-03 : partenaire extérieur.** Présenté comme tel, logo dans le pied de page. Reste à confirmer avec eux l'autorisation d'afficher leur marque.
8. Nom de domaine et hébergement.
9. Confirmation que « f » = FCFA (sans effet tant que les tarifs ne sont pas affichés).

---

## Révision du 2026-12-03 — la salle en 3D est abandonnée

Le client a vu la salle construite au titre du §7.8 et l'a refusée : rendu
« comme Minecraft », et surtout erreur de cadrage de ma part. Trois références
fournies (Peachweb sur Awwwards, une page SaaS sur Dribbble, une illustration
isométrique) et ses mots règlent la question :

> « pas que le site soit 100 % 3D comme si on est dans un jeu 3D, mais que les
> défilements ainsi que le scrolling provoquent un effet de 3D ».

**Ce qui remplace les §7.1, §7.2, §7.5 (Three.js) et §7.7 :**

- Le site est un site normal. Le relief est un **effet**, produit par le scroll
  et le curseur : plans à vitesses différentes, blocs qui arrivent du fond,
  perspective réelle en CSS. Aucune scène, aucun monde, aucun moteur 3D.
- Vocabulaire visuel : **verre fumé** (bordures lumineuses, reflet oblique,
  flou d'arrière-plan) et **l'arc du logo** repris à l'échelle de la page.
- Three.js est retiré des dépendances. Le repli n'est plus une page de secours :
  il n'y a plus qu'une seule page, et `detectCapability` ne décide plus que du
  coût des effets (le flou d'arrière-plan).
- La profondeur vit dans `src/dom/depth.ts` (quatre fonctions pures, éprouvées)
  et `src/dom/motion.ts` (qui les applique, sans décider de rien).

Les §3 (pas de tarif), §7.3 (identité), §7.4 (offre) et les créneaux vides du
contact restent valables sans changement.

## Révision du 2026-12-08 — fond clair, or en composant

Le client a vu la version sur fond bleu nuit (2026-12-04) et l'a refusée : le
fond paraissait noir. Il a demandé des fonds clairs tenant du logo, a choisi
« sable » (crème ambrée), puis a jugé le 2026-12-08 que cette version tout en
jaune était « trop vilaine à regarder » et a demandé **un fond blanc crémeux
avec les composants jaunes**. C'est la version servie.

Ce que cela change dans le §5 et le §7.3 :

- La palette reste **bleu nuit + or**, mais leur rôle s'inverse. L'or n'est
  plus un accent sur un fond sombre : c'est la matière des composants (feuilles
  du héros, cartes, pastilles, boutons, bandeau). Le bleu nuit devient la
  couleur du texte. Aucune troisième couleur dominante n'est introduite.
- **Sur fond clair, l'or vif ne sert jamais de couleur de texte** (règle déjà
  posée au §7.8). Les titres en dégradé doré descendent d'un cran dans la même
  gamme (`--gold-deep` → `--gold-text`), ce qui les tient entre 5,4:1 et 8,1:1.
- Les thèmes restent une couche de jetons : `ivoire`, `ciel`, `sable`, `crème`
  (servi) et `nuit` (la version d'origine) coexistent, un seul attribut sur
  `<html>` les sépare. Revenir en arrière ne coûte rien.

Et dans le §8 (ordre des sections) : **les bourses passent après le club et les
témoignages**. Le client a précisé qu'elles sont une possibilité ouverte par
des partenaires, pas la promesse du club ; le TOEFL et l'EFSET sont présentés
comme des certifications que le club aide à obtenir.

## Révision du 2026-12-11 — le site officiel du club, et les tarifs

Le client a donné l'adresse de son site en service, **thespeakingroom.site**,
et a demandé qu'on en reprenne les informations. Il devient la source des
faits que la vitrine ne pouvait pas inventer :

- **Coordonnées** : WhatsApp `+223 94 19 93 60`, local à l'**EUTG, ACI 2000,
  non loin de Bougie Ba**, séances **chaque dimanche de 14 h à 17 h**. Ces
  champs étaient vides : les trois portes du site n'existaient pas, et la page
  n'avait aucun appel à l'action. Le §10 (sections masquées tant que la donnée
  manque) reste en place, mais il ne masque plus rien.
- **Les personnes citées** viennent de la page Membres du site officiel. Une
  seule des trois lignes est une phrase prononcée par la personne (Moussa
  Koita, président) ; les deux autres sont les **citations des distinctions**
  remises par le club. La section s'intitule donc « Ceux qui prennent la
  parole » et non « Ce qu'en disent les membres » : on ne fait dire à personne
  ce qu'il n'a pas dit.

**Le §3 est renversé : les tarifs sont affichés.** Le site officiel les publie
déjà ; les cacher sur la vitrine ajoutait une friction sans rien protéger. Le
client a tranché en ce sens le 11 décembre 2026.

- Adhésion au club : **25 000 F CFA / mois**, payés à chaque fin de mois.
- EFSET : **35 000 F CFA**.
- Test de niveau : **2 000 F CFA**. Ce n'est pas une offre mais un passage
  avant l'adhésion ; il vit dans `SITE.levelTest`, pas dans `SITE.offers`.
- Une offre dont le club ne publie pas le tarif garde `price: null` et
  **n'affiche rien** : pas de « sur demande » inventé, pas de prix vide.

**Ce qui reste, sur confirmation du client :** le partenariat **Baly's Group**,
les **six destinations** de bourses et la préparation au **TOEFL** ne figurent
pas sur le site officiel, mais le client confirme qu'ils sont réels. Ils
restent dans la vitrine, et la formulation prudente du §8 ne change pas : les
bourses sont une possibilité ouverte par des partenaires, jamais une promesse.

## Révision du 2026-12-12 — le globe qui traverse la page

Le client a demandé une animation continue au défilement, sur le modèle des
pages où un objet central se transforme d'une section à l'autre, et a choisi
le concept « le globe qui évolue » : fil de fer immobile, puis continents et
arcs entre capitales anglophones, puis bulle de dialogue. Il a aussi tranché
que **le globe remplace la pile de verre** du héros ; les trois feuilles et
l'arc doré sont retirés, ainsi que tout leur CSS.

**Ni Three.js ni GSAP.** Le brut du client les recommandait. Mais une sphère
*dessinée* en SVG, pilotée par les mathématiques de `src/dom/depth.ts` qui
servent déjà au reste du site, donne la même transformation continue sans une
seule dépendance ajoutée (196 Ko sur 500 au premier affichage). Et c'est la
règle d'origine du projet : le défilement *produit* le relief, le site n'*est*
pas en trois dimensions. Une salle Three.js avait déjà été refusée pour cette
raison précise.

L'état du globe vit dans `src/dom/globe.ts`, pur et éprouvé comme `depth.ts` :
il répond à « à cette avancée, à quoi ressemble le globe ? ». `motion.ts`
écrit six propriétés personnalisées par image, le CSS fait le reste.

### Pourquoi le globe s'arrête aux grands écrans

Le site garantit 4,5:1 au texte courant. Mesuré dans le navigateur, un globe
visible derrière un paragraphe fait tomber ce texte à **3,60:1** sur le thème
le plus serré (ivoire, qui ne part qu'à 5,19:1). Il faudrait descendre à 0,08
d'opacité — c'est-à-dire à rien — pour tenir le plancher.

- **Au-dessus de 940 px** : le globe est poussé à droite jusqu'à dégager la
  colonne de texte. Vérifié à 1280, 1100 et 960 px : **aucun mot** ne croise la
  sphère, à aucune hauteur de défilement. C'est l'écart qui protège, pas un voile.
- **Sous 940 px** : la colonne prend toute la largeur, l'éviter est impossible,
  le globe n'est pas rendu. Mieux vaut pas de globe qu'un texte illisible.
  `tests/globe-contraste.test.ts` fige cette décision et ses chiffres.

Reste ouvert : donner au téléphone sa propre version du globe — une bande qui
lui appartienne, où aucun texte ne passe devant. Cela demande de retoucher la
mise en page mobile, qui n'est pas dans cette révision.

### Deux effets de bord assumés

Les cartes de verre reçoivent un fond opaque (`--glass-under`) : sans lui,
l'océan bleu nuit les traversait et le texte tombait à 3,89:1. Leur aspect sur
la page ne change pas d'un pixel — le fond rendu est celui qu'elles avaient
déjà. Le `backdrop-filter` est retiré en conséquence : il ne pouvait plus rien
rendre, et ne rendait déjà rien sur un fond plat. Seize flous par image pour un
résultat invisible étaient la dépense la plus inutile de la page.

## Révision du 2026-12-12 — du relief, une hiérarchie, et de vraies photos

Une relecture extérieure de la page a conclu : « propre mais plat ». Trois
reproches, tous justes — l'objet central trop schématique, des cartes toutes
pareilles, des transitions sans continuité physique. Elle recommandait GSAP
ScrollTrigger, Lenis et un globe Three.js. **Rien de tout cela n'a été ajouté**,
et c'est une décision, pas une omission :

- Le manque de relief venait du dessin, pas de la technologie. Un dégradé
  radial, un reflet, un bord qui s'allume, un halo, une ombre portée décalée
  et du grain suffisent à poser une sphère dans l'espace. Tout est en SVG.
- Three.js donnerait un globe *réel*. C'est précisément l'approche écartée au
  début du projet : le client l'avait trouvée « Minecraft ». Elle coûterait
  aussi 150 Ko à un public qui ouvre la page en données mobiles à Bamako.
- Lenis remplace le défilement natif par un défilement simulé en JavaScript.
  Ce qu'on en voulait — l'inertie — s'obtient en faisant glisser *l'objet*
  vers sa cible plutôt qu'en détournant le défilement de la page. La barre,
  le clavier et les ancres restent ceux du navigateur.

Le client a tranché en ce sens avant le début du travail.

### Ce qui a changé

**La matière du globe.** `.globe-terre` regroupe tout ce qui a de la masse, et
porte seul l'opacité qui monte avec `--texture` : le grain garde ainsi une
opacité fixe, son filtre est calculé une fois puis recomposé. Aucun filtre
n'est posé sur ce qui bouge. Les continents, qui n'étaient que six taches
rondes, sont redessinés avec des côtes découpées, doublés d'une copie sombre
décalée qui leur donne l'épaisseur, et bordés d'un trait de côte.

**L'inertie.** `approche(courant, cible, facteur)` dans `globe.ts`. Le rabattage
sur la cible sous 0,0005 n'est pas une coquetterie : sans lui, l'écart se
divise sans jamais s'annuler et la boucle d'animation ne se rendort plus.

**Le morphing.** La sphère et la bulle sont le même tracé. `bulleGeom(t)`
interpole un rectangle arrondi dont le rayon vaut d'abord la moitié du côté —
donc un cercle exactement superposé au globe — et qui se resserre en poussant
sa queue. Les trois abscisses de la queue se rejoignent au centre quand la
forme est ronde : sinon elles dessineraient un éperon hors du disque, là où
le bord bas se réduit à un point. La sphère s'efface plus vite que la bulle
n'arrive, si bien qu'il reste un instant un simple disque d'or.

**La hiérarchie des cartes.** Les étapes sont une suite : carte à plat, chiffre
sorti du coin, c'est lui qui porte la structure. Les formations se choisissent :
ce sont les seules qui flottent, et seules celles qui annoncent un prix
prennent le liseré doré. Les témoignages ne sont pas des produits : plus de
carte du tout, trois voix sur un filet doré.

**Les photos.** Deux, prises sur thespeakingroom.site, 87 Ko à elles deux en
WebP. La salle à ACI 2000 sous « Le local ». La remise d'une distinction
encadrée auprès des citations — deux des trois sont justement celles d'une
distinction. Les huit autres images du site n'ont pas été reprises : quatre
sont des affiches promotionnelles (couronnes, confettis, fond noir et bleu)
qui jurent avec la page, deux sont des programmes de séance illisibles à
cette taille, deux font doublon.

### Deux corrections de plan trouvées à la mesure

La bande blanche des bourses n'avait pas de `z-index` : un fond de section
sans contexte d'empilement se peint **sous** un élément fixé au plan 1. Le
globe venait donc s'installer entre les pastilles de pays. La bande passe au
plan 2 et il la traverse par-derrière.

La légende de la photo tombait dans la colonne du globe, à nu. Elle est montée
sur un passe-partout opaque — un carton, comme autour d'un tirage encadré.

### Ce qui a été mesuré

- Aucun texte ne se lit par-dessus le globe, à 960, 1100, 1280 et 1440 px,
  sur 31 positions de défilement chacune. Le disque pris en compte va
  jusqu'au halo (rayon 196 du viewBox 400), pas jusqu'à la sphère.
- Douze rôles de texte mesurés dans le navigateur, du plus serré au plus
  large : 7,58:1 au minimum pour du texte courant, plancher 4,5:1.
- Téléphone (375 px) : aucun débordement horizontal, six images chargées,
  huit portes, globe toujours masqué sous 940 px.
- Premier affichage : 299 Ko sur un plafond de 500.

Une sonde de mesure a produit deux faux positifs avant d'être corrigée : elle
exigeait une couleur de fond opaque et ignorait les éléments qui ne masquent
qu'avec une image de fond — la bande défilante, notamment. Le même piège
qu'à la révision précédente ; il est noté ici pour la suivante.

### Reste ouvert

- Le téléphone n'a toujours pas de globe, pour la raison mesurée à la
  révision précédente. Cela demande une mise en page mobile à part.
- Le sur-titre en capitales espacées et la ligne « A · B · C » du héros sont
  deux tics d'époque. Ils sont cohérents sur toute la page et le client ne les
  a jamais remis en cause : on n'y touche pas sans lui demander.

## Révision du 2026-12-12 (seconde) — des visages, pas des groupes

**La demande.** « Il faut laisser les photos en groupe. Il faut prendre
seulement les photos qui sont personnelles, avec leur nom et mots,
présentation des membres permanents, quoi. Pas des photos de groupe. Comme
voilà, ceux qui sont là, responsables, tel responsable, etc. »

Autrement dit : la section des voix devient une présentation des membres, et
aucune photo de groupe ne reste sur la page.

### Où étaient les portraits

Le site du club a dix images, toutes inspectées à la révision précédente, et
aucune n'était un portrait utilisable en dehors de celle du membre du mois.
Ce qui avait été manqué : la page Membres porte **six vidéos**, et chaque
vidéo a une affiche (`poster-video-2` à `poster-video-6`, plus
`poster-groupe`). Ces affiches sont des portraits individuels, nommés, pris
dans le même décor, le même cadrage, la même lumière. C'est exactement ce que
la demande réclame, et c'était là depuis le début. Une liste d'images n'est
pas une liste de ce qu'une page contient : `<video poster>` n'apparaît pas
dans `document.images`.

Chaque affiche porte l'habillage du club incrusté en haut (bandeau rouge et
blanc, nom en italique). Les portraits sont donc recadrés à partir de y=105,
sous l'habillage et au-dessus de toutes les têtes, au format 4/5, puis réduits
à 420×525 en WebP de qualité 72 : **51 Ko pour cinq portraits**, contre 87 Ko
pour les deux photos de groupe qu'ils remplacent.

### Qui est sur la page, et qui n'y est pas

- **Moussa Koita**, président du club et modérateur des séances, avec ses
  mots. C'est le seul membre dont le club publie un rôle, et le seul dont il
  publie une phrase qui soit de lui.
- **Mr Diaby, Mohamed, Mariam, Mr Bakaye** : visage et nom. Le club ne publie
  ni leur rôle ni leurs mots écrits — leurs prises de parole sont des vidéos.
- **Barou** est laissé de côté. Sa seule image est l'affiche de sa vidéo, et
  l'image d'ouverture le saisit les yeux baissés sur ses notes. Publier cela
  sur la vitrine d'un club n'est pas un service à lui rendre. Une autre photo
  et il revient : c'est une ligne de données.
- **Lassina Koné et Mohamed Dramé** sortent de la page. Ils n'ont aucun
  portrait — seulement des affiches promotionnelles composées, écartées à la
  révision précédente. Et ce qui leur tenait lieu de mots était la citation de
  leur distinction, c'est-à-dire les mots du club à leur sujet, pas les leurs.

**La règle, et le test qui la tient.** Un rôle ne s'invente pas. Le type
`Member` porte `role` et `words` comme des chaînes qui peuvent être vides, la
carte n'affiche alors ni l'un ni l'autre, et trois tests pincent le fait :
exactement un membre a un rôle, exactement un a des mots, et c'est le même.
Le jour où le club publie ses autres responsables, les tests tombent et
disent où écrire.

### Les deux photos de groupe retirées

`distinction.webp` (trois membres tenant une distinction encadrée) et
`local.webp` (le club entier posant dans la salle). La seconde est la photo de
groupe par excellence, et c'était la seule image que le club ait de son local.
**La section « Le local » est donc redevenue du texte seul** — c'est une perte
réelle, assumée sur instruction. Elle a aussi un effet heureux : la bulle de
dialogue, troisième acte du globe, occupe désormais seule la droite de ce
dernier écran.

### Ce que la grille fait

Cinq cartes, toutes montées sur un passe-partout opaque. Ce n'est pas un
ornement : les portraits traversent la colonne où passe le globe, et un nom
posé à nu par-dessus l'océan tombe sous le plancher de contraste. Le carton le
porte, comme pour la légende de la révision précédente.

La carte du responsable s'étend sur deux colonnes, portrait à gauche et mots à
droite ; les autres portent un visage et un nom. La hiérarchie vient de ce
qu'il y a à lire, pas d'une ombre plus forte. Deux colonnes sous 760 px, trois
au-delà, et la carte du responsable passe pleine largeur sur téléphone.

La grille étire la carte du responsable à la hauteur de sa voisine, plus
haute. Sans correction, son portrait gardait son 4/5 et laissait 190 px de
vide sous lui ; `height: 100%` avec `aspect-ratio: auto` le fait remplir.

### Le piège de mesure, troisième du projet

L'audit « aucun texte par-dessus le globe » a d'abord rendu **zéro
chevauchement à cinq largeurs** — un résultat entièrement faux.

`html` porte `scroll-behavior: smooth`. `window.scrollTo(0, y)` n'est donc pas
un saut mais une animation : dans une boucle synchrone, `scrollY` ne bouge
jamais, et les trente-et-une positions mesuraient trente-et-une fois le haut
de la page. Un audit qui ne défile pas ne trouve rien, et ne trouver rien
ressemble beaucoup à aller bien.

Deux corrections, les deux nécessaires :

1. `window.scrollTo({ top: y, behavior: 'instant' })`, **et** un contrôle que
   la position a été atteinte (`|scrollY − y| ≤ 2`) avant de compter la
   mesure. Le compte des positions atteintes est rendu avec le résultat :
   « 31/31 » fait partie de la preuve, pas « 0 chevauchement » tout seul.
2. Le rayon du disque ne se lit plus sur la boîte du `<svg>`. Ce zoom-là est
   écrit par la boucle rAF, donc dépend de ce que la dernière image a laissé —
   et quand la boucle est ralentie (panneau masqué, ~1,6 image/s), il est
   périmé. Le rayon se calcule maintenant sur la boîte **non transformée** de
   `.globe-holder`, gonflée du zoom maximal (1,16). Entre les deux lectures il
   y avait 193 contre 208 px, et c'est ce 208 — le zoom compté deux fois — qui
   avait produit un faux chevauchement sur le paragraphe de l'appel.

Même leçon qu'aux deux fois précédentes : un sondage qui conclut « rien » doit
d'abord prouver qu'il a regardé.

### Mesuré

- `npx vitest run` : **97 tests, 10 fichiers, tout vert.** Les sept nouveaux
  ont été vus rouges d'abord, chacun pour la bonne raison.
- `npx tsc --noEmit` : propre.
- `npm run build` : **261 Ko / 500** au premier affichage (299 avant).
- Texte par-dessus le globe : **0 chevauchement**, pénétration maximale 0 px,
  à 1440, 1280, 1100, 1024, 960 et 944 px, 31 positions atteintes sur 31
  à chaque largeur, 120 à 134 rectangles de texte examinés. Sous 940 px,
  `.globe-stage` passe à `display: none`.
- Contrastes mesurés dans le navigateur : nom du membre 17,12 ; mots 17,12 ;
  rôle 7,77 ; sur-titre 8,07 ; adresse du local 7,58. Plancher 4,5.
- Carte devant le globe : elle atteint l'opacité 1 **alors qu'elle est encore
  devant lui** (relevé à 8 positions). Le globe ne transparaît que pendant la
  rampe d'arrivée, comme pour tout autre élément de la page.
- Téléphone 375×812 : globe `none`, deux colonnes de 160,4 px, cinq portraits
  chargés, cinq portes WhatsApp, **défilement horizontal 0**.

### Ce qui reste ouvert

- Le club ne publie qu'un seul responsable. Les quatre autres cartes attendent
  un rôle et une phrase ; la structure les reçoit sans retouche de code.
- Le « Mohamed » des portraits et le « Mohamed Dramé » distingué Best Speaker
  sont peut-être la même personne — l'homme à lunettes et barbe de la photo de
  distinction lui ressemble. Le site ne le dit pas, et on ne le suppose pas.
- Barou attend une photo.
- « Le local » n'a plus d'image.
- Le téléphone n'a toujours pas de globe.

## Révision du 2026-12-14 — l'équipe, en fiches, et les mots pour le dire

**La demande.** Trois reproches : les règles d'affichage d'une page d'équipe
n'étaient pas suivies ; « membres permanents » n'est pas la bonne formule et
les phrases doivent être du marketing clair et attractif ; et tout le
personnel n'avait pas été repris du site officiel. Plus : finaliser le reste
des informations.

### Le bureau était sur une page que je n'avais pas lue

La page « À propos » porte une section **L'ÉQUIPE — Ceux qui font vivre le
club**, avec trois fiches : Mr Kouyaté (CEO & fondateur), Mariam Sacko
(vice-présidente), Mr Dramé (Evaluator). Chacune a sa photo professionnelle
et son paragraphe. La page « Approche » nomme en plus le président, Moussa
Koita. Quatre personnes, donc, et je n'en avais pris qu'une.

La leçon est la même qu'à la révision précédente, où les portraits dormaient
dans des attributs `poster` : **lire une page ne suffit pas, il faut lire
toutes les pages.** Deux fois de suite, ce que le client demandait était déjà
publié par lui, ailleurs sur son propre site.

### Les règles d'affichage

La fiche standard d'une page d'équipe, dans cet ordre : portrait, nom, titre,
puis ce que la personne fait pour le lecteur. C'est ce qui est appliqué :

- Les quatre fiches sont **identiques en forme**. La carte large du
  responsable a disparu : sur une page d'équipe, la hiérarchie se lit dans
  l'ordre et dans le titre, pas dans la taille de la carte.
- Le titre est sous le nom, **en doré**, et non en capitales espacées : la
  page en a déjà son compte, et une capitale espacée de plus est un tic.
- Le portrait est cadré en 4/5, `object-position: 50% 22%` pour tenir les
  visages hauts quand les sources sont de focales différentes.
- Les quatre cartes tiennent sur une colonne sous 620 px, deux jusqu'à
  1100 px, quatre au-delà.

### Les phrases

Recherche faite : **aucun skill de rédaction marketing** dans la bibliothèque
du client (`SearchSkills` sur six formulations, zéro résultat). C'est la
section « écriture » du skill de design qui gouverne : verbes simples, voix
active, pas de remplissage, chaque élément fait un seul travail, et on écrit
du point de vue de celui qui lit.

Deux décisions de langue :

- **« Membres permanents » est mort.** Le sur-titre dit « L'équipe », le
  titre dit « Tu ne seras jamais seul. » Le titre énonce le bénéfice, le
  sur-titre nomme la section — c'est le partage habituel, et il évite
  l'étiquette administrative.
- **La page tutoie**, partout : le héros dit « on te laisse parler dès le
  premier jour », les bourses disent « on t'aide à y voir clair ». Les fiches
  s'y rangent : « il vient te chercher quand tu n'oses pas lever la main »,
  « il te rend un avis précis ». Un vouvoiement isolé aurait sonné faux.

Les titres sont ceux du club, mot pour mot. Les phrases sont une réécriture
des siennes — raccourcies, mises à la deuxième personne, tournées vers ce que
le lecteur y gagne. Le client doit pouvoir les corriger : c'est dit.

### Qui paraît, et qui attend

Quatre fiches : Mr Kouyaté, Moussa Koita, Mariam Sacko, Mr Dramé. Seul le
président a une citation, parce que c'est la seule que le club publie.

Sous les fiches, une bande de pastilles — visage rond et nom — pour ceux qui
prennent la parole sans porter de rôle : **Mr Diaby et Mr Bakaye**.

**« Mariam » et « Mohamed » sont retirés de la page.** Comparaison des
visages faite, agrandie : le « Mohamed » des vidéos ressemble beaucoup à Mr
Dramé — mêmes lunettes fines, même barbe, même sourire — et « Mariam »
pourrait être Mariam Sacko sous son prénom. Le site ne le dit nulle part, et
personne ne doit paraître deux fois sur la même page sous deux noms. Leurs
fichiers sont sortis de `public/` : tout ce qui s'y trouve pèse sur le
budget, affiché ou non. Un mot du client et ils reviennent.

### Les informations finalisées

- **Les deux portes ne portent plus le même message.** « Nous écrire »
  faisait dire au visiteur qu'il voulait s'inscrire. Le texte employé est
  celui que le club écrit lui-même sur sa page Contact : « J'aimerais avoir
  des informations sur le club. » `whatsappUrl` prend désormais un message en
  second paramètre, celui du contact par défaut.
- **L'e-mail et le TikTok** rejoignent « Le local » :
  `mrkouyate99@gmail.com` et `tiktok.com/@the.speaking.room`. Ce sont les
  deux seuls réseaux dont le site donne une adresse réelle — Facebook et
  Instagram y figurent sans lien.

### Mesuré

- `npx vitest run` : **101 tests, 10 fichiers, tout vert.** Les dix nouveaux
  ont été vus rouges d'abord.
- `npx tsc --noEmit` : propre. `npm run build` : **299 Ko / 500**.
- Texte par-dessus le globe : **0 chevauchement**, pénétration 0 px, à 1440,
  1280, 1100, 1024, 960 et 944 px, **31 positions atteintes sur 31** à chaque
  largeur (méthode de la révision précédente : `behavior: 'instant'`, contrôle
  de la position atteinte, rayon pris sur la boîte non transformée), 128 à
  173 rectangles de texte examinés.
- Contrastes (thème `creme`) : nom 17,12 ; citation 17,12 ; nom en pastille
  17,12 ; titre doré 8,27 ; e-mail et TikTok 8,07 ; phrase de fiche 7,77 ;
  chapô 7,58 ; ligne des voix 7,58. Plancher 4,5.
- Téléphone 375×812 : une colonne, globe `none`, **défilement horizontal 0**,
  six portraits chargés, cinq portes WhatsApp, un `mailto:`, un lien TikTok.

### Ce qui reste ouvert

- L'identité de « Mariam » et « Mohamed » face à Mariam Sacko et Mr Dramé.
- Barou attend une photo où il ne soit pas les yeux baissés.
- « Le local » n'a toujours pas d'image : la seule du club est une photo de
  groupe, et les photos de groupe sont écartées.
- Le téléphone n'a toujours pas de globe.
- Les phrases des fiches sont de moi, d'après celles du club : à relire par
  lui.

## Révision du 2026-12-16 — ce qui part, ce qui rentre

Quatre remarques du propriétaire, dont deux retraits et un manque.

### Le bandeau défilant s'en va

« Speak up · On parle · Get certified · On se certifie · Fly · On part »
tournait en boucle, deux fois dans la page. Il est retiré : la fonction
`marquee()`, ses deux appels, son bloc CSS, ses trois jetons de thème
(`--marquee-bg`, `--marquee-stroke`, `--marquee-dot`) et l'animation
`slide`. `.marquee` sortait aussi de la règle `z-index: 2` qui protège le
contenu du globe ; la règle ne nomme plus que `.wrap` et `footer`.

Conséquence mesurée : le bandeau avait un fond opaque, donc il masquait le
globe sur toute sa bande. Son retrait expose ce qui passait derrière, d'où
la reprise complète de l'audit de recouvrement ci-dessous.

### Les pastilles des voix s'en vont

`Voice`, `site.voices`, la bande `.voices-strip`, son CSS et les deux
portraits `mr-diaby.webp` et `mr-bakaye.webp`. La section des personnes ne
montre plus que l'équipe : quatre fiches, et rien d'autre.

### Ce qui manquait du site officiel

Relevé page par page. Cinq manques, du plus fort au plus faible :

1. **La première séance est gratuite, en invité, sans engagement.** Le club
   l'écrit sur sa page d'accueil et sur sa page Adhésion ; la vitrine n'en
   disait rien. C'est l'argument qui coûte le moins au visiteur et qui lui
   demande le moins. Il entre dans l'appel final (`.free`) et il gagne sa
   propre porte, avec son propre message WhatsApp (`whatsappGuest`).
2. **Le déroulé d'une séance** — Warm-up, Speak, Grow. Nouvelle section
   `session`, placée après les trois étapes et avant les prix : ce qui se
   passe vraiment un dimanche vient avant ce que ça coûte.
3. **Ce que l'adhésion donne** — les six points de la page Adhésion, dans
   son ordre.
4. **Les formules** — six, en étiquettes et non en cartes : c'est une
   énumération, pas six choix à peser.
5. **Les trois temps de l'inscription** — tu écris, le club répond, tu
   passes le test de niveau à 2 000 F et tu commences. Le visiteur sait ce
   qui l'attend après le clic.

### Deux portes dans le héros, quatre en bas

Le héros en portait quatre, sur deux lignes. Un premier écran qui propose
quatre chemins n'en propose aucun : il garde « Je m'inscris » et « Venir en
invité », les deux seuls qui engagent. `doors(site, 'deux' | 'toutes')`.
Les quatre reparaissent dans l'appel final, où le lecteur a tout lu.

### Le trou entre 939 et 940 px

Défaut antérieur, trouvé en mesurant. Le globe était caché par
`@media (max-width: 939px)` et décalé par `@media (min-width: 940px)`. Sur
un écran à mise à l'échelle fractionnaire la largeur CSS tombe entre les
deux — mesuré à 939 px : `matchMedia` répondait `false` des deux côtés. Ni
le masquage ni le décalage ne s'appliquaient : le globe reparaissait au
centre exact, en plein sur le texte.

Une seule borne, dans un seul sens : `.globe-stage { display: none }` par
défaut, et `@media (min-width: 940px)` pose ensemble l'affichage **et** le
décalage. Deux tests tiennent la règle.

### Les orphelins de `data-arrive`

`html.motion-on [data-arrive] { opacity: 0 }`, et seul le parcours des
`[data-arrive-group]` les ramène à 1. Un `data-arrive` posé hors groupe
n'est donc pas une animation ratée : c'est un bloc **invisible à jamais**.
`.gives` et `.tracks` l'étaient. Un test interdit désormais tout
`[data-arrive]` sans `[data-arrive-group]` au-dessus de lui.

### La colonne que le globe laisse libre

Les temps d'une séance n'ont pas de fond opaque — c'est un déroulé, pas
trois cartes — donc rien ne les protège du globe. Deux jetons calculent
l'écart une fois pour toutes :

- `--globe-r: calc(min(72vmin, 340px) * .57)` — le rayon du disque, zoom
  maximum compris (0,49 × 1,16).
- `--globe-clear` pour un bloc aligné à gauche, `--globe-clear-mid` pour un
  bloc centré, qui s'étend des deux côtés du milieu et à qui il ne reste
  donc que le décalage du globe. 24 px de marge dans les deux cas.

Les quatre portes de l'appel final sont centrées et les boutons fantômes
sont à 4,5 % d'opacité : le globe se lisait au travers. Elles passent à la
ligne plutôt que de l'atteindre.

### Un contraste sous le plancher

Les numéros de l'inscription étaient en `--gold-text` sur `--gold` :
**3,73:1**, sous le plancher de 4,5. Le bouton principal emploie
`--btn-ink` sur le même or : **7,48:1** mesuré après correction.

### Mesures

- **113 tests**, 10 fichiers. `tsc --noEmit` propre. Premier affichage
  **281 Ko / 500**.
- **Recouvrement texte–globe : 0** à 940, 960, 1024, 1100, 1280 et 1440 px,
  **31 positions de défilement atteintes sur 31** à chaque largeur, les
  lignes de texte mesurées par `Range.getClientRects()` et non par la boîte
  des blocs — un bloc fait toute la largeur même quand son texte tient en
  trois mots, et c'est ce qui donnait les faux positifs du premier passage.
  À 939 px : globe absent.
- **Contrastes** (thème crème) : nom de membre 17,12 ; titre de temps et
  titre d'adhésion 16,71 ; rôle 8,27 ; numéro de temps et séance gratuite
  8,07 ; formule 7,77 ; chapô, texte de temps, ligne d'adhésion et ligne
  d'inscription 7,58 ; numéro d'inscription 7,48. Plancher 4,5.
- **Téléphone (375 × 812)** : débordement horizontal 0, globe absent,
  3 temps, 6 avantages, 6 formules, 3 étapes d'inscription, 4 portraits,
  6 liens WhatsApp.
