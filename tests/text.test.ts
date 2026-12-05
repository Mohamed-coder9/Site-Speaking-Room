import { beforeEach } from 'vitest';
import { splitWords } from '../src/dom/text';

let h: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = '<h2 id="t">Ici, on parle <span class="shine">pour de vrai.</span></h2>';
  h = document.querySelector('#t') as HTMLElement;
});

test('chaque mot reçoit son enveloppe', () => {
  splitWords(h);
  expect(h.querySelectorAll('[data-word]')).toHaveLength(6);
});

test('le texte lu à voix haute ne change pas', () => {
  splitWords(h);
  expect(h.textContent?.replace(/\s+/g, ' ').trim()).toBe('Ici, on parle pour de vrai.');
});

test('la mise en forme imbriquée survit à la découpe', () => {
  splitWords(h);
  const shine = h.querySelector('.shine');
  expect(shine).not.toBeNull();
  expect(shine?.querySelectorAll('[data-word]')).toHaveLength(3);
});

test('découper deux fois ne double pas les enveloppes', () => {
  splitWords(h);
  splitWords(h);
  expect(h.querySelectorAll('[data-word]')).toHaveLength(6);
});
