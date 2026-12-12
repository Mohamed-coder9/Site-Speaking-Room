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
