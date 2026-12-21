import { SITE } from '../../src/content';
import { PAGES, pageHtml } from '../../src/dom/sections';

/** Tout le site, les cinq pages bout à bout.
 *
 *  Le contenu n'est plus sur une seule page : un test qui demande « est-ce que
 *  le site dit X » doit regarder le site, pas l'accueil. Les tests qui portent
 *  sur UNE page (ses id uniques, sa longueur) appellent `pageHtml` directement.
 */
export function siteEntier(): string {
  return PAGES.map((p) => pageHtml(SITE, p.slug)).join('');
}

/** Pose une page dans le DOM, comme le ferait la construction.
 *
 *  `renderSections` ne rend que l'accueil. Un test qui cherche les bourses ou
 *  les formations doit nommer la page qui les porte — c'est la contrepartie
 *  d'un site à cinq pages, et elle est explicite plutôt que devinée.
 */
export function rendrePage(root: HTMLElement, slug: string, site = SITE): void {
  root.innerHTML = pageHtml(site, slug);
}
