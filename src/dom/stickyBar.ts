import type { Contact } from '../content';
import { whatsappUrl } from '../content';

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

  root.appendChild(bar);
}
