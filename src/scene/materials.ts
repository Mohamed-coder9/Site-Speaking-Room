import {
  Color,
  MeshStandardMaterial,
} from 'three';

/** Même palette que src/styles/main.css — les deux couches doivent se confondre. */
export const PALETTE = {
  navy: 0x0c1228,
  navyDeep: 0x05081a,
  navyWall: 0x101737,
  gold: 0xf5b41a,
  goldLight: 0xffd873,
  ink: 0xf4f6fd,
} as const;

export function wallMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: PALETTE.navyWall, roughness: 0.88, metalness: 0.05 });
}

export function floorMaterial(): MeshStandardMaterial {
  // Sombre et à peine poli : il ramasse les flaques de lampes sans virer au béton gris.
  return new MeshStandardMaterial({
    color: 0x04070f,
    roughness: 0.38,
    metalness: 0.15,
    envMapIntensity: 0.5,
  });
}

export function ceilingMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: PALETTE.navyDeep, roughness: 1 });
}

export function goldMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: PALETTE.gold,
    roughness: 0.22,
    metalness: 1,
    // Un métal sans reflet est un plastique : l'or monte l'environnement
    // bien au-dessus du reste de la pièce, qui doit rester sombre.
    envMapIntensity: 1.8,
    emissive: new Color(PALETTE.gold),
    emissiveIntensity: 0.12,
  });
}

/** Panneau accroché au mur : sombre, bordé d'or, qui s'allume au passage. */
export function panelMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: 0x0e1638,
    roughness: 0.45,
    metalness: 0.15,
    emissive: new Color(PALETTE.gold),
    // Faible : c'est la texture du libellé qui éclaire le panneau, pas la plaque.
    emissiveIntensity: 0.06,
  });
}

export function chairMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: 0x263268,
    roughness: 0.5,
    metalness: 0.25,
    envMapIntensity: 0.8,
  });
}

/** La chaise qui attend : la seule chose dorée au milieu des autres. */
export function waitingChairMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: PALETTE.gold,
    roughness: 0.26,
    metalness: 1,
    envMapIntensity: 2.2,
    emissive: new Color(PALETTE.gold),
    emissiveIntensity: 0.1,
  });
}
