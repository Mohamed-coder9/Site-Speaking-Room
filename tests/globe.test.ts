import { globeState, ramp } from '../src/dom/globe';

test('ramp vaut 0 avant, 1 après, et interpole entre les deux', () => {
  expect(ramp(0.1, 0.2, 0.6)).toBe(0);
  expect(ramp(0.2, 0.2, 0.6)).toBe(0);
  // 0.4 - 0.2 ne vaut pas exactement 0.2 en binaire : on compare à la
  // précision qui compte pour un pixel, pas à celle du flottant.
  expect(ramp(0.4, 0.2, 0.6)).toBeCloseTo(0.5, 10);
  expect(ramp(0.6, 0.2, 0.6)).toBe(1);
  expect(ramp(0.9, 0.2, 0.6)).toBe(1);
});

test('ramp sans durée bascule net, au lieu de diviser par zéro', () => {
  expect(ramp(0.3, 0.5, 0.5)).toBe(0);
  expect(ramp(0.5, 0.5, 0.5)).toBe(1);
  expect(ramp(0.7, 0.5, 0.5)).toBe(1);
});

test('une valeur non finie ne propage pas NaN dans les transformations', () => {
  expect(ramp(Number.NaN, 0, 1)).toBe(0);

  const s = globeState(Number.NaN);
  expect(Object.values(s).every((v) => Number.isFinite(v))).toBe(true);
});

test('au tout début : fil de fer immobile, mots posés, rien d’autre', () => {
  const s = globeState(0);

  expect(s.spin).toBe(0);
  expect(s.wire).toBe(1);
  expect(s.texture).toBe(0);
  expect(s.arcs).toBe(0);
  expect(s.bubble).toBe(0);
  expect(s.words).toBe(1);
  expect(s.scale).toBe(1);
});

test('à la fin : continents pleins, arcs tracés, bulle formée', () => {
  const s = globeState(1);

  expect(s.wire).toBe(0);
  expect(s.texture).toBe(1);
  expect(s.arcs).toBe(1);
  expect(s.bubble).toBe(1);
  expect(s.words).toBe(0);
});

test('le défilement hors bornes rend les mêmes états que les bornes', () => {
  expect(globeState(-3)).toEqual(globeState(0));
  expect(globeState(4)).toEqual(globeState(1));
});

test('le globe tourne toujours dans le même sens', () => {
  const angles = [0, 0.25, 0.5, 0.75, 1].map((t) => globeState(t).spin);

  for (let i = 1; i < angles.length; i += 1) {
    expect(angles[i]).toBeGreaterThan(angles[i - 1]);
  }
});

test('les continents se révèlent sans jamais refluer', () => {
  let precedent = -1;
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const { texture } = globeState(t);
    expect(texture).toBeGreaterThanOrEqual(precedent);
    precedent = texture;
  }
});

test('les mots sont absorbés avant que les continents soient pleins', () => {
  expect(globeState(0.3).words).toBe(0);
  expect(globeState(0.3).texture).toBeLessThan(1);
});

test('la caméra s’approche au milieu, puis recule pour la bulle', () => {
  const debut = globeState(0.1).scale;
  const milieu = globeState(0.6).scale;
  const fin = globeState(1).scale;

  expect(milieu).toBeGreaterThan(debut);
  expect(fin).toBeLessThan(milieu);
});

test('les ondes pulsent pendant les arcs, pas avant ni après', () => {
  expect(globeState(0.15).pulse).toBe(0);
  expect(globeState(0.55).pulse).toBeGreaterThan(0.5);
  expect(globeState(1).pulse).toBe(0);
});

test('la bulle ne commence qu’une fois les arcs tracés', () => {
  expect(globeState(0.7).bubble).toBe(0);
  expect(globeState(0.7).arcs).toBeGreaterThan(0.9);
});

// --- L'inertie -------------------------------------------------------------
// Le globe suivait le défilement au pixel près : chaque à-coup de la molette
// se lisait sur la sphère. On le fait désormais glisser vers sa cible.

import { approche, bulleD, bulleGeom } from '../src/dom/globe';

test("approche avance d'une fraction de l'écart, pas de tout l'écart", () => {
  expect(approche(0, 1, 0.25)).toBeCloseTo(0.25, 10);
  expect(approche(0.2, 0.6, 0.5)).toBeCloseTo(0.4, 10);
});

test('approche se pose exactement sur la cible quand il ne reste rien', () => {
  // Sans ce rabattage, la boucle d'animation ne s'arrêterait jamais : elle
  // diviserait un écart infinitésimal pour l'éternité, réveillant le
  // processeur à chaque image sur une page immobile.
  expect(approche(0.4999999, 0.5, 0.2)).toBe(0.5);
});

test('approche borne le facteur : jamais de dépassement ni de recul', () => {
  expect(approche(0, 1, 5)).toBe(1);
  expect(approche(0.3, 0.9, -2)).toBe(0.3);
});

test('approche ne propage pas de NaN', () => {
  expect(Number.isFinite(approche(NaN, 1, 0.3))).toBe(true);
  expect(Number.isFinite(approche(0, NaN, 0.3))).toBe(true);
});

// --- Le morphing de la sphère vers la bulle --------------------------------
// La sphère ne disparaît plus derrière une bulle qui apparaît : c'est une
// seule forme, un rectangle arrondi dont le rayon vaut d'abord la moitié du
// côté — donc un cercle — et qui se resserre en bulle en poussant sa queue.

test('à t=0 la forme est un disque exact, de la taille de la sphère', () => {
  const g = bulleGeom(0);
  expect([g.x0, g.y0, g.x1, g.y1]).toEqual([50, 50, 350, 350]);
  expect(g.r).toBe(150);
  expect(g.r * 2).toBe(g.x1 - g.x0);
  expect(g.r * 2).toBe(g.y1 - g.y0);
});

test('à t=1 la forme est la bulle de dialogue dessinée', () => {
  const g = bulleGeom(1);
  expect([g.x0, g.y0, g.x1, g.y1]).toEqual([84, 128, 316, 264]);
  expect(g.r).toBe(26);
  expect(g.queue).toBe(36);
});

test('le rayon ne dépasse jamais la moitié du plus petit côté', () => {
  // Sinon le rectangle arrondi se replie sur lui-même et le tracé se croise.
  for (let i = 0; i <= 20; i++) {
    const g = bulleGeom(i / 20);
    expect(g.r).toBeLessThanOrEqual(Math.min(g.x1 - g.x0, g.y1 - g.y0) / 2 + 1e-9);
  }
});

test('la queue ne perce pas le disque tant que la forme est ronde', () => {
  // À t=0 le bord bas se réduit à un point : une queue large y dessinerait un
  // éperon hors du cercle. Ses trois abscisses doivent s'y rejoindre.
  const g = bulleGeom(0);
  expect([g.queueG, g.queuePointe, g.queueD]).toEqual([200, 200, 200]);
  expect(g.queue).toBe(0);
});

test('hors bornes, la forme vaut la borne', () => {
  expect(bulleGeom(-3)).toEqual(bulleGeom(0));
  expect(bulleGeom(9)).toEqual(bulleGeom(1));
});

test('le tracé est un chemin fermé, sans NaN', () => {
  for (const t of [0, 0.3, 0.5, 0.77, 1]) {
    const d = bulleD(t);
    expect(d.startsWith('M')).toBe(true);
    expect(d.trimEnd().endsWith('Z')).toBe(true);
    expect(d).not.toMatch(/NaN|Infinity|undefined/);
  }
});
