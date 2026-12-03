import { beforeEach } from 'vitest';
import { SITE } from '../src/content';
import { renderSections } from '../src/dom/sections';

let root: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = '';
  root = document.createElement('div');
  document.body.appendChild(root);
});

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
  renderSections(root, {
    ...SITE,
    contact: { ...SITE.contact, whatsappE164: '22300000000' },
  });
  const doors = [...root.querySelectorAll('[data-door]')] as HTMLElement[];
  expect(doors.length).toBeGreaterThan(0);
  expect(doors.every((d) => d.tagName === 'A' && d.tabIndex >= 0)).toBe(true);
});
