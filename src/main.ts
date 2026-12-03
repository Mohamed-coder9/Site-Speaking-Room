import './styles/main.css';
import { SITE } from './content';
import { renderSections } from './dom/sections';
import { mountStickyBar } from './dom/stickyBar';

const app = document.querySelector<HTMLDivElement>('#app');
if (app) {
  renderSections(app, SITE);
  mountStickyBar(document.body, SITE.contact);
}
