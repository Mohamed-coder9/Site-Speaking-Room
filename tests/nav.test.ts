import { expect, test, beforeEach } from 'vitest';

import { SITE } from '../src/content';
import { sectionsHtml } from '../src/dom/sections';
import { mountStickyBar } from '../src/dom/stickyBar';
import { NAV_ANCHORS, currentAnchor, mountNav } from '../src/dom/nav';
import { CSS } from './helpers/css';

/**
 * Se repérer dans la page.
 *
 * La vitrine n'avait aucune navigation : ni bandeau, ni menu, ni retour en
 * haut. Avec huit sections et l'identité du club en plus, on défilait à
 * l'aveugle sans jamais savoir où on en était ni combien il restait.
 */

beforeEach(() => {
  document.body.innerHTML = '';
});

test('chaque ancre du bandeau vise une section qui existe', () => {
  // Une ancre morte ne fait rien et ne dit rien : le clic ne bouge pas la page
  // et le visiteur croit que le site est cassé.
  const html = sectionsHtml(SITE);
  expect(NAV_ANCHORS).toHaveLength(4);
  for (const a of NAV_ANCHORS) expect(html).toContain(`id="${a.id}"`);
});

test('le bandeau ne précède pas le lien d’évitement dans la tabulation', () => {
  // Sinon la première tabulation tombe sur le logo du bandeau et le lien
  // d'évitement, qui existe pour être le tout premier arrêt, ne sert plus.
  document.body.innerHTML = '<a class="skip" href="#contenu">x</a><div id="app"></div>';
  mountNav(document.body, SITE, window);
  expect(document.body.querySelector('a')!.className).toBe('skip');
});

test('un seul élément collant sur téléphone', () => {
  // Un bandeau en haut ET une barre en bas, sur un écran de 812 px, mangent un
  // quart de la hauteur utile. Chaque régime en a un seul.
  expect(CSS).toMatch(/\.topbar \{[^}]*display: none/);
  expect(CSS).toMatch(/@media \(min-width: 768px\)[\s\S]{0,900}?\.topbar \{ display: flex; \}/);
  expect(CSS).toMatch(/@media \(min-width: 768px\)[\s\S]{0,900}?\.sticky-bar \{ display: none; \}/);
});

test('la section en cours est celle qu’on lit, pas la suivante', () => {
  expect(currentAnchor(['dimanche', 'offres'])).toBe('dimanche');
  expect(currentAnchor(['hero'])).toBeNull();
  expect(currentAnchor([])).toBeNull();
});

test('les cibles tactiles font au moins 44 px', () => {
  // `[^{]*` : ces règles sont groupées avec leur voisine, et dupliquer le
  // sélecteur pour satisfaire un test serait une pire feuille de style.
  for (const sel of ['\\.topbar a', '\\.sticky-bar \\.btn', '\\.to-top']) {
    const bloc = new RegExp(`${sel}[^{]*\\{([^}]*)\\}`).exec(CSS)![1];
    expect(bloc).toMatch(/min-height:\s*44px/);
  }
});

test('la barre basse ouvre la liste des sections', () => {
  mountStickyBar(document.body, SITE.contact);
  const bouton = document.body.querySelector('[data-door="sections"]')!;
  expect(bouton.getAttribute('aria-expanded')).toBe('false');
  expect(document.body.querySelectorAll('.bar-sections a')).toHaveLength(4);
});

test('le retour en haut ferme la page', () => {
  expect(sectionsHtml(SITE)).toMatch(/class="to-top" href="#contenu"/);
});
