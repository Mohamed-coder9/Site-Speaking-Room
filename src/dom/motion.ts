import { arriveAt, pageProgress, parallax, recedeAt, scrollOut, viewProgress } from './depth';
import { splitWords } from './text';

/**
 * Branche le mouvement sur le document. Rien ici ne décide d'une valeur :
 * tout vient de `depth.ts`. Ce fichier ne fait que lire le défilement et
 * écrire des transformations.
 *
 * Toutes les lectures de géométrie passent en premier, toutes les écritures
 * ensuite : alterner les deux force le navigateur à recalculer la mise en page
 * entre chaque groupe, à chaque image. C'est la règle de ce fichier.
 */
export function mountMotion(root: HTMLElement, win: Window): () => void {
  const doc = root.ownerDocument;
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Les titres se découpent toujours : sans mouvement, ils arrivent d'un bloc,
  // mais le texte lu à voix haute reste le même dans les deux cas.
  const headings = [...root.querySelectorAll<HTMLElement>('[data-reveal]')];
  headings.forEach(splitWords);

  const Observer = (win as Window & { IntersectionObserver?: typeof IntersectionObserver })
    .IntersectionObserver;
  let seen: IntersectionObserver | undefined;

  if (typeof Observer === 'function') {
    seen = new Observer(
      (entries: IntersectionObserverEntry[]) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          seen?.unobserve(entry.target);
        }
      },
      // Seuil zéro : un titre franchi d'un bond pendant un scroll violent doit
      // quand même s'allumer, sinon il reste invisible pour toujours.
      { threshold: 0, rootMargin: '0px 0px -8% 0px' },
    );
    // Lire d'abord, écrire ensuite : `splitWords` vient de réécrire ces titres.
    const tops = headings.map((h) => h.getBoundingClientRect().top);
    headings.forEach((h, i) => {
      // Déjà passé au-dessus au chargement (lien d'ancre, retour arrière) :
      // on ne l'anime pas, on le montre.
      if (tops[i] < win.innerHeight) h.classList.add('is-in');
      seen?.observe(h);
    });
  } else {
    headings.forEach((h) => h.classList.add('is-in'));
  }

  // Le mouvement au scroll est un supplément. Qui n'en veut pas voit la page posée.
  if (reduced) return () => {};

  const recede = root.querySelector<HTMLElement>('[data-recede]');
  const bar = root.querySelector<HTMLElement>('[data-progress]');
  const layers = [...root.querySelectorAll<HTMLElement>('[data-parallax]')];
  const groups = [...root.querySelectorAll<HTMLElement>('[data-arrive-group]')].map((el) => ({
    el,
    items: [...el.querySelectorAll<HTMLElement>('[data-arrive]')],
  }));

  // Posé seulement maintenant : sans script, rien ne doit être caché.
  doc.documentElement.classList.add('motion-on');

  let frame = 0;

  const draw = (): void => {
    frame = 0;

    // --- lectures ---
    const vh = win.innerHeight;
    const scrollY = win.scrollY;
    const out = scrollOut(scrollY, vh);
    const docHeight = doc.documentElement.scrollHeight;
    const progressions = groups.map(({ el }) => {
      const rect = el.getBoundingClientRect();
      return viewProgress(rect.top, rect.height, vh);
    });

    // --- écritures ---
    if (bar) {
      const p = pageProgress(scrollY, docHeight, vh);
      // `transform` plutôt que la propriété `scale` : celle-ci n'existe pas
      // avant Chrome 104, et la barre resterait alors pleine en permanence.
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    }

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

    groups.forEach(({ items }, g) => {
      const p = progressions[g];
      items.forEach((item, i) => {
        const { z, y, rotX, opacity } = arriveAt(p, i, items.length);

        // Une fois la carte posée, elle appartient au curseur : le scroll
        // cesse d'écrire sa transformation, sinon les deux se battraient.
        if (opacity >= 1) {
          if (item.dataset.settled !== '1') {
            item.dataset.settled = '1';
            item.style.transform = '';
            item.style.opacity = '1';
          }
          return;
        }
        item.dataset.settled = '';

        // Un soupçon de rotation latérale alternée : les cartes arrivent en
        // éventail plutôt qu'en rang d'oignons.
        const sway = (i % 2 === 0 ? 1 : -1) * rotX * 0.55;
        item.style.transform =
          `translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
          `rotateX(${rotX.toFixed(2)}deg) rotateY(${sway.toFixed(2)}deg)`;
        item.style.opacity = opacity.toFixed(3);
      });
    });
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
    seen?.disconnect();
  };
}
