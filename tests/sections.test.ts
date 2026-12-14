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

test('la section de l’équipe disparaît quand il n’y a personne à montrer', () => {
  renderSections(root, SITE);
  expect(root.querySelector('[data-section="team"]')).not.toBeNull();
  renderSections(root, { ...SITE, team: [], voices: [] });
  expect(root.querySelector('[data-section="team"]')).toBeNull();
});

test('chaque fiche porte un portrait, un nom, un rôle et une phrase', () => {
  renderSections(root, SITE);
  const fiches = [...root.querySelectorAll('[data-member]')];
  expect(fiches).toHaveLength(SITE.team.length);
  expect(
    fiches.every(
      (f) =>
        f.querySelector('img[src^="/photos/"]') !== null &&
        f.querySelector('[data-role]') !== null &&
        f.querySelector('[data-bio]') !== null,
    ),
  ).toBe(true);
});

test('les voix paraissent à part : un visage, un nom, et pas de rôle', () => {
  renderSections(root, SITE);
  const voix = [...root.querySelectorAll('[data-voice]')];
  expect(voix).toHaveLength(SITE.voices.length);
  expect(voix.every((v) => v.querySelector('[data-role]') === null)).toBe(true);
  expect(voix.every((v) => v.querySelector('img[src^="/photos/"]') !== null)).toBe(true);
});

test('aucune photo de groupe ne subsiste dans la page', () => {
  renderSections(root, SITE);
  const srcs = [...root.querySelectorAll('img')].map((i) => i.getAttribute('src') ?? '');
  expect(srcs.filter((s) => /local\.webp|distinction\.webp/.test(s))).toEqual([]);
});

test('« Nous écrire » et « Je m’inscris » ne portent pas le même message', () => {
  renderSections(root, SITE);
  const inscription = root.querySelector('[data-door="inscription"]')?.getAttribute('href') ?? '';
  const ecrire = root.querySelector('[data-door="contact"]')?.getAttribute('href') ?? '';
  expect(inscription).not.toBe(ecrire);
  expect(decodeURIComponent(ecrire)).not.toMatch(/inscrire/);
});

test("l'e-mail et le TikTok du club sont atteignables depuis la page", () => {
  renderSections(root, SITE);
  expect(root.querySelector('a[href^="mailto:"]')).not.toBeNull();
  expect(root.querySelector('a[href*="tiktok.com"]')).not.toBeNull();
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
