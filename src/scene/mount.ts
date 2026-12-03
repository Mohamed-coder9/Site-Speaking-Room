import {
  ACESFilmicToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  Fog,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Site } from '../content';
import { buildLighting } from './lighting';
import { CHAIR_WAITING_POSITION, buildRoom } from './room';

export type SceneHandle = { setProgress(p: number): void; dispose(): void };

/** Deux points de vue : devant la porte, et juste derrière la chaise.
 *  La tâche 5 remplace cette interpolation par une vraie chorégraphie. */
const ENTRY = { pos: new Vector3(0, 1.7, 3.2), look: new Vector3(0, 1.5, -9) };
const ARRIVAL = {
  pos: new Vector3(1.75, 1.3, -12.2),
  look: new Vector3(CHAIR_WAITING_POSITION[0], 0.78, CHAIR_WAITING_POSITION[2] - 0.3),
};

/** Si le navigateur perd le contexte WebGL, la page doit revenir au repli,
 *  pas rester noire. Renvoie de quoi arrêter l'écoute. */
export function watchContextLoss(canvas: HTMLCanvasElement, onLost: () => void): () => void {
  const handler = (event: Event): void => {
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener('webglcontextlost', handler);
  return () => canvas.removeEventListener('webglcontextlost', handler);
}

const INERT: SceneHandle = { setProgress: () => {}, dispose: () => {} };

export function mountScene(canvas: HTMLCanvasElement, site: Site, onLost: () => void): SceneHandle {
  const stopWatching = watchContextLoss(canvas, onLost);

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    // Pas de contexte du tout : c'est une perte avant même d'avoir commencé.
    stopWatching();
    onLost();
    return INERT;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setClearColor(0x04060f, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  // La brume donne la profondeur et masque le fond vide de la salle.
  scene.fog = new Fog(0x04060f, 9, 30);

  // Environnement procédural : l'or a besoin de quelque chose à refléter,
  // et celui-ci ne coûte aucun fichier à télécharger.
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  // Discret : sans cela l'environnement de studio délave toute la pièce.
  scene.environmentIntensity = 0.3;

  scene.add(buildRoom(site), buildLighting(CHAIR_WAITING_POSITION));

  const camera = new PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 80);
  const look = new Vector3();

  const setProgress = (p: number): void => {
    const t = Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0));
    camera.position.lerpVectors(ENTRY.pos, ARRIVAL.pos, t);
    look.lerpVectors(ENTRY.look, ARRIVAL.look, t);
    camera.lookAt(look);
    renderer.render(scene, camera);
  };

  const onResize = (): void => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    setProgress(current);
  };

  let current = 0;
  const handle: SceneHandle = {
    setProgress(p: number) {
      current = p;
      setProgress(p);
    },
    dispose() {
      window.removeEventListener('resize', onResize);
      stopWatching();
      pmrem.dispose();
      renderer.dispose();
    },
  };

  window.addEventListener('resize', onResize);
  handle.setProgress(0);
  return handle;
}
