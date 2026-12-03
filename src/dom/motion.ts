import { arriveAt, parallax, recedeAt, scrollOut, viewProgress } from './depth';

/**
 * Branche la profondeur sur le document. Rien ici ne décide d'une valeur :
 * tout vient de `depth.ts`. Ce fichier ne fait que lire le scroll et écrire
 * des transformations — jamais de mise en page, donc jamais de saccade.
 */
export function mountMotion(root: HTMLElement, win: Window): () => void {
  // Le mouvement est un supplément. Qui n'en veut pas voit la page posée.
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const recede = root.querySelector<HTMLElement>('[data-recede]');
  const layers = [...root.querySelectorAll<HTMLElement>('[data-parallax]')];
  const groups = [...root.querySelectorAll<HTMLElement>('[data-arrive-group]')].map((el) => ({
    el,
    items: [...el.querySelectorAll<HTMLElement>('[data-arrive]')],
  }));

  // Posé seulement maintenant : sans script, rien ne doit être caché.
  root.ownerDocument.documentElement.classList.add('motion-on');

  let frame = 0;

  const draw = (): void => {
    frame = 0;
    const vh = win.innerHeight;
    const out = scrollOut(win.scrollY, vh);

    if (recede) {
      const { z, opacity, blur } = recedeAt(out);
      recede.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px)`;
      recede.style.opacity = opacity.toFixed(3);
      recede.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
    }

    for (const layer of layers) {
      const depth = Number(layer.dataset.parallax) || 0;
      layer.style.transform = `translate3d(0, ${parallax(out, depth).toFixed(1)}px, 0)`;
    }

    for (const { el, items } of groups) {
      const rect = el.getBoundingClientRect();
      const p = viewProgress(rect.top, rect.height, vh);
      items.forEach((item, i) => {
        const { z, y, rotX, opacity } = arriveAt(p, i, items.length);
        item.style.transform =
          `translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg)`;
        item.style.opacity = opacity.toFixed(3);
      });
    }
  };

  const request = (): void => {
    if (!frame) frame = win.requestAnimationFrame(draw);
  };

  win.addEventListener('scroll', request, { passive: true });
  win.addEventListener('resize', request);
  draw();

  return () => {
    win.removeEventListener('scroll', request);
    win.removeEventListener('resize', request);
    if (frame) win.cancelAnimationFrame(frame);
  };
}
