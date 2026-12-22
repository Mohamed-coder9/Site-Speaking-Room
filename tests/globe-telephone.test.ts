import { expect, test } from 'vitest';

import { SITE } from '../src/content';
import { sectionsHtml } from '../src/dom/sections';
import { CSS, bloc } from './helpers/css';

/**
 * Sur téléphone, le globe n'est plus caché.
 *
 * C'était le deuxième reproche du propriétaire, et le livrer encore caché
 * revenait à ne pas avoir fait le travail. Il reçoit trois bandes à lui : le
 * texte au-dessus sur fond uni, le globe en dessous dans la sienne. Le
 * contraste est préservé par la séparation dans l'espace, pas par la
 * dissimulation.
 *
 * Trois bandes et non une : une seule, dans l'accueil, enfermerait le globe
 * dans son premier acte, et le visiteur sur téléphone ne verrait jamais ni les
 * arcs ni la fonte en bulle — les deux tiers de ce qui a été construit.
 */

const html = sectionsHtml(SITE);

test('les trois actes existent dans le HTML prérendu', () => {
  // Pas posés par le script : un navigateur qui bloque les modules doit voir
  // une page entière, pas une page trouée.
  expect([...html.matchAll(/data-globe-act="/g)]).toHaveLength(3);
});

test('une seule borne sépare le globe fixé des bandes', () => {
  // Le bug des 939 px ne se reproduit pas : `max-width: 767px` face à
  // `min-width: 768px` laisse un trou sur un écran à mise à l'échelle
  // fractionnaire, et le globe y reparaît sans son décalage — en plein texte.
  expect(CSS).not.toMatch(/@media \(max-width: 7\d\dpx\)[\s\S]{0,400}?\.globe-(stage|band)/);
  // Les deux déclarations doivent vivre dans la MÊME requête, pas seulement
  // à portée de regard l'une de l'autre : un compte de caractères se dérègle
  // dès qu'un commentaire s'intercale, et ne prouvait déjà rien.
  // Plusieurs requêtes partagent cette borne : on prend celle qui parle du
  // globe, pas la première venue.
  const bloc768 =
    CSS.split('@media (min-width: 768px) {')
      .slice(1)
      // `\r?\n` : git reecrit la feuille en fins de ligne Windows au gre des
      // changements de branche, et un decoupage sur `\n` seul rendait alors
      // des blocs vides.
      .map((r) => { const i = r.search(/\r?\n\}\r?\n/); return i === -1 ? r : r.slice(0, i); })
      .find((r) => r.includes('.globe-stage {')) ?? '';
  expect(bloc768).toMatch(/\.globe-stage \{ display: grid; \}/);
  expect(bloc768).toMatch(/\.globe-band \{ display: none; \}/);
});

test('aucun texte ne partage une bande avec le globe', () => {
  const bandes = [...html.matchAll(/<div class="globe-band"[^>]*>([\s\S]*?)<\/div>\s*(?=<section|<footer)/g)];
  expect(bandes).toHaveLength(3);
  for (const m of bandes) {
    expect(m[1].replace(/<svg[\s\S]*<\/svg>/, '').replace(/\s/g, '')).toBe('');
  }
});

test('les trois bandes jouent les trois actes dans l’ordre', () => {
  const actes = [...html.matchAll(/data-globe-act="(\d)"/g)].map((m) => m[1]);
  expect(actes).toEqual(['1', '2', '3']);
});

test('la bulle est le dernier acte, juste avant l’appel à l’action', () => {
  expect(html.indexOf('data-globe-act="3"')).toBeLessThan(html.indexOf('data-section="cta"'));
});

test('sans script, chaque bande montre déjà son propre acte', () => {
  // Les valeurs par défaut de la feuille sont le premier acte. Sans règle par
  // bande, les trois montreraient le même fil de fer sur une page prérendue.
  for (const acte of ['1', '2', '3']) {
    expect(CSS).toMatch(new RegExp(`\\[data-globe-act='${acte}'\\] \\{[^}]*--bubble:`));
  }
});

test('aucun identifiant du globe n’est en double', () => {
  // Quatre copies du même SVG : sans suffixe, chaque `url(#globe-face)` de la
  // page pointerait vers les défs de la première, et le document serait
  // invalide. Les classes, elles, se répètent — ce sont des classes.
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  expect(new Set(ids).size).toBe(ids.length);
});

test('la première bande montre la Terre, pas un fil de fer vide', () => {
  // Le premier acte a changé : la sphère est pleine dès l'arrivée. La bande
  // du téléphone portait encore l'ancien, et montrait une grille grise là où
  // le bureau montre des continents.
  const acte1 = bloc("[data-globe-act='1']");
  expect(acte1, 'l’acte 1 doit exister').toBeTruthy();
  expect(acte1).toMatch(/--texture:\s*1/);
  expect(acte1).toMatch(/--wire:\s*0/);
  // Et les mots sont là : c'est le seul endroit où le téléphone les voit.
  expect(acte1).toMatch(/--words:\s*1/);
});

test('les bandes sont bien cachées là où le globe est fixé', () => {
  // `display: none` était posé dans la requête 768, et `display: grid` juste
  // après, hors requête : à spécificité égale la dernière gagne, donc les
  // bandes restaient affichées. Mesuré : à 1280 px, deux Terres à l'écran —
  // la fixe à droite et une bande en plein milieu.
  const iNone = CSS.indexOf('.globe-band { display: none; }');
  const iGrid = CSS.search(/\.globe-band \{[^}]*display: grid/);
  expect(iNone, 'la règle qui cache doit exister').toBeGreaterThan(-1);
  expect(iGrid, 'celle qui affiche aussi').toBeGreaterThan(-1);
  expect(iGrid, 'et elle doit venir en premier').toBeLessThan(iNone);
});
