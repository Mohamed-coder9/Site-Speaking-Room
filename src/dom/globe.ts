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

/**
 * L'état du globe, à l'avancée `t` dans la page (0 à 1).
 *
 * La Terre tourne aussi d'elle-même, sans qu'on défile — mais cette
 * rotation-là n'est pas ici : elle est en CSS, sur un groupe à part. Une
 * boucle d'images permanente ferait tourner le processeur tant que la page
 * est ouverte, pour un mouvement que le compositeur sait produire seul.
 */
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
    // La Terre est pleine dès le premier écran. Le fil de fer n'est plus un
    // acte : c'était une grille grise, le temps qu'on défile, et c'est la
    // première chose que voyait un visiteur.
    wire: 0,
    texture: 1,
    words: 1 - ramp(p, 0.02, 0.26),
    arcs: ramp(p, 0.34, 0.68),
    pulse: pulse + 0,
    // Plus grande à l'arrivée : le premier écran lui appartient. Elle se
    // range ensuite pour laisser lire, puis grandit de nouveau le temps des
    // arcs, avant de se refermer en bulle.
    scale:
      1.15 -
      0.15 * ramp(p, 0, 0.26) +
      0.16 * ramp(p, 0.28, 0.62) -
      0.24 * ramp(p, 0.72, 1),
    bubble: ramp(p, 0.78, 0.98),
  };
}

/**
 * Glisse `courant` vers `cible` d'une fraction de l'écart.
 *
 * Le globe suivait la molette au pixel près : un défilement par à-coups se
 * lisait tel quel sur la sphère. En le faisant glisser, le mouvement garde
 * un reste d'élan après l'arrêt du doigt — l'inertie se voit sur l'objet
 * sans qu'on ait à détourner le défilement de la page, qui reste celui du
 * navigateur, avec sa barre, son clavier et ses ancres.
 *
 * Le rabattage final n'est pas une coquetterie : sans lui, l'écart se divise
 * sans jamais s'annuler et la boucle d'animation ne se rendort plus.
 */
export function approche(courant: number, cible: number, facteur: number): number {
  const de = Number.isFinite(courant) ? courant : 0;
  const vers = Number.isFinite(cible) ? cible : de;
  const f = clamp01(facteur);
  if (Math.abs(vers - de) < 0.0005) return vers;
  return de + (vers - de) * f;
}

/** La forme intermédiaire entre le disque et la bulle, en unités du viewBox. */
export type BulleGeom = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Rayon des coins. À mi-côté, le rectangle arrondi EST un cercle. */
  r: number;
  /** Profondeur de la queue sous le bord bas. */
  queue: number;
  queueD: number;
  queuePointe: number;
  queueG: number;
};

/** Interpole linéairement, sans surprise. */
function entre(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * La sphère ne s'efface plus derrière une bulle qui apparaît : c'est une
 * seule forme qui se resserre. À `t = 0` le rayon des coins vaut la moitié du
 * côté, ce qui donne un disque de rayon 150 centré comme le globe ; à `t = 1`
 * c'est la bulle de dialogue. Les trois abscisses de la queue se rejoignent
 * au centre quand la forme est ronde, sinon elles dessineraient un éperon
 * hors du disque, là où le bord bas se réduit à un point.
 */
export function bulleGeom(t: number): BulleGeom {
  const p = clamp01(t);
  const cx = 200;
  return {
    x0: entre(50, 84, p),
    y0: entre(50, 128, p),
    x1: entre(350, 316, p),
    y1: entre(350, 264, p),
    r: entre(150, 26, p),
    queue: 36 * p,
    queueD: cx + 12 * p,
    queuePointe: cx - 24 * p,
    queueG: cx - 18 * p,
  };
}

/** Arrondit court : un `d` à six décimales pèse pour rien. */
function n(v: number): string {
  return (Math.round(v * 100) / 100).toString();
}

/** Le `d` du rectangle arrondi à queue, pour l'état `t`. */
export function bulleD(t: number): string {
  const g = bulleGeom(t);
  return (
    `M${n(g.x0 + g.r)} ${n(g.y0)}` +
    `H${n(g.x1 - g.r)}Q${n(g.x1)} ${n(g.y0)} ${n(g.x1)} ${n(g.y0 + g.r)}` +
    `V${n(g.y1 - g.r)}Q${n(g.x1)} ${n(g.y1)} ${n(g.x1 - g.r)} ${n(g.y1)}` +
    `H${n(g.queueD)}L${n(g.queuePointe)} ${n(g.y1 + g.queue)}L${n(g.queueG)} ${n(g.y1)}` +
    `H${n(g.x0 + g.r)}Q${n(g.x0)} ${n(g.y1)} ${n(g.x0)} ${n(g.y1 - g.r)}` +
    `V${n(g.y0 + g.r)}Q${n(g.x0)} ${n(g.y0)} ${n(g.x0 + g.r)} ${n(g.y0)}Z`
  );
}
