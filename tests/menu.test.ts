import { SITE } from '../src/content';
import { MENU_ENTREES, mountMenu } from '../src/dom/menu';
import { mountNav } from '../src/dom/nav';
import { mountStickyBar } from '../src/dom/stickyBar';
import { bloc, propriete, regles } from './helpers/css';

beforeEach(() => {
  document.body.innerHTML = '';
});

test('le menu liste toutes les pages, et les deux qui ne sont pas des onglets', () => {
  // Sur téléphone il n'y a pas de bandeau : ce menu est la seule navigation.
  // Il doit donc porter tout le site, pas seulement « le reste ».
  const labels = MENU_ENTREES.map((e) => e.label);
  expect(labels).toEqual([
    'Accueil',
    'Club',
    'Formation',
    'Activités',
    'Bourses',
    'À propos',
    'Contact',
  ]);
});

test('chaque entrée mène à une page, jamais au vide', () => {
  for (const e of MENU_ENTREES) {
    expect(e.href, e.label).toMatch(/^\/(?:[a-z]+\.html)?(?:#[a-z]+)?$/);
  }
});

test('les entrées sont numérotées dans l’ordre', () => {
  mountMenu(document.body, '/');
  expect(document.querySelectorAll('.menu-panel li')).toHaveLength(7);
  // Le numéro est un compteur et non un texte écrit : sur grand écran quatre
  // entrées sont cachées, et des numéros figés sauteraient de 01 à 06.
  expect(bloc('.menu-panel ol')).toMatch(/counter-reset:/);
  expect(bloc('.menu-panel li')).toMatch(/counter-increment:/);
  expect(bloc('.menu-panel [data-num]::before')).toMatch(/content:\s*counter\(/);
});

test('le menu ne répète pas ce que le bandeau affiche déjà', () => {
  // Cliquer sur les quatre points pour relire les quatre mots qui sont au-
  // dessus, c'est une liste pour rien. Sur grand écran le menu n'offre que ce
  // qui n'a pas d'onglet ; sur téléphone, où il n'y a pas d'onglets, il les
  // porte toutes.
  mountMenu(document.body, '/');
  const marquees = [...document.querySelectorAll('.menu-panel li[data-onglet]')].map(
    (li) => li.textContent,
  );
  expect(marquees).toHaveLength(4);
  for (const m of marquees) expect(m).not.toContain('Accueil');

  const cache = regles().find(
    (r) => r.sel.includes('.menu-panel li[data-onglet]') && /display:\s*none/.test(r.corps),
  );
  expect(cache, 'les entrées déjà dans le bandeau doivent se cacher').toBeDefined();
});

test('la page ouverte est marquée dans le menu', () => {
  mountMenu(document.body, '/formation.html');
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
