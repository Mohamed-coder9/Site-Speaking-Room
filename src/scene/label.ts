import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';

/** Rapport de forme de la face visible d'un panneau (1,55 × 1,05 m). */
const W = 1024;
const H = 694;

const GOLD = '#F5B41A';
const GOLD_LIGHT = '#FFD873';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Dessine le panneau mural : un lavis doré, un filet, le type en petit et
 * le nom en grand. Rend `null` là où il n'y a pas de contexte 2D —
 * sous jsdom, par exemple : le panneau existe alors sans son libellé.
 */
export function labelTexture(kicker: string, label: string): CanvasTexture | null {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Lavis : le panneau s'éclaire par le bas, comme une enseigne rétroéclairée.
  const wash = ctx.createLinearGradient(0, H, 0, 0);
  wash.addColorStop(0, 'rgba(245, 180, 26, 0.30)');
  wash.addColorStop(0.55, 'rgba(245, 180, 26, 0.10)');
  wash.addColorStop(1, 'rgba(245, 180, 26, 0.03)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);

  const pad = 86;

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = GOLD;
  ctx.font = '600 44px system-ui, "Segoe UI", sans-serif';
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '10px';
  ctx.fillText(kicker.toUpperCase(), pad, pad + 40);
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';

  ctx.fillStyle = 'rgba(245, 180, 26, 0.55)';
  ctx.fillRect(pad, pad + 86, 150, 4);

  ctx.font = '800 108px system-ui, "Segoe UI", sans-serif';
  ctx.fillStyle = GOLD_LIGHT;
  ctx.shadowColor = 'rgba(245, 180, 26, 0.75)';
  ctx.shadowBlur = 34;
  const lines = wrap(ctx, label, W - pad * 2);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, pad, H - pad - (lines.length - 1 - i) * 124);
  });

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}
