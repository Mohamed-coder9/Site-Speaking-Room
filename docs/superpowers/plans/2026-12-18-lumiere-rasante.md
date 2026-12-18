# La lumière rasante — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Faire de la vitrine Speaking Room une page éclairée par une source unique et mobile, dont le globe est un objet et non un dessin, visible aussi sur téléphone, et qui porte les sept éléments d'identité du site officiel sans doubler de longueur.

**Architecture:** Un module de lumière pur (`src/dom/light.ts`) calcule la position du soleil d'après l'avancée du défilement ; `motion.ts` l'écrit en trois variables CSS sur `<html>`, et tout le reste de la feuille de style s'y réfère. Le globe garde ses mathématiques (`globeState`, `ramp`, `approche`, `bulleGeom`, `bulleD`) et change de rendu. Sous 768 px il cesse d'être fixé et devient trois intercalaires pleine largeur, chacun jouant un acte. Les sept éléments d'identité fusionnent dans les huit sections existantes : aucune section nouvelle.

**Tech Stack:** Vite 7, TypeScript 5.9, Vitest 3.2 (jsdom), SVG inline, CSS custom properties. Zéro dépendance d'exécution.

**Spec:** `docs/superpowers/specs/2026-12-18-lumiere-rasante-design.md`

## Global Constraints

- **Identité :** crème et or conservés. Décision du propriétaire du 17 décembre.
- **Dépendances :** zéro dépendance d'exécution. Ni Three.js, ni GSAP, ni Lenis. `package.json` ne gagne aucune entrée dans `dependencies`.
- **Défilement natif.** Interdit de remplacer le défilement du navigateur : le public ouvre la page dans le navigateur interne de WhatsApp, sur Android.
- **Poids :** budget premier affichage **500 Ko**, vérifié au build par `scripts/check-budget.ts`. Point de départ : 281 Ko.
- **Accessibilité :** WCAG 2.1 — **4,5:1** texte courant, **3:1** grand texte. `prefers-reduced-motion` respecté. Cibles tactiles **≥ 44 px**.
- **Interdits de rendu (§7.1) :** ombres symétriques, ombres grises, `backdrop-filter`.
- **Contenu :** textes du club ou réécritures de ses textes. **Aucun fait inventé** — pas de rôle, de tarif ni de citation que le club ne publie pas. Tutoiement, comme le reste de la page.
- **Une seule page.** Le site à plusieurs pages existe déjà.
- **Thème servi :** `creme` — `--bg #FFFCF5`, `--ink #121A36`, `--ink-soft #4A5170`, `--gold #E8A000`, `--gold-deep #8F5E00`, `--btn-ink #2A1C00`.
- **TDD :** test rouge d'abord, vu échouer, à chaque étape.

## Review Focus

Cinq choses que la conception implique, qu'aucune de ses sections ne nomme comme un cas à traiter, et qui mordraient un visiteur réel. Chacune a reçu son test dans la tâche qui détient le code.

1. **`prefers-reduced-motion: reduce`** — la source doit se figer à sa position de départ. Une source mobile déplace *toutes* les ombres de la page à la fois ; non figée, c'est l'effet le plus agressif jamais posé sur ce site. → Tâche 1.
2. **La largeur exactement à la borne** — le bug des 939 px s'est déjà produit une fois : `max-width: 767px` face à `min-width: 768px` laisse un trou sur un écran à mise à l'échelle fractionnaire, et le globe y reparaît sans son décalage, c'est-à-dire en plein texte. Une seule borne, jamais deux. → Tâche 5.
3. **Le script qui ne s'exécute pas** — la page est prérendue au build. Les trois bandes du globe doivent être dans le HTML livré, pas posées par `mountMotion` : un navigateur qui bloque les modules doit montrer une page entière, pas une page trouée. → Tâche 5.
4. **Une ancre morte** — le bandeau vise quatre sections, dont deux n'ont pas d'`id` aujourd'hui. Un lien de navigation qui ne défile nulle part est pire que pas de navigation du tout. → Tâche 8.
5. **La feuille Google Fonts qui ne charge pas** — hors ligne, bloquée, données coupées. Avec `font-weight: 500` partout, la police de repli rend tous les titres à la même graisse : si la hiérarchie ne tient pas déjà par la taille, la page s'aplatit entièrement. → Tâche 2.

---

## Structure des fichiers

| Fichier | Responsabilité | État |
|---|---|---|
| `src/dom/light.ts` | La position du soleil en fonction de l'avancée. Pur, sans DOM. | créé (T1) |
| `src/dom/nav.ts` | Le bandeau collant, le marquage de la section en cours. | créé (T8) |
| `tests/helpers/contraste.ts` | `luminance`, `contraste`, `rvb` — extraits de `globe-contraste.test.ts`, désormais partagés. | créé (T3) |
| `src/styles/main.css` | Jetons de lumière à `:root`, crème des cartes, rendu du globe, bandes, bandeau. | modifié (T1→T8) |
| `src/dom/motion.ts` | Écrit les variables du soleil ; alimente `globeState` depuis la bande sur téléphone. | modifié (T1, T5) |
| `src/dom/sections.ts` | Le SVG du globe, les trois bandes, les sept éléments d'identité, les `id` de sections. | modifié (T4, T5, T7, T8) |
| `src/content.ts` | Les données d'identité : devise, rôles, activités, promesses, avertissement, certifications. | modifié (T6) |
| `src/dom/stickyBar.ts` | Un troisième bouton compact : la liste des sections. | modifié (T8) |
| `index.html` | L'URL Google Fonts : graisses 500 et 600 au lieu de 700 et 800. | modifié (T2) |

