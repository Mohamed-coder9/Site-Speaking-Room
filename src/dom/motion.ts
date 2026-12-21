import {
  arriveAt,
  pageProgress,
  parallax,
  progressionAtteignable,
  recedeAt,
  scrollOut,
} from './depth';
import { approche, bulleD, globeState } from './globe';
import { sunAt } from './light';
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

  // Le globe s'étend du premier écran jusqu'au bas de l'appel à l'action : c'est
  // là que la bulle se forme, et la page a encore une adresse et un pied à
  // montrer après. Sans l'un des deux, pas de globe à animer.
  const globe = root.querySelector<HTMLElement>('[data-globe]');
  const globeEnd = root.querySelector<HTMLElement>('[data-section="cta"]');
  const globeZoom = globe?.querySelector<HTMLElement>('[data-globe-zoom]') ?? null;
  const globeLand = globe?.querySelector<SVGGElement>('[data-globe-land]') ?? null;
  const globeBulle = globe?.querySelector<SVGPathElement>('[data-globe-bulle]') ?? null;

  // Les trois bandes du téléphone. Chacune joue un acte à l'entrée dans
  // l'écran : son avancement propre est replié sur la portion de la page que
  // cet acte occupe quand le globe est fixé, pour que ce soit la même
  // animation, et non une seconde à tenir à jour.
  const bandes = [...root.querySelectorAll<HTMLElement>('[data-globe-act]')].map((el) => ({
    el,
    bulle: el.querySelector<SVGPathElement>('[data-globe-bulle]'),
    terre: el.querySelector<SVGGElement>('[data-globe-land]'),
  }));
  const ACTES: readonly (readonly [number, number])[] = [[0, 0.42], [0.34, 0.68], [0.78, 0.98]];
  // La scène fixée est masquée sous cette largeur et les bandes au-dessus (voir
  // la feuille de style) : inutile d'écrire huit propriétés par image à un
  // élément qui ne peint rien. Une seule borne pour les deux régimes.
  const racine = doc.documentElement.style;
  const grandEcran = win.matchMedia('(min-width: 768px)');

  // Posé seulement maintenant : sans script, rien ne doit être caché.
  doc.documentElement.classList.add('motion-on');

  let frame = 0;

  // L'avancement que le globe suit vraiment. Il glisse vers celui du
  // défilement au lieu de l'épouser : c'est de là que vient l'inertie, et
  // c'est tout ce qu'on prend du défilement fluide — la page, elle, continue
  // de défiler comme partout ailleurs, avec sa barre, son clavier, ses ancres.
  let globeLisse = 0;
  let globePose = false;
  let bulleEcrite = '';

  /** Les six propriétés par lesquelles tout l'état du globe arrive dans la
   *  feuille de style. La scène fixée et les trois bandes les reçoivent de la
   *  même main : un seul endroit à corriger le jour où un acte s'en ajoute. */
  const peindre = (st: CSSStyleDeclaration, g: ReturnType<typeof globeState>): void => {
    st.setProperty('--wire', g.wire.toFixed(3));
    st.setProperty('--texture', g.texture.toFixed(3));
    st.setProperty('--words', g.words.toFixed(3));
    st.setProperty('--arcs', g.arcs.toFixed(3));
    st.setProperty('--pulse', g.pulse.toFixed(3));
    st.setProperty('--bubble', g.bubble.toFixed(3));
  };

  const draw = (): void => {
    frame = 0;
    let glisse = false;

    // --- lectures ---
    const vh = win.innerHeight;
    const scrollY = win.scrollY;
    const out = scrollOut(scrollY, vh);
    const docHeight = doc.documentElement.scrollHeight;
    // Ce qu'il reste à défiler : au-delà, aucun bloc ne montera plus, et une
    // arrivée inachevée le resterait pour toujours.
    const reste = Math.max(0, doc.documentElement.scrollHeight - vh - scrollY);
    const progressions = groups.map(({ el }) => {
      const rect = el.getBoundingClientRect();
      return progressionAtteignable(rect.top, rect.height, vh, reste);
    });

    // Fin de course du globe en coordonnées du document. `pageProgress` traite
    // ce point comme s'il était le bas de la page : même calcul, borné plus tôt.
    const globeVisible = Boolean(globe && globeEnd) && grandEcran.matches;
    const globeFin = globeVisible ? globeEnd!.getBoundingClientRect().bottom + scrollY : 0;

    const avance = pageProgress(scrollY, docHeight, vh);

    // Les bandes ne vivent que sous la borne : au-dessus, elles ne peignent
    // rien et on ne mesure même pas leur rectangle.
    const bandesP = grandEcran.matches
      ? []
      : bandes.map(({ el }) => {
          const rect = el.getBoundingClientRect();
          return progressionAtteignable(rect.top, rect.height, vh, reste);
        });

    // --- écritures ---

    // La source de lumière descend pendant le défilement, comme un soleil :
    // les ombres s'allongent, l'éclat du globe migre, les arêtes éclairées
    // changent de côté — toutes ensemble, parce que toute la feuille de style
    // lit ces trois variables-là. C'est le mouvement de la page, et il ne
    // coûte rien de plus qu'une écriture par trame.
    //
    // Sous mouvement réduit on n'arrive jamais ici : `mountMotion` sort plus
    // haut. Ce sont alors les valeurs de repli de `:root` qui tiennent, et un
    // test garde qu'elles valent exactement `sunAt(0)`.
    const soleil = sunAt(avance);
    racine.setProperty('--sun-x', soleil.x.toFixed(4));
    racine.setProperty('--sun-y', soleil.y.toFixed(4));
    racine.setProperty('--sun-len', soleil.length.toFixed(3));

    if (bar) {
      // `transform` plutôt que la propriété `scale` : celle-ci n'existe pas
      // avant Chrome 104, et la barre resterait alors pleine en permanence.
      bar.style.transform = `scaleX(${avance.toFixed(4)})`;
    }

    if (recede) {
      const { z, opacity, blur } = recedeAt(out);
      recede.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px)`;
      recede.style.opacity = opacity.toFixed(3);
      recede.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
    }

    if (globeVisible) {
      const cible = pageProgress(scrollY, globeFin, vh);
      // Au tout premier calcul on se pose sur la cible : sinon le globe
      // rejoindrait sa place en glissant à l'ouverture de la page, y compris
      // quand on arrive directement sur une ancre, au milieu du document.
      if (!globePose) {
        globeLisse = cible;
        globePose = true;
      } else {
        const suivant = approche(globeLisse, cible, 0.12);
        glisse = suivant !== globeLisse;
        globeLisse = suivant;
      }

      const g = globeState(globeLisse);
      peindre(globe!.style, g);

      if (globeZoom) globeZoom.style.transform = `scale(${g.scale.toFixed(3)})`;

      // La rotation : deux copies des continents bout à bout, glissées sous un
      // masque circulaire. Au bout d'une bande, la suivante a pris sa place —
      // le raccord est invisible et la rotation ne s'arrête jamais.
      if (globeLand) {
        const tour = ((g.spin / 360) % 1) * 300;
        globeLand.setAttribute('transform', `translate(${(-tour).toFixed(1)} 0)`);
      }

      // Le morphing : la sphère et la bulle sont le même tracé. Tant qu'il
      // reste un cercle invisible, on ne le réécrit pas — c'est la moitié
      // haute de la page, et ce serait une écriture par image pour rien.
      if (globeBulle && g.bubble > 0) {
        const d = bulleD(g.bubble);
        if (d !== bulleEcrite) {
          globeBulle.setAttribute('d', d);
          bulleEcrite = d;
        }
      }
    }

    // Les bandes du téléphone. Chacune replie son propre avancement sur la
    // portion de page qu'occupe son acte quand le globe est fixé : c'est la
    // même animation, jouée plus court, et non une seconde à tenir à jour.
    bandesP.forEach((p, i) => {
      const [de, a] = ACTES[Math.min(i, ACTES.length - 1)];
      const g = globeState(de + (a - de) * p);
      const { el, bulle, terre } = bandes[i];
      peindre(el.style, g);

      if (terre) {
        const tour = ((g.spin / 360) % 1) * 300;
        terre.setAttribute('transform', `translate(${(-tour).toFixed(1)} 0)`);
      }
      if (bulle && g.bubble > 0) bulle.setAttribute('d', bulleD(g.bubble));
    });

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

    // Tant que le globe n'a pas rejoint sa cible, on redemande une image.
    // `approche` se rabat exactement sur la cible : la boucle se rendort.
    if (glisse) request();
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
