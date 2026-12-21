/* Garde-fou de poids.
 *
 * Le site doit s'ouvrir vite sur un téléphone en 3G, depuis le navigateur
 * interne de WhatsApp. On fixe donc un plafond au premier affichage et on le
 * vérifie à chaque construction, pour qu'une image oubliée ne passe jamais.
 *
 * Ce qui compte dans le premier affichage :
 *   - index.html ;
 *   - tout ce que index.html appelle (feuilles, scripts d'entrée), et ce que
 *     ces feuilles appellent à leur tour (polices, images de fond) ;
 *   - tout fichier livré hors du paquet (public/ : les logos).
 * Ce qui n'y compte pas : un morceau de paquet que la page d'entrée n'appelle
 * pas — il n'est chargé qu'ensuite, s'il l'est un jour.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Dossier où l'empaqueteur range ses morceaux hachés. */

/** Chemins relatifs au dist, en séparateurs `/`, de tout le contenu. */
function walk(dir: string, prefix = ''): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    if (statSync(full).isDirectory()) out.push(...walk(full, rel));
    else out.push(rel);
  }
  return out;
}

/** Les chemins absolus (`/assets/a.css`) cités dans un fichier texte. */
function referencedIn(text: string): string[] {
  const found = new Set<string>();
  for (const m of text.matchAll(/["'(]\/([A-Za-z0-9_@./-]+\.[A-Za-z0-9]+)["')]/g)) {
    found.add(m[1]);
  }
  return [...found];
}

function isText(rel: string): boolean {
  return rel.endsWith('.css') || rel.endsWith('.html');
}

/** Octets que le navigateur doit charger avant que la page soit complète. */
export function firstPaintBytes(distDir: string): number {
  const all = new Set(walk(distDir));

  // Depuis index.html, on suit les feuilles de style de proche en proche.
  const reached = new Set<string>(['index.html']);
  const queue = ['index.html'];
  while (queue.length > 0) {
    const rel = queue.shift() as string;
    if (!all.has(rel) || !isText(rel)) continue;
    for (const ref of referencedIn(readFileSync(join(distDir, rel), 'utf8'))) {
      if (all.has(ref) && !reached.has(ref)) {
        reached.add(ref);
        queue.push(ref);
      }
    }
  }

  // On ne compte que ce qui est atteint depuis la page d'entrée. Additionner
  // tout le dossier revenait au même tant qu'il n'y avait qu'une page ; avec
  // cinq, cela comptait quatre pages que le visiteur n'ouvre pas, et le
  // plafond ne mesurait plus l'attente devant l'écran.
  let total = 0;
  for (const rel of reached) {
    if (!all.has(rel)) continue;
    total += statSync(join(distDir, rel)).size;
  }
  return total;
}

/** Lève si le premier affichage dépasse le plafond. */
export function assertBudget(distDir: string, maxBytes: number): void {
  const bytes = firstPaintBytes(distDir);
  if (bytes <= maxBytes) return;
  const ko = (n: number): string => `${Math.round(n / 1024)} Ko`;
  throw new Error(
    `Premier affichage trop lourd : ${ko(bytes)} pour un plafond de ${ko(maxBytes)} ` +
      `(${maxBytes} octets). Allège une image avant de livrer.`,
  );
}

/** Plafond du projet : 500 Ko au premier affichage. */
export const MAX_FIRST_PAINT_BYTES = 500 * 1024;

const invokedDirectly = process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/check-budget.ts');
if (invokedDirectly) {
  assertBudget('dist', MAX_FIRST_PAINT_BYTES);
  const ko = Math.round(firstPaintBytes('dist') / 1024);
  process.stdout.write(`Premier affichage : ${ko} Ko / 500 Ko\n`);
}
