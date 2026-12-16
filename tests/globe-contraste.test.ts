import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

/**
 * Pourquoi le globe s'arrête aux grands écrans.
 *
 * Le site garantit 4,5:1 au texte courant. Sur un écran étroit la colonne de
 * texte occupe toute la largeur : un globe fixé au centre passerait
 * nécessairement derrière des paragraphes, et son océan assombrirait leur
 * fond. Les chiffres ci-dessous disent que la marge n'existe pas — le thème le
 * plus serré n'offre que 5,19:1 au départ. D'où la règle, posée dans la feuille
 * de style : pas de globe sous 940 px.
 *
 * Ces tests lisent les vraies valeurs du CSS. Ils échouent si quelqu'un
 * rallume le globe sur petit écran, et aussi — volontairement — si les thèmes
 * gagnent assez de contraste pour que la question mérite d'être rouverte.
 */
const CSS = readFileSync('src/styles/main.css', 'utf8');

/** WCAG 2.1 — luminance relative d'une couleur sRGB. */
function luminance([r, g, b]: number[]): number {
  const canal = (c: number): number => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

function contraste(a: number[], b: number[]): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const rvb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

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

test('le globe ne s’affiche pas sous 940 px : il passerait derrière le texte', () => {
  // Caché par défaut, montré au-dessus de la borne. L'inverse — caché par une
  // « max-width: 939px » face à une « min-width: 940px » — laisse un trou :
  // sur un écran à mise à l'échelle fractionnaire la largeur CSS tombe entre
  // les deux, aucune des deux ne s'applique, et le globe reparaît sans son
  // décalage, c'est-à-dire en plein milieu du texte. Mesuré à 939 px :
  // matchMedia donnait false des deux côtés.
  expect(CSS).toMatch(/\.globe-stage \{ display: none; \}/);
  expect(CSS).not.toMatch(/@media \(max-width: 9\d\dpx\)[\s\S]{0,400}?\.globe-stage/);
});

test('l’affichage du globe et son décalage sont posés par la même règle', () => {
  // Séparés, une largeur fractionnaire pouvait montrer l'un sans l'autre.
  const bloc = CSS.match(/@media \(min-width: 940px\) \{[\s\S]*?\n\}/g) ?? [];
  const ensemble = bloc.find((b) => b.includes('.globe-stage { display: grid; }'));
  expect(ensemble).toBeDefined();
  expect(ensemble).toMatch(/\.globe-place \{ translate: min\(/);
});

test('sur grand écran, c’est l’écart horizontal qui protège le texte, pas un voile', () => {
  expect(CSS).toMatch(/@media \(min-width: 940px\) \{[\s\S]*?\.globe-place \{ translate: min\(/);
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
