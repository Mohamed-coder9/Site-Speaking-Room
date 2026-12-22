import './styles/main.css';
import { SITE } from './content';
import { renderSections } from './dom/sections';
import { mountStickyBar } from './dom/stickyBar';
import { mountNav } from './dom/nav';
import { mountMotion } from './dom/motion';
import { mountTilt } from './dom/tilt';
import { mountCompteurs } from './dom/compteur';
import { detectCapability } from './capability';

const app = document.querySelector<HTMLDivElement>('#app');

function whenSettled(): Promise<void> {
  return new Promise((resolve) => {
    const settle = (): void => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    };
    if (document.readyState === 'complete') settle();
    else window.addEventListener('load', settle, { once: true });
  });
}

async function start(): Promise<void> {
  if (!app) return;

  // La page est déjà écrite dans index.html à la construction
  // (scripts/prerender.ts) : on ne la reconstruit que si elle manque.
  if (!app.firstElementChild) renderSections(app, SITE);
  // Le bandeau se pose sur `body` : il doit suivre le lien d'évitement, qui
  // vit dans `index.html` et non dans `#app`. Il monte le menu, que la barre
  // du téléphone rouvre ensuite — un seul panneau pour les deux.
  const nav = mountNav(document.body, SITE, location.pathname);
  mountStickyBar(document.body, SITE.contact, nav.menu);
  // Le relief est branché tout de suite : il ne dépend d'aucun chargement.
  mountMotion(app, window);
  // L'inclinaison ne se pose que là où il y a une vraie souris : la fonction
  // sort d'elle-même sur un écran tactile.
  mountTilt(app, window);
  // Les chiffres comptent à l'arrivée. Seule animation liée au temps de toute
  // la page : un compte lié au défilement s'arrêterait sur un chiffre faux.
  mountCompteurs(app, window);

  // L'aptitude ne décide plus d'une scène, mais du coût des effets :
  // le flou d'arrière-plan du verre est ce qu'il y a de plus cher ici.
  await whenSettled();
  document.documentElement.dataset.capability = await detectCapability(window);
}

// Si la sonde échoue (navigateur exotique sans matchMedia), on assume le repli
// plutôt que de laisser tourner les effets les plus chers sans jamais trancher.
void start().catch(() => {
  document.documentElement.dataset.capability = 'fallback';
});
