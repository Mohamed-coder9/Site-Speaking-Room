/** `-0` est une valeur réelle en JavaScript : on la ramène à zéro. */
const nz = (n: number): number => n + 0;

const MAX_TILT = 8;
const MAGNET = 0.34;

const clamp = (v: number, limit: number): number => Math.max(-limit, Math.min(limit, v));

/** Inclinaison d'une carte vers le pointeur. Le centre ne penche pas ; les
 *  deux bords opposés penchent en sens contraires. */
export function tiltFromPointer(rect: DOMRect, x: number, y: number): { rx: number; ry: number } {
  const nx = rect.width ? (x - (rect.left + rect.width / 2)) / (rect.width / 2) : 0;
  const ny = rect.height ? (y - (rect.top + rect.height / 2)) / (rect.height / 2) : 0;
  return { rx: nz(-MAX_TILT * clamp(ny, 1)), ry: nz(MAX_TILT * clamp(nx, 1)) };
}

/** Attirance d'un bouton vers le pointeur, bornée à sa demi-taille : au-delà,
 *  le bouton quitterait sa place et le clic viserait du vide. */
export function magnetOffset(
  rect: DOMRect,
  x: number,
  y: number,
  strength: number = MAGNET,
): { dx: number; dy: number } {
  const dx = (x - (rect.left + rect.width / 2)) * strength;
  const dy = (y - (rect.top + rect.height / 2)) * strength;
  return { dx: nz(clamp(dx, rect.width / 2)), dy: nz(clamp(dy, rect.height / 2)) };
}

/**
 * Branche l'inclinaison et l'aimantation. Sans vraie souris, rien ne se passe :
 * sur un écran tactile ces effets ne se déclenchent qu'au moment du toucher,
 * c'est-à-dire trop tard, et ils gênent plus qu'ils n'aident.
 */
export function mountTilt(root: HTMLElement, win: Window): () => void {
  if (!win.matchMedia('(pointer: fine)').matches) return () => {};
  // Même raison que pour le curseur : un bouton qui vient vers la souris est
  // du mouvement non sollicité.
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  /** Tant qu'une carte arrive, c'est le défilement qui écrit sa transformation
   *  (dom/motion.ts). Deux écrivains sur la même propriété se volent la main :
   *  on attend qu'elle soit posée. */
  const busy = (el: HTMLElement): boolean =>
    el.hasAttribute('data-arrive') && el.dataset.settled !== '1';

  const move = (event: PointerEvent): void => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-tilt], [data-magnet]');
    if (!target || busy(target)) return;
    const rect = target.getBoundingClientRect();

    if (target.hasAttribute('data-magnet')) {
      const { dx, dy } = magnetOffset(rect, event.clientX, event.clientY);
      target.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      return;
    }

    const { rx, ry } = tiltFromPointer(rect, event.clientX, event.clientY);
    target.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    // La brillance suit le pointeur : c'est elle qui fait la matière.
    target.style.setProperty('--mx', `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
    target.style.setProperty('--my', `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
  };

  const leave = (event: PointerEvent): void => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-tilt], [data-magnet]');
    if (!target) return;
    // `pointerout` remonte depuis les enfants : passer du titre au texte de la
    // même carte n'est pas en sortir.
    const to = (event.relatedTarget as HTMLElement | null)?.closest<HTMLElement>('[data-tilt], [data-magnet]');
    if (to === target) return;
    target.style.transform = '';
    target.style.translate = '';
  };

  root.addEventListener('pointermove', move as EventListener);
  root.addEventListener('pointerout', leave as EventListener);
  return () => {
    root.removeEventListener('pointermove', move as EventListener);
    root.removeEventListener('pointerout', leave as EventListener);
  };
}