---

### Task 1: Le système de lumière

**Files:**
- Create: `src/dom/light.ts`
- Create: `tests/helpers/css.ts`
- Create: `tests/light.test.ts`
- Modify: `src/styles/main.css` — bloc `:root`, après `--num-stroke` (ligne 52)
- Modify: `src/dom/motion.ts` — la trame de défilement, là où elle écrit déjà les variables du globe

**Interfaces:**
- Consumes: `pageProgress(scrollY: number, docHeight: number, vh: number): number` de `src/dom/depth.ts`.
- Produces: `type Sun = { x: number; y: number; length: number }` — `x` et `y` sont la position de la source en fractions de la fenêtre (x depuis la gauche, y depuis le haut) ; `length` multiplie la longueur des ombres.
- Produces: `sunAt(p: number, reduced?: boolean): Sun`.
- Produces: trois propriétés écrites sur `document.documentElement` — `--sun-x`, `--sun-y`, `--sun-len` — dont toute la feuille de style dépend.
- Produces, pour les tâches suivantes, `tests/helpers/css.ts` : `CSS` (le contenu de `src/styles/main.css`), `jeton(nom: string): string` (la valeur déclarée d'une propriété personnalisée de `:root`) et `bloc(selecteur: string): string` (le corps d'une règle).

- [ ] **Step 1: Écrire le test rouge des mathématiques du soleil**

```ts
test('la source part en haut à droite', () => {
  const s = sunAt(0);
  expect(s.x).toBeCloseTo(0.82, 2);
  expect(s.y).toBeCloseTo(0.08, 2);
});

test('la source descend, elle ne remonte jamais', () => {
  let precedent = -Infinity;
  for (let i = 0; i <= 20; i++) {
    const s = sunAt(i / 20);
    expect(s.y).toBeGreaterThanOrEqual(precedent);
    precedent = s.y;
  }
});

test("l'ombre s'allonge quand la source descend", () => {
  expect(sunAt(1).length).toBeGreaterThan(sunAt(0).length);
});

test('hors bornes, la source reste dans le cadre', () => {
  for (const p of [-3, 0, 0.5, 1, 4, NaN]) {
    const s = sunAt(p);
    for (const v of [s.x, s.y]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  }
});

test('le mouvement réduit fige la source au départ', () => {
  expect(sunAt(0.73, true)).toEqual(sunAt(0));
});
```

- [ ] **Step 2: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/light.test.ts`
Expected: FAIL — `Cannot find module '../src/dom/light'`

- [ ] **Step 3: Implémenter `sunAt(p: number, reduced?: boolean): Sun` dans `src/dom/light.ts`**

`p` est borné à [0, 1], `NaN` valant 0. `y` court de 0,08 à 0,62 ; `x` dérive de 0,82 vers 0,74 ; `length` de 1 à 2,4. `reduced` renvoie l'état de départ sans calcul.

- [ ] **Step 4: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/light.test.ts`
Expected: PASS (5 tests)

- [ ] **Step 5: Écrire le test rouge des jetons de lumière**, dans le même fichier, lisant `src/styles/main.css`

```ts
test('toute ombre du système part vers le bas-gauche', () => {
  for (const nom of ['shadow-contact', 'shadow-halo']) {
    const [x, y] = [...jeton(nom).matchAll(/(-?[\d.]+)px/g)].map((m) => Number(m[1]));
    expect(x).toBeLessThanOrEqual(0);
    expect(y).toBeGreaterThan(0);
  }
});

test('les ombres sont chaudes, jamais grises', () => {
  for (const nom of ['shadow-contact', 'shadow-halo']) {
    const m = /rgba\((\d+),\s*(\d+),\s*(\d+)/.exec(jeton(nom))!;
    expect(Number(m[1])).toBeGreaterThan(Number(m[3]));
  }
});

test("toute surface claire a son filet d'arête", () => {
  expect(jeton('edge-light')).toMatch(/inset 0 1px 0 rgba\(255, 255, 255/);
});

test('une seule valeur racine commande les espacements', () => {
  expect(CSS).toMatch(/--space:\s*clamp\(/);
  expect(CSS).toMatch(/--space-sm:\s*calc\(var\(--space\)/);
});

test('le backdrop-filter reste banni', () => {
  expect(CSS).not.toMatch(/backdrop-filter/);
});

test('les jetons de lumière ne sont déclarés qu’une fois', () => {
  // §7.7 : une déclaration par thème, c'est le même travail cinq fois
  for (const nom of ['sun-x', 'shadow-contact', 'shadow-halo', 'edge-light', 'space']) {
    expect([...CSS.matchAll(new RegExp(`--${nom}:`, 'g'))]).toHaveLength(1);
  }
});
```

- [ ] **Step 6: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/light.test.ts`
Expected: FAIL — les jetons `--shadow-contact`, `--shadow-halo`, `--edge-light`, `--space` n'existent pas

- [ ] **Step 7: Écrire `tests/helpers/css.ts` et déclarer les jetons de lumière à `:root`**

Déclarés une seule fois, en neutres chauds empruntés à `--gold-deep` ; les quatre thèmes non servis en héritent sans réglage (§7.7). Les ombres lisent `--sun-len` pour leur longueur et `--sun-x` pour leur direction. `--space` est la seule valeur racine ; `--space-sm`, `--space-3xs` et les autres s'en déduisent par `calc`.

- [ ] **Step 8: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/light.test.ts`
Expected: PASS (11 tests)

