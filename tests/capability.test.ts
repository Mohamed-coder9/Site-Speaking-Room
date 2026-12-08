import { detectCapability, probeFrameRate } from '../src/capability';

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

test("WebGL n'entre plus en ligne de compte : il ne reste aucune 3D à servir", async () => {
  expect(await detectCapability(winWith({ webgl2: false, fps: 58, deviceMemory: 4 }))).toBe('full');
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

/** Fenêtre dont les premières images sont lentes (page en train de s'afficher)
 *  puis qui atteint sa vitesse de croisière. */
function winRamp(o: { slowFrames: number; slowFps: number; fastFps: number }): Window {
  let clock = 0;
  let seen = 0;
  return {
    performance: { now: () => clock },
    requestAnimationFrame: (cb: (t: number) => void) => {
      setTimeout(() => {
        seen += 1;
        clock += 1000 / (seen <= o.slowFrames ? o.slowFps : o.fastFps);
        cb(clock);
      }, 0);
      return 0;
    },
  } as unknown as Window;
}

test('la sonde ignore les images de chauffe et mesure la vitesse de croisière', async () => {
  const fps = await probeFrameRate(winRamp({ slowFrames: 8, slowFps: 15, fastFps: 60 }), 400);
  expect(fps).toBeGreaterThan(45);
});
