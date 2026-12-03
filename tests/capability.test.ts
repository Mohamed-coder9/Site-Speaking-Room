import { detectCapability } from '../src/capability';

type FakeOpts = {
  reducedMotion?: boolean;
  webgl2?: boolean;
  fps?: number;
  deviceMemory?: number;
};

/** Fausse fenêtre : l'horloge avance d'une image à chaque requestAnimationFrame,
 *  ce qui laisse la sonde mesurer une vraie cadence sans attendre en temps réel. */
function winWith(o: FakeOpts): Window & typeof globalThis {
  const fps = o.fps ?? 60;
  let clock = 0;
  const win = {
    matchMedia: (q: string) => ({ matches: q.includes('reduced-motion') ? !!o.reducedMotion : false }),
    performance: { now: () => clock },
    requestAnimationFrame: (cb: (t: number) => void) => {
      setTimeout(() => {
        clock += 1000 / fps;
        cb(clock);
      }, 0);
      return 0;
    },
    navigator: o.deviceMemory === undefined ? {} : { deviceMemory: o.deviceMemory },
    document: {
      createElement: () => ({
        getContext: (kind: string) => (kind === 'webgl2' && o.webgl2 ? {} : null),
      }),
    },
  };
  return win as unknown as Window & typeof globalThis;
}

test('mouvement réduit demandé → repli', async () => {
  expect(await detectCapability(winWith({ reducedMotion: true }))).toBe('fallback');
});

test('pas de WebGL2 → repli', async () => {
  expect(await detectCapability(winWith({ webgl2: false }))).toBe('fallback');
});

test('WebGL présent mais cadence mesurée trop basse → repli', async () => {
  expect(await detectCapability(winWith({ webgl2: true, fps: 24 }))).toBe('fallback');
});

test('appareil capable → complet', async () => {
  expect(await detectCapability(winWith({ webgl2: true, fps: 58, deviceMemory: 4 }))).toBe('full');
});

test('mémoire annoncée faible → repli même si WebGL répond', async () => {
  expect(await detectCapability(winWith({ webgl2: true, fps: 58, deviceMemory: 1 }))).toBe('fallback');
});
