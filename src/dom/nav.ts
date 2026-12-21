import type { Site } from '../content';
import { whatsappUrl } from '../content';
import type { Menu } from './menu';
import { mountMenu } from './menu';
import { PAGES } from './sections';

/**
 * Se repérer dans le site.
 *
 * Ce n'est plus une vitrine qui se parcourt d'un seul défilement : chaque
 * service a sa page, et le bandeau les ouvre. Deux régimes, jamais les deux à
 * la fois : un îlot flottant en haut sur grand écran, la barre d'action en bas
 * sur téléphone — deux éléments collants sur un écran de 812 px mangeraient un
 * quart de la hauteur utile.
 *
 * Sur téléphone il n'y a donc pas d'onglets : le même menu les porte toutes.
 */

export type Onglet = { href: string; label: string };

/** L'accueil est servie à la racine ; les autres portent leur fichier. */
export function hrefDe(fichier: string): string {
  return fichier === 'index.html' ? '/' : `/${fichier}`;
}

/** Les onglets du bandeau, dans l'ordre des pages. La liste n'est pas écrite
 *  ici : elle se lit dans `PAGES`, que le menu lit aussi. Une seule source,
 *  donc aucun doublon possible par oubli. */
export const NAV_ONGLETS: Onglet[] = PAGES.filter((p) => p.nav !== null).map((p) => ({
  href: hrefDe(p.fichier),
  label: p.nav as string,
}));

/** Monte le bandeau. Renvoie de quoi le démonter.
 *
 *  `chemin` est l'adresse de la page ouverte : le bandeau s'en sert pour
 *  marquer son onglet. On l'injecte plutôt que de lire `location` : c'est la
 *  seule chose que ce module demande au monde extérieur.
 */
export function mountNav(
  root: HTMLElement,
  site: Site,
  chemin: string,
): { menu: Menu; demonter: () => void } {
  const doc = root.ownerDocument;
  const bar = doc.createElement('nav');
  bar.className = 'topbar';
  bar.setAttribute('aria-label', 'Pages du site');

  // Un seul îlot, posé à droite. Le logo n'y est plus : il est déjà dans la
  // page, en grand, et deux fois à l'écran c'est une fois de trop.
  const groupe = doc.createElement('div');
  groupe.className = 'topbar-group';

  const liste = doc.createElement('ul');
  for (const { href, label } of NAV_ONGLETS) {
    const li = doc.createElement('li');
    const a = doc.createElement('a');
    a.href = href;
    a.textContent = label;
    if (href === chemin) a.setAttribute('aria-current', 'page');
    li.appendChild(a);
    liste.appendChild(li);
  }
  groupe.appendChild(liste);

  const menu = mountMenu(root, chemin);
  groupe.appendChild(menu.bouton);

  const wa = whatsappUrl(site.contact);
  if (wa) {
    const cta = doc.createElement('a');
    cta.className = 'btn';
    cta.dataset.door = 'inscription';
    cta.href = wa;
    cta.target = '_blank';
    cta.rel = 'noopener';
    // Le bandeau porte la porte principale, et elle dit ce qui se passe : une
    // conversation. « Je m'inscris » engageait quelqu'un qui ne sait pas encore
    // à quoi.
    cta.textContent = 'Parlons de votre projet';
    groupe.appendChild(cta);
  }
  bar.appendChild(groupe);

  // Après le lien d'évitement, jamais avant : celui-ci existe pour être le tout
  // premier arrêt de la tabulation, et le bandeau le lui prendrait.
  const skip = root.querySelector('.skip');
  if (skip) skip.after(bar);
  else root.prepend(bar);

  return {
    menu,
    demonter: () => {
      menu.demonter();
      bar.remove();
    },
  };
}
