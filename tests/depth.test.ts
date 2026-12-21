import { arriveAt, pageProgress, parallax, progressionAtteignable, recedeAt, scrollOut, viewProgress } from '../src/dom/depth';

test('la progression vaut 0 sous l’écran, 1 une fois passée au-dessus', () => {
  expect(viewProgress(800, 400, 800)).toBe(0);
  expect(viewProgress(-400, 400, 800)).toBe(1);
});

test('la progression reste bornée, même devant une valeur absurde', () => {
  expect(viewProgress(-99999, 400, 800)).toBe(1);
  expect(viewProgress(99999, 400, 800)).toBe(0);
  expect(viewProgress(NaN, 400, 800)).toBe(0);
});

test('la sortie de l’en-tête se mesure en hauteurs d’écran', () => {
  expect(scrollOut(0, 800)).toBe(0);
  expect(scrollOut(800, 800)).toBe(1);
  expect(scrollOut(-120, 800)).toBe(0);
});

test('l’en-tête part vers le fond en s’effaçant', () => {
  expect(recedeAt(0)).toEqual({ z: 0, opacity: 1, blur: 0 });
  const out = recedeAt(1);
  expect(out.z).toBeLessThan(0);
  expect(out.opacity).toBeLessThan(1);
  expect(out.blur).toBeGreaterThan(0);
});

test('une carte arrive du fond et se pose à plat', () => {
  expect(arriveAt(0, 0, 3).opacity).toBe(0);
  expect(arriveAt(0, 0, 3).z).toBeLessThan(0);
  expect(arriveAt(1, 2, 3)).toEqual({ z: 0, y: 0, rotX: 0, opacity: 1 });
});

test('les cartes arrivent en cascade, la première en tête', () => {
  expect(arriveAt(0.3, 0, 3).opacity).toBeGreaterThan(arriveAt(0.3, 2, 3).opacity);
});

test('une couche sans profondeur ne bouge pas, une couche lointaine bouge plus', () => {
  expect(parallax(1, 0)).toBe(0);
  expect(Math.abs(parallax(1, 1))).toBeGreaterThan(Math.abs(parallax(1, 0.3)));
});

test('la jauge de page va de 0 à 1 et ne divise jamais par zéro', () => {
  expect(pageProgress(0, 3000, 800)).toBe(0);
  expect(pageProgress(2200, 3000, 800)).toBe(1);
  expect(pageProgress(400, 3000, 800)).toBeCloseTo(0.1818, 3);
  expect(pageProgress(100, 800, 800)).toBe(0);
});

test('un bloc que la page ne peut plus faire monter est quand même arrivé', () => {
  // Mesuré sur club.html : au bout du défilement, trois lignes restaient à
  // 0,97, 0,78 et 0,60 d'opacité — pour toujours, puisqu'il n'y avait plus un
  // pixel à défiler. Les arrivées sont liées au défilement : ce qui ne peut
  // plus monter n'arrive jamais. Les pages courtes rendent ce défaut certain.
  const vh = 860;
  const h = 200;
  // Le bloc est à 600 px du haut et il ne reste rien à défiler.
  expect(progressionAtteignable(600, h, vh, 0)).toBe(1);
});

test('tant que la page peut monter, la progression ne change pas', () => {
  const vh = 860;
  const h = 200;
  // Course largement suffisante : le bloc atteindra sa position, donc rien
  // n'est anticipé — sinon tout arriverait dès le chargement.
  expect(progressionAtteignable(900, h, vh, 4000)).toBeCloseTo(
    viewProgress(900, h, vh),
    5,
  );
});

test('la progression atteignable ne recule jamais quand on défile', () => {
  const vh = 860;
  const h = 200;
  const course = 500;
  let precedent = -1;
  for (let y = 0; y <= course; y += 25) {
    const p = progressionAtteignable(1200 - y, h, vh, course - y);
    expect(p).toBeGreaterThanOrEqual(precedent);
    precedent = p;
  }
  expect(precedent).toBe(1);
});