- [ ] **Step 9: Brancher la source dans `src/dom/motion.ts`**

Dans la trame de défilement, écrire `--sun-x`, `--sun-y` et `--sun-len` sur `document.documentElement` depuis `sunAt(pageProgress(scrollY, docHeight, vh), reduit)`, où `reduit` vient du `matchMedia('(prefers-reduced-motion: reduce)')` déjà consulté par le module.

- [ ] **Step 10: Lancer toute la suite**

Run: `npx vitest run`
Expected: PASS — aucune régression des 113 tests existants

- [ ] **Step 11: Commit**

```bash
git add src/dom/light.ts tests/helpers/css.ts tests/light.test.ts src/styles/main.css src/dom/motion.ts
git commit -m "feat: une seule source de lumiere, et elle descend pendant le defilement"
```

---

### Task 2: La typographie

**Files:**
- Modify: `src/styles/main.css:289-297` (`.kicker`, `h1, h2, h3`, `h2`, `h3`) et chaque règle `font: 700|800`
- Modify: `index.html:38` (l'URL Google Fonts)
- Create: `tests/typographie.test.ts`

**Interfaces:**
- Consumes: rien.
- Produces: rien pour le code. La règle — graisse 500, 600 pour les capitales interlettrées — vaut pour toutes les tâches suivantes.

- [ ] **Step 1: Écrire le test rouge**

```ts
test('aucune graisse grasse ne subsiste dans la feuille', () => {
  expect(CSS).not.toMatch(/font-weight:\s*(700|800)/);
  expect(CSS).not.toMatch(/font:\s*(700|800)\s/);
});

test('les titres : graisse 500, interlettrage −0,05 em, interligne 1', () => {
  const bloc = /h1, h2, h3 \{([^}]*)\}/.exec(CSS)![1];
  expect(bloc).toMatch(/font-weight:\s*500/);
  expect(bloc).toMatch(/letter-spacing:\s*-\.05em/);
  expect(bloc).toMatch(/line-height:\s*1(;|\s)/);
});

test('le texte courant est à 17–18 px avec −0,02 em', () => {
  const corps = /^body \{([^}]*)\}/m.exec(CSS)![1];
  expect(corps).toMatch(/font-size:\s*1\.0[5-8]rem/);
  expect(corps).toMatch(/letter-spacing:\s*-\.02em/);
});

test('les étiquettes en capitales restent à 600', () => {
  for (const sel of ['kicker', 'tag']) {
    const bloc = new RegExp(`\\.${sel} \\{([^}]*)\\}`).exec(CSS)![1];
    expect(bloc).toMatch(/(font-weight:\s*600|font:\s*600\s)/);
  }
});

test('index.html ne charge que les graisses 500 et 600', () => {
  expect(HTML).toMatch(/Bricolage\+Grotesque:opsz,wght@12\.\.96,500;12\.\.96,600/);
  expect(HTML).not.toMatch(/12\.\.96,(700|800)/);
});

test('la hiérarchie tient sans la police d’affichage', () => {
  // Review Focus 5 : police de repli, tout à 500 — seule la taille distingue
  const min = (sel: string): number => {
    const bloc = new RegExp(`^${sel} \\{([^}]*)\\}`, 'm').exec(CSS)![1];
    return Number(/font-size:\s*clamp\(([\d.]+)rem/.exec(bloc)![1]);
  };
  expect(min('h1')).toBeGreaterThan(min('h2') * 1.2);
  expect(min('h2')).toBeGreaterThan(min('h3') * 1.4);
});
```

- [ ] **Step 2: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/typographie.test.ts`
Expected: FAIL — `font-weight: 800` ligne 294, URL en `700;800`

- [ ] **Step 3: Passer la feuille à une seule graisse**

`h1, h2, h3` en 500 avec `-.05em` et `line-height: 1` ; `body` à `1.06rem` et `-.02em` ; chaque `font: 700 …` et `font: 800 …` des étiquettes, jetons, boutons et grands nombres (`.kicker`, `.tag`, `.btn`, `.beat-num`, `.globe-word`, `.partner span`, `.card .price`) passe à 600. Les tailles des titres s'écartent si la règle de la dernière assertion l'exige.

- [ ] **Step 4: Changer l'URL Google Fonts dans `index.html`**

`family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600&display=swap`. Le jeu de graisses ne grossit pas : deux avant, deux après — `scripts/check-budget.ts` ne compte pas cette feuille, c'est donc la seule garde.

- [ ] **Step 5: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/typographie.test.ts`
Expected: PASS (6 tests)

