import { CSS } from './css';

/** WCAG 2.1 — luminance relative d'une couleur sRGB. */
export function luminance([r, g, b]: number[]): number {
  const canal = (c: number): number => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

export function contraste(a: number[], b: number[]): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export const rvb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * La valeur d'une propriété déclarée dans le thème servi.
 *
 * `jeton` lit `:root` ; les jetons de composant, eux, sont redéclarés par
 * chaque thème, et seul `creme` est servi.
 */
export function creme(nom: string): string {
  const b = /\[data-theme='creme'\]\s*\{([\s\S]*?)\n\}/.exec(CSS);
  if (!b) throw new Error("bloc [data-theme='creme'] introuvable dans main.css");
  const v = new RegExp(`--${nom}:\\s*([\\s\\S]*?);`).exec(b[1]);
  if (!v) throw new Error(`jeton --${nom} absent du thème crème`);
  return v[1];
}

/**
 * Le fond qu'un texte de carte rencontre vraiment, au pire.
 *
 * Un dégradé a plusieurs butées : celle qui décide du contraste est la plus
 * sombre, pas la première. Et chaque butée est composée sur `--bg`, puisque la
 * carte porte dessous une couche opaque (`--glass-under`) — c'est elle qui
 * protège le texte du globe qui passe derrière.
 */
export function fondDeCarte(degrade: string): number[] {
  const dessous = rvb(creme('bg'));
  const butees: number[][] = [];

  for (const m of degrade.matchAll(/rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\s*\)/g)) {
    const a = Number(m[4]);
    butees.push([1, 2, 3].map((i) => Math.round(Number(m[i]) * a + dessous[i - 1] * (1 - a))));
  }
  for (const m of degrade.matchAll(/#[0-9A-Fa-f]{6}/g)) butees.push(rvb(m[0]));

  if (butees.length === 0) throw new Error(`aucune butée dans « ${degrade.slice(0, 40)}… »`);
  return butees.reduce((a, b) => (luminance(a) <= luminance(b) ? a : b));
}
