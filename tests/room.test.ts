import { beforeEach, vi } from 'vitest';
import { SITE } from '../src/content';
import { buildRoom } from '../src/scene/room';
import { watchContextLoss, mountScene } from '../src/scene/mount';

let canvas: HTMLCanvasElement;

beforeEach(() => {
  document.body.innerHTML = '';
  canvas = document.createElement('canvas');
  document.body.appendChild(canvas);
});

test('un panneau par offre, nommé d’après son slug', () => {
  const room = buildRoom(SITE);
  const panels = room.children.filter((c) => c.name.startsWith('panel-offer-'));
  expect(panels.map((p) => p.name)).toEqual(SITE.offers.map((o) => `panel-offer-${o.slug}`));
});

test('ajouter une destination ajoute un panneau sans toucher au code', () => {
  const site = {
    ...SITE,
    destinations: [...SITE.destinations, { slug: 'canada', name: 'Canada', label: 'Bourse' }],
  };
  const room = buildRoom(site);
  expect(room.getObjectByName('panel-dest-canada')).toBeDefined();
});

test('plusieurs chaises, dont une seule qui attend', () => {
  const room = buildRoom(SITE);
  const chairs = room.children.filter((c) => c.name.startsWith('chair-'));
  expect(chairs.length).toBeGreaterThanOrEqual(6);
  expect(chairs.filter((c) => c.name === 'chair-waiting')).toHaveLength(1);
});

test('la perte du contexte WebGL déclenche le repli', () => {
  const onLost = vi.fn();
  const stop = watchContextLoss(canvas, onLost);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  expect(onLost).toHaveBeenCalledTimes(1);
  stop();
});

test('une toile sans contexte WebGL bascule sur le repli au lieu de planter', () => {
  const onLost = vi.fn();
  const handle = mountScene(canvas, SITE, onLost);
  expect(onLost).toHaveBeenCalled();
  expect(() => handle.setProgress(0.5)).not.toThrow();
  handle.dispose();
});

test('chaque panneau porte le libellé de sa donnée', () => {
  const room = buildRoom(SITE);
  expect(room.getObjectByName('panel-offer-toefl')?.userData.label).toBe('TOEFL');
  expect(room.getObjectByName('panel-dest-chine')?.userData.label).toBe('Chine');
});
