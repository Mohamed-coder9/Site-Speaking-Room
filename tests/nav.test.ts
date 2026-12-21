import { expect, test, beforeEach } from 'vitest';

import { SITE } from '../src/content';
import { sectionsHtml } from '../src/dom/sections';
import { mountStickyBar } from '../src/dom/stickyBar';
import { NAV_ANCHORS, currentAnchor, mountNav } from '../src/dom/nav';
import { CSS, bloc as bloc2, propriete } from './helpers/css';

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

test('les cibles tactiles tiennent le plancher du pouce', () => {
  // Le plancher est 44 px. Ce qui compte est la hauteur qu'une cible atteint,
  // pas celle qu'une règle particulière écrit : les boutons de la barre et du
  // bandeau tiennent leurs 48 px de `.btn`, et ce serait les rapetisser que de
  // leur en réécrire 44. Un test qui exigerait le nombre dans CE bloc-là
  // interdirait l'amélioration.
  // `[^{]*` : ces règles sont groupées avec leur voisine, et dupliquer le
  // sélecteur pour satisfaire un test serait une pire feuille de style.
  const hauteur = (sel: string) => {
    const bloc = new RegExp(`${sel}[^{]*\\{([^}]*)\\}`).exec(CSS)![1];
    const propre = /min-height:\s*([\d.]+)px/.exec(bloc);
    // Pas de hauteur à lui : il hérite de celle des boutons.
    return propre ? Number(propre[1]) : Number(/min-height:\s*([\d.]+)px/.exec(bloc2('.btn, .btn-ghost'))![1]);
  };
  for (const sel of ['\\.topbar a', '\\.sticky-bar \\.btn', '\\.to-top']) {
    expect(hauteur(sel), sel).toBeGreaterThanOrEqual(44);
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

test('le bandeau n’est pas une barre, mais deux îlots', () => {
  // Relevé sur le site de référence à 1280 px : pas de bande. Deux blocs
  // flottants de 48 px, posés à 40 px de chaque bord, le logo à gauche et les
  // actions à droite, avec rien entre les deux.
  mountNav(document.body, SITE, window);
  const bar = document.body.querySelector('.topbar')!;
  expect(bar.querySelector('.topbar-logo')).not.toBeNull();
  const groupe = bar.querySelector('.topbar-group')!;
  expect(groupe, 'les actions doivent former un îlot, pas flotter dans la barre').not.toBeNull();
  expect(groupe.querySelector('ul')).not.toBeNull();
  expect(groupe.querySelector('.btn')).not.toBeNull();
  // Rien d'autre que les deux îlots : un troisième enfant est un reste.
  expect(bar.children).toHaveLength(2);
});

test('la barre pleine largeur a disparu', () => {
  // Une bande, c'est un fond qui traverse l'écran et un trait sous lui. Les
  // deux s'en vont : ce qui reste n'est qu'un cadre de positionnement.
  const b = bloc2('.topbar');
  expect(b).not.toMatch(/border-bottom:\s*\d/);
  expect(b).toMatch(/background:\s*(none|transparent)/);
  // Le cadre laisse passer le clic : sinon il barrerait toute la largeur de
  // l'écran au-dessus du contenu, sur 48 px, sans qu'on voie pourquoi.
  expect(b).toMatch(/pointer-events:\s*none/);
});

test('chaque îlot est une pastille de la même hauteur que les boutons', () => {
  // La valeur est lue dans la cascade et non dans une règle choisie : les deux
  // îlots sont les mêmes objets, donc ils partagent une déclaration, et un
  // test qui l'exigerait dans un bloc à part interdirait de les grouper.
  for (const sel of ['.topbar-logo', '.topbar-group']) {
    expect(propriete(sel, 'min-height'), sel).toBe('48px');
    expect(propriete(sel, 'border-radius'), sel).toBe('999px');
    expect(propriete(sel, 'pointer-events'), sel).toBe('auto');
  }
});
