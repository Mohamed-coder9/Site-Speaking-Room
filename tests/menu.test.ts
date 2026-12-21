import { SITE } from '../src/content';
import { MENU_ENTREES, mountMenu } from '../src/dom/menu';
import { mountNav } from '../src/dom/nav';
import { mountStickyBar } from '../src/dom/stickyBar';
import { bloc, propriete } from './helpers/css';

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
  const lignes = [...document.querySelectorAll('.menu-panel li')];
  expect(lignes).toHaveLength(7);
  expect(lignes[0].querySelector('[data-num]')!.textContent).toBe('01');
  expect(lignes[6].querySelector('[data-num]')!.textContent).toBe('07');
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
