import { expect, test } from 'vitest';

import { CSS, bloc, regles } from './helpers/css';
import { contraste, rvb } from './helpers/contraste';

/**
 * Pourquoi le globe s'arrête aux grands écrans.
 *
 * Le site garantit 4,5:1 au texte courant. Sur un écran étroit la colonne de
 * texte occupe toute la largeur : un globe fixé au centre passerait
 * nécessairement derrière des paragraphes, et son océan assombrirait leur
 * fond. Les chiffres ci-dessous disent que la marge n'existe pas — le thème le
 * plus serré n'offre que 5,19:1 au départ. D'où la règle, posée dans la feuille
 * de style : sous 768 px, la scène FIXÉE ne s'affiche pas.
 *
 * Ce qui a changé le 18 décembre : le globe n'est plus absent du téléphone pour
 * autant. Il y joue ses trois actes dans trois bandes à lui (voir
 * globe-telephone.test.ts), où il est seul et où aucun mot ne le croise. La
 * séparation se fait dans l'espace, pas en le cachant — ce que ces tests
 * gardaient reste gardé : rien derrière un paragraphe.
 *
 * Ces tests lisent les vraies valeurs du CSS. Ils échouent si quelqu'un remet
 * la sphère derrière le texte, et aussi — volontairement — si les thèmes
 * gagnent assez de contraste pour que la question mérite d'être rouverte.
 */

/** Chaque bloc qui déclare `--ink` est un thème du site. */
function themes(): { nom: string; ink: number[]; soft: number[]; bg: number[] }[] {
  const out = [];
  for (const [, selecteur, corps] of CSS.matchAll(/([^{}]+)\{([^}]*--ink:[^}]*)\}/g)) {
    const jeton = (n: string): number[] | null => {
      const t = new RegExp(`--${n}:\\s*(#[0-9A-Fa-f]{6})`).exec(corps);
      return t ? rvb(t[1]) : null;
    };
    const [ink, soft, bg] = [jeton('ink'), jeton('ink-soft'), jeton('bg')];
    if (ink && soft && bg) out.push({ nom: selecteur.trim().slice(-40), ink, soft, bg });
  }
  return out;
}

test('la sphère fixée ne passe pas derrière le texte du téléphone', () => {
  // Masquée par défaut, montrée au-dessus de la borne. L'inverse — masquée par
  // une « max-width » face à une « min-width » — laisse un trou : sur un écran à
  // mise à l'échelle fractionnaire la largeur CSS tombe entre les deux, aucune
  // des deux ne s'applique, et le globe reparaît sans son décalage, c'est-à-dire
  // en plein milieu du texte. Mesuré à 939 px : matchMedia donnait false des
  // deux côtés.
  expect(CSS).toMatch(/\.globe-stage \{ display: none; \}/);
  expect(CSS).not.toMatch(/@media \(max-width: \d+px\)[\s\S]{0,400}?\.globe-stage/);
});

test('l’affichage du globe et son décalage sont posés par la même règle', () => {
  // Séparés, une largeur fractionnaire pouvait montrer l'un sans l'autre.
  const bloc = CSS.match(/@media \(min-width: 768px\) \{[\s\S]*?\n\}/g) ?? [];
  const ensemble = bloc.find((b) => b.includes('.globe-stage { display: grid; }'));
  expect(ensemble).toBeDefined();
  expect(ensemble).toMatch(/\.globe-place \{[\s\S]*?translate: var\(--globe-x\)/);
});

test('sur grand écran, c’est l’écart horizontal qui protège le texte, pas un voile', () => {
  expect(CSS).toMatch(
    /@media \(min-width: 768px\) \{[\s\S]*?\.globe-place \{[\s\S]*?translate: var\(--globe-x\)/,
  );
  // Aucune opacité réduite : le globe est pleinement visible là où il tient.
  expect(CSS).not.toMatch(/\.globe-stage \{ opacity:/);
});

test('chaque thème tient déjà le plancher de 4,5:1 sans rien derrière le texte', () => {
  const liste = themes();
  expect(liste.length).toBeGreaterThanOrEqual(4);

  for (const { nom, soft, bg } of liste) {
    expect(contraste(soft, bg), `thème ${nom}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('un globe même pâle ferait tomber les thèmes clairs sous le plancher', () => {
  // 0,15 est déjà très pâle — en deçà, il n'y a plus de globe à regarder.
  // Le thème sombre, lui, s'en accommoderait : un océan bleu nuit ne change
  // rien sur un fond déjà sombre. Mais la règle de la feuille de style vaut
  // pour tous les thèmes, donc c'est le plus serré qui la décide.
  const OPACITE_MINIMALE_VISIBLE = 0.15;
  const recales = themes().filter(({ ink, soft, bg }) => {
    const derriere = ink.map((c, i) => c * OPACITE_MINIMALE_VISIBLE + bg[i] * (1 - OPACITE_MINIMALE_VISIBLE));
    return contraste(soft, derriere) < 4.5;
  });

  // Si cette liste se vidait un jour, la question mériterait d'être rouverte.
  expect(recales.length).toBeGreaterThan(0);
});

test("l'appel à l'action dégage la colonne du globe, texte compris", () => {
  // Mesuré à 768 et 800 px : les boutons avaient la contrainte, les deux
  // paragraphes au-dessus ne l'avaient pas, et leurs lignes franchissaient la
  // sphère dans son pire cas d'échelle. Au-dessus de 960 px le texte est assez
  // court pour que ça ne se voie pas — c'est précisément ce qui le rend
  // fragile : il suffit d'une phrase plus longue.
  const bloc = (CSS.match(/@media \(min-width: 768px\) \{[\s\S]*?\n\}/g) ?? []).find((b) =>
    b.includes('.cta .doors'),
  );
  expect(bloc).toBeDefined();
  for (const sel of ['.cta .lead', '.cta .free']) expect(bloc).toContain(sel);
});

test('la réserve de colonne et le globe lisent les mêmes mesures', () => {
  // La réserve gardait l'ancienne taille écrite en toutes lettres pendant que
  // le globe passait à `--globe-d`, et l'ancien décalage pendant que la scène
  // passait à une borne à trois termes. Mesuré : 6 chevauchements à 1024, 2 à
  // 900. Deux copies d'une même mesure finissent toujours par diverger.
  const racine = bloc(':root');
  expect(racine, '--globe-d est posée à la racine').toMatch(/--globe-d:/);
  expect(racine, 'et le décalage aussi').toMatch(/--globe-x:/);
  expect(bloc(':root'), 'le rayon dérive de --globe-d').toMatch(
    /--globe-r:\s*calc\(var\(--globe-d\)/,
  );
  expect(bloc(':root'), 'la réserve dérive du décalage').toMatch(
    /--globe-clear:[\s\S]*?var\(--globe-x\)/,
  );
  // Et plus une seule taille écrite en dur hors de la racine.
  const ailleurs = regles().filter(
    (r) => !/^:root/.test(r.sel) && /min\(72vmin,\s*340px/.test(r.corps),
  );
  expect(ailleurs.map((r) => r.sel), 'aucune copie de la taille').toEqual([]);
});
