import { beforeEach } from 'vitest';
import { SITE } from '../src/content';
import { renderSections, sectionsHtml } from '../src/dom/sections';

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

test('la section des membres disparaît quand il n’y en a aucun', () => {
  renderSections(root, SITE);
  expect(root.querySelector('[data-section="members"]')).not.toBeNull();
  renderSections(root, { ...SITE, members: [] });
  expect(root.querySelector('[data-section="members"]')).toBeNull();
});

test('chaque membre paraît avec son portrait', () => {
  renderSections(root, SITE);
  const cartes = [...root.querySelectorAll('[data-member]')];
  expect(cartes).toHaveLength(SITE.members.length);
  expect(cartes.every((c) => c.querySelector('img[src^="/photos/"]') !== null)).toBe(true);
});

test('aucune photo de groupe ne subsiste dans la page', () => {
  renderSections(root, SITE);
  const srcs = [...root.querySelectorAll('img')].map((i) => i.getAttribute('src') ?? '');
  expect(srcs.filter((s) => /local\.webp|distinction\.webp/.test(s))).toEqual([]);
});

test("rôle et mots ne laissent pas d'élément vide quand le club n'en publie pas", () => {
  const nu = { ...SITE.members[0]!, role: '', words: '' };
  renderSections(root, { ...SITE, members: [nu] });
  const carte = root.querySelector('[data-member]');
  expect(carte?.querySelector('blockquote')).toBeNull();
  expect(carte?.querySelector('[data-role]')).toBeNull();
});

test('aucun lien WhatsApp mort quand le numéro est vide', () => {
  renderSections(root, { ...SITE, contact: { ...SITE.contact, whatsappE164: '' } });
  expect(root.querySelector('a[href^="https://wa.me"]')).toBeNull();
  expect(root.querySelectorAll('a[href=""], a:not([href])')).toHaveLength(0);
});

test('la section adresse disparaît tant que l’adresse est vide', () => {
  renderSections(root, { ...SITE, contact: { ...SITE.contact, address: '' } });
  expect(root.querySelector('[data-section="address"]')).toBeNull();
});

test('les tarifs du club sont affichés sur leur carte', () => {
  renderSections(root, SITE);
  const prix = [...root.querySelectorAll('[data-section="offers"] .price')].map(
    (e) => e.textContent,
  );

  expect(prix).toContain('25 000 F CFA / mois');
  expect(prix).toContain('35 000 F CFA');
});

test('une offre sans tarif publié n’affiche pas de prix vide', () => {
  renderSections(root, { ...SITE, offers: SITE.offers.map((o) => ({ ...o, price: null })) });

  expect(root.querySelectorAll('[data-section="offers"] .price')).toHaveLength(0);
});

test('le tarif du test de niveau est annoncé avant les offres', () => {
  renderSections(root, SITE);
  const section = root.querySelector('[data-section="offers"]') as HTMLElement;

  expect(section.textContent).toContain('2 000 F CFA');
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

test('la page offre un repère principal où le lien d’évitement peut atterrir', () => {
  const html = sectionsHtml(SITE);

  expect(html).toContain('<main id="contenu" tabindex="-1">');
  expect(html).toContain('</main>');
});

test('le nom du club n’est pas annoncé deux fois dans le pied de page', () => {
  const root = document.createElement('div');
  renderSections(root, SITE);
  const footer = root.querySelector('footer') as HTMLElement;

  const announced = [...footer.querySelectorAll('img')].map((i) => i.getAttribute('alt'));
  expect(announced.filter((a) => a === 'Speaking Room')).toHaveLength(0);
});

test('les numéros d’étape sont décoratifs, pas du contenu lu', () => {
  const root = document.createElement('div');
  renderSections(root, SITE);

  for (const num of root.querySelectorAll('.num')) {
    expect(num.getAttribute('aria-hidden')).toBe('true');
  }
  expect(root.querySelectorAll('.num').length).toBeGreaterThan(0);
});

test('le numéro du club ouvre bien les portes du site', () => {
  renderSections(root, SITE);

  expect(root.querySelectorAll('a[href^="https://wa.me/22394199360"]').length).toBeGreaterThan(0);
});

test('le local et ses horaires sont affichés', () => {
  renderSections(root, SITE);
  const section = root.querySelector('[data-section="address"]') as HTMLElement;

  expect(section).not.toBeNull();
  expect(section.textContent).toContain('ACI 2000');
  expect(section.textContent).toContain('dimanche');
});

test('le globe est rendu hors du héros, pour traverser toute la page', () => {
  const html = sectionsHtml(SITE);
  const avantMain = html.slice(0, html.indexOf('<main'));

  expect(avantMain).toContain('data-globe');
});

test('la pile de verre et l’arc ont cédé la place au globe', () => {
  renderSections(root, SITE);

  expect(root.querySelector('.stack')).toBeNull();
  expect(root.querySelector('.arc')).toBeNull();
  expect(root.querySelector('[data-globe]')).not.toBeNull();
});

test('le globe est décoratif : il n’est pas lu à voix haute', () => {
  renderSections(root, SITE);
  const globe = root.querySelector('[data-globe]') as HTMLElement;

  expect(globe.getAttribute('aria-hidden')).toBe('true');
});

test('les arcs se tracent par longueur normalisée, sans mesurer le DOM', () => {
  renderSections(root, SITE);
  const arcs = [...root.querySelectorAll('[data-globe-arcs] path')];

  expect(arcs.length).toBeGreaterThan(0);
  expect(arcs.every((a) => a.getAttribute('pathLength') === '1')).toBe(true);
});
