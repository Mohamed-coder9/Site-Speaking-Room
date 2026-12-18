import { expect, test } from 'vitest';

import { CSS } from './helpers/css';
import { contraste, creme, fondDeCarte, rvb } from './helpers/contraste';

/**
 * Les cartes sont du crème éclairé, pas de l'or.
 *
 * Treize surfaces — 3 étapes, 4 offres, 6 destinations — étaient remplies d'un
 * dégradé d'or quasi opaque. C'était très au-dessus des 2 % d'accent qui font
 * l'air haut de gamme de la référence, et le propriétaire l'a révisé le
 * 18 décembre en sachant que la page perdrait sa dominante jaune.
 *
 * Deux choses sont gardées ici : que l'or est bien parti de ces aplats, et que
 * les aplats restent opaques — c'est eux qui protègent le texte du globe qui
 * passe derrière.
 */

test('les cartes du thème servi ne sont plus dorées', () => {
  for (const m of creme('glass-bg').matchAll(/rgba\((\d+),\s*(\d+),\s*(\d+)/g)) {
    expect(Number(m[3])).toBeGreaterThan(Number(m[1]) - 24);
  }
});

test('les aplats des cartes restent opaques', () => {
  for (const m of creme('glass-bg').matchAll(/rgba\([^)]*,\s*(\.\d+|1)\)/g)) {
    expect(Number(m[1])).toBeGreaterThanOrEqual(0.94);
  }
});

test('le texte des cartes garde 4,5:1 sur le nouveau fond', () => {
  const fond = fondDeCarte(creme('glass-bg'));
  for (const couleur of ['#121A36', '#4A5170']) {
    expect(contraste(rvb(couleur), fond)).toBeGreaterThanOrEqual(4.5);
  }
});

test('le prix et le numéro restent lisibles sur le crème', () => {
  // Le texte doré sur crème est le piège classique de cette palette : ces deux
  // couleurs avaient été calées sur de l'or, pas sur du blanc.
  const fond = fondDeCarte(creme('glass-bg'));
  for (const couleur of ['#6E4600', '#8F5E00']) {
    expect(contraste(rvb(couleur), fond)).toBeGreaterThanOrEqual(3);
  }
});

test("l'or ne reste qu'au bouton, aux filets et au globe", () => {
  // La bordure dorée des offres qui portent un prix est l'accent autorisé :
  // elle marque ce qui s'achète. Aucun remplissage.
  expect(CSS).toMatch(
    /\[data-section='offers'\] \.card:has\(\.price\) \{ border-top: 3px solid var\(--gold\)/,
  );
});

test('les cartes empruntent leur ombre au système de lumière', () => {
  // Une ombre écrite à la main ici serait une ombre de plus à contredire la
  // source : c'est exactement ce que §7.1 interdit.
  const ombre = creme('glass-shadow');
  expect(ombre).toContain('var(--shadow-contact)');
  expect(ombre).toContain('var(--shadow-halo)');
  expect(ombre).toContain('var(--edge-light)');
});
