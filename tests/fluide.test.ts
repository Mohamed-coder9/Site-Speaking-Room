import { fondLePlusCharge, grilleDe, mountFluide, peutFluide } from '../src/dom/fluide';
import { contraste, creme, rvb } from './helpers/contraste';
import { jeton } from './helpers/css';
import { CSS, bloc, propriete } from './helpers/css';

beforeEach(() => {
  document.body.innerHTML = '';
});

/** Une fenêtre de test : rien de ce que le fluide demande n'est pris au monde. */
function fenetre(o: Partial<{ w: number; h: number; dpr: number; reduit: boolean }> = {}) {
  const { w = 1280, h = 860, dpr = 1, reduit = false } = o;
  return {
    innerWidth: w,
    innerHeight: h,
    devicePixelRatio: dpr,
    matchMedia: (q: string) => ({ matches: q.includes('reduce') ? reduit : false }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  } as unknown as Window;
}

test('la grille suit la forme de l’écran', () => {
  // Une grille carrée sur un écran large étire le fluide : les tourbillons
  // deviennent des ovales, et ça se voit immédiatement.
  const g = grilleDe(1280, 860, 128);
  expect(g.largeur / g.hauteur).toBeCloseTo(1280 / 860, 1);
  expect(Math.max(g.largeur, g.hauteur)).toBe(128);
});

test('la grille ne descend jamais sous le minimum utile', () => {
  // Sous une trentaine de cellules la pression ne converge plus et le champ
  // se fige en damier.
  const g = grilleDe(320, 2000, 64);
  expect(Math.min(g.largeur, g.hauteur)).toBeGreaterThanOrEqual(32);
});

test('la grille est faite d’entiers', () => {
  const g = grilleDe(1365, 767, 100);
  expect(Number.isInteger(g.largeur)).toBe(true);
  expect(Number.isInteger(g.hauteur)).toBe(true);
});

test('pas de fluide quand le mouvement est refusé', () => {
  // Une simulation qui tourne en permanence est exactement ce que ce réglage
  // demande d'éviter.
  expect(peutFluide(fenetre({ reduit: true }), null)).toBe(false);
});

test('pas de fluide sans WebGL2', () => {
  // Le repli n'est pas une version dégradée : c'est la page telle qu'elle est
  // aujourd'hui, globe compris.
  expect(peutFluide(fenetre(), null)).toBe(false);
});

test('rien n’est posé dans la page quand le fluide ne peut pas tourner', () => {
  const demonter = mountFluide(document.body, fenetre({ reduit: true }));
  expect(document.querySelector('.fluide')).toBeNull();
  expect(typeof demonter).toBe('function');
  demonter();
});

test('le canevas se pose derrière le contenu et ne prend aucun clic', () => {
  // Il réagit au passage du curseur, jamais à ses clics : s'il les prenait,
  // plus un seul bouton de la page ne répondrait.
  const b = bloc('.fluide');
  expect(b).toMatch(/pointer-events:\s*none/);
  expect(b).toMatch(/position:\s*fixed/);
  // z-index négatif, et c'est la seule valeur qui marche. À 0 le canevas se
  // range avec les éléments positionnés de la page et se fait peindre par la
  // première section venue — le fond de la page, lui, est peint plus bas
  // encore, donc le fluide reste visible au-dessus de lui.
  expect(Number(propriete('.fluide', 'z-index'))).toBeLessThan(0);
});

test('le premier écran ne peint pas un fond par-dessus le fluide', () => {
  // Le fluide est la matière de la page. Un dégradé opaque dessiné à la main
  // sur la même surface le cache entièrement — et c'est précisément le halo
  // peint que le fluide remplace. Les bandes, elles, ont le droit : ce sont
  // des feuilles posées sur le fond, pas le fond.
  expect(bloc('.hero'), 'le hero ne peint aucun fond').not.toMatch(/background:/);
  // Et le dégradé qu'il peignait ne survit nulle part : un jeton laissé
  // derrière reparaît au premier thème que l'on retouche.
  expect(CSS, 'le jeton du fond de héros a disparu').not.toMatch(/--hero-bg/);
});

test('le texte tient le plancher sur la matière la plus chargée', () => {
  // Le canevas ne se relit pas depuis la page, et une capture ne prouve rien
  // sur l'image suivante. Alors on borne : la couleur la plus chargée que le
  // shader puisse produire, et chaque rôle de texte mesuré dessus.
  const fond = fondLePlusCharge(rvb(jeton('bg')), rvb(creme('gold')));

  const planchers: [string, number][] = [
    ['ink', 4.5],
    ['ink-soft', 4.5],
    ['gold-text', 4.5],
    ['gold-deep', 3],
  ];
  for (const [role, plancher] of planchers) {
    const c = contraste(rvb(creme(role)), fond);
    expect(c, `--${role} sur la matière pleine : ${c.toFixed(2)}:1`).toBeGreaterThanOrEqual(
      plancher,
    );
  }
});
