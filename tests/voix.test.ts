import { PAGES, pageHtml } from '../src/dom/sections';
import { SITE } from '../src/content';

/** Le texte que le lecteur voit : les balises et les attributs retirés. */
function texteVisible(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ');
}

/**
 * Les marques du tutoiement.
 *
 * Pas `\b` : en JavaScript, une limite de mot se définit sur l'alphabet ASCII,
 * si bien que le « û » de « coûte » et le « ê » de « tête » comptent pour des
 * frontières — et « coûte » devient un tutoiement. `\p{L}` voit les lettres
 * accentuées pour ce qu'elles sont.
 */
const TU = /(?<!\p{L})(?:tu|te|toi|ton|ta|tes)(?!\p{L})|(?<!\p{L})t['’]/giu;

test('le site vouvoie partout, sans jamais hésiter', () => {
  // Une marque s'adresse à son lecteur d'une seule façon. Mélanger tu et vous
  // d'une section à l'autre, c'est le défaut qu'on remarque sans savoir le
  // nommer — et sur un site commercial, il coûte la confiance.
  const fautes: string[] = [];
  for (const p of PAGES) {
    const t = texteVisible(pageHtml(SITE, p.slug));
    for (const m of t.matchAll(TU)) {
      const i = m.index ?? 0;
      fautes.push(
        `${p.fichier} « ${m[0]} » : …${t.slice(Math.max(0, i - 40), i + 40).trim()}…`,
      );
    }
  }
  expect(fautes.slice(0, 40).join('\n'), `${fautes.length} marques de tutoiement`).toBe('');
});
