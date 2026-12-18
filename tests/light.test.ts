import { expect, test } from 'vitest';

import { sunAt } from '../src/dom/light';
import { ARRIVE_LIFT } from '../src/dom/depth';
import { CSS, bloc, jeton } from './helpers/css';

/**
 * Une seule source de lumière gouverne la page.
 *
 * Tout le relief du site en dépend : l'éclat du globe, son terminateur, le
 * filet d'arête des surfaces, l'orientation de chaque ombre. Si la source se
 * contredit quelque part, la page cesse d'être éclairée et redevient dessinée.
 * Ces tests gardent les deux choses qu'on ne peut pas voir à l'œil : qu'elle
 * descend sans jamais remonter, et qu'elle se fige quand on demande moins de
 * mouvement.
 */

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

/* ---------- les jetons que la feuille de style en tire ---------- */

test('toute ombre du système part vers le bas-gauche', () => {
  // Une ombre centrée ne dit pas d'où vient la lumière : elle dit qu'il n'y en
  // a pas. Le premier décalage est horizontal, le second vertical.
  for (const nom of ['shadow-contact', 'shadow-halo']) {
    const [x, y] = [...jeton(nom).matchAll(/(-?[\d.]+)px/g)].map((m) => Number(m[1]));
    expect(x).toBeLessThanOrEqual(0);
    expect(y).toBeGreaterThan(0);
  }
});

test('les ombres sont chaudes, jamais grises', () => {
  // Un gris neutre sur un fond crème se lit comme de la saleté.
  for (const nom of ['shadow-contact', 'shadow-halo']) {
    const m = /rgba\((\d+),\s*(\d+),\s*(\d+)/.exec(jeton(nom));
    expect(m).not.toBeNull();
    expect(Number(m![1])).toBeGreaterThan(Number(m![3]));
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
  // La déclaration, pas le mot : la feuille explique utilement l'interdiction
  // en commentaire, et interdire de l'expliquer n'attrape aucun flou de plus.
  expect(CSS).not.toMatch(/backdrop-filter\s*:/);
});

test('les valeurs de repli de :root sont exactement la source au départ', () => {
  // Sous mouvement réduit, `mountMotion` sort avant la trame de défilement :
  // ces valeurs-là sont tout ce que la page aura jamais. Si elles dérivent de
  // `sunAt(0)`, c'est précisément la page la plus fragile qui est mal éclairée.
  const depart = sunAt(0);
  expect(Number(jeton('sun-x'))).toBeCloseTo(depart.x, 4);
  expect(Number(jeton('sun-y'))).toBeCloseTo(depart.y, 4);
  expect(Number(jeton('sun-len'))).toBeCloseTo(depart.length, 4);
});

test('les jetons de lumière ne sont déclarés qu’une fois', () => {
  // §7.7 : une déclaration par thème, c'est le même travail cinq fois. Les
  // quatre thèmes non servis héritent de `:root` sans réglage.
  for (const nom of ['sun-x', 'sun-y', 'sun-len', 'shadow-contact', 'shadow-halo', 'edge-light', 'space']) {
    expect([...CSS.matchAll(new RegExp(`--${nom}:`, 'g'))]).toHaveLength(1);
  }
});

test("un groupe qui s'anime garde sa course libre sous lui", () => {
  // `arriveAt` descend chaque élément de ARRIVE_LIFT px et le remonte. Un
  // groupe qui finit à moins que ça du bloc suivant écrit donc par-dessus lui
  // — et comme l'arrivée est liée au défilement et non au temps, elle ne se
  // termine jamais tant que le lecteur ne bouge plus : le chevauchement dure
  // aussi longtemps qu'il s'arrête pour lire. Mesuré à 1280 px : 11 px entre
  // les promesses et la note, 20 entre les destinations et l'avertissement,
  // 27 entre les rôles et les activités, 50 entre les offres et le tableau.
  const regle = bloc('[data-arrive-group]:not(:last-child)');
  const px = /margin-bottom:\s*([\d.]+)px/.exec(regle);
  expect(px, 'la réserve doit être en px, comparable à la course').not.toBeNull();
  expect(Number(px![1])).toBeGreaterThanOrEqual(ARRIVE_LIFT);
});
