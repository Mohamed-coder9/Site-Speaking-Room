import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
} from 'three';
import type { Site } from '../content';
import { labelTexture } from './label';
import {
  ceilingMaterial,
  chairMaterial,
  floorMaterial,
  goldMaterial,
  panelMaterial,
  waitingChairMaterial,
  wallMaterial,
} from './materials';

/** Géométrie de la pièce, en mètres. z = 0 à la porte, le fond est en z négatif. */
export const ROOM = {
  width: 8.4,
  height: 4.2,
  front: 4,
  back: -20,
} as const;

/** La chaise qui attend : point d'arrivée du scroll et cible de la caméra. */
export const CHAIR_WAITING_POSITION: [number, number, number] = [0, 0.48, -14.3];

const CIRCLE_CENTER_Z = -17.5;
const CIRCLE_RADIUS = 3.2;

function buildShell(): Group {
  const g = new Group();
  g.name = 'shell';
  const depth = ROOM.front - ROOM.back;
  const midZ = (ROOM.front + ROOM.back) / 2;

  const floor = new Mesh(new PlaneGeometry(ROOM.width, depth), floorMaterial());
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = midZ;
  floor.receiveShadow = true;
  floor.name = 'floor';

  const ceiling = new Mesh(new PlaneGeometry(ROOM.width, depth), ceilingMaterial());
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, ROOM.height, midZ);
  ceiling.name = 'ceiling';

  const wall = (x: number, rotY: number, name: string): Mesh => {
    const m = new Mesh(new PlaneGeometry(depth, ROOM.height), wallMat());
    m.rotation.y = rotY;
    m.position.set(x, ROOM.height / 2, midZ);
    m.receiveShadow = true;
    m.name = name;
    return m;
  };

  const backWall = new Mesh(new PlaneGeometry(ROOM.width, ROOM.height), wallMat());
  backWall.position.set(0, ROOM.height / 2, ROOM.back);
  backWall.receiveShadow = true;
  backWall.name = 'wall-back';

  g.add(floor, ceiling, wall(-ROOM.width / 2, Math.PI / 2, 'wall-left'), wall(ROOM.width / 2, -Math.PI / 2, 'wall-right'), backWall);
  return g;
}

/** Une seule instance de matériau mural par salle construite. */
let sharedWall: MeshStandardMaterial | null = null;
function wallMat(): MeshStandardMaterial {
  sharedWall ??= wallMaterial();
  return sharedWall;
}

/** Un panneau accroché au mur : plaque sombre, liseré doré, texte gravé. */
function buildPanel(
  name: string,
  kicker: string,
  label: string,
  x: number,
  z: number,
  facingRight: boolean,
): Mesh {
  const panel = new Mesh(new BoxGeometry(0.08, 1.05, 1.55), panelMaterial());
  panel.position.set(x, 1.85, z);
  panel.name = name;
  panel.castShadow = false;
  // Le libellé vit sur l'objet : les tâches suivantes le lisent sans
  // reconstruire la salle, et il prouve que le panneau vient des données.
  panel.userData.label = label;
  panel.userData.kicker = kicker;

  const frame = new Mesh(new BoxGeometry(0.03, 1.2, 1.7), goldMaterial());
  frame.position.x = facingRight ? -0.04 : 0.04;
  frame.name = `${name}-frame`;
  panel.add(frame);

  const texture = labelTexture(kicker, label);
  if (texture) {
    const face = new Mesh(
      new PlaneGeometry(1.5, 1.0),
      // Hors éclairage : l'enseigne garde la même lisibilité d'un bout à
      // l'autre de la salle, là où les lampes ne portent plus.
      new MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }),
    );
    face.position.x = facingRight ? 0.045 : -0.045;
    face.rotation.y = facingRight ? Math.PI / 2 : -Math.PI / 2;
    face.name = `${name}-face`;
    panel.add(face);
  }

  return panel;
}

/** Chaise à dossier ajouré : deux montants et deux traverses, plutôt
 *  qu'une planche pleine — de loin, c'est la silhouette qui se lit. */
function buildChair(name: string, material: MeshStandardMaterial): Group {
  const g = new Group();
  g.name = name;

  const parts: Mesh[] = [new Mesh(new BoxGeometry(0.48, 0.055, 0.46), material)];
  parts[0].position.y = 0.45;

  for (const sx of [-0.21, 0.21]) {
    const post = new Mesh(new BoxGeometry(0.05, 0.5, 0.045), material);
    post.position.set(sx, 0.69, -0.2);
    parts.push(post);
  }

  for (const sy of [0.68, 0.87]) {
    const slat = new Mesh(new BoxGeometry(0.42, 0.075, 0.035), material);
    slat.position.set(0, sy, -0.2);
    parts.push(slat);
  }

  for (const [lx, lz] of [
    [-0.2, -0.18],
    [0.2, -0.18],
    [-0.2, 0.18],
    [0.2, 0.18],
  ] as const) {
    const leg = new Mesh(new CylinderGeometry(0.02, 0.024, 0.45, 10), material);
    leg.position.set(lx, 0.225, lz);
    parts.push(leg);
  }

  for (const mesh of parts) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  }

  return g;
}

/**
 * Construit la salle à partir des données du site.
 * Les panneaux sont posés EN BOUCLE sur `site` : ajouter une destination
 * ajoute un panneau, sans toucher à ce fichier.
 */
export function buildRoom(site: Site): Group {
  sharedWall = null;
  const room = new Group();
  room.name = 'room';
  room.add(buildShell());

  const spread = (count: number, from: number, to: number): number[] =>
    count === 1 ? [(from + to) / 2] : Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));

  const leftX = -ROOM.width / 2 + 0.12;
  const rightX = ROOM.width / 2 - 0.12;

  spread(site.offers.length, -3.5, -12.5).forEach((z, i) => {
    const offer = site.offers[i];
    const kicker = offer.kind === 'formation' ? 'Formation' : 'Certification';
    room.add(buildPanel(`panel-offer-${offer.slug}`, kicker, offer.name, leftX, z, true));
  });

  spread(site.destinations.length, -3.5, -14.5).forEach((z, i) => {
    const dest = site.destinations[i];
    room.add(buildPanel(`panel-dest-${dest.slug}`, dest.label, dest.name, rightX, z, false));
  });

  // Le cercle de parole : six chaises occupées de l'autre côté, et la tienne devant.
  const seatMat = chairMaterial();
  [-130, -80, -40, 40, 80, 130].forEach((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const chair = buildChair(`chair-${i}`, seatMat);
    chair.position.set(Math.sin(a) * CIRCLE_RADIUS, 0, CIRCLE_CENTER_Z + Math.cos(a) * CIRCLE_RADIUS);
    chair.rotation.y = a + Math.PI;
    room.add(chair);
  });

  const waiting = buildChair('chair-waiting', waitingChairMaterial());
  waiting.position.set(CHAIR_WAITING_POSITION[0], 0, CHAIR_WAITING_POSITION[2]);
  // Tournée vers le cercle, mais de trois quarts : on voit l'assise.
  waiting.rotation.y = Math.PI * 0.78;
  room.add(waiting);

  return room;
}
