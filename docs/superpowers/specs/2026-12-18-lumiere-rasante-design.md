# La lumière rasante — document de conception

> Statut : **en attente d'approbation**. Rien n'est construit tant que ce document
> n'est pas approuvé.
>
> Date : 18 décembre 2026 · Branche : `feat/vitrine` · Base : `2ef7f52`

---

## 1. L'intention, et pourquoi maintenant

La vitrine existe, elle est juste, elle est testée — et elle ne paraît pas haut de
gamme. Son propriétaire l'a dit sans détour : « jusqu'à présent, l'agent n'arrive pas
à donner au stade que je cherche ». Il cherche **très dynamique, haut de gamme, très
réaliste**.

Trois reproches précis, les siens :

1. Le globe **est fait, il n'est pas très réel** — il se lit comme un dessin.
2. Il **se cache** sur téléphone. Il devrait tourner, et passer **derrière** le contenu.
3. Les **textes marketing** ne sont ni bien organisés ni assez serrés, et tout ce qui
   fait l'identité du club n'est pas sur la page.

Le site sert à recruter des membres à Bamako. Son premier écran est aujourd'hui sa
partie la moins travaillée, et la page n'a **aucune navigation**.

### Le site de référence, et ce qu'on en retient

Le propriétaire a donné <https://www.sybiosme.com/en> comme référence — « niveau de
créativité énorme ». Relevé dans son code, le 17 décembre :

- **Ni Three.js, ni GSAP, ni framer-motion.** Lenis pour le défilement, des shaders
  WebGL écrits à la main, et des canevas 2D pour le tramage.
- **301 Ko de scripts, aucune vidéo, aucun modèle 3D, aucune texture photographique.**
  Sa richesse est procédurale : elle ne se paie pas en données.
- **Une seule graisse de caractère sur tout le site : 500.** Jamais de gras. La
  hiérarchie vient de la taille et de l'interlettrage négatif (−0,05 em sur les
  titres, −0,02 em sur le texte), et l'interligne des titres vaut exactement leur taille.
- **Un seul accent** (`#FE4701`), sur environ 2 % des éléments.
- Son objet central **dit quelque chose** : la colonne de points est son calendrier de
  10 jours, dates dans le code. Ce n'est pas un ornement.
- Sur téléphone, **rien n'est caché** : le visuel garde sa bande, le texte passe au-dessus.
- Jetons de surface nommés comme des **matières** — `--ground-paper`, `--ground-linen`,
  `--ground-hero`, `--ground-deep` —, une seule valeur d'espacement racine dont toutes
  les autres se déduisent, et des coins en superellipse.

C'est le **métier** qu'on reprend, pas l'allure. Son allure est grise et sombre ; la
nôtre reste crème et or.

---

## 2. Objectifs

1. **Une seule source de lumière gouverne toute la page**, pas seulement l'accueil.
2. **Le globe devient un objet éclairé** — et reste visible sur téléphone.
3. **Sept éléments d'identité** du site officiel entrent dans la page (§6).
4. **La page reçoit une ergonomie** : navigation, repérage, retour en haut (§7).
5. Rien de tout cela n'ajoute de dépendance ni ne fait sauter le budget.

## 3. Non-objectifs

- Refaire le site officiel. La vitrine reste **une seule page**. Le site à plusieurs
  pages existe déjà : c'est thespeakingroom.site.
- Portfolio de réalisations, configurateur d'abonnement, paiement en ligne — tout ce
  que fait SYBIOSME et qui ne concerne pas un club.
- Un mode sombre.
- Une traduction du site. Les titres bilingues (§6.7) sont une signature, pas une
  internationalisation.
