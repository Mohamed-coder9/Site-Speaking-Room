import './styles/main.css';
import { SITE } from './content';
import { renderSections } from './dom/sections';
import { mountStickyBar } from './dom/stickyBar';
import { detectCapability } from './capability';

const app = document.querySelector<HTMLDivElement>('#app');
if (app) {
  // Le HTML s'affiche toujours en premier : c'est lui, le repli.
  renderSections(app, SITE);
  mountStickyBar(document.body, SITE.contact);

  // La 3D n'est décidée qu'ensuite (son chargement est branché en tâche 4).
  void detectCapability(window).then((capability) => {
    document.documentElement.dataset.capability = capability;
  });
}
