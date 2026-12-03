export type Capability = 'full' | 'fallback';

/** Sous ce seuil mesuré, la salle en 3D ne vaut pas le coup : on sert le repli. */
const MIN_FPS = 45;
const MIN_DEVICE_MEMORY_GB = 2;
const PROBE_MS = 500;

function hasWebGL2(win: Window): boolean {
  try {
    const canvas = win.document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

/** Compte les images réellement rendues. C'est la mesure, et non la simple
 *  présence de WebGL, qui démasque les navigateurs intégrés des réseaux sociaux. */
export function probeFrameRate(win: Window, durationMs: number = PROBE_MS): Promise<number> {
  return new Promise((resolve) => {
    const start = win.performance.now();
    let frames = 0;
    const tick = (): void => {
      frames += 1;
      const elapsed = win.performance.now() - start;
      if (elapsed >= durationMs) {
        resolve(elapsed > 0 ? (frames * 1000) / elapsed : 0);
        return;
      }
      win.requestAnimationFrame(tick);
    };
    win.requestAnimationFrame(tick);
  });
}

/** Du moins cher au plus cher : intention de l'utilisateur, puis matériel, puis mesure. */
export async function detectCapability(win: Window & typeof globalThis): Promise<Capability> {
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'fallback';
  if (!hasWebGL2(win)) return 'fallback';

  const memory = (win.navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof memory === 'number' && memory < MIN_DEVICE_MEMORY_GB) return 'fallback';

  return (await probeFrameRate(win)) >= MIN_FPS ? 'full' : 'fallback';
}
