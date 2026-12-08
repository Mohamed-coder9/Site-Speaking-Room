export type Capability = 'full' | 'fallback';

/* Ce que l'aptitude décide depuis l'abandon de la salle en 3D : le coût des
   effets (flou d'arrière-plan du verre, animations permanentes du décor), pas
   la présence d'une scène. WebGL n'entre donc plus en ligne de compte — un
   navigateur qui l'a désactivé affiche du CSS aussi bien qu'un autre. */

/** Sous ce seuil mesuré, les effets coûteux ne valent pas le coup. */
const MIN_FPS = 45;
const MIN_DEVICE_MEMORY_GB = 2;
const PROBE_MS = 500;
/** Images écartées avant de compter : les premières mesurent l'affichage de la
 *  page, pas la puissance de l'appareil, et condamneraient tout le monde au repli. */
const WARMUP_FRAMES = 8;

/** Compte les images réellement rendues. C'est la mesure, et non la fiche
 *  technique, qui démasque les navigateurs intégrés des réseaux sociaux. */
export function probeFrameRate(win: Window, durationMs: number = PROBE_MS): Promise<number> {
  return new Promise((resolve) => {
    let warmup = WARMUP_FRAMES;
    let start = 0;
    let frames = 0;

    const tick = (): void => {
      if (warmup > 0) {
        warmup -= 1;
        start = win.performance.now();
        win.requestAnimationFrame(tick);
        return;
      }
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

  const memory = (win.navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof memory === 'number' && memory < MIN_DEVICE_MEMORY_GB) return 'fallback';

  return (await probeFrameRate(win)) >= MIN_FPS ? 'full' : 'fallback';
}
