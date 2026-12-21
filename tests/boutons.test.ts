import { expect, test } from 'vitest';

import { bloc, regles } from './helpers/css';
import { SITE } from '../src/content';
import { sectionsHtml } from '../src/dom/sections';
import { mountStickyBar } from '../src/dom/stickyBar';
import { mountNav } from '../src/dom/nav';

/** Les règles relevées sur le site de référence, mesurées dans le navigateur :
 *  deux hauteurs seulement (48 px et 32 px), un rayon qui vaut toujours la
 *  moitié de la hauteur, la graisse 500 comme partout, aucune bordure, aucune
 *  ombre, et une transition qui ne porte que sur l'échelle. */

test('un bouton a une hauteur posée, pas une hauteur subie', () => {
  // La hauteur ne vient pas du remplissage : elle est donnée, et le texte se
  // centre dedans. C'est ce qui fait que tous les boutons d'une page sont
  // exactement alignés, quelle que soit la taille de leur libellé.
  const b = bloc('.btn, .btn-ghost');
  expect(b).toMatch(/min-height:\s*48px/);
  expect(b).toMatch(/padding-block:\s*0/);
});

test('la graisse des boutons est celle de toute la page', () => {
  // 500 partout. Un bouton en 600 est la trace la plus visible d'une page
  // assemblée par morceaux.
  expect(bloc('.btn, .btn-ghost')).toMatch(/font-weight:\s*500/);
});

test("la transition ne porte que sur l'échelle", () => {
  // Ni `all`, ni l'ombre, ni le fond. Une seule propriété anime, et vite :
  // 0,14 s. Tout le reste est instantané.
  const t = /transition:\s*([^;]+);/.exec(bloc('.btn, .btn-ghost'));
  expect(t, 'les boutons doivent déclarer leur transition').not.toBeNull();
  expect(t![1]).not.toMatch(/\ball\b|box-shadow|background/);
  expect(t![1]).toMatch(/scale/);
  expect(t![1]).toMatch(/\.14s/);
});

test('aucun bouton ne porte d’ombre portée', () => {
  // L'ombre sous un bouton est le tell le plus courant d'une page générée.
  // Le relief du bouton, c'est sa couleur pleine, pas une ombre.
  for (const sel of ['.btn', '.btn-ghost']) {
    const b = bloc(sel);
    const ombres = [...b.matchAll(/box-shadow:\s*([^;]+);/g)].map((m) => m[1]);
    for (const o of ombres) {
      expect(o, `${sel} : une ombre doit être un liseré intérieur, pas une ombre portée`).toMatch(
        /inset|none/,
      );
    }
  }
});

test('le bouton fantôme se dessine sans bordure', () => {
  // Une bordure ajoute un pixel à la boîte et décale le bouton d'un pixel par
  // rapport à son voisin plein. Le liseré intérieur ne touche pas à la boîte.
  const b = bloc('.btn-ghost');
  expect(b).not.toMatch(/\bborder:\s*\d/);
  expect(b).toMatch(/box-shadow:\s*inset/);
});

test('rien dans la page ne redescend un bouton sous sa hauteur', () => {
  // Deux hauteurs sur tout le site, pas trois. Un bandeau ou une barre qui
  // rapetisse ses boutons « parce qu'il est fin » casse l'alignement avec les
  // mêmes boutons ailleurs dans la page, et c'est ce qui se voit.
  const fautifs: string[] = [];
  for (const { sel, corps } of regles()) {
    // `:not(.btn)` dit l'inverse de `.btn` : une règle qui exclut les boutons
    // n'est pas une règle sur les boutons.
    const vise = sel.replace(/:not\([^)]*\)/g, '');
    if (!/\.btn\b|\.btn-ghost\b/.test(vise)) continue;
    const h = /min-height:\s*([\d.]+)px/.exec(corps);
    if (h && h[1] !== '48' && h[1] !== '32') fautifs.push(`${sel.trim()} → ${h[1]}px`);
    // Un remplissage vertical repose la hauteur par la bande.
    const p = /(?:^|;)\s*padding:\s*([^;]+)/.exec(corps);
    if (p) fautifs.push(`${sel.trim()} → padding: ${p[1].trim()}`);
  }
  expect(fautifs).toEqual([]);
});

/** Les objets qui ont leur forme à eux : un conteneur ne la leur reprend pas.
 *  Les deux îlots du bandeau y sont — le logo mesurait 45 px et le groupe 48,
 *  pour la même raison exactement que le bouton : un `a` nu qui gagne. */
const POSES = ['btn', 'btn-ghost', 'topbar-logo', 'topbar-group'];

test('aucun conteneur ne repeint l’objet posé qu’il contient', () => {
  // Mesuré dans le navigateur : le bouton du bandeau était en `--ink-soft` sur
  // or, à 3,50:1 pour un plancher de 4,5 — et à 44 px au lieu de 48. La cause
  // n'est pas la couleur, c'est le sélecteur : `.topbar a` vaut (0,1,1) et bat
  // `.btn` (0,1,0), donc il gagne sur la couleur ET sur la hauteur.
  //
  // Le test interroge la page construite, et non la seule feuille de style :
  // un `a` nu dans un conteneur qui ne porte aucun bouton ne fait de mal à
  // personne, et l'interdire pour la forme rendrait la feuille pire.
  document.body.innerHTML = sectionsHtml(SITE);
  mountStickyBar(document.body, SITE.contact);
  mountNav(document.body, SITE, window);

  const fautifs: string[] = [];
  for (const { sel, corps } of regles()) {
    // `padding-inline` ne refait pas la hauteur : il n'est pas en cause.
    if (!/color:|min-height:|font-weight:|(^|;)\s*padding(-block)?:/.test(corps)) continue;
    // Une règle qui nomme l'objet lui-même le décrit : c'est sa définition.
    if (POSES.some((c) => sel.includes(`.${c}`))) continue;
    if (sel.trim() === '*') continue; // la remise à zéro, qui touche tout par définition
    for (const brut of sel.split(',')) {
      const s = brut.trim();
      if (!s || /[@%]|^\s*(from|to)\b|::/.test(s)) continue;
      let touches: Element[] = [];
      try {
        touches = [...document.querySelectorAll(s)];
      } catch {
        continue; // un sélecteur que jsdom ne sait pas lire
      }
      if (touches.some((e) => POSES.some((c) => e.classList.contains(c)))) {
        fautifs.push(s);
      }
    }
  }
  expect([...new Set(fautifs)]).toEqual([]);
});
