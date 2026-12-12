/**
 * Le globe qui traverse la page.
 *
 * Un seul objet reste au centre de l'écran du début à la fin et se transforme
 * au rythme du défilement : fil de fer immobile, puis continents pleins reliés
 * par des arcs de conversation, puis bulle de dialogue. Les trois actes ne
 * sont pas trois éléments qui se remplacent — c'est le même, à trois moments.
 *
 * Comme `depth.ts`, ce fichier est pur : il ne lit pas le document et n'écrit
 * rien. Il répond à une seule question — « à cette avancée dans la page, à
 * quoi ressemble le globe ? » — et `motion.ts` se charge de l'appliquer. Un
 * scroll brutal ne peut donc pas laisser le globe à moitié transformé : tout
 * se recalcule depuis l'avancée, jamais par accumulation.
 */

const clamp01 = (n: number): number => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/**
 * Montée linéaire de 0 à 1 entre deux bornes d'avancée, plate en dehors.
 * C'est la brique de tout ce fichier : chaque trait du globe est une rampe,
 * et leur chevauchement fait le fondu d'un acte à l'autre.
 *
 * Une rampe sans durée (`to <= from`) bascule net au lieu de diviser par
 * zéro : régler deux bornes identiques est une façon légitime de demander un
 * changement instantané, pas une erreur à faire exploser.
 */
export function ramp(t: number, from: number, to: number): number {
  const p = clamp01(t);
  if (to <= from) return p >= from ? 1 : 0;
  return clamp01((p - from) / (to - from));
}

export type GlobeState = {
  /** Rotation propre, en degrés. Elle ne s'inverse jamais : un globe qui
   *  repart en arrière quand on remonte la page donne le mal de mer. */
  spin: number;
  /** Opacité du fil de fer. 1 au départ, 0 une fois les continents pleins. */
  wire: number;
  /** Révélation des continents et de la couleur. */
  texture: number;
  /** Mots-clés flottants : 1 au repos, 0 une fois absorbés par le globe. */
  words: number;
  /** Tracé des arcs entre capitales anglophones. */
  arcs: number;
  /** Battement des ondes autour de la sphère, le temps des arcs seulement. */
  pulse: number;
  /** Échelle : la caméra s'approche au milieu, puis recule pour la bulle. */
  scale: number;
  /** Fonte de la sphère en bulle de dialogue. */
  bubble: number;
};

export function globeState(t: number): GlobeState {
  const p = clamp01(t);

  // Une rotation et demie sur toute la page : assez pour qu'on la voie
  // tourner, trop lente pour qu'on la regarde tourner.
  const spin = 540 * p;

  // Les ondes ne battent que pendant les arcs : une montée, une descente.
  // Les faire durer tout du long les rendrait invisibles à force d'être là.
  const pulse = ramp(p, 0.38, 0.56) * (1 - ramp(p, 0.56, 0.78));

  return {
    spin: spin + 0,
    wire: 1 - ramp(p, 0.14, 0.42),
    texture: ramp(p, 0.12, 0.45),
    words: 1 - ramp(p, 0.02, 0.26),
    arcs: ramp(p, 0.34, 0.68),
    pulse: pulse + 0,
    scale: 1 + 0.16 * ramp(p, 0.28, 0.62) - 0.24 * ramp(p, 0.72, 1),
    bubble: ramp(p, 0.78, 0.98),
  };
}
