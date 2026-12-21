import type { Contact } from '../content';
import { whatsappUrl } from '../content';
import type { Menu } from './menu';

/** Barre d'action fixée en bas de l'écran sur téléphone.
 *  Rien n'est monté s'il n'y a aucune porte à proposer. */
export function mountStickyBar(root: HTMLElement, contact: Contact, menu?: Menu): void {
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
  primary.textContent = 'Parlons de votre projet';
  bar.appendChild(primary);

  if (contact.address) {
    const secondary = document.createElement('a');
    secondary.className = 'btn-ghost';
    secondary.dataset.door = 'local';
    // Vers la page, pas vers l'ancre : #adresse ne vit que sur Contact, donc
    // le bouton ne menait nulle part sur les six autres pages — et sur
    // téléphone c'est la seule barre d'action qu'il y ait.
    secondary.href = '/contact.html';
    secondary.textContent = 'Nous joindre';
    bar.appendChild(secondary);
  }

  // Sur téléphone le bandeau n'existe pas : sans ce bouton, les autres pages
  // ne sont joignables nulle part. C'est le MÊME menu que sur grand écran, pas
  // une liste à part qui dériverait de son côté.
  if (menu) bar.appendChild(menu.nouveauBouton('Menu du site'));
  root.appendChild(bar);
}
