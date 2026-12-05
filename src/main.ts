import './styles/main.css';
import { SITE } from './content';
import { renderSections } from './dom/sections';
import { mountStickyBar } from './dom/stickyBar';
import { mountMotion } from './dom/motion';
import { mountCursor } from './dom/cursor';
import { mountTilt } from './dom/tilt';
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

  renderSections(app, SITE);
  mountStickyBar(document.body, SITE.contact);
  // Le relief est branché tout de suite : il ne dépend d'aucun chargement.
  mountMotion(app, window);
  // Curseur et inclinaison ne se posent que là où il y a une vraie souris :
  // les deux fonctions sortent d'elles-mêmes sur un écran tactile.
  mountCursor(document.body, window);
  mountTilt(app, window);

  // L'aptitude ne décide plus d'une scène, mais du coût des effets :
  // le flou d'arrière-plan du verre est ce qu'il y a de plus cher ici.
  await whenSettled();
  document.documentElement.dataset.capability = await detectCapability(window);
}

void start();
