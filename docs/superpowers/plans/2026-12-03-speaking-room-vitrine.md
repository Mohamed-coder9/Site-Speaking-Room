# Site vitrine Speaking Room — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construire le site vitrine de Speaking Room : une page qui transforme un visiteur en membre, avec une salle d'apprentissage en 3D temps réel dans laquelle on entre en scrollant.

**Architecture:** Page statique en deux couches. La couche HTML porte tout le contenu et constitue à elle seule une expérience complète (le « repli ») ; elle est construite en premier. Par-dessus, et seulement si l'appareil le supporte, un segment épinglé en haut de la page affiche une salle en WebGL dont le scroll pilote l'avancée. Tout le contenu — offres, destinations, panneaux de la salle — vient d'un fichier de données unique.

**Tech Stack:** Vite · TypeScript · Three.js · Lenis · Vitest (+ jsdom) · Playwright

**Spec:** `docs/superpowers/specs/2026-12-02-speaking-room-vitrine-design.md`

## Global Constraints

- Tous les textes visibles sont en **français**, avec des touches d'anglais dans les titres et accroches.
- Palette imposée par le logo : **bleu nuit + or**. Aucune autre couleur dominante.
- **Aucun tarif affiché.** Les composants d'offre gardent un champ `price` qui vaut `null`.
- Contact = **lien WhatsApp pré-rempli**. Le numéro est une valeur de configuration unique dans `src/content.ts`. Aucun service de formulaire.
- **Moins de 500 Ko au premier affichage**, repli compris, polices exclues. Three.js et Lenis ne sont chargés qu'**après** la décision d'aptitude.
- Cible : **60 images/seconde sur Android milieu de gamme** en mode complet, sinon bascule automatique vers le repli.
- Les panneaux de la salle sont **disposés à partir des données**, jamais placés à la main.
- Ressources tierces : **licences libres uniquement** (SIL OFL, CC0, MIT), copiées dans le dépôt.
- **Aucune mesure d'audience, aucun bandeau de consentement.**
- Les trois portes (s'inscrire, contacter, venir) sont atteignables **au clavier**. Curseur personnalisé et boutons aimantés **uniquement** si `(pointer: fine)`.
- La salle est un **segment épinglé en haut**. Témoignages, informations pratiques et pied de page sont du HTML ordinaire.
- Baly's Group est un **partenaire extérieur** : logo au pied de page, présenté comme tel.

## Review Focus

Classes d'entrées que la spec implique sans qu'aucune tâche ne les exerce naturellement. Chacune reçoit son test dans la tâche qui possède le code.

1. **Créneaux de contact vides au lancement** — le numéro WhatsApp et l'adresse n'existent pas encore. Aucun lien mort, aucune section vide ne doit s'afficher. → Tâche 2.
2. **Navigateur intégré de Facebook/Instagram** — WebGL s'y annonce disponible puis rame. La détection de capacité doit mesurer des images réelles, pas seulement interroger des fonctionnalités. → Tâche 3.
3. **Perte du contexte WebGL** en cours de session (onglet en arrière-plan, GPU réinitialisé) : la page doit basculer sur le repli, pas rester noire. → Tâche 4.
4. **Scroll très rapide** à travers le segment épinglé : la progression doit être bornée et la scène ne doit jamais rester figée en état intermédiaire. → Tâche 5.
5. **Écrans très courts ou en paysage** (téléphone couché) : le segment épinglé ne doit pas emprisonner le défilement. → Tâche 5.

---

### Task 1: Fondations et données du site

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `.gitignore`
- Create: `src/content.ts`
- Test: `tests/content.test.ts`

**Interfaces:**
- Consumes: rien.
- Produces:
```ts
export type Offer = { kind: 'formation' | 'certification'; slug: string; name: string; blurb: string; price: string | null };
export type Destination = { slug: string; name: string; label: string };
export type Step = { slug: string; title: string; body: string };
export type Testimonial = { name: string; role: string; quote: string };
export type Contact = { whatsappE164: string; whatsappMessage: string; address: string; hours: string };
export type Site = { offers: Offer[]; destinations: Destination[]; steps: Step[]; testimonials: Testimonial[]; contact: Contact };
export const SITE: Site;
export function whatsappUrl(c: Contact): string | null;  // null si whatsappE164 est vide
```

- [ ] **Step 1: Écrire les tests qui échouent**

```ts
import { SITE, whatsappUrl } from '../src/content';

test('six destinations, dans l’ordre de la spec', () => {
  expect(SITE.destinations.map(d => d.name))
    .toEqual(['Chine', 'Indonésie', 'Russie', 'France', 'Angleterre', 'Allemagne']);
});

test('l’offre couvre les deux formations et les deux certifications', () => {
  expect(SITE.offers.map(o => o.name))
    .toEqual(["Speaking Room Formation", "Baly's Group", 'TOEFL', 'EFSET']);
});

test('aucun tarif n’est renseigné', () => {
  expect(SITE.offers.every(o => o.price === null)).toBe(true);
});

test('whatsappUrl rend null tant que le numéro est vide', () => {
  expect(whatsappUrl({ ...SITE.contact, whatsappE164: '' })).toBeNull();
});

test('whatsappUrl encode le message pré-rempli', () => {
  const url = whatsappUrl({ ...SITE.contact, whatsappE164: '22300000000', whatsappMessage: 'Bonjour Speaking Room' });
  expect(url).toBe('https://wa.me/22300000000?text=Bonjour%20Speaking%20Room');
});
```

- [ ] **Step 2: Lancer les tests pour vérifier qu'ils échouent**

Run: `npm test`
Expected: FAIL — `src/content` introuvable.

- [ ] **Step 3: Créer le projet et `src/content.ts`**

`npm create vite@latest . -- --template vanilla-ts`, puis ajouter `vitest` et `jsdom`. `src/content.ts` exporte `SITE` avec les valeurs de la spec §7.4 et les trois étapes « On parle / On se certifie / On part ». `contact.whatsappE164`, `contact.address` et `contact.hours` sont des **chaînes vides** : le client ne les a pas encore fournies. `testimonials` est un **tableau vide** pour la même raison.

- [ ] **Step 4: Lancer les tests pour vérifier qu'ils passent**

Run: `npm test`
Expected: PASS (5 tests)

- [ ] **Step 5: Commit**

```bash
git init && git add -A
git commit -m "feat: project scaffold and site content module"
```

---

### Task 2: La page HTML complète — c'est elle, le repli

**Files:**
- Create: `src/dom/sections.ts`, `src/dom/stickyBar.ts`, `src/styles/main.css`
- Modify: `src/main.ts`, `index.html`
- Test: `tests/sections.test.ts`

**Interfaces:**
- Consumes: `SITE`, `whatsappUrl` (Tâche 1).
- Produces:
```ts
export function renderSections(root: HTMLElement, site: Site): void;
export function mountStickyBar(root: HTMLElement, contact: Contact): void;
```

Cette tâche livre un site entier et beau **sans aucune 3D**. Sections, dans l'ordre : en-tête + promesse, les trois étapes, formations et certifications, bourses et destinations, témoignages, appel final avec les trois portes, pied de page avec le logo Baly's Group.

- [ ] **Step 1: Écrire les tests qui échouent**

```ts
test('les six destinations sont rendues', () => {
  renderSections(root, SITE);
  expect(root.querySelectorAll('[data-destination]')).toHaveLength(6);
});

test('la section témoignages disparaît quand il n’y en a aucun', () => {
  renderSections(root, { ...SITE, testimonials: [] });
  expect(root.querySelector('[data-section="testimonials"]')).toBeNull();
});

test('aucun lien WhatsApp mort quand le numéro est vide', () => {
  renderSections(root, SITE);
  expect(root.querySelector('a[href^="https://wa.me"]')).toBeNull();
  expect(root.querySelectorAll('a[href=""], a:not([href])')).toHaveLength(0);
});

test('la section adresse disparaît tant que l’adresse est vide', () => {
  renderSections(root, SITE);
  expect(root.querySelector('[data-section="address"]')).toBeNull();
});

test('aucun prix n’apparaît dans le texte rendu', () => {
  renderSections(root, SITE);
  expect(root.textContent).not.toMatch(/\d[\d\s.]*\s*(F|FCFA)/i);
});

test('les portes disponibles sont atteignables au clavier', () => {
  renderSections(root, { ...SITE, contact: { ...SITE.contact, whatsappE164: '22300000000' } });
  const doors = [...root.querySelectorAll('[data-door]')] as HTMLElement[];
  expect(doors.length).toBeGreaterThan(0);
  expect(doors.every(d => d.tagName === 'A' && d.tabIndex >= 0)).toBe(true);
});
```

- [ ] **Step 2: Lancer les tests pour vérifier qu'ils échouent**

Run: `npm test -- sections`
Expected: FAIL — `renderSections` non définie.

- [ ] **Step 3: Implémenter `renderSections` et `mountStickyBar`**

Règle qui porte les tests : **une section dont les données sont vides n'est pas rendue du tout.** Les portes portent `data-door` et sont des `<a>`. Mise en page en CSS pur, bleu nuit et or, mobile d'abord. `mountStickyBar` fixe la barre d'action en bas de l'écran sous 768 px.

- [ ] **Step 4: Lancer les tests pour vérifier qu'ils passent**

Run: `npm test -- sections`
Expected: PASS (6 tests)

- [ ] **Step 5: Regarder la page dans un navigateur et la retravailler jusqu'à ce qu'elle soit belle seule**

Run: `npm run dev`
Expected: la page tient debout sans 3D, en 375 px de large comme en 1440 px.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: full HTML page, doubles as the fallback experience"
```

---

### Task 3: Décision d'aptitude de l'appareil

**Files:**
- Create: `src/capability.ts`
- Modify: `src/main.ts`
- Test: `tests/capability.test.ts`

**Interfaces:**
- Consumes: rien.
- Produces:
```ts
export type Capability = 'full' | 'fallback';
export function detectCapability(win: Window & typeof globalThis): Promise<Capability>;
export function probeFrameRate(win: Window, durationMs?: number): Promise<number>;  // images/seconde mesurées
```

- [ ] **Step 1: Écrire les tests qui échouent**

```ts
test('mouvement réduit demandé → repli', async () => {
  expect(await detectCapability(winWith({ reducedMotion: true }))).toBe('fallback');
});

test('pas de WebGL2 → repli', async () => {
  expect(await detectCapability(winWith({ webgl2: false }))).toBe('fallback');
});

test('WebGL présent mais cadence mesurée trop basse → repli', async () => {
  expect(await detectCapability(winWith({ webgl2: true, fps: 24 }))).toBe('fallback');
});

test('appareil capable → complet', async () => {
  expect(await detectCapability(winWith({ webgl2: true, fps: 58, deviceMemory: 4 }))).toBe('full');
});

test('mémoire annoncée faible → repli même si WebGL répond', async () => {
  expect(await detectCapability(winWith({ webgl2: true, fps: 58, deviceMemory: 1 }))).toBe('fallback');
});
```

- [ ] **Step 2: Lancer les tests pour vérifier qu'ils échouent**

Run: `npm test -- capability`
Expected: FAIL — `detectCapability` non définie.

- [ ] **Step 3: Implémenter `detectCapability` et `probeFrameRate`**

Ordre des vérifications, du moins cher au plus cher : `prefers-reduced-motion` → contexte `webgl2` obtenable → `navigator.deviceMemory < 2` → `probeFrameRate` sur environ 500 ms via `requestAnimationFrame`. Seuil : moins de 45 images/seconde ⇒ `fallback`. C'est la mesure réelle, et non la simple présence de WebGL, qui attrape les navigateurs intégrés des réseaux sociaux.

- [ ] **Step 4: Lancer les tests pour vérifier qu'ils passent**

Run: `npm test -- capability`
Expected: PASS (5 tests)

- [ ] **Step 5: Brancher dans `main.ts`**

La page HTML s'affiche toujours en premier. Si `detectCapability` rend `'full'`, et seulement alors, `await import('./scene/mount')`.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: device capability gate with real frame-rate probe"
```

---

### Task 4: La salle en 3D, immobile — **point de validation client**

**Files:**
- Create: `src/scene/materials.ts`, `src/scene/lighting.ts`, `src/scene/room.ts`, `src/scene/mount.ts`
- Create: `public/env/` (HDRI CC0)
- Test: `tests/room.test.ts`

**Interfaces:**
- Consumes: `SITE` (Tâche 1), `Capability` (Tâche 3).
- Produces:
```ts
export const CHAIR_WAITING_POSITION: [number, number, number];
export function buildRoom(site: Site): THREE.Group;
export type SceneHandle = { setProgress(p: number): void; dispose(): void };
export function mountScene(canvas: HTMLCanvasElement, site: Site, onLost: () => void): SceneHandle;
```

Nommage des objets de la salle, fixé ici parce que deux tâches en dépendent :
`panel-offer-<slug>` pour les offres, `panel-dest-<slug>` pour les destinations,
`chair-<n>` pour les chaises et `chair-waiting` pour celle qui attend.
```ts
```

- [ ] **Step 1: Écrire les tests qui échouent**

```ts
test('un panneau par offre, nommé d’après son slug', () => {
  const room = buildRoom(SITE);
  const panels = room.children.filter(c => c.name.startsWith('panel-offer-'));
  expect(panels.map(p => p.name)).toEqual(SITE.offers.map(o => `panel-offer-${o.slug}`));
});

test('ajouter une destination ajoute un panneau sans toucher au code', () => {
  const site = { ...SITE, destinations: [...SITE.destinations, { slug: 'canada', name: 'Canada', label: 'Bourse' }] };
  const room = buildRoom(site);
  expect(room.getObjectByName('panel-dest-canada')).toBeDefined();
});

test('plusieurs chaises, dont une seule qui attend', () => {
  const room = buildRoom(SITE);
  const chairs = room.children.filter(c => c.name.startsWith('chair-'));
  expect(chairs.length).toBeGreaterThanOrEqual(6);
  expect(chairs.filter(c => c.name === 'chair-waiting')).toHaveLength(1);
});

test('la perte du contexte WebGL déclenche le repli', () => {
  const onLost = vi.fn();
  const handle = mountScene(canvas, SITE, onLost);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  expect(onLost).toHaveBeenCalled();
  handle.dispose();
});
```

- [ ] **Step 2: Lancer les tests pour vérifier qu'ils échouent**

Run: `npm test -- room`
Expected: FAIL — `buildRoom` non définie.

- [ ] **Step 3: Implémenter la salle**

`buildRoom` place les panneaux **en boucle sur les données**, jamais un par un en dur. `materials.ts` tient l'or (métallique, rugosité basse, carte d'environnement — sans elle l'or rend comme du plastique jaune) et le bleu nuit. `lighting.ts` : lumière douce, et une source qui isole `chair-waiting`. `mountScene` écoute `webglcontextlost`, appelle `onLost` et libère tout.

- [ ] **Step 4: Lancer les tests pour vérifier qu'ils passent**

Run: `npm test -- room`
Expected: PASS (4 tests)

- [ ] **Step 5: Capturer une image de la salle et la montrer au client**

Run: `npm run dev`, puis capturer la scène à la progression 0 et à la progression 1.
Expected: deux images — l'entrée, et la chaise qui attend.

- [ ] **Step 6: ARRÊT. Attendre la validation du client sur ces images.**

La spec §7.8 l'impose : le client a approuvé une technique, pas une esthétique, et n'a fourni aucune référence visuelle. **Ne pas construire la chorégraphie avant cette validation.** Si les images sont refusées, retravailler matériaux, lumière et proportions, et remontrer.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: static 3D room built from content data"
```

---

### Task 5: Le scroll fait entrer dans la salle

**Files:**
- Create: `src/scene/choreography.ts`
- Modify: `src/scene/mount.ts`, `src/styles/main.css`
- Test: `tests/choreography.test.ts`

**Interfaces:**
- Consumes: `SceneHandle` (Tâche 4).
- Produces:
```ts
export function clampProgress(raw: number): number;                      // borné à [0, 1]
export function cameraAt(p: number): { position: [number, number, number]; lookAt: [number, number, number] };
export function panelOpacityAt(p: number, index: number, total: number): number;  // [0, 1]
export function pinnedHeightPx(viewportHeight: number): number;
```

- [ ] **Step 1: Écrire les tests qui échouent**

```ts
test('la progression est bornée quoi qu’il arrive', () => {
  expect(clampProgress(-3)).toBe(0);
  expect(clampProgress(42)).toBe(1);
  expect(clampProgress(NaN)).toBe(0);
});

test('la caméra avance sans jamais reculer', () => {
  const z = [0, 0.25, 0.5, 0.75, 1].map(p => cameraAt(p).position[2]);
  expect(z).toEqual([...z].sort((a, b) => b - a));
});

test('à la fin, la caméra regarde la chaise qui attend', () => {
  expect(cameraAt(1).lookAt).toEqual(CHAIR_WAITING_POSITION);
});

test('un saut brutal de progression laisse un état final cohérent', () => {
  const handle = mountScene(canvas, SITE, () => {});
  handle.setProgress(clampProgress(0));
  handle.setProgress(clampProgress(999));
  expect(cameraAt(1)).toEqual(cameraAt(clampProgress(999)));
  handle.dispose();
});

test('le segment épinglé se raccourcit sur écran court', () => {
  expect(pinnedHeightPx(360)).toBeLessThan(pinnedHeightPx(900));
  expect(pinnedHeightPx(360)).toBeGreaterThan(0);
});

test('chaque panneau a son moment, et le dernier est visible à la fin', () => {
  expect(panelOpacityAt(0, 3, 4)).toBe(0);
  expect(panelOpacityAt(1, 3, 4)).toBe(1);
});
```

- [ ] **Step 2: Lancer les tests pour vérifier qu'ils échouent**

Run: `npm test -- choreography`
Expected: FAIL — `clampProgress` non définie.

- [ ] **Step 3: Implémenter la chorégraphie et la brancher**

Les quatre fonctions sont **pures** : c'est ce qui les rend testables. `mount.ts` les câble à Lenis et à un `IntersectionObserver` sur le segment épinglé, et ne redessine que lorsque la progression a changé. `pinnedHeightPx` plafonne la hauteur épinglée pour qu'un téléphone en paysage n'emprisonne pas le défilement.

- [ ] **Step 4: Lancer les tests pour vérifier qu'ils passent**

Run: `npm test -- choreography`
Expected: PASS (6 tests)

- [ ] **Step 5: Vérifier à la main le scroll avant/arrière et la sortie du segment**

Run: `npm run dev`
Expected: on entre, on ressort, on remonte — jamais de blocage, jamais d'état figé.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: scroll-driven entry into the room"
```

---

### Task 6: Effets au curseur et relief au survol

**Files:**
- Create: `src/dom/cursor.ts`, `src/dom/tilt.ts`
- Modify: `src/main.ts`
- Test: `tests/cursor.test.ts`

**Interfaces:**
- Consumes: rien.
- Produces:
```ts
export function mountCursor(root: HTMLElement, win: Window): () => void;  // sans effet si (pointer: fine) est faux
export function tiltFromPointer(rect: DOMRect, x: number, y: number): { rx: number; ry: number };
export function magnetOffset(rect: DOMRect, x: number, y: number, strength?: number): { dx: number; dy: number };
```

- [ ] **Step 1: Écrire les tests qui échouent**

```ts
test('aucun curseur personnalisé sur un appareil tactile', () => {
  mountCursor(root, winWith({ pointerFine: false }));
  expect(root.querySelector('[data-cursor]')).toBeNull();
});

test('le centre d’une carte ne l’incline pas', () => {
  expect(tiltFromPointer(rect(0, 0, 200, 100), 100, 50)).toEqual({ rx: 0, ry: 0 });
});

test('les coins inclinent en sens opposés', () => {
  const a = tiltFromPointer(rect(0, 0, 200, 100), 0, 0);
  const b = tiltFromPointer(rect(0, 0, 200, 100), 200, 100);
  expect(Math.sign(a.rx)).toBe(-Math.sign(b.rx));
});

test('l’aimantation reste dans les limites du bouton', () => {
  const { dx, dy } = magnetOffset(rect(0, 0, 120, 44), 200, 100);
  expect(Math.abs(dx)).toBeLessThanOrEqual(60);
  expect(Math.abs(dy)).toBeLessThanOrEqual(22);
});
```

- [ ] **Step 2: Lancer les tests pour vérifier qu'ils échouent**

Run: `npm test -- cursor`
Expected: FAIL — `mountCursor` non définie.

- [ ] **Step 3: Implémenter les trois fonctions**

`mountCursor` sort immédiatement si `win.matchMedia('(pointer: fine)').matches` est faux. Les animations n'utilisent que `transform` et `opacity`.

- [ ] **Step 4: Lancer les tests pour vérifier qu'ils passent**

Run: `npm test -- cursor`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: pointer-guarded custom cursor, magnetic buttons, card tilt"
```

---

### Task 7: Image de repli et garde-fou de poids

**Files:**
- Create: `scripts/render-fallback.ts`, `scripts/check-budget.ts`
- Modify: `package.json`, `src/dom/sections.ts`
- Test: `tests/budget.test.ts`

**Interfaces:**
- Consumes: la scène (Tâche 4).
- Produces:
```ts
export function firstPaintBytes(distDir: string): number;   // HTML + CSS + JS d'entrée + image de repli + logo
export function assertBudget(distDir: string, maxBytes: number): void;  // lève si dépassé
```

- [ ] **Step 1: Écrire les tests qui échouent**

```ts
test('firstPaintBytes ignore le paquet 3D chargé après la décision', () => {
  expect(firstPaintBytes(fixture('dist-ok'))).toBeLessThan(500 * 1024);
});

test('assertBudget lève quand le premier affichage dépasse 500 Ko', () => {
  expect(() => assertBudget(fixture('dist-too-big'), 500 * 1024)).toThrow(/500/);
});
```

- [ ] **Step 2: Lancer les tests pour vérifier qu'ils échouent**

Run: `npm test -- budget`
Expected: FAIL — `firstPaintBytes` non définie.

- [ ] **Step 3: Implémenter les deux scripts et ré-encoder le logo**

`render-fallback.ts` ouvre la scène avec Playwright, se place à la progression 0, capture et écrit `public/fallback/room.webp`. `sections.ts` l'utilise comme fond du héros en mode repli. Ré-encoder `speaking-room.png` (336 Ko aujourd'hui) en WebP : c'est deux tiers du budget à lui seul. Brancher `check-budget` dans le script `build`.

- [ ] **Step 4: Lancer les tests et la construction**

Run: `npm test -- budget && npm run build`
Expected: PASS, et la construction réussit sous les 500 Ko.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: build-time fallback render and first-paint budget guard"
```

---

### Task 8: Finitions et vérification sur appareil réel

**Files:**
- Modify: `index.html`, `src/styles/main.css`
- Create: `public/og.webp`

- [ ] **Step 1: Métadonnées de partage**

`<title>`, description, et carte de partage Open Graph construite à partir de l'image de la salle — le site est fait pour être envoyé sur WhatsApp.

- [ ] **Step 2: Vérifier le contraste de l'or**

Expected: l'or sur bleu nuit passe le ratio 4.5:1. Sur fond clair, il ne sert jamais de couleur de texte.

- [ ] **Step 3: Parcours clavier complet**

Expected: on atteint chaque porte disponible à la touche Tab, avec un contour visible.

- [ ] **Step 4: Essai sur un vrai téléphone Android**

Run: `npm run dev -- --host`, puis ouvrir depuis le téléphone sur le réseau local.
Expected: soit 60 images/seconde en mode complet, soit bascule propre vers le repli. Vérifier aussi en ouvrant le lien **depuis WhatsApp**, pour passer par le navigateur intégré.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: share metadata, contrast and keyboard pass"
```

---

## Ce qui reste suspendu au client

Ces valeurs sont des créneaux vides dans `src/content.ts`. Le site se construit et se déploie sans elles ; les sections concernées ne s'affichent simplement pas.

- `contact.whatsappE164` — sans lui, aucune porte WhatsApp.
- `contact.address`, `contact.hours` — sans eux, pas de section « venir au local ».
- `testimonials` — vide, la section disparaît.
- Logo vectoriel — sans lui, le logo reste une image plate au-dessus de la porte au lieu d'un objet en relief.
