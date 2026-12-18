/**
 * La source de lumière de la page.
 *
 * Tout le relief du site vient d'une seule source, en haut à droite, et de
 * rien d'autre : l'éclat du globe, son terminateur, le filet d'arête des
 * surfaces claires, l'orientation et la longueur de chaque ombre. Poser la
 * source ici, une fois, est ce qui empêche les ombres de se contredire d'un
 * composant à l'autre — et une seule ombre mal orientée suffit à faire
 * retomber la page au rang de dessin.
 *
 * Elle descend pendant le défilement, comme un soleil. C'est là qu'est le
 * mouvement de la page : un seul jeton animé, et les ombres s'allongent,
 * l'éclat migre, les arêtes éclairées changent de côté, toutes ensemble. Rien
 * n'est recalculé par image — la feuille de style lit trois variables.
 *
 * Ce module ne touche pas au DOM : il répond à une question de position.
 * `motion.ts` écrit la réponse sur `<html>`.
 */

export type Sun = {
  /** Position horizontale, en fraction de la fenêtre depuis la gauche. */
  x: number;
  /** Position verticale, en fraction de la fenêtre depuis le haut. */
  y: number;
  /** Multiplie la longueur des ombres : la source basse les allonge. */
  length: number;
};

/** Le départ : haut à droite, ombres courtes. Aussi l'état du mouvement réduit. */
const AUBE: Sun = { x: 0.82, y: 0.08, length: 1 };

/** La fin de course, en bas de page. */
const CREPUSCULE: Sun = { x: 0.74, y: 0.62, length: 2.4 };

/** Adoucit la course sans jamais la faire revenir en arrière. */
function lisse(p: number): number {
  return p * p * (3 - 2 * p);
}

/**
 * Où est la source quand la page est avancée de `p` (0 en haut, 1 en bas).
 *
 * Hors bornes — et pour un `NaN`, qu'une division par zéro peut produire en
 * haut de page —, la valeur est ramenée dans [0, 1] : une source hors du cadre
 * renverrait des ombres qui pointent vers nulle part.
 *
 * `reduced` rend l'état de départ tel quel. Une source mobile déplace *toutes*
 * les ombres de la page à la fois ; c'est le seul effet du site qu'il serait
 * irresponsable de laisser tourner quand on a demandé moins de mouvement.
 */
export function sunAt(p: number, reduced = false): Sun {
  if (reduced) return { ...AUBE };

  const t = lisse(Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0);
  const entre = (a: number, b: number): number => a + (b - a) * t;

  return {
    x: entre(AUBE.x, CREPUSCULE.x),
    y: entre(AUBE.y, CREPUSCULE.y),
    length: entre(AUBE.length, CREPUSCULE.length),
  };
}
