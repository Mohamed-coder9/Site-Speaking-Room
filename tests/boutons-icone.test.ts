import { expect, test, beforeEach } from 'vitest';

import { SITE } from '../src/content';
import { sectionsHtml } from '../src/dom/sections';
import { bloc } from './helpers/css';

beforeEach(() => {
  document.body.innerHTML = sectionsHtml(SITE);
});

test('chaque porte porte son rond et son glyphe', () => {
  const portes = [...document.querySelectorAll('.doors [data-door]')];
  expect(portes.length).toBeGreaterThan(0);
  for (const p of portes) {
    const rond = p.querySelector('.btn-icon');
    expect(rond, `${p.getAttribute('data-door')} : pas de rond`).not.toBeNull();
    expect(rond!.querySelector('svg'), 'le rond doit contenir un glyphe').not.toBeNull();
  }
});

test('le glyphe est tracé à la ligne, pas rempli', () => {
  // C'est ce qui fait la famille : une épaisseur unique, des extrémités et des
  // angles arrondis, aucun aplat. Un glyphe plein au milieu de glyphes tracés
  // se voit immédiatement.
  for (const svg of document.querySelectorAll('.btn-icon svg')) {
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('stroke-width')).toBe('1.75');
    expect(svg.getAttribute('stroke-linecap')).toBe('round');
    expect(svg.getAttribute('stroke-linejoin')).toBe('round');
  }
});

test('le glyphe ne se lit pas deux fois', () => {
  // Le libellé dit déjà ce que fait le bouton. Un lecteur d'écran qui annonce
  // « flèche droite, Je m'inscris » répète pour rien.
  for (const r of document.querySelectorAll('.btn-icon')) {
    expect(r.getAttribute('aria-hidden')).toBe('true');
  }
});

test('le rond est un rond, et il ne porte pas d’ombre', () => {
  const b = bloc('.btn-icon');
  const w = /width:\s*([\d.]+)px/.exec(b)![1];
  const h = /height:\s*([\d.]+)px/.exec(b)![1];
  expect(w).toBe(h);
  expect(b).toMatch(/border-radius:\s*999px/);
  expect(b).not.toMatch(/box-shadow:(?!\s*none)/);
});

test('le rond laisse la pastille respirer', () => {
  // Le rond est posé dans la pastille, pas serré contre son bord : le
  // remplissage de gauche est plus court que celui de droite, et la différence
  // est exactement ce qui fait lire le rond comme posé dedans.
  const b = bloc('.doors .btn, .doors .btn-ghost');
  const p = /padding-inline:\s*([\d.]+)rem\s+([\d.]+)rem/.exec(b);
  expect(p, 'les portes doivent redéfinir leur remplissage').not.toBeNull();
  expect(Number(p![1])).toBeLessThan(Number(p![2]));
});
