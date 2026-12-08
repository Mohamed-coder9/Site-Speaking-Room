/**
 * Le curseur maison : un point qui colle à la souris et un halo doré qui le
 * rattrape avec un temps de retard. Le retard est tout l'effet — sans lui,
 * c'est un rond de plus, pas une matière.
 */
export function mountCursor(root: HTMLElement, win: Window): () => void {
  if (!win.matchMedia('(pointer: fine)').matches) return () => {};
  // Un halo qui poursuit le pointeur est exactement ce qu'on refuse à
  // quelqu'un qui a demandé moins de mouvement : on lui laisse sa flèche.
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const doc = root.ownerDocument;
  const halo = doc.createElement('div');
  halo.className = 'cursor-halo';
  halo.setAttribute('data-cursor', 'halo');
  halo.setAttribute('aria-hidden', 'true');

  const dot = doc.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('data-cursor', 'dot');
  dot.setAttribute('aria-hidden', 'true');

  root.append(halo, dot);

  let x = -100;
  let y = -100;
  let hx = x;
  let hy = y;
  let frame = 0;

  const move = (event: PointerEvent): void => {
    // On ne masque la flèche qu'une fois le point posé quelque part :
    // sinon, celui qui ne bouge pas la souris n'a plus de curseur du tout.
    doc.documentElement.classList.add('has-cursor');
    x = event.clientX;
    y = event.clientY;
    dot.style.translate = `${x}px ${y}px`;
    const over = (event.target as HTMLElement | null)?.closest('a, button, [data-tilt]');
    halo.classList.toggle('is-over', Boolean(over));
  };

  const loop = (): void => {
    hx += (x - hx) * 0.16;
    hy += (y - hy) * 0.16;
    halo.style.translate = `${hx.toFixed(1)}px ${hy.toFixed(1)}px`;
    frame = win.requestAnimationFrame(loop);
  };

  doc.addEventListener('pointermove', move as EventListener, { passive: true });
  loop();

  return () => {
    doc.removeEventListener('pointermove', move as EventListener);
    if (frame) win.cancelAnimationFrame(frame);
    halo.remove();
    dot.remove();
    doc.documentElement.classList.remove('has-cursor');
  };
}
