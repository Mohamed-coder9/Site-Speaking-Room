/**
 * La profondeur du site tient dans ces quatre fonctions. Elles sont pures :
 * elles ne lisent pas le document et n'écrivent rien. C'est ce qui permet de
 * les éprouver, et c'est aussi ce qui garantit qu'un scroll brutal ne laisse
 * jamais la page dans un état intermédiaire — tout se recalcule depuis zéro.
 */

const clamp01 = (n: number): number => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/** `-0` est une valeur réelle en JavaScript, et elle fait échouer les
 *  comparaisons comme elle troublerait la lecture. On la ramène à zéro. */
const nz = (n: number): number => n + 0;

/** 0 quand le bloc est encore sous l'écran, 1 quand il est passé au-dessus. */
export function viewProgress(rectTop: number, rectHeight: number, viewportHeight: number): number {
  const span = viewportHeight + rectHeight;
  if (span <= 0) return 0;
  return clamp01((viewportHeight - rectTop) / span);
}

/**
 * La progression, ramenée à ce que la page peut encore donner.
 *
 * Les arrivées sont liées au défilement et non au temps : un bloc que la page
 * ne peut plus faire monter n'arrive jamais. Mesuré sur une page courte : au
 * bout du défilement, trois lignes restaient à 0,97, 0,78 et 0,60 d'opacité —
 * définitivement, puisqu'il ne restait plus un pixel à défiler.
 *
 * On calcule donc ce que le bloc atteindra au mieux — sa progression si l'on
 * défilait tout ce qui reste — et on remet la progression courante à cette
 * échelle. Quand le bloc peut atteindre le haut de l'écran, le maximum vaut 1
 * et rien ne change. Quand il ne le peut pas, il arrive pile au bout de la
 * page, sans saut : la correction est continue et ne recule jamais.
 *
 * `reste` est la course de défilement restante, en pixels.
 */
export function progressionAtteignable(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
  reste: number,
): number {
  const p = viewProgress(rectTop, rectHeight, viewportHeight);
  const max = viewProgress(rectTop - Math.max(0, reste), rectHeight, viewportHeight);
  if (max <= 0) return p;
  return clamp01(p / max);
}

/** Sortie de l'en-tête, comptée en hauteurs d'écran. */
export function scrollOut(scrollY: number, viewportHeight: number): number {
  if (viewportHeight <= 0) return 0;
  return clamp01(scrollY / viewportHeight);
}

/** L'en-tête ne glisse pas vers le haut : il s'éloigne. C'est ce recul,
 *  et non un simple défilement, qui donne la sensation de relief. */
export function recedeAt(p: number): { z: number; opacity: number; blur: number } {
  const t = clamp01(p);
  return {
    z: nz(-460 * t),
    opacity: clamp01(1 - t * 1.25),
    blur: nz(7 * t * t),
  };
}

/** De combien une carte descend avant de se poser.
 *
 *  Partage avec la feuille de style : un groupe qui s'anime doit garder au
 *  moins cette réserve sous lui, sinon il écrit par-dessus le bloc suivant.
 *  L'arrivée est liée au défilement et non au temps — elle ne se termine donc
 *  jamais tant que le lecteur ne bouge plus, et le chevauchement dure aussi
 *  longtemps qu'il s'arrête pour lire. */
export const ARRIVE_LIFT = 60;

const STAGGER = 0.07;
const SPAN = 0.38;

/** Une carte monte depuis le fond, légèrement basculée, et se pose à plat.
 *  Le rang décale son moment : elles arrivent en cascade, pas en bloc. */
export function arriveAt(
  p: number,
  index: number,
  total: number,
): { z: number; y: number; rotX: number; opacity: number } {
  const start = total > 1 ? index * STAGGER : 0;
  const local = clamp01((clamp01(p) - start) / SPAN);
  const away = 1 - local;
  return {
    z: nz(-300 * away),
    y: nz(ARRIVE_LIFT * away),
    rotX: nz(9 * away),
    opacity: local,
  };
}

/** Décalage d'une couche : plus elle est loin, plus elle dérive. */
export function parallax(p: number, depth: number): number {
  return nz(-140 * clamp01(p) * depth);
}

/** Avancée dans la page entière, pour la jauge en haut de l'écran.
 *  Une page qui tient dans l'écran n'a rien à mesurer : elle rend 0. */
export function pageProgress(scrollY: number, scrollHeight: number, viewportHeight: number): number {
  const travel = scrollHeight - viewportHeight;
  if (travel <= 0) return 0;
  return clamp01(scrollY / travel);
}
