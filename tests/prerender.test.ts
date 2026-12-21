import { expect, test } from 'vitest';
import { SITE } from '../src/content';
import { sectionsHtml } from '../src/dom/sections';
import { injectSections, prerenderPlugin, slugDe } from '../scripts/prerender';

test('sectionsHtml rend la page entière sans toucher au DOM', () => {
  const html = sectionsHtml(SITE);

  expect(html).toContain('Speaking Room');
  expect(html).toContain('<h1');
});

test("injectSections pose le contenu à l'intérieur du conteneur", () => {
  const out = injectSections('<body><div id="app"></div></body>', '<p>bonjour</p>');

  expect(out).toBe('<body><div id="app"><p>bonjour</p></div></body>');
});

test('injectSections lève si le conteneur a disparu de index.html', () => {
  expect(() => injectSections('<body><div id="autre"></div></body>', '<p>x</p>')).toThrow(/#app/);
});

test("le greffon Vite écrit le contenu dans la page livrée", () => {
  const out = prerenderPlugin(SITE).transformIndexHtml('<body><div id="app"></div></body>', {
    path: '/index.html',
  });

  expect(out).toContain('de dépasser les frontières');
  expect(out).not.toContain('<div id="app"></div>');
});

test('chaque page reçoit son propre contenu, pas celui de l’accueil', () => {
  // Une seule entrée dans la construction et quatre fichiers non traités : les
  // quatre pages livreraient l'accueil, et le bandeau tournerait en rond.
  const greffon = prerenderPlugin(SITE);
  const page = (chemin: string) =>
    greffon.transformIndexHtml('<body><div id="app"></div></body>', { path: chemin });

  expect(page('/club.html')).toContain('Chacun a son rôle');
  expect(page('/formations.html')).toContain('Anglais professionnel');
  expect(page('/certifications.html')).toContain('Notre méthode');
  expect(page('/bourses.html')).toContain('bourse');
  // L'accueil est la seule à porter l'accroche.
  expect(page('/club.html')).not.toContain('de dépasser les frontières');
});

test('un chemin inconnu rend l’accueil, jamais une page vide', () => {
  expect(slugDe('/club.html')).toBe('club');
  expect(slugDe('/club')).toBe('club');
  expect(slugDe('/index.html')).toBe('');
  expect(slugDe('/')).toBe('');
  expect(slugDe('/nimporte-quoi.html')).toBe('');
});
