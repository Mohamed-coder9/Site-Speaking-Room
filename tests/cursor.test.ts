import { beforeEach } from 'vitest';
import { magnetOffset, tiltFromPointer } from '../src/dom/tilt';
import { mountCursor } from '../src/dom/cursor';

let root: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = '<div id="r"></div>';
  root = document.querySelector('#r') as HTMLElement;
});

const rect = (x: number, y: number, w: number, h: number): DOMRect =>
  ({ x, y, left: x, top: y, width: w, height: h, right: x + w, bottom: y + h, toJSON: () => ({}) }) as DOMRect;

const winWith = (pointerFine: boolean): Window =>
  ({
    matchMedia: () => ({ matches: pointerFine }) as MediaQueryList,
    addEventListener: () => {},
    removeEventListener: () => {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
  }) as unknown as Window;

test('aucun curseur personnalisé sur un appareil tactile', () => {
  mountCursor(root, winWith(false));
  expect(root.querySelector('[data-cursor]')).toBeNull();
});

test('le curseur existe là où il y a une vraie souris', () => {
  mountCursor(root, winWith(true));
  expect(root.querySelector('[data-cursor]')).not.toBeNull();
});

test('le centre d’une carte ne l’incline pas', () => {
  expect(tiltFromPointer(rect(0, 0, 200, 100), 100, 50)).toEqual({ rx: 0, ry: 0 });
});

test('les coins inclinent en sens opposés', () => {
  const a = tiltFromPointer(rect(0, 0, 200, 100), 0, 0);
  const b = tiltFromPointer(rect(0, 0, 200, 100), 200, 100);
  expect(Math.sign(a.rx)).toBe(-Math.sign(b.rx));
  expect(Math.sign(a.ry)).toBe(-Math.sign(b.ry));
});

test('l’aimantation reste dans les limites du bouton', () => {
  const { dx, dy } = magnetOffset(rect(0, 0, 120, 44), 200, 100);
  expect(Math.abs(dx)).toBeLessThanOrEqual(60);
  expect(Math.abs(dy)).toBeLessThanOrEqual(22);
});
