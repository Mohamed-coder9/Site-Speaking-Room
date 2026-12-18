import type { Contact } from '../content';
import { whatsappUrl } from '../content';
import { NAV_ANCHORS } from './nav';

/** Barre d'action fixée en bas de l'écran sur téléphone.
 *  Rien n'est monté s'il n'y a aucune porte à proposer. */
export function mountStickyBar(root: HTMLElement, contact: Contact): void {
  const wa = whatsappUrl(contact);
  if (!wa) return;

  const bar = document.createElement('div');
  bar.className = 'sticky-bar';

  const primary = document.createElement('a');
  primary.className = 'btn';
  primary.dataset.door = 'inscription';
  primary.href = wa;
  primary.target = '_blank';
  primary.rel = 'noopener';
  primary.textContent = "Je m'inscris";
  bar.appendChild(primary);

  if (contact.address) {
    const secondary = document.createElement('a');
    secondary.className = 'btn-ghost';
    secondary.dataset.door = 'local';
    secondary.href = '#adresse';
    secondary.textContent = 'Le local';
    bar.appendChild(secondary);
  }

  // Sur téléphone le bandeau n'existe pas : sans ce bouton, les quatre ancres
  // ne sont joignables nulle part et on défile à l'aveugle sur huit sections.
  // Replié par défaut — déplié, il prendrait la moitié de l'écran.
  const liste = document.createElement('div');
  liste.className = 'bar-sections';
  liste.hidden = true;
  for (const { id, label } of NAV_ANCHORS) {
    const a = document.createElement('a');
    a.href = `#${id}`;
    a.textContent = label;
    liste.appendChild(a);
  }

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'btn-ghost bar-toggle';
  toggle.dataset.door = 'sections';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Sections de la page');
  toggle.textContent = 'Sections';

  const fermer = (): void => {
    liste.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const ouvert = toggle.getAttribute('aria-expanded') === 'true';
    liste.hidden = ouvert;
    toggle.setAttribute('aria-expanded', String(!ouvert));
  });
  // Échap referme, et un clic sur une ancre aussi : sans cela la liste reste
  // ouverte par-dessus la section qu'on vient de demander.
  liste.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).tagName === 'A') fermer();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fermer();
  });

  bar.appendChild(toggle);
  root.appendChild(liste);
  root.appendChild(bar);
}