- [ ] **Step 6: Lancer toute la suite**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/styles/main.css index.html tests/typographie.test.ts
git commit -m "feat: une seule graisse, et la hierarchie vient de la taille"
```

---

### Task 3: Les cartes passent au crème

**Files:**
- Create: `tests/helpers/contraste.ts`
- Modify: `tests/globe-contraste.test.ts:21-37` (importer les aides au lieu de les déclarer)
- Modify: `src/styles/main.css` — bloc `[data-theme='creme']` : `--glass-bg`, `--glass-border`, `--glass-shadow`, `--glass-sheen`, `--glass-edge`, `--num-stroke`, `--ghost-bg`, `--ghost-border`
- Create: `tests/cartes.test.ts`

**Interfaces:**
- Consumes: `--shadow-contact`, `--shadow-halo`, `--edge-light` de la tâche 1.
- Consumes: `CSS` et `jeton` de `tests/helpers/css.ts` (tâche 1).
- Produces, depuis `tests/helpers/contraste.ts` : `luminance(rgb: number[]): number`, `contraste(a: number[], b: number[]): number`, `rvb(hex: string): number[]`, `creme(nom: string): string` (la valeur d'une propriété déclarée dans le bloc `[data-theme='creme']`, qui n'est pas `:root` et que `jeton` ne lit donc pas) et `premiereButee(valeur: string): number[]` (le RVB de la première butée d'un dégradé — le fond que le texte d'une carte rencontre vraiment).

- [ ] **Step 1: Extraire les aides de contraste**

Déplacer `luminance`, `contraste` et `rvb` de `tests/globe-contraste.test.ts` vers `tests/helpers/contraste.ts` en les exportant, et les importer dans le fichier d'origine. Aucun changement de comportement.

- [ ] **Step 2: Vérifier que rien n'a bougé**

Run: `npx vitest run tests/globe-contraste.test.ts`
Expected: PASS — même nombre de tests qu'avant l'extraction

- [ ] **Step 3: Écrire le test rouge des cartes**

```ts
test('les cartes du thème servi ne sont plus dorées', () => {
  for (const m of creme('glass-bg').matchAll(/rgba\((\d+),\s*(\d+),\s*(\d+)/g)) {
    expect(Number(m[3])).toBeGreaterThan(Number(m[1]) - 24);
  }
});

test('les aplats des cartes restent opaques', () => {
  // ce qui protège le texte du globe qui passe derrière
  for (const m of creme('glass-bg').matchAll(/rgba\([^)]*,\s*(\.\d+|1)\)/g)) {
    expect(Number(m[1])).toBeGreaterThanOrEqual(0.94);
  }
});

test('le texte des cartes garde 4,5:1 sur le nouveau fond', () => {
  const fond = premiereButee(creme('glass-bg'));
  for (const couleur of ['#121A36', '#4A5170']) {
    expect(contraste(rvb(couleur), fond)).toBeGreaterThanOrEqual(4.5);
  }
});

test('le prix et le numéro restent lisibles sur le crème', () => {
  const fond = premiereButee(creme('glass-bg'));
  for (const couleur of ['#6E4600', '#8F5E00']) {
    expect(contraste(rvb(couleur), fond)).toBeGreaterThanOrEqual(3);
  }
});

