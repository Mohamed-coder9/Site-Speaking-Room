import { expect, test } from 'vitest';

import { DUREE, mountCompteurs, valeurAt } from '../src/dom/compteur';
import { SITE } from '../src/content';
import { pageHtml } from '../src/dom/sections';

/**
 * Les chiffres comptent en arrivant.
 *
 * Deux choses ne se voient pas a l'oeil et doivent etre tenues : que le compte
 * se pose exactement sur la valeur publiee (un compteur qui s'arrete a 405 ment
 * sur le seul resultat que le club publie), et qu'il ne bouge jamais pour qui
 * demande moins de mouvement.
 */

test('le compte part de zero et se pose sur la valeur exacte', () => {
  expect(valeurAt(406, 0)).toBe(0);
  expect(valeurAt(406, 1)).toBe(406);
});

test('le compte ne recule jamais', () => {
  let precedent = -1;
  for (let i = 0; i <= 40; i++) {
    const v = valeurAt(406, i / 40);
    expect(v).toBeGreaterThanOrEqual(precedent);
    precedent = v;
  }
});

test('hors bornes, le compte reste entre zero et la cible', () => {
  for (const p of [-4, 2, NaN]) {
    const v = valeurAt(406, p);
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThanOrEqual(406);
  }
});

test('le compte file puis se pose, il ne monte pas a vitesse constante', () => {
  // A mi-parcours il est deja passe la moitie : c'est ce qui fait qu'on voit
  // le chiffre se poser au lieu de le voir s'arreter net.
  expect(valeurAt(406, 0.5)).toBeGreaterThan(203);
});

/* ---------- ce que le montage ecrit dans la page ---------- */

type Trame = (t: number) => void;

function fausseFenetre(reduit = false): {
  win: Window;
  entrer: (el: Element) => void;
  trame: (t: number) => void;
} {
  const trames: Trame[] = [];
  let observateur: ((e: { isIntersecting: boolean; target: Element }[]) => void) | null = null;
  const win = {
    matchMedia: () => ({ matches: reduit }),
    requestAnimationFrame: (cb: Trame) => {
      trames.push(cb);
      return trames.length;
    },
    cancelAnimationFrame: () => {},
    IntersectionObserver: class {
      constructor(cb: (e: { isIntersecting: boolean; target: Element }[]) => void) {
        observateur = cb;
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    },
  } as unknown as Window;
  return {
    win,
    entrer: (el) => observateur?.([{ isIntersecting: true, target: el }]),
    trame: (t) => {
      const prochaines = trames.splice(0);
      for (const cb of prochaines) cb(t);
    },
  };
}

function page(): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = pageHtml(SITE, '');
  return root;
}

test('le chiffre final est dans la page avant tout script', () => {
  // La page est ecrite a la construction : sans JavaScript, et pour un moteur
  // de recherche, c'est 406 qui est lu, jamais 0.
  const el = page().querySelector('[data-compteur]');
  expect(el, 'un compteur doit exister').not.toBeNull();
  expect(el!.textContent).toBe('406');
});

test("le compteur revient a la valeur exacte a la fin de l'animation", () => {
  const root = page();
  const { win, entrer, trame } = fausseFenetre();
  mountCompteurs(root, win);
  const el = root.querySelector<HTMLElement>('[data-compteur]')!;

  entrer(el);
  expect(el.textContent, 'il repart de zero').toBe('0');
  trame(0);
  trame(DUREE * 0.5);
  expect(Number(el.textContent), 'il monte').toBeGreaterThan(0);
  expect(Number(el.textContent)).toBeLessThan(406);
  trame(DUREE);
  expect(el.textContent, 'et il se pose sur la valeur publiee').toBe('406');
});

test('mouvement reduit : le chiffre ne bouge jamais', () => {
  const root = page();
  const { win, entrer, trame } = fausseFenetre(true);
  mountCompteurs(root, win);
  const el = root.querySelector<HTMLElement>('[data-compteur]')!;
  entrer(el);
  trame(0);
  trame(DUREE);
  expect(el.textContent).toBe('406');
});

test('les trois chiffres comptent, pas seulement le premier', () => {
  expect(page().querySelectorAll('[data-compteur]')).toHaveLength(SITE.chiffres.length);
});
