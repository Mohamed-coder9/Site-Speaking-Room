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
