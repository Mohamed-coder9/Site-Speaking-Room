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
