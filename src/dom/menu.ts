import { PAGES } from './sections';

/**
 * Le menu du site.
 *
 * Relevé sur le site de référence : un bouton rond ouvre une carte où les
 * entrées sont numérotées, la page ouverte surlignée. C'est la navigation
 * entière, pas un tiroir de restes — sur téléphone il n'y a pas de bandeau,
 * et ce panneau est alors le seul chemin vers les autres pages.
 */

/** `onglet` : cette entrée est déjà un onglet du bandeau. Sur grand écran le
 *  menu la cache — cliquer sur les quatre points pour relire les quatre mots
 *  qui sont juste au-dessus, c'est une liste pour rien. Sur téléphone il n'y a
 *  pas d'onglets, et elle reparaît. */
export type Entree = { href: string; label: string; onglet: boolean };

/** Les cinq pages, puis les deux adresses qui n'ont pas d'onglet à elles. */
export const MENU_ENTREES: Entree[] = [
  ...PAGES.map((p) => ({
    href: `/${p.fichier === 'index.html' ? '' : p.fichier}`,
    label: p.label,
    onglet: p.nav !== null,
  })),
  // L'équipe vit dans la page du club, l'adresse dans l'accueil : deux
  // sections qui méritent d'être appelées par leur nom sans être des pages.
  { href: '/club.html#equipe', label: 'À propos', onglet: false },
  { href: '/#adresse', label: 'Contact', onglet: false },
];

/** Le chemin d'une entrée, sans son ancre : c'est lui qui dit la page. */
function pageDe(href: string): string {
  const sans = href.split('#')[0];
  return sans === '' ? '/' : sans;
}

export type Menu = {
  /** Le bouton du bandeau. */
  bouton: HTMLButtonElement;
  panneau: HTMLDivElement;
  /** Un déclencheur de plus, pour la barre du téléphone : un seul panneau
   *  dans la page, ouvert d'où l'on veut. Deux panneaux, et le second se
   *  retrouverait à marquer une page courante que le premier contredit. */
  nouveauBouton: (etiquette: string) => HTMLButtonElement;
  demonter: () => void;
};

/**
 * Monte le bouton et son panneau. Le panneau est posé sur `root` ; le bouton
 * est rendu à l'appelant, qui le place où il veut — dans le bandeau sur grand
 * écran, dans la barre d'action sur téléphone.
 *
 * `chemin` est l'adresse de la page ouverte : elle décide du surlignage.
 */
export function mountMenu(root: HTMLElement, chemin: string): Menu {
  const doc = root.ownerDocument;
  const ouvertSur = pageDe(chemin === '' ? '/' : chemin);

  const panneau = doc.createElement('div');
  panneau.className = 'menu-panel';
  panneau.hidden = true;

  const titre = doc.createElement('p');
  titre.className = 'menu-titre';
  titre.textContent = 'Menu';
  panneau.appendChild(titre);

  const liste = doc.createElement('ol');
  MENU_ENTREES.forEach((e) => {
    const li = doc.createElement('li');
    if (e.onglet) li.dataset.onglet = '';
    const a = doc.createElement('a');
    a.href = e.href;
    // Le numéro est décoratif — un lecteur d'écran annonce déjà « 3 sur 7 » —
    // et c'est un compteur de la feuille, pas un texte écrit ici : sur grand
    // écran quatre entrées sont cachées, et des numéros figés sauteraient
    // de 01 à 06.
    a.innerHTML = '<span data-num aria-hidden="true"></span>';
    a.append(e.label);
    if (pageDe(e.href) === ouvertSur && !e.href.includes('#')) {
      a.setAttribute('aria-current', 'page');
    }
    li.appendChild(a);
    liste.appendChild(li);
  });
  panneau.appendChild(liste);

  // Quatre points, comme la référence. Dessinés, pas écrits : un caractère
  // dépendrait de la police installée sur le téléphone.
  const POINTS =
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' +
    '<circle cx="9" cy="9" r="1.9"/><circle cx="15" cy="9" r="1.9"/>' +
    '<circle cx="9" cy="15" r="1.9"/><circle cx="15" cy="15" r="1.9"/></svg>';

  const declencheurs: HTMLButtonElement[] = [];
  const poser = (ouvert: boolean): void => {
    panneau.hidden = !ouvert;
    for (const b of declencheurs) {
      b.setAttribute('aria-expanded', String(ouvert));
    }
  };

  const nouveauBouton = (etiquette: string): HTMLButtonElement => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = 'menu-bouton';
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', etiquette);
    b.innerHTML = POINTS;
    b.addEventListener('click', () => {
      poser(b.getAttribute('aria-expanded') !== 'true');
    });
    declencheurs.push(b);
    return b;
  };

  const bouton = nouveauBouton('Menu du site');
  const surTouche = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') poser(false);
  };
  // Un clic ailleurs referme : sans cela le panneau reste posé sur la page
  // qu'on vient de demander.
  const surClic = (e: MouseEvent): void => {
    const cible = e.target as Node;
    if (panneau.hidden) return;
    if (panneau.contains(cible)) return;
    if (declencheurs.some((b) => b.contains(cible))) return;
    poser(false);
  };
  doc.addEventListener('keydown', surTouche);
  doc.addEventListener('click', surClic);

  root.appendChild(panneau);

  return {
    bouton,
    panneau,
    nouveauBouton,
    demonter: () => {
      doc.removeEventListener('keydown', surTouche);
      doc.removeEventListener('click', surClic);
      panneau.remove();
      for (const b of declencheurs) b.remove();
    },
  };
}
