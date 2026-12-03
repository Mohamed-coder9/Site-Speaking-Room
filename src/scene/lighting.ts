import { AmbientLight, Group, HemisphereLight, PointLight, SpotLight } from 'three';
import { PALETTE } from './materials';

/** Lumière douce partout, sauf un faisceau : celui qui désigne la chaise. */
export function buildLighting(waitingAt: readonly [number, number, number]): Group {
  const g = new Group();
  g.name = 'lighting';

  g.add(new AmbientLight(0x27335f, 0.3));
  g.add(new HemisphereLight(0x3d4c85, 0x04060f, 0.35));

  // Rampe chaude au plafond, le long de la pièce.
  for (const z of [2, -4, -10, -16]) {
    const lamp = new PointLight(0xffcb8f, 7, 13, 2);
    lamp.position.set(0, 3.5, z);
    g.add(lamp);
  }

  // Le faisceau sur la chaise qui attend.
  const key = new SpotLight(PALETTE.goldLight, 190, 13, Math.PI / 9, 0.45, 1.5);
  key.position.set(0, 3.9, waitingAt[2] + 1.6);
  key.target.position.set(waitingAt[0], 0, waitingAt[2]);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0015;
  g.add(key, key.target);

  // Contre-jour froid derrière le cercle, pour détacher les silhouettes.
  const rim = new PointLight(0x5d7bff, 6, 7, 2);
  rim.position.set(0, 3.4, waitingAt[2] - 4.2);
  g.add(rim);

  // Une lueur tiède au centre du cercle : les autres chaises ne doivent pas
  // disparaître dans le noir, c'est un groupe, pas une chaise seule.
  // Haute, sinon elle écrase une flaque visible sur le sol au lieu d'éclairer.
  const circle = new PointLight(0xffc98a, 10, 10, 2);
  circle.position.set(0, 3.3, waitingAt[2] - 3.2);
  g.add(circle);

  return g;
}
