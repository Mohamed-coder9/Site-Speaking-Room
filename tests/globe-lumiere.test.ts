import { expect, test } from 'vitest';

import { SITE } from '../src/content';
import { sectionsHtml } from '../src/dom/sections';
import { bloc } from './helpers/css';

/**
 * Le globe obéit à la source, comme le reste de la page.
 *
 * Il était éclairé du haut-gauche — son éclat, sa face, son ombre portée — pendant
 * que le système de lumière pose la source en haut à droite. C'est exactement ce
 * que §7.1 appelle « une seule ombre mal orientée et tout s'effondre » : une
 * sphère dont le reflet contredit l'ombre des cartes se lit comme un dessin
 * collé sur la page, jamais comme un objet posé dedans.
 *
 * Les méridiens visibles du seul côté éclairé sont ce qui fait lire un globe
 * plutôt qu'une boule : sans eux, la sphère n'a pas de surface qui tourne.
 */

const html = sectionsHtml(SITE);

test("l'éclat spéculaire est décalé vers la source", () => {
  // Porté par l'ellipse, pas par la géométrie du dégradé : `cx` et `cy` en CSS
  // sont fiables sur une `<ellipse>`, bien moins sur un `<radialGradient>`.
  const regle = bloc('.globe-spec');
  expect(regle).toMatch(/cx:\s*calc\([^;]*var\(--sun-x\)/);
  expect(regle).toMatch(/cy:\s*calc\([^;]*var\(--sun-y\)/);

  // Et l'attribut de repli, pour un navigateur sans géométrie en CSS, doit
  // déjà placer l'éclat à droite du centre.
  const spec = /<ellipse class="globe-spec"[^>]*>/.exec(html)![0];
  expect(Number(/cx="(\d+)"/.exec(spec)![1])).toBeGreaterThan(200);
});

test('la face du globe est éclairée du côté de la source', () => {
  for (const id of ['globe-face', 'globe-shade']) {
    const g = new RegExp(`<radialGradient id="${id}"[^>]*>`).exec(html)![0];
    expect(Number(/cx="(\d+)%"/.exec(g)![1])).toBeGreaterThan(50);
  }
});

test('les méridiens ne se voient que du côté éclairé', () => {
  expect(html).toMatch(/<mask id="globe-lit"/);
  expect(html).toMatch(/class="globe-grid"[^>]*mask="url\(#globe-lit\)"/);
});

test('le masque des méridiens suit la source', () => {
  expect(bloc('.globe-lit-disc')).toMatch(/cx:\s*calc\([^;]*var\(--sun-x\)/);
});

test("le globe a son ombre de contact, du côté opposé à la source", () => {
  expect(html).toMatch(/class="globe-contact"/);
  const regle = bloc('.globe-contact');
  // La source est à droite : le contact part vers la gauche, et s'allonge avec
  // elle quand elle descend.
  expect(regle).toMatch(/cx:\s*calc\(200px - \(var\(--sun-x\)/);
  expect(regle).toMatch(/rx:\s*calc\([^;]*var\(--sun-len\)/);
});

test("l'ombre portée du globe tombe vers le bas-gauche", () => {
  const ombre = /<circle class="globe-ombre"[^>]*>/.exec(html)![0];
  expect(Number(/cx="(\d+)"/.exec(ombre)![1])).toBeLessThan(200);
  expect(Number(/cy="(\d+)"/.exec(ombre)![1])).toBeGreaterThan(200);
});

test("l'océan reste bleu et les terres dorées", () => {
  // Garde-fou §7.3 : pas de boule d'or. Les trois maquettes en montraient une,
  // mais c'était leur constante, pas ce qui était choisi — et une sphère dorée
  // sur un fond crème perd son terminateur et ses continents.
  const face = /<radialGradient id="globe-face"[\s\S]*?<\/radialGradient>/.exec(html)![0];
  expect(face).toMatch(/#36488A/);
  expect(html).toMatch(/<linearGradient id="globe-or"/);
});
