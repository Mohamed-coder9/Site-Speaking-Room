/**
 * Les chiffres qui comptent en arrivant.
 *
 * Le compte est lie au temps, pas au defilement : c'est la seule animation de
 * la page qui le soit. La raison est qu'un compteur dont l'avancement suivrait
 * la molette s'arreterait a mi-course des que le lecteur s'arrete, et
 * afficherait alors un chiffre faux — 237 personnes formees au lieu de 406.
 * Le defilement decide seulement du depart.
 *
 * La valeur exacte est ecrite dans la page a la construction : sans script,
 * sans observateur, ou sous mouvement reduit, c'est elle qui est lue. Ce
 * fichier ne fait que la remplacer le temps d'un compte, puis la remettre.
 */

/** Un peu plus d'une seconde : assez pour qu'on voie le chiffre monter, assez
 *  court pour qu'il soit pose avant qu'on ait fini de lire son libelle. */
export const DUREE = 1100;

/** Le seuil de visibilite qui lance le compte. Deux cinquiemes du bloc :
 *  en-dessous, le compte finirait avant que le bloc soit vraiment a l'ecran. */
const SEUIL = 0.4;

/**
 * La valeur affichee a l'avancement `p` du compte, entre 0 et 1.
 *
 * La sortie est adoucie au cube : le chiffre file puis se pose, au lieu de
 * monter a vitesse constante et de s'arreter net. A `p = 1` il vaut exactement
 * la cible — un compteur qui finirait a 405 mentirait sur le seul resultat que
 * le club publie.
 */
export function valeurAt(cible: number, p: number): number {
  const t = Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0));
  return Math.round(cible * (1 - (1 - t) ** 3));
}

type Compte = { el: HTMLElement; texte: string; cible: number; t0: number };

/**
 * Branche les compteurs de `root`. Rend la fonction qui les debranche.
 *
 * Chaque `[data-compteur]` dont le texte est un nombre compte une fois, la
 * premiere fois qu'il entre dans l'ecran. Un texte qui n'est pas un nombre
 * (« 406+ », « plus de 400 ») n'est pas touche : mieux vaut un chiffre pose
 * qu'un compte qui perdrait son signe en chemin.
 */
export function mountCompteurs(root: HTMLElement, win: Window): () => void {
  const reduit = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Observer = (win as Window & { IntersectionObserver?: typeof IntersectionObserver })
    .IntersectionObserver;

  const cibles = [...root.querySelectorAll<HTMLElement>('[data-compteur]')]
    .map((el) => ({ el, texte: (el.textContent ?? '').trim() }))
    .filter(({ texte }) => /^\d+$/.test(texte))
    .map(({ el, texte }) => ({ el, texte, cible: Number(texte), t0: -1 }));

  // Sans observateur ou sous mouvement reduit, la page garde ce qu'elle a
  // ecrit : la valeur publiee, tout de suite.
  if (reduit || typeof Observer !== 'function' || cibles.length === 0) return () => {};

  const encours: Compte[] = [];
  let frame = 0;

  const dessiner = (t: number): void => {
    frame = 0;
    for (let i = encours.length - 1; i >= 0; i--) {
      const c = encours[i];
      // La premiere trame donne l'origine du temps : l'horloge est celle que
      // le navigateur passe a `requestAnimationFrame`, et non une seconde
      // source a tenir d'accord avec elle.
      if (c.t0 < 0) c.t0 = t;
      const p = (t - c.t0) / DUREE;
      if (p >= 1) {
        // On remet le texte d'origine, pas `String(cible)` : c'est lui que la
        // page publie, et lui qui doit rester a la fin.
        c.el.textContent = c.texte;
        encours.splice(i, 1);
        continue;
      }
      c.el.textContent = String(valeurAt(c.cible, p));
    }
    if (encours.length) demander();
  };

  const demander = (): void => {
    if (!frame) frame = win.requestAnimationFrame(dessiner);
  };

  const vu = new Observer(
    (entrees: IntersectionObserverEntry[]) => {
      for (const entree of entrees) {
        if (!entree.isIntersecting) continue;
        const c = cibles.find((x) => x.el === entree.target);
        vu.unobserve(entree.target);
        if (!c || encours.includes(c)) continue;

        // La largeur du chiffre final est reservee avant d'ecrire « 0 » :
        // sinon, sous 560 px ou le libelle est pose a cote, il reculerait de
        // deux caracteres puis reviendrait pendant tout le compte.
        const large = c.el.getBoundingClientRect().width;
        if (large > 0) c.el.style.minWidth = `${large.toFixed(1)}px`;

        c.el.textContent = '0';
        c.t0 = -1;
        encours.push(c);
        demander();
      }
    },
    { threshold: SEUIL },
  );

  for (const { el } of cibles) vu.observe(el);

  return () => {
    vu.disconnect();
    if (frame) win.cancelAnimationFrame(frame);
  };
}
