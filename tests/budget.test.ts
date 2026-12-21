import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { assertBudget, firstPaintBytes } from '../scripts/check-budget';

let dist = '';

/** Écrit un fichier de `bytes` octets dans le faux dist. */
function put(rel: string, bytes: number): void {
  const full = join(dist, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, 'x'.repeat(bytes));
}

beforeEach(() => {
  dist = mkdtempSync(join(tmpdir(), 'sr-dist-'));
});

afterEach(() => {
  rmSync(dist, { recursive: true, force: true });
});

test('firstPaintBytes compte le HTML, ses feuilles et ses scripts', () => {
  put('index.html', 100);
  writeFileSync(
    join(dist, 'index.html'),
    '<link href="/assets/a.css"><script src="/assets/a.js"></script>'.padEnd(100, ' '),
  );
  put('assets/a.css', 200);
  put('assets/a.js', 400);

  expect(firstPaintBytes(dist)).toBe(700);
});

test('firstPaintBytes compte les images livrées hors du paquet', () => {
  writeFileSync(
    join(dist, 'index.html'),
    '<script src="/assets/a.js"></script><img src="/logos/speaking-room.webp">'.padEnd(74, ' '),
  );
  put('assets/a.js', 50);
  put('logos/speaking-room.webp', 300);

  expect(firstPaintBytes(dist)).toBe(424);
});

test('firstPaintBytes ne compte pas les autres pages du site', () => {
  // Le visiteur en ouvre une. Additionner les cinq, c'est mesurer le poids du
  // dossier livré et non ce qu'un téléphone télécharge — et le plafond perd
  // alors tout rapport avec l'attente devant l'écran.
  writeFileSync(join(dist, 'index.html'), '<script src="/assets/a.js"></script>'.padEnd(50, ' '));
  put('assets/a.js', 50);
  put('club.html', 90_000);
  put('bourses.html', 90_000);

  expect(firstPaintBytes(dist)).toBe(100);
});

test('firstPaintBytes compte une image que seule la feuille appelle', () => {
  // Le grain, un fond : cités en CSS et jamais dans le HTML. Ils arrivent
  // quand même sur la ligne du visiteur.
  writeFileSync(join(dist, 'index.html'), '<link href="/assets/a.css">');
  put('assets/a.css', 0);
  writeFileSync(join(dist, 'assets/a.css'), 'body{background:url(/fond.png)}');
  put('fond.png', 500);

  expect(firstPaintBytes(dist)).toBe(28 + 30 + 500);
});

test("firstPaintBytes ignore un morceau du paquet que la page d'entrée n'appelle pas", () => {
  writeFileSync(join(dist, 'index.html'), '<script src="/assets/a.js"></script>'.padEnd(50, ' '));
  put('assets/a.js', 50);
  put('assets/paresseux.js', 900_000);

  expect(firstPaintBytes(dist)).toBe(100);
});

test('assertBudget lève quand le premier affichage dépasse la limite', () => {
  writeFileSync(join(dist, 'index.html'), '<script src="/assets/a.js"></script>'.padEnd(50, ' '));
  put('assets/a.js', 600 * 1024);

  expect(() => assertBudget(dist, 500 * 1024)).toThrow(/500/);
});

test('assertBudget se tait quand le premier affichage tient dans la limite', () => {
  writeFileSync(join(dist, 'index.html'), '<script src="/assets/a.js"></script>'.padEnd(50, ' '));
  put('assets/a.js', 1000);

  expect(() => assertBudget(dist, 500 * 1024)).not.toThrow();
});
