import type { Site } from '../content';
import { whatsappUrl } from '../content';

/**
 * Se repérer dans la page.
 *
 * La vitrine n'avait aucune navigation. Avec huit sections, on défilait à
 * l'aveugle. Deux régimes, jamais les deux à la fois : un bandeau fin en haut
 * sur grand écran, la barre d'action en bas sur téléphone — deux éléments
 * collants sur un écran de 812 px mangeraient un quart de la hauteur utile.
 */

/** Les quatre étapes de lecture, dans l'ordre de la page. Chaque `id` est posé
 *  par `sections.ts` ; un test garde qu'aucune ancre ne vise le vide. */
export const NAV_ANCHORS: { id: string; label: string }[] = [
  { id: 'parcours', label: 'Le parcours' },
  { id: 'dimanche', label: 'Le dimanche' },
  { id: 'offres', label: 'Se préparer' },
  { id: 'adresse', label: 'Nous trouver' },
];

/**
 * Laquelle des ancres est la section courante.
 *
 * Plusieurs sections sont visibles à la fois au milieu d'un défilement : la
 * courante est la PREMIÈRE dans l'ordre de la page, c'est-à-dire celle qu'on
 * est en train de lire, et non la suivante qui pointe déjà son titre en bas de
 * l'écran. Sans cette règle, le repère saute en avant d'une section.
 */
export function currentAnchor(visibles: string[]): string | null {
  const vus = new Set(visibles);
  return NAV_ANCHORS.find((a) => vus.has(a.id))?.id ?? null;
}

/**
 * Ce que ce module demande à la fenêtre.
 *
 * `IntersectionObserver` est un constructeur global et non une propriété de
 * `Window` : on le déclare ici pour pouvoir l'injecter comme le reste, et
 * surtout pour pouvoir s'en passer — jsdom ne le fournit pas, et un navigateur
 * exotique non plus.
 */
type Fenetre = Window & { IntersectionObserver?: typeof IntersectionObserver };

/** Monte le bandeau. Renvoie de quoi le démonter. */
export function mountNav(root: HTMLElement, site: Site, win: Fenetre): () => void {
  const doc = root.ownerDocument;
  const bar = doc.createElement('nav');
  bar.className = 'topbar';
  bar.setAttribute('aria-label', 'Sections de la page');

  const logo = doc.createElement('a');
  logo.className = 'topbar-logo';
  logo.href = '#contenu';
  logo.innerHTML =
    '<img src="/logos/speaking-room.webp" alt="Speaking Room" width="818" height="341" />';
  bar.appendChild(logo);

  // Les actions forment un bloc à elles, posé à droite : le bandeau n'est pas
  // une bande qui traverse l'écran, mais deux îlots flottants.
  const groupe = doc.createElement('div');
  groupe.className = 'topbar-group';

  const liste = doc.createElement('ul');
  const liens = NAV_ANCHORS.map(({ id, label }) => {
    const li = doc.createElement('li');
    const a = doc.createElement('a');
    a.href = `#${id}`;
    a.textContent = label;
    a.dataset.anchor = id;
    li.appendChild(a);
    liste.appendChild(li);
    return a;
  });
  groupe.appendChild(liste);

  const wa = whatsappUrl(site.contact);
  if (wa) {
    const cta = doc.createElement('a');
    cta.className = 'btn';
    cta.dataset.door = 'inscription';
    cta.href = wa;
    cta.target = '_blank';
    cta.rel = 'noopener';
    cta.textContent = "Je m'inscris";
    groupe.appendChild(cta);
  }
  bar.appendChild(groupe);

  // Après le lien d'évitement, jamais avant : celui-ci existe pour être le tout
  // premier arrêt de la tabulation, et le bandeau le lui prendrait.
  const skip = root.querySelector('.skip');
  if (skip) skip.after(bar);
  else root.prepend(bar);

  const observers: IntersectionObserver[] = [];
  const Observer = win.IntersectionObserver;
  const peutObserver = typeof Observer === 'function';

  // Le bandeau n'apparaît qu'une fois l'accueil passé : au premier écran, le
  // visiteur n'a encore rien à parcourir. Un observateur plutôt qu'un écouteur
  // de défilement de plus — `motion.ts` en a déjà un, et le sien tourne à
  // chaque image.
  const hero = root.querySelector('[data-section="hero"]');
  if (peutObserver && hero) {
    const o = new Observer!(
      ([e]) => bar.classList.toggle('is-on', !e.isIntersecting),
      { threshold: 0 },
    );
    o.observe(hero);
    observers.push(o);
  } else {
    // Sans observateur, mieux vaut un bandeau toujours là qu'un bandeau jamais
    // là : il reste utile, il ne se cache simplement plus sur l'accueil.
    bar.classList.add('is-on');
  }

  // Le repère de section. Les sections entrent et sortent du haut comme du bas,
  // donc on tient la liste des visibles et on recalcule : lire `isIntersecting`
  // seul ferait clignoter le repère à chaque bord franchi.
  if (peutObserver) {
    const visibles = new Set<string>();
    const cibles = NAV_ANCHORS.map(({ id }) => root.querySelector(`#${id}`)).filter(
      (el): el is Element => el !== null,
    );
    if (cibles.length) {
      const o = new Observer!(
        (entrees) => {
          for (const e of entrees) {
            if (e.isIntersecting) visibles.add(e.target.id);
            else visibles.delete(e.target.id);
          }
          const courant = currentAnchor([...visibles]);
          for (const a of liens) {
            if (a.dataset.anchor === courant) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          }
        },
        // Une bande au tiers haut de l'écran : c'est là que se lit la section
        // courante, pas à son tout premier pixel visible.
        { rootMargin: '-20% 0px -60% 0px' },
      );
      for (const el of cibles) o.observe(el);
      observers.push(o);
    }
  }

  return () => {
    for (const o of observers) o.disconnect();
    bar.remove();
  };
}
