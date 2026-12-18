import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

import { CSS, bloc } from './helpers/css';

/**
 * Une seule graisse.
 *
 * Le site était en 700 et 800 : c'est la première cause de son air de
 * prototype. La hiérarchie vient désormais de la taille et de l'interlettrage,
 * jamais de la graisse — 500 pour la police d'affichage, 600 pour les
 * étiquettes en capitales du texte système, qui disparaissent plus bas.
 */

const HTML = readFileSync('index.html', 'utf8');

test('aucune graisse grasse ne subsiste dans la feuille', () => {
  expect(CSS).not.toMatch(/font-weight:\s*(700|800)/);
  expect(CSS).not.toMatch(/font:\s*(700|800)\s/);
});

test('les titres : graisse 500, interlettrage −0,05 em, interligne 1', () => {
  const titres = bloc('h1, h2, h3');
  expect(titres).toMatch(/font-weight:\s*500/);
  expect(titres).toMatch(/letter-spacing:\s*-\.05em/);
  expect(titres).toMatch(/line-height:\s*1(;|\s)/);
});

test('le texte courant est à 17–18 px avec −0,02 em', () => {
  const corps = bloc('body');
  expect(corps).toMatch(/font-size:\s*1\.0[5-8]rem/);
  expect(corps).toMatch(/letter-spacing:\s*-\.02em/);
});

test('les étiquettes en capitales restent à 600', () => {
  // system-ui à 500 rend trop clair d'une plateforme à l'autre, et une
  // capitale interlettrée trop claire disparaît.
  for (const sel of ['.kicker', '.tag']) {
    expect(bloc(sel)).toMatch(/(font-weight:\s*600|font:\s*600\s)/);
  }
});

test('index.html ne charge que les graisses 500 et 600', () => {
  expect(HTML).toMatch(/Bricolage\+Grotesque:opsz,wght@12\.\.96,500;12\.\.96,600/);
  expect(HTML).not.toMatch(/12\.\.96,(700|800)/);
});

test('la hiérarchie tient sans la police d’affichage', () => {
  // Hors ligne, ou la feuille Google Fonts bloquée : la police de repli rend
  // tous les titres à la même graisse. Si la taille ne les distingue pas déjà,
  // la page s'aplatit entièrement — et c'est la page la plus probable à
  // Bamako, en données coupées.
  const min = (sel: string): number =>
    Number(/font-size:\s*clamp\(([\d.]+)rem/.exec(bloc(sel))![1]);

  expect(min('h1')).toBeGreaterThan(min('h2') * 1.2);
  expect(min('h2')).toBeGreaterThan(min('h3') * 1.4);
});
