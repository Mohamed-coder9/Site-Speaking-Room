import { expect, test } from 'vitest';

import { readFileSync } from 'node:fs';

import { SITE } from '../src/content';
import { pageHtml } from '../src/dom/sections';

/** Le tracé des terres, tel qu'il part dans la page. */
const SRC = readFileSync('src/dom/sections.ts', 'utf8');
const LAND = /const LAND =([\s\S]*?);\r?\n/.exec(SRC)![1];

/** Les sommets de chaque forme. Le tracé n'a que des M et des L : une forme
 *  est donc un polygone, et on peut dire si un point tombe dedans. */
function polygones(): number[][][] {
  return [...LAND.matchAll(/<path d="([^"]+)"/g)].map((m) => {
    const n = [...m[1].matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)];
    return n.map((p) => [Number(p[1]), Number(p[2])]);
  });
}

/** La projection de la bande : 300 unités pour 360° de longitude, 300 pour
 *  180° de latitude, posées à y = 50. */
const proj = (lat: number, lon: number): [number, number] => [
  ((lon + 180) * 5) / 6,
  50 + ((90 - lat) * 5) / 3,
];

/** Point dans polygone, par lancer de rayon. */
function dedans(poly: number[][], x: number, y: number): boolean {
  let n = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) n = !n;
  }
  return n;
}

const surTerre = (lat: number, lon: number): boolean => {
  const [x, y] = proj(lat, lon);
  return polygones().some((p) => p.length > 2 && dedans(p, x, y));
};

test('les points de contrôle tombent où ils doivent', () => {
  // Si ces six-là sont justes, la projection et le tracé s'accordent.
  expect(surTerre(25, 10), 'le Sahara').toBe(true);
  expect(surTerre(62, 100), 'la Sibérie').toBe(true);
  expect(surTerre(-5, -60), "l'Amazonie").toBe(true);
  expect(surTerre(0, -30), "l'Atlantique").toBe(false);
  expect(surTerre(0, -150), 'le Pacifique').toBe(false);
  expect(surTerre(-20, 80), "l'océan Indien").toBe(false);
});

/** La terre la plus proche, en unités de la bande. 0 = le point est dessus. */
function distanceTerre(lat: number, lon: number): number {
  const [x, y] = proj(lat, lon);
  const polys = polygones().filter((p) => p.length > 2);
  for (let d = 0; d <= 6; d += 0.25) {
    const autour: Array<[number, number]> =
      d === 0
        ? [[0, 0]]
        : [[d, 0], [-d, 0], [0, d], [0, -d],
           [d * 0.7, d * 0.7], [-d * 0.7, d * 0.7],
           [d * 0.7, -d * 0.7], [-d * 0.7, -d * 0.7]];
    if (autour.some(([dx, dy]) => polys.some((p) => dedans(p, x + dx, y + dy)))) return d;
  }
  return 99;
}

test('chaque ville reliée par le globe est sur une terre', () => {
  // Bamako tombait en pleine mer : le tracé n'avait ni l'Afrique ni
  // l'Eurasie, et les liaisons semblaient partir d'Amérique du Sud.
  const villes: Array<[string, number, number]> = [
    ['Bamako', 12.6392, -8.0029],
    ['Londres', 51.5074, -0.1278],
    ['Paris', 48.8566, 2.3522],
    ['Berlin', 52.52, 13.405],
    ['Moscou', 55.7558, 37.6173],
    ['Pékin', 39.9042, 116.4074],
  ];
  for (const [nom, lat, lon] of villes) {
    expect(surTerre(lat, lon), nom).toBe(true);
  }
});

test('une ville insulaire reste au bord de sa terre', () => {
  // Le tracé généralise les côtes : Java fait trois unités de haut sur la
  // bande, et sa côte nord passe sous le trait. Jakarta ne tombe donc pas
  // DANS une forme, mais elle doit en rester tout près — si elle s'en
  // éloigne, c'est que le tracé ou la projection a bougé.
  expect(distanceTerre(-6.2088, 106.8456), 'Jakarta').toBeLessThanOrEqual(2);
});

test('les liaisons ne se confondent pas avec les terres', () => {
  // Les terres sont remplies en `--gold`. Tant que l'Afro-Eurasie manquait,
  // une liaison dorée traversait l'océan et ressortait ; maintenant elle
  // passe sur l'Europe et l'Asie, et un trait doré sur une terre dorée
  // disparaît à l'endroit même où il raconte quelque chose.
  const m = /<g class="globe-lines"[^>]*stroke="([^"]+)"/.exec(SRC);
  expect(m, 'les liaisons ont une couleur de trait').not.toBeNull();
  expect(m![1], 'pas la couleur des terres').not.toMatch(/--gold\b|--gold-light/);

  const v = /<g class="globe-cities"[^>]*fill="([^"]+)"/.exec(SRC);
  expect(v![1], 'ni les villes').not.toMatch(/--gold\b|--gold-light/);
});

test('la carte couvre toutes les positions que les deux translations atteignent', () => {
  // Deux translations s'additionnent sur la carte : celle du défilement,
  // écrite par le script sur [data-globe-land], et celle de la rotation
  // propre, animée en CSS sur .globe-tourne. Chacune va de 0 à −300, donc
  // leur somme descend jusqu'à −600.
  //
  // Avec deux copies posées à 0 et 300, la carte couvre 0 à 600 : à −600 il
  // ne reste rien sous le disque, et le globe se vide. Ce n'était pas un
  // artefact de mesure — un lecteur qui défile pendant que la Terre tourne
  // tombait dessus.
  //
  // Il faut donc des copies jusqu'à 900, pour que le disque (50 à 350) reste
  // couvert quelle que soit la somme.
  const html = pageHtml(SITE, '');
  for (const groupe of ['globe-land-bas', 'globe-land-haut', 'globe-arcs']) {
    const i = html.indexOf(`class="${groupe}"`);
    expect(i, groupe).toBeGreaterThan(-1);
    const bloc = html.slice(i, html.indexOf('</g>', i));
    const poses = [...bloc.matchAll(/translate\((\d+) 0\)/g)].map((m) => Number(m[1]));
    // la première copie n'a pas de transform : elle est à 0
    expect([0, ...poses], groupe).toEqual([0, 300, 600, 900]);
  }
});
