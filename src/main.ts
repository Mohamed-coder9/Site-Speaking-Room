import './styles/main.css';
import { SITE } from './content';
import { renderSections } from './dom/sections';
import { mountStickyBar } from './dom/stickyBar';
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

  // Le HTML s'affiche toujours en premier : c'est lui, le repli.
  renderSections(app, SITE);
  mountStickyBar(document.body, SITE.contact);

  // On ne juge l'appareil qu'une fois la page posée : sonder pendant le premier
  // affichage mesure le chargement, pas la machine.
  await whenSettled();

  const capability = await detectCapability(window);
  document.documentElement.dataset.capability = capability;
  if (capability !== 'full') return;

  const { mountScene } = await import('./scene/mount');
  const canvas = document.createElement('canvas');
  canvas.className = 'room-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const handle = mountScene(canvas, SITE, () => {
    canvas.remove();
    document.documentElement.dataset.capability = 'fallback';
  });

  if (import.meta.env.DEV) {
    (window as unknown as { __room: typeof handle }).__room = handle;
  }
}

void start();