test("l'or ne reste qu'au bouton, aux filets et au globe", () => {
  // la bordure dorée des offres à prix est l'accent autorisé ; aucun remplissage
  expect(CSS).toMatch(/\[data-section='offers'\] \.card:has\(\.price\) \{ border-top: 3px solid var\(--gold\)/);
});
```

- [ ] **Step 4: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/cartes.test.ts`
Expected: FAIL — `--glass-bg` du thème `creme` vaut `rgba(255, 216, 128, .94)…`, le rouge écrase le bleu

- [ ] **Step 5: Passer les treize surfaces au crème éclairé**

Le dégradé part du blanc et descend vers le crème du fond, opaque d'un bout à l'autre ; `--glass-shadow` se recompose depuis `--shadow-contact` et `--shadow-halo` ; `--glass-border` devient `--edge-light` ; `--num-stroke` reste sur `--gold-deep` pour tenir 3:1 sur le nouveau fond.

- [ ] **Step 6: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/cartes.test.ts`
Expected: PASS (5 tests)

- [ ] **Step 7: Lancer toute la suite**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 8: Commit**

```bash
git add tests/helpers/contraste.ts tests/cartes.test.ts tests/globe-contraste.test.ts src/styles/main.css
git commit -m "feat: les cartes passent au creme, l'or redevient un accent"
```

---

### Task 4: Le globe devient un objet éclairé

**Files:**
- Modify: `src/dom/sections.ts:159-283` (la fonction `globe()` et ses `<defs>`)
- Modify: `src/styles/main.css` — les règles `.globe-*`
- Create: `tests/globe-lumiere.test.ts`

**Interfaces:**
- Consumes: `--sun-x`, `--sun-y`, `--sun-len`, `--shadow-contact`, `--shadow-halo` de la tâche 1.
- Produces: `globe()` rend un `<svg>` dont les gradients et le masque des méridiens lisent les variables du soleil. `sectionsHtml` l'appelle inchangé.

- [ ] **Step 1: Écrire le test rouge**

```ts
const html = sectionsHtml(SITE);

test("l'éclat spéculaire est décalé vers la source", () => {
  const spec = /<radialGradient id="globe-spec"[^>]*>/.exec(html)![0];
  expect(spec).toContain('--sun-x');
});

test('les méridiens ne se voient que du côté éclairé', () => {
  expect(html).toMatch(/<mask id="globe-lit"/);
  expect(/<mask id="globe-lit"[\s\S]*?<\/mask>/.exec(html)![0]).toContain('--sun-x');
  expect(html).toMatch(/mask="url\(#globe-lit\)"/);
});

test('le globe a son ombre de contact au sol', () => {
  expect(html).toMatch(/class="globe-contact"/);
});

test("l'océan reste bleu et les terres dorées", () => {
  // garde-fou §7.3 : pas de boule d'or
  const face = /<radialGradient id="globe-face"[\s\S]*?<\/radialGradient>/.exec(html)![0];
  expect(face).toMatch(/#36488A/);
  expect(html).toMatch(/<linearGradient id="globe-or"/);
});

test('aucune ombre du globe n’est symétrique', () => {
  for (const m of CSS.matchAll(/\.globe[^{]*\{[^}]*box-shadow:\s*([^;]+);/g)) {
    expect(m[1]).not.toMatch(/\s0 0 /);
  }
});
```

- [ ] **Step 2: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/globe-lumiere.test.ts`
Expected: FAIL — pas de `<mask id="globe-lit">`, et `globe-spec` est centré à 50 %

- [ ] **Step 3: Rendre le globe depuis la source**

`globe-spec` et `globe-shade` tirent leur centre de `--sun-x` / `--sun-y` ; un `<mask id="globe-lit">` à dégradé radial centré sur la source masque le groupe des méridiens ; une ellipse `.globe-contact` sous la sphère porte l'ombre de contact, dont la longueur suit `--sun-len`. Le terminateur est la butée sombre de `globe-shade`, la pénombre chaude sa butée intermédiaire empruntée à `--gold-deep`.

- [ ] **Step 4: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/globe-lumiere.test.ts`
Expected: PASS (5 tests)

- [ ] **Step 5: Lancer toute la suite**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/dom/sections.ts src/styles/main.css tests/globe-lumiere.test.ts
git commit -m "feat: le globe cesse d'etre un dessin -- eclat, terminateur, meridiens du cote eclaire"
```

---

### Task 5: Le globe sur téléphone — trois intercalaires

**Files:**
- Modify: `src/dom/sections.ts` — `sectionsHtml` insère trois bandes entre les sections
- Modify: `src/styles/main.css:715-747` (`.globe-stage`, `.globe-place`, la borne) et nouvelles règles `.globe-band`
- Modify: `src/dom/motion.ts` — alimenter `globeState` depuis l'avancée de la bande sous 768 px
- Modify: `tests/globe-contraste.test.ts` — la borne passe de 940 px à 768 px
- Create: `tests/globe-telephone.test.ts`

**Interfaces:**
- Consumes: `globeState(t: number): GlobeState` et `bulleD(t: number): string` de `src/dom/globe.ts` ; `viewProgress` de `src/dom/depth.ts`.
- Produces: trois éléments `<div class="globe-band" data-globe-act="1|2|3">` dans le HTML prérendu, chacun contenant le SVG du globe et rien d'autre.

- [ ] **Step 1: Écrire le test rouge**

```ts
test('les trois actes existent dans le HTML prérendu', () => {
  // Review Focus 3 : pas posés par le script
  expect([...sectionsHtml(SITE).matchAll(/data-globe-act="/g)]).toHaveLength(3);
});

test('une seule borne sépare le globe fixé des bandes', () => {
  // Review Focus 2 : le bug des 939 px ne se reproduit pas
  expect(CSS).not.toMatch(/@media \(max-width: 7\d\dpx\)[\s\S]{0,400}?\.globe-(stage|band)/);
  expect(CSS).toMatch(/@media \(min-width: 768px\)[\s\S]{0,800}?\.globe-band \{ display: none; \}/);
});

test('aucun texte ne partage une bande avec le globe', () => {
  for (const m of sectionsHtml(SITE).matchAll(/<div class="globe-band"[^>]*>([\s\S]*?)<\/div>\s*(?=<section|<footer)/g)) {
    expect(m[1].replace(/<svg[\s\S]*<\/svg>/, '').replace(/\s/g, '')).toBe('');
  }
});

test('les trois bandes jouent les trois actes dans l’ordre', () => {
  const actes = [...sectionsHtml(SITE).matchAll(/data-globe-act="(\d)"/g)].map((m) => m[1]);
  expect(actes).toEqual(['1', '2', '3']);
});

test('la bulle est le dernier acte, juste avant l’appel à l’action', () => {
  const h = sectionsHtml(SITE);
  expect(h.indexOf('data-globe-act="3"')).toBeLessThan(h.indexOf('data-section="cta"'));
});
```

- [ ] **Step 2: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/globe-telephone.test.ts`
Expected: FAIL — aucun `data-globe-act` dans le HTML

- [ ] **Step 3: Poser les trois bandes dans `sectionsHtml`**

Acte 1 après `hero`, acte 2 après `offers`, acte 3 avant `cta`. Chaque bande contient le SVG du globe et rien d'autre, en pleine largeur, hauteur `min(62vw, 46vh)`.

- [ ] **Step 4: Faire basculer la borne à 768 px dans la feuille**

`.globe-stage` reste caché par défaut et s'affiche à partir de 768 px ; `.globe-band` s'affiche par défaut et disparaît à partir de 768 px. Une seule borne : jamais de `max-width` en face.

- [ ] **Step 5: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/globe-telephone.test.ts`
Expected: PASS (5 tests)

- [ ] **Step 6: Alimenter chaque bande par sa propre avancée dans `motion.ts`**

Sous 768 px, chaque `.globe-band` reçoit `globeState` calculé depuis `viewProgress` de sa propre boîte, recalé sur la plage de son acte — acte 1 sur 0→0,42, acte 2 sur 0,34→0,68, acte 3 sur 0,78→0,98 — au lieu de `pageProgress`. Les mathématiques ne changent pas ; leur entrée change.

- [ ] **Step 7: Mettre à jour `tests/globe-contraste.test.ts`**

Le test « le globe ne s'affiche pas sous 940 px » devient « le globe fixé cède la place aux bandes sous 768 px ». Son commentaire d'en-tête dit désormais pourquoi la séparation dans l'espace remplace la dissimulation — les chiffres de contraste qu'il garde restent vrais et restent utiles.

- [ ] **Step 8: Lancer toute la suite**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 9: Commit**

```bash
git add src/dom/sections.ts src/styles/main.css src/dom/motion.ts tests/globe-telephone.test.ts tests/globe-contraste.test.ts
git commit -m "feat: le globe n'est plus cache sur telephone -- trois bandes, trois actes"
```

---

### Task 6: Les données d'identité

**Files:**
- Modify: `src/content.ts` — le type `Site` et la constante `SITE`
- Modify: `tests/content.test.ts`

**Interfaces:**
- Produces, sur `Site` : `motto: string`, `rolesLede: string`, `roles: string[]`, `activities: string[]`, `promises: string[]`, `disclaimer: string`, `certifications: { name: string; note: string }[]`.

- [ ] **Step 1: Écrire le test rouge**

```ts
test('la devise du club est celle de son site', () => {
  expect(SITE.motto).toBe('Learn Today, Lead Tomorrow');
});

test('les neuf rôles du dimanche, en anglais, dans l’ordre publié', () => {
  expect(SITE.roles).toEqual([
    'Moderator', 'Warm-up', 'Discussion', 'Debate', 'Interpreting',
    'Grammar', 'Speech', 'Game', 'Timer',
  ]);
});

test('la phrase qui donne son sens à la liste est celle du club', () => {
  expect(SITE.rolesLede).toContain('reçoit un rôle');
});

test('les six activités et les quatre promesses', () => {
  expect(SITE.activities).toHaveLength(6);
  expect(SITE.promises).toHaveLength(4);
  expect(SITE.promises[0]).toMatch(/60 secondes/);
});

test("l'avertissement est celui du club, mot pour mot", () => {
  expect(SITE.disclaimer).toContain('ne peut garantir aucun résultat');
});

test('les cinq certifications, EF SET en tête', () => {
  expect(SITE.certifications.map((c) => c.name)).toEqual([
    'EF SET', 'IELTS', 'TOEFL', 'Cambridge English', 'TOEIC',
  ]);
});

test('rien ne promet plus que le site officiel', () => {
  const tout = JSON.stringify(SITE).toLowerCase();
  for (const mot of ['garanti', 'garantie', 'assuré', 'promis']) {
    expect(tout).not.toContain(mot);
  }
});
```

- [ ] **Step 2: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/content.test.ts`
Expected: FAIL — `SITE.motto` vaut `undefined`

- [ ] **Step 3: Ajouter les sept jeux de données à `src/content.ts`**

Les neuf rôles et les cinq certifications tels que publiés. L'avertissement mot pour mot : « Les bourses, certificats et admissions dépendent des conditions des organismes concernés. The Speaking Room vous informe, vous prépare et vous accompagne, mais ne peut garantir aucun résultat. » Les six activités et les quatre promesses réécrites en tutoyant, sans rien ajouter aux faits du club. Chaque certification a sa `note` d'une ligne, et celle de l'EF SET dit pourquoi c'est elle que le club propose.

- [ ] **Step 4: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/content.test.ts`
Expected: PASS

- [ ] **Step 5: Lancer toute la suite**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/content.ts tests/content.test.ts
git commit -m "feat: la devise, les neuf roles, les six activites, les quatre promesses, l'avertissement"
```

---

### Task 7: Les sept éléments entrent dans les huit sections

**Files:**
- Modify: `src/dom/sections.ts` — `hero` (devise), `session` (rôles et activités), `offers` (promesses et certifications), `destinations` (avertissement), les huit `.kicker` (mention anglaise), les `id` manquants
- Modify: `src/styles/main.css` — `.motto`, `.roles`, `.activities`, `.promises`, `.certifs`, `.disclaimer`
- Modify: `tests/sections.test.ts`

**Interfaces:**
- Consumes: `SITE.motto`, `SITE.rolesLede`, `SITE.roles`, `SITE.activities`, `SITE.promises`, `SITE.disclaimer`, `SITE.certifications` de la tâche 6 ; les jetons de lumière de la tâche 1.
- Produces: les `id` dont la tâche 8 a besoin — `dimanche` sur `session`, `offres` sur `offers`.

- [ ] **Step 1: Écrire le test rouge**

```ts
const html = sectionsHtml(SITE);

test('aucune section nouvelle : les sept entrent dans les huit existantes', () => {
  expect([...html.matchAll(/data-section="/g)]).toHaveLength(8);
});

test('la devise est à l’accueil, sous le logo', () => {
  expect(html).toMatch(/hero-logo[\s\S]{0,400}?Learn Today, Lead Tomorrow/);
});

test('les neuf rôles sont numérotés : c’est une séquence', () => {
  const bloc = /<ol class="roles">[\s\S]*?<\/ol>/.exec(html)![0];
  expect([...bloc.matchAll(/<li/g)]).toHaveLength(9);
  expect(bloc).toContain('Moderator');
});

test('les six activités ne sont pas numérotées : ce n’en est pas une', () => {
  expect(html).toMatch(/<ul class="activities">/);
  expect(html).not.toMatch(/<ol class="activities"/);
});

test('les quatre promesses ouvrent la section des formations', () => {
  const s = /<section[^>]*data-section="offers"[\s\S]*?<\/section>/.exec(html)![0];
  expect(s.indexOf('class="promises"')).toBeLessThan(s.indexOf('class="card'));
});

test('le tableau des certifications dit pourquoi l’EF SET', () => {
  const bloc = /<table class="certifs">[\s\S]*?<\/table>/.exec(html)![0];
  expect([...bloc.matchAll(/<tr/g)]).toHaveLength(6); // en-tête + cinq
  expect(bloc).toContain('EF SET');
});

test("l'avertissement ferme la section des bourses", () => {
  const s = /<section[^>]*data-section="destinations"[\s\S]*?<\/section>/.exec(html)![0];
  expect(s).toContain('ne peut garantir aucun résultat');
});

test('chaque sur-titre porte sa mention anglaise', () => {
  const kickers = [...html.matchAll(/class="kicker">([^<]*)</g)].map((m) => m[1]);
  expect(kickers).toHaveLength(8);
  for (const k of kickers) expect(k).toMatch(/ — /);
});

test('les deux sections que vise le bandeau ont leur id', () => {
  for (const id of ['dimanche', 'offres']) expect(html).toContain(`id="${id}"`);
});
```

- [ ] **Step 2: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/sections.test.ts`
Expected: FAIL — pas de `<ol class="roles">`, les sur-titres n'ont pas de tiret

- [ ] **Step 3: Fusionner les sept éléments dans les sections existantes**

La devise sous le logo du héros. Dans `session`, les neuf rôles remplacent les trois temps de `SITE.session` — la même information en mieux — précédés de `rolesLede`, et les six activités suivent en une rangée compacte de jetons. Dans `offers`, les quatre promesses en tête de section, le tableau des certifications après les cartes. L'avertissement en fin de `destinations`. Les huit sur-titres reçoivent leur mention anglaise au tiret cadratin ; les huit `<h2>`, leur seconde ligne en or et leur découpage par `splitWords` ne bougent pas.

- [ ] **Step 4: Styler les nouveaux blocs**

Chaque surface éclairée par la même source : filet d'arête en haut, ombre à deux couches vers le bas-gauche. Le tableau des certifications sans remplissage, sur des filets fins. L'avertissement en `--ink-soft`, plus petit, sans carte.

- [ ] **Step 5: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/sections.test.ts`
Expected: PASS

- [ ] **Step 6: Lancer toute la suite et le build**

Run: `npx vitest run && npm run build`
Expected: PASS, et « Premier affichage : <N> Ko / 500 Ko » avec N < 500

- [ ] **Step 7: Commit**

```bash
git add src/dom/sections.ts src/styles/main.css tests/sections.test.ts
git commit -m "feat: l'identite du club entre dans la page, sans une section de plus"
```

---

### Task 8: L'ergonomie — se repérer dans la page

**Files:**
- Create: `src/dom/nav.ts`
- Create: `tests/nav.test.ts`
- Modify: `src/dom/sections.ts` — le retour en haut dans `footer()`
- Modify: `src/dom/stickyBar.ts` — un troisième bouton compact
- Modify: `src/styles/main.css` — `.topbar`, `.to-top`, la barre basse à trois boutons
- Modify: `src/main.ts` — monter `mountNav`

**Interfaces:**
- Consumes: les `id` de la tâche 7 — `parcours`, `dimanche`, `offres`, `adresse`.
- Produces, depuis `src/dom/nav.ts` : `NAV_ANCHORS: { id: string; label: string }[]`, `currentAnchor(visibles: string[]): string | null` (le premier `id` de `NAV_ANCHORS` présent dans la liste des sections visibles, `null` s'il n'y en a aucune) et `mountNav(root: HTMLElement, site: Site, win: Window): () => void`.

- [ ] **Step 1: Écrire le test rouge**

```ts
test('chaque ancre du bandeau vise une section qui existe', () => {
  // Review Focus 4 : pas d'ancre morte
  const html = sectionsHtml(SITE);
  expect(NAV_ANCHORS).toHaveLength(4);
  for (const a of NAV_ANCHORS) expect(html).toContain(`id="${a.id}"`);
});

test('le bandeau ne précède pas le lien d’évitement dans la tabulation', () => {
  document.body.innerHTML = '<a class="skip" href="#contenu">x</a><div id="app"></div>';
  mountNav(document.body, SITE, window);
  expect(document.body.querySelector('a')!.className).toBe('skip');
});

test('un seul élément collant sur téléphone', () => {
  expect(CSS).toMatch(/\.topbar \{[^}]*display: none/);
  expect(CSS).toMatch(/@media \(min-width: 768px\)[\s\S]{0,800}?\.topbar \{ display: flex; \}/);
  expect(CSS).toMatch(/@media \(min-width: 768px\)[\s\S]{0,800}?\.sticky-bar \{ display: none; \}/);
});

test('la section en cours est celle qu’on lit, pas la suivante', () => {
  expect(currentAnchor(['dimanche', 'offres'])).toBe('dimanche');
  expect(currentAnchor(['hero'])).toBeNull();
  expect(currentAnchor([])).toBeNull();
});

test('les cibles tactiles font au moins 44 px', () => {
  for (const sel of ['\\.topbar a', '\\.sticky-bar \\.btn', '\\.to-top']) {
    const bloc = new RegExp(`${sel} \\{([^}]*)\\}`).exec(CSS)![1];
    expect(bloc).toMatch(/min-height:\s*44px/);
  }
});

test('la barre basse ouvre la liste des sections', () => {
  document.body.innerHTML = '';
  mountStickyBar(document.body, SITE.contact);
  const bouton = document.body.querySelector('[data-door="sections"]')!;
  expect(bouton.getAttribute('aria-expanded')).toBe('false');
});

test('le retour en haut ferme la page', () => {
  expect(sectionsHtml(SITE)).toMatch(/class="to-top" href="#contenu"/);
});
```

- [ ] **Step 2: Lancer le test et vérifier qu'il échoue**

Run: `npx vitest run tests/nav.test.ts`
Expected: FAIL — `Cannot find module '../src/dom/nav'`

- [ ] **Step 3: Implémenter `NAV_ANCHORS` et `mountNav(root, site, win)` dans `src/dom/nav.ts`**

Le bandeau est inséré après le lien d'évitement, jamais avant. Il porte le logo, les quatre ancres et « Je m'inscris ». Il apparaît une fois l'accueil passé, par un `IntersectionObserver` sur la section `hero` — pas un écouteur de défilement de plus. `currentAnchor` décide laquelle est courante d'après les sections visibles ; cette ancre-là reçoit `aria-current="true"`, les autres le perdent.

- [ ] **Step 4: Ajouter le troisième bouton à la barre basse**

Un bouton compact `data-door="sections"` avec `aria-expanded`, qui déplie la liste des quatre ancres au-dessus de la barre et se ferme par Échap.

- [ ] **Step 5: Ajouter le retour en haut dans `footer()`**

- [ ] **Step 6: Monter `mountNav` dans `src/main.ts`**

Avec les autres montages, avant `whenSettled`.

- [ ] **Step 7: Lancer le test et vérifier qu'il passe**

Run: `npx vitest run tests/nav.test.ts`
Expected: PASS (7 tests)

- [ ] **Step 8: Lancer toute la suite et le build**

Run: `npx vitest run && npm run build`
Expected: PASS, budget sous 500 Ko

- [ ] **Step 9: Commit**

```bash
git add src/dom/nav.ts tests/nav.test.ts src/dom/sections.ts src/dom/stickyBar.ts src/styles/main.css src/main.ts
git commit -m "feat: un bandeau, un reperage, un retour en haut -- on ne defile plus a l'aveugle"
```

---

### Task 9: La vérification au navigateur

Les critères de §9 ne se déduisent pas du code : ils se mesurent. Cette tâche les mesure et écrit ce qu'elle a trouvé, en chiffres.

**Files:**
- Create: `docs/superpowers/checkpoints/2026-12-18-lumiere-rasante.md`

**Interfaces:**
- Consumes: la page construite par les tâches 1 à 8.

- [ ] **Step 1: Construire et servir la page**

Run: `npm run build`
Expected: « Premier affichage : <N> Ko / 500 Ko », N < 500

- [ ] **Step 2: Mesurer tous les contrastes dans le navigateur**

Relever, pour chaque rôle de texte — titres, texte courant, sur-titres, jetons, prix, numéros, avertissement, cellules du tableau, ancres du bandeau — la couleur calculée et celle de son fond réel, puis le rapport.
Expected: aucune valeur sous 4,5:1 pour le texte courant, sous 3:1 pour le grand texte

- [ ] **Step 3: Sonder le recouvrement texte-globe**

À 768, 800, 960, 1024, 1280 et 1440 px, à 31 positions de défilement par largeur, mesurer les rectangles des **lignes** de texte (`Range.getClientRects()`, pas les boîtes des blocs) contre celui du globe. Vérifier chaque position réellement atteinte (`Math.abs(scrollY - cible) <= 2`) : `scroll-behavior: smooth` fausse les sondes synchrones.
Expected: 0 recouvrement, 31 positions atteintes sur 31 à chaque largeur

- [ ] **Step 4: Vérifier le téléphone à 375 px**

Expected: les trois actes visibles, chacun dans sa bande ; aucun débordement horizontal ; un seul élément collant à l'écran ; aucun texte par-dessus un globe

- [ ] **Step 5: Vérifier la navigation au clavier**

Expected: le lien d'évitement vient en premier, les quatre ancres défilent vers une section qui existe, le focus est visible partout, le dépliant de la barre basse se ferme par Échap

- [ ] **Step 6: Vérifier le mouvement réduit**

Avec `prefers-reduced-motion: reduce` émulé.
Expected: `--sun-y` garde sa valeur de départ sur toute la hauteur de la page

- [ ] **Step 7: Écrire le relevé**

Dans `docs/superpowers/checkpoints/2026-12-18-lumiere-rasante.md` : les chiffres, pas le mot « vérifié ». Ce qui n'a pas pu être mesuré est nommé comme tel.

- [ ] **Step 8: Commit**

```bash
git add docs/superpowers/checkpoints/2026-12-18-lumiere-rasante.md
git commit -m "docs: les chiffres de la lumiere rasante, mesures dans le navigateur"
```
