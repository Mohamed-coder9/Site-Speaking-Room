import { hrefDe } from './nav';
import { PAGES } from './sections';

/**
 * Le menu du site.
 *
 * Un bouton rond ouvre une carte où la page ouverte est surlignée. C'est la
 * navigation entière : le bandeau en montre quatre, le menu les porte toutes
 * — et l'accueil, qui n'a pas d'onglet, n'est joignable que par lui. Sur
 * téléphone il n'y a pas de bandeau, et ce panneau est le seul chemin.
 *
 * Pas de numéros : une numérotation annonce une suite à parcourir dans
 * l'ordre, et ce sont des pages entre lesquelles on va et vient.
 */

/** `onglet` : le bandeau porte déjà cette entrée. La feuille la cache là où le
 *  bandeau est visible — redire les mêmes mots deux centimètres plus bas, ce
 *  serait une liste pour rien. Sur téléphone il n'y a pas d'onglets, et tout
 *  reparaît. La valeur vient de `PAGES`, jamais d'une seconde liste. */
export type Entree = { href: string; label: string; onglet: boolean };

/** Les cinq pages, puis les deux adresses qui n'ont pas d'onglet à elles. */
export const MENU_ENTREES: Entree[] = [
  ...PAGES.map((p) => ({
    href: hrefDe(p.fichier),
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
    a.textContent = e.label;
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
