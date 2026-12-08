import { expect, test } from 'vitest';
import { SITE } from '../src/content';
import { sectionsHtml } from '../src/dom/sections';
import { injectSections, prerenderPlugin } from '../scripts/prerender';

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
  const out = prerenderPlugin(SITE).transformIndexHtml('<body><div id="app"></div></body>');

  expect(out).toContain('Ici, on parle');
  expect(out).not.toContain('<div id="app"></div>');
});