- Toucher au contenu déjà arbitré par le propriétaire : Baly's Group, le TOEFL et les
  six destinations restent (sa décision du 16 décembre, « tout garder, c'est réel »).

## 4. Anti-objectifs — ce qui ferait échouer le travail même s'il « marche »

- **Un texte sous 4,5:1.** Le dégradé chaud de la direction B mange du contraste ;
  c'est le piège principal de cette direction.
- **Un défilement non natif.** Lenis remplace le défilement du navigateur. Le public
  ouvre la page dans le navigateur interne de WhatsApp, sur Android. Interdit.
- **Un globe caché sur téléphone.** C'est le reproche nº 2. Le livrer encore caché,
  c'est ne pas avoir fait le travail.
- **Promettre plus que le site officiel.** Le club écrit lui-même qu'il « ne peut
  garantir aucun résultat ».
- **Une page trop lourde pour s'ouvrir en données mobiles.** Le propriétaire a levé
  la contrainte (« données n'est pas un problème ») ; on ne s'en sert pas comme d'une
  permission de gaspiller, puisque la direction retenue ne coûte rien.

## 5. Contraintes

| | |
|---|---|
| Identité | **Crème et or conservés.** Décision du propriétaire, 17 décembre : « on va suivre notre identité, on va pas laisser ça. » |
| Dépendances | **Zéro dépendance d'exécution.** Décision du propriétaire, 16 décembre. Ni Three.js, ni GSAP, ni Lenis. |
| Poids | Budget premier affichage **500 Ko**, vérifié au build par `scripts/check-budget.ts`. Aujourd'hui : 281 Ko. |
| Accessibilité | WCAG 2.1 : **4,5:1** texte courant, **3:1** grand texte. `prefers-reduced-motion` respecté. Cibles tactiles ≥ 44 px. |
| Pile | Vite 7 + TypeScript 5.9 + Vitest 3.2. Prérendu au build. TDD : test rouge d'abord. |
| Contenu | Les textes sont ceux du club, ou des réécritures de ses textes. **Aucun fait inventé** : pas de rôle, de tarif ni de citation qui ne soit publié par le club. |
| Thème servi | `creme` : `--bg #FFFCF5`, `--ink #121A36`, `--ink-soft #4A5170`, `--gold #E8A000`, `--gold-deep #8F5E00`, `--btn-ink #2A1C00`. |

---

## 6. Les approches considérées

Trois directions ont été construites en maquettes cliquables et comparées côte à côte
le 17 décembre. Chacune répond autrement à la question : **sur une page claire, d'où
vient le relief ?**

### A — Le papier et l'encre
Le relief vient de la matière imprimée. Le globe est une sphère **tramée** : des points
d'or dont la densité fait l'ombre. Grain de papier, filets à 14 %, repères de coupe aux
angles, texte posé sur un carton opaque qui recouvre le bord du globe.
*Ce que ça coûte :* un parti pris fort ; si le club se voit « moderne et numérique »
plutôt qu'« imprimé », la direction joue contre lui.

### B — La lumière rasante — **retenue**
Le relief vient d'**une seule source lumineuse**, en haut à droite, à laquelle tout
obéit : l'éclat du globe, son terminateur, sa pénombre chaude, son ombre portée au sol,
ses méridiens que la lumière n'attrape que d'un côté. Les cartes sont des surfaces
éclairées par la même source.
*Ce que ça coûte :* la plus exigeante. Une seule ombre mal orientée et tout s'effondre.
Le dégradé chaud mange du contraste.

### C — L'air et la profondeur
Rien n'est texturé. Le globe est loin, voilé par la distance ; les fiches de l'équipe
flottent devant, inclinées, et l'une passe par-dessus la fin du titre.
*Ce que ça coûte :* dépend de vraies photos qu'on n'a pas encore ; et c'est la plus sobre.

### Le choix

**B**, par le propriétaire, le 18 décembre : « B va bien. La forme B. Est mieux. »
Le relevé des clics de la page de comparaison le confirme : il a ouvert A, l'a cochée,
décochée, recochée, puis a basculé sur B, hésité quatre fois, et terminé en
**décochant A pour ne laisser que B**.

*Pourquoi B et pas les autres :* « réaliste » est son mot, répété trois fois, et B est
la seule des trois où le globe **cesse d'être un dessin pour devenir un objet**. A l'a
visiblement intéressé — son grain et ses filets pourront s'ajouter plus tard sans
contredire B ; l'inverse n'est pas vrai, car une page tramée ne peut pas recevoir
après coup une lumière cohérente. C a été écartée : elle repose sur des photos de
membres que le club n'a pas encore fournies.

---

## 7. Ce qui est décidé

### 7.1 Le système de lumière

C'est le cœur de la direction. Il doit exister comme **un système**, pas comme une
série d'ombres choisies au cas par cas.

- **Une source unique**, en haut à droite, posée une fois en jeton et jamais
  contredite. Toute la page s'y réfère.
- **Toute ombre portée est décalée vers le bas-gauche**, jamais centrée, et se compose
  de deux couches : un contact court et serré, un halo long et doux.
- **Les ombres sont chaudes**, jamais d'un gris neutre : elles empruntent au brun de
  `--gold-deep`. Une ombre grise sur un fond crème se lit comme de la saleté.
- **Toute surface claire reçoit un filet blanc d'1 px sur son arête haute** — la lumière
  qui frappe le bord.
- **Le globe** reçoit : éclat spéculaire décalé vers la source, terminateur, pénombre
  chaude (le crème qui rebondit), ombre de contact au sol, et méridiens **visibles
  seulement du côté éclairé**. Ce dernier point est ce qui le fait lire comme un globe
  et non comme une boule.
- **Interdit :** les ombres symétriques, les ombres grises, et `backdrop-filter`
  (retiré le 16 décembre : seize flous par image pour un résultat invisible sur fond plat).

**Et c'est là qu'est le « dynamique ».** Le troisième mot du propriétaire n'était pas
traité par la première version de ce document, qui rendait même la page plus calme en
descendant de 800 à 500. La réponse n'est pas d'ajouter des animations, c'est de faire
**bouger la source**. Elle descend lentement pendant le défilement, comme un soleil, et
toute la page tourne avec elle d'un seul mouvement : les ombres s'allongent, l'éclat du
globe migre, les arêtes éclairées changent de côté. Un seul jeton animé, et la page
entière vit — sans rien ajouter au système, puisque c'est le système. Dans les limites
posées : défilement natif, pas de recalcul par image, et `prefers-reduced-motion` fige
la source à sa position de départ.

### 7.2 La typographie

Reprise du métier de la référence, appliquée à la police du site (Bricolage Grotesque).

- **Une seule graisse : 500.** Le site est aujourd'hui en 700 et 800 — c'est la
  première cause de son air de prototype.
- **Interlettrage négatif, calé sur la taille :** −0,05 em sur les titres, −0,02 em sur
  le texte courant.
- **Interligne des titres : exactement 1.**
- **Texte courant à 17–18 px**, pas 14–16.
- **La hiérarchie vient de la taille et de l'interlettrage, jamais de la graisse.**

**Le site garde ses deux familles.** La référence n'en a qu'une ; nous en avons deux
(`--display` Bricolage Grotesque, `--body` system-ui) et elles restent. Une police
d'affichage à 17–18 px avec −0,02 em sur Android, dans le navigateur interne de
WhatsApp, est un pari de lisibilité que le public visé ne doit pas payer. Donc :
**Bricolage passe de 800 à 500** sur les titres et les grands nombres ; le texte courant
reste en system-ui. Les petites étiquettes en capitales interlettrées descendent à
**600**, pas à 500 — system-ui à 500 rend trop clair d'une plateforme à l'autre, et une
capitale interlettrée trop claire disparaît.

Deux conséquences à ne pas manquer : `index.html` ne charge aujourd'hui que les graisses
700 et 800 de Bricolage, donc l'URL doit changer ; et `scripts/check-budget.ts` ne compte
que les chemins absolus, donc la feuille Google Fonts **échappe au plafond de 500 Ko**.
Le jeu de graisses chargées ne doit pas grossir, et cela se vérifie à la main.

### 7.3 L'or, et la couleur du globe

Accent, pas remplissage : autour de **2 % des éléments**, comme la référence.

**Le globe reste une Terre, pas une boule d'or.** Les trois maquettes de comparaison
montraient toutes une sphère dorée — c'était la constante entre elles, pas ce qui était
choisi. Le globe du site a un océan bleu (`#36488A` → `--ink`) et des terres dorées, et
il les garde : une sphère dorée sur un fond crème est un objet à faible contraste avec
son fond, dont le terminateur ne se creuse plus et dont les continents dorés
disparaissent. L'or reste sur les terres, les arcs et la bulle finale ; la lumière de
§7.1 s'applique à l'ensemble.

**Les cartes passent au crème.** Dans le thème servi, `--glass-bg` est aujourd'hui un
dégradé d'or quasi opaque qui remplit **treize surfaces** : 3 étapes, 4 offres,
6 destinations, plus les bordures des fiches d'équipe — très au-dessus de 2 %. C'était
une demande du propriétaire du 8 décembre (« un fond blanc crémeux ainsi que le composant
jaune »), posée après avoir jugé une version tout en jaune « trop vilaine à regarder ».
Il l'a révisée le 18 décembre en connaissance de cause : **les treize surfaces deviennent
du crème éclairé**, et l'or ne reste que sur le bouton principal, les filets et le globe.

Deux conséquences que le constructeur doit traiter, pas contourner :

- **Les contrastes de ces treize surfaces sont tous à refaire.** Les titres `h3`, les
  `.tag`, les `.price` et les numéros `--num-stroke` ont été calés sur de l'or ; sur du
  crème ils changent de rapport, souvent dans le mauvais sens — le texte doré sur crème
  est le piège classique de cette palette.
- **Les aplats restent opaques.** C'est ce qui protège aujourd'hui le texte du globe qui
  passe derrière. Passer au crème ne doit pas les rendre translucides.

### 7.4 Le contenu d'identité qui entre

Relevé page par page sur thespeakingroom.site, du plus identitaire au moins. Le
propriétaire a dit « pas tout, mais les essentiels » ; les sept sont retenus, les deux
derniers confirmés par lui le 18 décembre.

1. **La devise — « Learn Today, Lead Tomorrow ».** Elle est dans le titre du site
   officiel et nulle part sur la vitrine. Elle va à l'accueil, sous le logo.
2. **Les 9 rôles du dimanche** — Moderator, Warm-up, Discussion, Debate, Interpreting,
   Grammar, Speech, Game, Timer. **C'est la pièce maîtresse** : c'est ce qui fait que
   c'est un club et pas un cours. La phrase qui lui donne son sens n'est pas une
   déduction — le club l'écrit lui-même sur sa page Activités, juste avant la liste :
   « **Chaque membre reçoit un rôle** ». Une vraie séquence, donc une des rares listes
   de la page qui mérite d'être numérotée. Les neuf restent **en anglais**, comme
   publiés : les traduire effacerait ce qu'ils disent du club.
3. **Les 6 activités** — débats, jeux de vocabulaire, simulations d'entretiens,
   discours chronométrés, exercices de leadership, défis et distinctions
   (« Best of the Week », « Best of the Month »).
4. **« Se préparer » — les 4 promesses concrètes** : se présenter en anglais en
   60 secondes ; répondre aux questions d'un jury ou d'un recruteur ; présenter son
   parcours et ses projets avec clarté ; gérer le stress à l'oral. Ce sont les phrases
   les plus vendeuses de tout le site officiel, et elles manquent.
5. **L'avertissement du club** — « Les bourses, certificats et admissions dépendent des
   conditions des organismes concernés. The Speaking Room vous informe, vous prépare et
   vous accompagne, mais ne peut garantir aucun résultat. » Ses propres mots. La vitrine
   promet aujourd'hui davantage que le site officiel ; cette phrase rétablit l'équilibre
   sans rien retirer.
6. **Le tableau des certifications** — EF SET, IELTS, TOEFL, Cambridge English, TOEIC,
   une ligne chacun. Il explique *pourquoi* l'EF SET. Retenu le 18 décembre.
7. **Les titres bilingues** — retenus le 18 décembre. **Mais ils ne vont pas dans les
   titres.** Chaque `<h2>` est composé sur deux lignes, sa seconde en or (`.shine`), et
   découpé mot à mot par `splitWords` pour la révélation ; §7.2 veut l'interligne
   exactement à 1. Une mention anglaise sur une troisième ligne casserait ce calage.
   Elle va donc dans le **sur-titre**, qui nomme déjà la section et qui est libre :
   « UN DIMANCHE AU CLUB — A SUNDAY AT THE CLUB ». La signature est là, et la structure
   des huit titres ne bouge pas.

Ce qui **n'entre pas** : la galerie (ses photos sont des affiches promotionnelles qui
jurent avec le crème), les vidéos (« bientôt disponible » sur le site officiel), et le
fil d'Ariane de chaque page.

### 7.5 L'ergonomie

**Correction.** Une première version de ce document affirmait que la vitrine n'avait
« ni en-tête, ni menu, ni retour en haut, ni lien d'évitement ». C'était faux sur deux
points, parce que le relevé était incomplet : `index.html` porte déjà un lien
d'évitement (« Aller au contenu », avec le test qui garde sa cible focalisable), et
`src/dom/stickyBar.ts` fixe déjà, en bas de l'écran et sous 768 px, une barre d'action
« Je m'inscris » + « Le local ».

Ce qui manque réellement : **un en-tête, un menu, un repérage de la section en cours,
un retour en haut.** Avec le contenu de §7.4 en plus, on défile à l'aveugle.

- **Un bandeau fin et collant à partir de 768 px**, qui apparaît une fois l'accueil
  passé : le logo à gauche, quatre ancres au centre, « Je m'inscris » à droite.
- **La section en cours est marquée** dans le bandeau pendant le défilement.
- **Sur téléphone, un seul élément collant.** Pas de bandeau haut : deux « Je m'inscris »
  collants en même temps sur 375 px, c'est deux fois ≥ 44 px prélevés sur un écran qui
  doit déjà loger les bandes du globe (§7.6). La barre basse existante reste — elle est
  à portée du pouce et elle est testée — et reçoit un troisième bouton compact qui ouvre
  la liste des sections.
- **Un lien d'évitement** : il existe, il reste, et le bandeau ne doit pas le précéder
  dans l'ordre de tabulation.
- **Un retour en haut** en fin de page.
- **Cibles tactiles ≥ 44 px**, bandeau et barre basse compris.
- **Une seule page.** Le site à plusieurs pages existe déjà ; la vitrine, c'est un seul
  défilement et une seule décision.

### 7.6 Le téléphone

Le globe **n'est plus caché**. Il reçoit sa propre bande : texte au-dessus sur fond uni,
globe en dessous dans sa bande — la solution que la référence emploie et qui fonctionne
à 375 px. Le contraste est préservé par la **séparation dans l'espace**, pas par la
dissimulation.

**Et il y a trois bandes, pas une.** Une seule bande dans l'accueil enfermerait le globe
dans son premier acte : le visiteur sur téléphone ne verrait jamais ni les arcs ni la
fonte en bulle, c'est-à-dire les deux tiers de ce qui a été construit. Sous 768 px, le
globe cesse donc d'être fixé et devient **trois intercalaires pleine largeur** posés
entre les sections : le fil de fer après l'accueil, les arcs et les capitales au milieu
de la page, la bulle de dialogue avant l'appel à l'action. Chacun joue son acte à
l'entrée dans l'écran. Aucun texte ne passe jamais par-dessus — donc aucun risque de
contraste, et les trois actes se voient.

Conséquence pour le constructeur : sur téléphone, `globeState` reçoit l'avancée de **sa
propre bande** et non `pageProgress`. Les mathématiques ne changent pas ; leur entrée
change.

### 7.7 Les quatre thèmes non servis

`main.css` déclare cinq thèmes : `ivoire`, `ciel`, `sable`, `creme` (le seul servi) et
`nuit`. Ils ont été gardés le 8 décembre parce que « revenir en arrière ne coûte rien ».
Ils coûtent maintenant quelque chose : chaque ombre chaude à deux couches et chaque filet
d'arête est un jeton **par thème**, soit un multiplicateur par cinq sur le cœur du travail.

**Ils restent, et ils ne sont pas accordés.** Les jetons de lumière sont déclarés une
fois à `:root`, en neutres chauds, et les quatre autres thèmes en héritent sans réglage.
Ils seront un peu faux ; personne ne les voit, et la porte de sortie reste ouverte. Les
supprimer imposerait de réécrire `tests/globe-contraste.test.ts`, qui garde explicitement
la pluralité des thèmes — ce qu'on ne fait pas en silence.

---

## 8. Ce qui est laissé au constructeur

- Le découpage des fichiers, et s'il faut extraire un module de lumière à côté de
  `src/dom/globe.ts` et `src/dom/motion.ts`.
- La forme exacte des jetons de lumière et d'espacement, du moment qu'une seule valeur
  racine commande, comme chez la référence.
- L'ordre des nouvelles sections dans la page, et lesquelles fusionnent avec les
  sections existantes plutôt que de s'y ajouter — la page ne doit pas doubler de longueur.
- Le choix entre dégradés CSS et un canevas 2D pour la matière du fond, selon ce qui
  tient le contraste.
- Les formulations marketing, à écrire à partir des textes du club, en tutoyant comme
  le reste de la page.
- Toute reprise du globe existant : `globeState`, `ramp`, `approche`, `bulleGeom` et
  `bulleD` sont acquis et testés ; c'est le **rendu** qui change, pas les mathématiques
  de défilement.

## 9. Comment on saura que c'est fait

- Toute la suite au vert, et le budget sous 500 Ko.
- Aucun texte sous 4,5:1, mesuré **dans le navigateur**, pas déduit du code.
- Zéro recouvrement texte-globe sur ordinateur, mesuré sur les lignes de texte réelles
  (les boîtes des blocs donnent de faux positifs) et à des positions de défilement
  réellement atteintes — `scroll-behavior: smooth` fausse les sondes synchrones.
- **Les trois actes du globe visibles à 375 px**, chacun dans son intercalaire, sans
  débordement horizontal — et un seul élément collant à l'écran.
- **Les sept éléments d'identité présents**, les deux confirmés du 18 décembre compris.
- **Aucune carte dorée** hors bouton principal et globe, et les contrastes des treize
  surfaces passées au crème re-mesurés un à un.
- La navigation utilisable au clavier, avec un focus visible.

---

## 10. Ce que le propriétaire a tranché le 18 décembre

Un constructeur neuf a relu ce document sans connaître la conversation. Neuf endroits
l'auraient fait deviner. Sept sont tranchés aux §7.1 à §7.7 et portés au compte de
l'auteur ; deux touchaient à des décisions du propriétaire et lui ont été posées.

1. **Les cartes jaunes → crème** (§7.3). Il a choisi la discipline de la référence
   contre sa propre demande du 8 décembre, en sachant que la page perd sa dominante
   jaune. L'or redevient un accent.
2. **Les deux ajouts → les deux** (§7.4.6 et §7.4.7). Le tableau des certifications
   entre comme section ; les titres bilingues entrent comme règle, logés dans les
   sur-titres plutôt que dans les titres.

Il reste donc **huit blocs de contenu** à loger dans une page à qui §8 interdit de
doubler de longueur. C'est la contrainte la plus serrée du lot — et elle est pour le
plan, pas pour ce document.
