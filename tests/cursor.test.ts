import { beforeEach } from 'vitest';
import { magnetOffset, mountTilt, tiltFromPointer } from '../src/dom/tilt';
import { mountCursor } from '../src/dom/cursor';

let root: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = '<div id="r"></div>';
  root = document.querySelector('#r') as HTMLElement;
});

const rect = (x: number, y: number, w: number, h: number): DOMRect =>
  ({ x, y, left: x, top: y, width: w, height: h, right: x + w, bottom: y + h, toJSON: () => ({}) }) as DOMRect;

/** Répond par requête : une fenêtre qui dit « oui » à tout ne peut pas
 *  montrer qu'on a confondu deux préférences. */
const winWith = (pointerFine: boolean, reduced = false): Window =>
  ({
    matchMedia: (q: string) =>
      ({ matches: q.includes('reduce') ? reduced : pointerFine }) as MediaQueryList,
    addEventListener: () => {},
    removeEventListener: () => {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
  }) as unknown as Window;

const pointer = (target: Element, x: number, y: number, type = 'pointermove', related?: Element): Event => {
  const e = new Event(type, { bubbles: true });
  Object.defineProperty(e, 'target', { value: target });
  Object.assign(e, { clientX: x, clientY: y, relatedTarget: related ?? null });
  return e;
};

const card = (attrs: string): HTMLElement => {
  root.innerHTML = `<div ${attrs}><h3>titre</h3><p>texte</p></div>`;
  const el = root.firstElementChild as HTMLElement;
  el.getBoundingClientRect = () => rect(0, 0, 200, 100);
  return el;
};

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

test('mouvement réduit : pas de curseur maison', () => {
  mountCursor(root, winWith(true, true));
  expect(root.querySelector('[data-cursor]')).toBeNull();
  expect(document.documentElement.classList.contains('has-cursor')).toBe(false);
});

test('le curseur maison ne masque la flèche qu’au premier mouvement', () => {
  mountCursor(root, winWith(true));
  expect(document.documentElement.classList.contains('has-cursor')).toBe(false);

  document.dispatchEvent(pointer(root, 10, 10));
  expect(document.documentElement.classList.contains('has-cursor')).toBe(true);
});

test('mouvement réduit : ni inclinaison ni aimantation', () => {
  const el = card('data-tilt data-settled="1"');
  mountTilt(root, winWith(true, true));

  root.dispatchEvent(pointer(el, 10, 10));
  expect(el.style.transform).toBe('');
});

test('une carte encore en train d’arriver n’est pas inclinée', () => {
  const el = card('data-tilt data-arrive');
  mountTilt(root, winWith(true));

  root.dispatchEvent(pointer(el, 10, 10));
  expect(el.style.transform).toBe('');

  el.dataset.settled = '1';
  root.dispatchEvent(pointer(el, 10, 10));
  expect(el.style.transform).toContain('rotateX');
});

test('passer du titre au texte d’une carte ne la remet pas à plat', () => {
  const el = card('data-tilt data-settled="1"');
  mountTilt(root, winWith(true));
  const title = el.querySelector('h3') as HTMLElement;
  const body = el.querySelector('p') as HTMLElement;

  root.dispatchEvent(pointer(title, 10, 10));
  expect(el.style.transform).toContain('rotateX');

  root.dispatchEvent(pointer(title, 10, 10, 'pointerout', body));
  expect(el.style.transform).toContain('rotateX');

  root.dispatchEvent(pointer(el, 10, 10, 'pointerout', document.body));
  expect(el.style.transform).toBe('');
});
