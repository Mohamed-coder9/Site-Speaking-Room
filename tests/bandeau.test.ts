import { SITE } from '../src/content';
import { NAV_ONGLETS, mountNav } from '../src/dom/nav';
import { PAGES } from '../src/dom/sections';
import { mountStickyBar } from '../src/dom/stickyBar';
import { rendrePage } from './helpers/site';
import { CSS, bloc, propriete, regles } from './helpers/css';

beforeEach(() => {
  document.body.innerHTML = '';
});

test('le bandeau porte quatre onglets, l’accueil en tête', () => {
  expect(NAV_ONGLETS.map((o) => o.label)).toEqual([
    'Accueil',
    'Formations',
    'Certifications',
    'Bourses',
  ]);
});

test('l’accueil est marqué quand c’est la page ouverte', () => {
  mountNav(document.body, SITE, '/');
  const courant = document.querySelectorAll('.topbar ul a[aria-current]');
  expect(courant).toHaveLength(1);
  expect(courant[0].textContent).toBe('Accueil');
});

test('un onglet ouvre une page, il ne glisse pas vers le bas', () => {
  mountNav(document.body, SITE, '/');
  const liens = [...document.querySelectorAll<HTMLAnchorElement>('.topbar ul a')];
  expect(liens).toHaveLength(4);
  // L'accueil est servie à la racine ; les autres portent leur fichier.
  expect(liens.map((a) => a.getAttribute('href'))).toEqual([
    '/',
    '/formations.html',
    '/certifications.html',
    '/bourses.html',
  ]);
});

test('le logo a quitté le bandeau', () => {
  // Il est déjà dans la page, en grand. Deux fois à l'écran, c'est une fois de
  // trop, et ça prend la place des onglets.
  mountNav(document.body, SITE, '/');
  expect(document.querySelector('.topbar-logo')).toBeNull();
  expect(document.querySelector('.topbar img')).toBeNull();
});

test('les onglets ne sont pas soulignés', () => {
  // Un trait sous chaque mot fait un bandeau de liens bruts. Le repère de la
  // page ouverte est la seule marque qui reste.
  expect(propriete('.topbar ul a', 'text-decoration')).toBe('none');
  const souligne = regles().filter(
    (r) => r.sel.includes('.topbar') && /border-bottom:\s*\d/.test(r.corps),
  );
  expect(souligne.map((r) => r.sel)).toEqual([]);
});

test('le bandeau tient le bouton du menu', () => {
  mountNav(document.body, SITE, '/');
  expect(document.querySelector('.topbar .menu-bouton')).not.toBeNull();
});

test('la page ouverte est marquée parmi les onglets', () => {
  mountNav(document.body, SITE, '/bourses.html');
  const courant = document.querySelectorAll('.topbar ul a[aria-current]');
  expect(courant).toHaveLength(1);
  expect(courant[0].textContent).toBe('Bourses');
});

test('une page sans onglet n’en marque aucun, et le menu la marque', () => {
  // Les activités n'ont pas d'onglet : le bandeau ne doit en souligner aucun
  // plutôt que d'en souligner un faux. Le menu, lui, sait où l'on est.
  mountNav(document.body, SITE, '/club.html');
  expect(document.querySelectorAll('.topbar ul a[aria-current]')).toHaveLength(0);
  const vu = document.querySelectorAll('.menu-panel a[aria-current]');
  expect(vu).toHaveLength(1);
  expect(vu[0].textContent).toBe('Speaking Club');
});

test('le bandeau n’est pas une bande, mais un îlot posé', () => {
  // Relevé sur le site de référence : aucun fond qui traverse l'écran, aucun
  // trait sous lui. Un bloc de 48 px calé dans le coin, et rien d'autre.
  const cadre = bloc('.topbar');
  expect(cadre).toMatch(/background:\s*(none|transparent)/);
  expect(cadre).not.toMatch(/border-bottom:\s*\d/);
  // Il laisse passer le clic : sinon il barrerait toute la largeur de l'écran
  // sur 48 px, invisible et infranchissable.
  expect(cadre).toMatch(/pointer-events:\s*none/);

  expect(propriete('.topbar-group', 'min-height')).toBe('48px');
  expect(propriete('.topbar-group', 'border-radius')).toBe('999px');
  expect(propriete('.topbar-group', 'pointer-events')).toBe('auto');
});

test('le bandeau ne se cache plus', () => {
  // Il s'escamotait tant que l'accueil était à l'écran. Les onglets ouvrent
  // maintenant d'autres pages, qui n'ont pas d'accueil : caché par défaut, il
  // n'y reparaîtrait jamais.
  expect(CSS).not.toMatch(/\.topbar\.is-on/);
  expect(bloc('.topbar')).not.toMatch(/translate:/);
});

test('la barre du téléphone ne vise pas une ancre absente', () => {
  // Elle pointait vers #adresse, qui ne vit que sur la page Contact : sur les
  // six autres, le bouton ne menait nulle part. Et sur téléphone c'est la
  // seule barre d'action qu'il y ait.
  for (const p of PAGES) {
    document.body.innerHTML = '';
    const root = document.createElement('div');
    document.body.appendChild(root);
    rendrePage(root, p.slug);
    const nav = mountNav(document.body, SITE, p.slug === '' ? '/' : `/${p.fichier}`);
    mountStickyBar(document.body, SITE.contact, nav.menu);
    for (const a of document.querySelectorAll('.sticky-bar a[href^="#"]')) {
      const id = a.getAttribute('href')!.slice(1);
      expect(document.getElementById(id), `${p.fichier} : #${id} n'existe pas`).not.toBeNull();
    }
  }
});
