/* Rendu de la page à la construction.
 *
 * Le site se partage par un lien WhatsApp, ouvert dans le navigateur interne
 * du téléphone, souvent en 3G. Faire dépendre le premier affichage du
 * téléchargement et de l'exécution d'un module, c'est une page blanche
 * pendant plusieurs secondes — et une page blanche définitive si le script
 * échoue ou si le navigateur est trop vieux pour les modules.
 *
 * `sectionsHtml` ne construit qu'une chaîne : on peut donc l'appeler à la
 * construction, écrire le résultat dans index.html, et laisser le script
 * n'ajouter que le mouvement. La page est lisible et cliquable avant lui.
 */

import type { Site } from '../src/content';
import { PAGES, pageHtml } from '../src/dom/sections';

const PLACEHOLDER = '<div id="app"></div>';

/** Pose le contenu dans le conteneur de index.html. */
export function injectSections(html: string, inner: string): string {
  if (!html.includes(PLACEHOLDER)) {
    throw new Error(
      `Le conteneur #app (${PLACEHOLDER}) a disparu de index.html : la page serait livrée vide. ` +
        'Rétablis-le, ou adapte scripts/prerender.ts.',
    );
  }
  return html.replace(PLACEHOLDER, `<div id="app">${inner}</div>`);
}

/** De quel fichier vient cette page.
 *
 *  Vite donne le chemin demandé : `/club.html` en construction, `/club.html`
 *  ou `/club` en développement. On ne garde que le nom, et on le confronte à
 *  la liste des pages — un chemin inconnu rend l'accueil plutôt qu'une page
 *  vide.
 */
export function slugDe(chemin: string): string {
  const nom = chemin.split('?')[0].split('/').pop() ?? '';
  const page = PAGES.find((p) => p.fichier === nom || (nom !== '' && p.slug === nom));
  return page ? page.slug : '';
}

/** Greffon Vite : mêmes pages en développement et en production. */
export function prerenderPlugin(site: Site): {
  name: string;
  transformIndexHtml: (html: string, ctx: { path: string }) => string;
} {
  return {
    name: 'speaking-room-prerender',
    transformIndexHtml: (html: string, ctx: { path: string }): string =>
      injectSections(html, pageHtml(site, slugDe(ctx.path))),
  };
}
