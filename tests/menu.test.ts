import { SITE } from '../src/content';
import { MENU_ENTREES, mountMenu } from '../src/dom/menu';
import { NAV_ONGLETS, mountNav } from '../src/dom/nav';
import { mountStickyBar } from '../src/dom/stickyBar';
import { CSS, bloc, propriete, regles } from './helpers/css';

beforeEach(() => {
  document.body.innerHTML = '';
});

test('le menu liste toutes les pages, et les deux qui ne sont pas des onglets', () => {
  // Sur téléphone il n'y a pas de bandeau : ce menu est la seule navigation.
  // Il doit donc porter tout le site, pas seulement « le reste ».
  const labels = MENU_ENTREES.map((e) => e.label);
  expect(labels).toEqual([
    'Accueil',
    'Formations',
    'Certifications',
    'Bourses & Opportunités',
    'À propos',
    'Speaking Club',
    'Contact',
  ]);
});

test('chaque entrée mène à une page, jamais au vide', () => {
  for (const e of MENU_ENTREES) {
    expect(e.href, e.label).toMatch(/^\/(?:[a-z-]+\.html)?(?:#[a-z]+)?$/);
  }
});

test('le menu est le complément du bandeau, jamais son double', () => {
  // Une seule liste dans le DOM, dans l'ordre des pages. Ce que le bandeau
  // affiche déjà s'y marque, et la feuille le cache là où le bandeau est
  // visible — sur téléphone il n'y a pas d'onglets, et tout reparaît.
  mountMenu(document.body, '/formations.html');
  const lignes = [...document.querySelectorAll('.menu-panel li')];
  expect(lignes.map((li) => li.textContent)).toEqual([
    'Accueil',
    'Formations',
    'Certifications',
    'Bourses & Opportunités',
    'À propos',
    'Speaking Club',
    'Contact',
  ]);

  // Celles que le bandeau porte sont marquées, et ce sont exactement elles.
  const marquees = lignes.filter((li) => li.hasAttribute('data-onglet'));
  expect(marquees.map((li) => li.textContent)).toEqual([
    'Accueil',
    'Formations',
    'Certifications',
    'Bourses & Opportunités',
  ]);

  const cache = regles().find(
    (r) => r.sel.includes('.menu-panel li[data-onglet]') && /display:\s*none/.test(r.corps),
  );
  expect(cache, 'ce que le bandeau affiche ne se redit pas dans le menu').toBeDefined();
});

test('le marquage suit les onglets : personne ne tient deux listes', () => {
  // Changer les onglets ne doit rien demander au menu. Les deux lisent la
  // même source, donc un doublon est impossible à introduire par oubli.
  const onglets = new Set(NAV_ONGLETS.map((o) => o.href));
  mountMenu(document.body, '/');
  for (const li of document.querySelectorAll('.menu-panel li')) {
    const href = li.querySelector('a')!.getAttribute('href')!;
    expect(li.hasAttribute('data-onglet'), href).toBe(onglets.has(href));
  }
});

test('le menu ne numérote pas ses entrées', () => {
  // Une numérotation annonce une suite à parcourir dans l'ordre. Ce sont des
  // pages entre lesquelles on va et vient, pas des étapes.
  mountMenu(document.body, '/');
  expect(document.querySelector('.menu-panel [data-num]')).toBeNull();
  expect(CSS).not.toMatch(/counter-increment:\s*menu/);
});

test('la page ouverte est marquée dans le menu', () => {
  mountMenu(document.body, '/formations.html');
  const courante = document.querySelectorAll('.menu-panel a[aria-current]');
  expect(courante).toHaveLength(1);
  expect(courante[0].textContent).toContain('Formation');
});

test('le menu est replié, et le bouton le dit', () => {
  const { bouton, panneau } = mountMenu(document.body, '/');
  expect(panneau.hidden).toBe(true);
  expect(bouton.getAttribute('aria-expanded')).toBe('false');
  bouton.click();
  expect(panneau.hidden).toBe(false);
  expect(bouton.getAttribute('aria-expanded')).toBe('true');
});

test('Échap referme le menu', () => {
  const { bouton, panneau } = mountMenu(document.body, '/');
  bouton.click();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(panneau.hidden).toBe(true);
  expect(bouton.getAttribute('aria-expanded')).toBe('false');
});

test('le bouton du menu est un rond, de la hauteur des autres', () => {
  // Quatre points dans un rond, comme la référence : c'est un bouton, pas un
  // mot de plus dans le bandeau.
  expect(propriete('.menu-bouton', 'width')).toBe('48px');
  expect(propriete('.menu-bouton', 'height')).toBe('48px');
  expect(propriete('.menu-bouton', 'border-radius')).toBe('999px');
});

test('le panneau se pose sous le bandeau, pas dans le flux', () => {
  const b = bloc('.menu-panel');
  expect(b).toMatch(/position:\s*fixed/);
});

test('sur téléphone, le menu s’ouvre depuis la barre du bas', () => {
  // Pas de bandeau sous 768 px : sans ce bouton, les quatre autres pages ne
  // sont joignables nulle part.
  const nav = mountNav(document.body, SITE, '/');
  mountStickyBar(document.body, SITE.contact, nav.menu);
  const bouton = document.querySelector<HTMLButtonElement>('.sticky-bar .menu-bouton');
  expect(bouton).not.toBeNull();

  bouton!.click();
  expect(document.querySelector<HTMLDivElement>('.menu-panel')!.hidden).toBe(false);
});

test('un seul panneau dans la page, quel que soit le nombre de boutons', () => {
  const nav = mountNav(document.body, SITE, '/');
  mountStickyBar(document.body, SITE.contact, nav.menu);
  expect(document.querySelectorAll('.menu-panel')).toHaveLength(1);
});

test('la liste d’ancres de la barre du bas a disparu', () => {
  // Elle doublait le menu avec quatre ancres de sections qui n'existent plus
  // toutes sur la même page.
  mountStickyBar(document.body, SITE.contact);
  expect(document.querySelector('.bar-sections')).toBeNull();
});
