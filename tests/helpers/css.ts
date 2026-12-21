import { readFileSync } from 'node:fs';

/** La feuille de style du site, telle qu'elle est livrée. */
export const CSS = readFileSync('src/styles/main.css', 'utf8');

/**
 * La valeur déclarée d'une propriété personnalisée — la première trouvée.
 *
 * Pour un jeton déclaré une seule fois, et les jetons de lumière le sont par
 * décision (§7.7 : une déclaration par thème, c'est le même travail cinq fois),
 * c'est celle de `:root`. Pour un jeton que chaque thème redéclare, il faut
 * viser son bloc : voir `creme` dans `contraste.ts`.
 *
 * Lève plutôt que de renvoyer du vide : un jeton renommé doit faire échouer le
 * test qui le garde, pas le laisser passer sur une chaîne vide.
 */
export function jeton(nom: string): string {
  const m = new RegExp(`--${nom}:\\s*([\\s\\S]*?);`).exec(CSS);
  if (!m) throw new Error(`jeton --${nom} introuvable dans main.css`);
  return m[1];
}

/**
 * Le corps d'une règle, accolades exclues.
 *
 * Le sélecteur est ancré en début de ligne, sans quoi `bloc('h3')` attrape la
 * fin de `h1, h2, h3 {` et renvoie le bloc partagé : un test qui lit la
 * mauvaise règle passe pour de mauvaises raisons, ce qui est pire qu'un test
 * qui échoue.
 */
export function bloc(selecteur: string): string {
  const echappe = selecteur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp(`^${echappe}\\s*\\{([^}]*)\\}`, 'm').exec(CSS);
  if (!m) throw new Error(`règle ${selecteur} introuvable dans main.css`);
  return m[1];
}

/** Les règles de la feuille, commentaires retirés.
 *
 *  Un scan naïf (`[^{}]+\{[^}]*\}`) capture le commentaire qui précède la règle
 *  dans son sélecteur. Un test qui cherche `.btn` dans un sélecteur trouve
 *  alors le `.btn` écrit dans la phrase au-dessus, et signale une règle qui ne
 *  parle pas de boutons. Vu une fois, corrigé ici plutôt que dans chaque test.
 */
export function regles(): { sel: string; corps: string }[] {
  const propre = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...propre.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    sel: m[1].trim(),
    corps: m[2],
  }));
}

/** La valeur qu'un sélecteur reçoit, d'où qu'elle vienne.
 *
 *  `bloc()` lit UNE règle. Exiger une valeur dans une règle précise interdit
 *  de grouper deux sélecteurs qui partagent la même déclaration — et grouper
 *  est exactement ce qu'il faut faire quand deux objets sont les mêmes. On
 *  parcourt donc toutes les règles dont la liste de sélecteurs contient
 *  celui-ci, et on garde la dernière valeur : c'est la cascade.
 */
export function propriete(selecteur: string, nom: string): string | null {
  let valeur: string | null = null;
  for (const { sel, corps } of regles()) {
    const liste = sel.split(',').map((s) => s.trim());
    if (!liste.includes(selecteur)) continue;
    const m = new RegExp(`(?:^|;)\\s*${nom}:\\s*([^;]+)`).exec(corps);
    if (m) valeur = m[1].trim();
  }
  return valeur;
}
