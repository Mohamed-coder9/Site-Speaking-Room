import {
  ADVECTION,
  CURL,
  DIVERGENCE,
  GRADIENT,
  PRESSION,
  RENDU,
  SOMMET,
  SPLAT,
  VORTICITE,
} from '../gl/fluide.glsl';

/**
 * Le fond de la page : un fluide, calculé image par image.
 *
 * Rien ici n'est dessiné. Un champ de vitesse obéit aux équations de
 * Navier-Stokes sur la carte graphique, la matière s'y laisse porter, et le
 * rendu n'en fait que la couleur. C'est ce qui donne une matière qui ne sonne
 * jamais faux : aucune ombre n'est placée à la main, parce qu'il n'y a aucune
 * ombre — il y a une loi.
 *
 * Le fluide répond au curseur, pas au défilement : c'est ce que fait le site
 * de référence, et c'est ce qui donne l'impression que la page réagit à vous.
 * Sans curseur, un courant d'entretien le garde vivant.
 */

export type Grille = { largeur: number; hauteur: number };

/** Jusqu'où la matière fonce le fond vers l'or, au maximum. */
export const FORCE = 0.85;

/** Le plus haut que le relief monte la lumière : `0.82 + 0.3` dans le shader
 *  de rendu, atteint quand la pente fait face à la source. */
export const LUM_MAX = 1.12;

/**
 * La couleur la plus chargée que le fluide puisse produire, en 0–255.
 *
 * C'est le fond que le texte de la page rencontre au pire, et la seule façon
 * honnête de savoir s'il reste lisible : le canevas ne se relit pas depuis la
 * page, et un coup d'œil à une capture ne prouve rien sur l'image suivante.
 */
export function fondLePlusCharge(fond: number[], or: number[]): number[] {
  return fond.map((c, i) => {
    const eclaire = Math.min(255, or[i] * LUM_MAX);
    return c * (1 - FORCE) + eclaire * FORCE;
  });
}

/** La plus petite grille où la pression converge encore. En dessous, le champ
 *  se fige en damier au lieu de couler. */
const MIN = 32;

/**
 * La grille de simulation, à la forme de l'écran.
 *
 * Une grille carrée sur un écran large étire le fluide : les tourbillons
 * deviennent des ovales, et ça se voit tout de suite.
 */
export function grilleDe(largeur: number, hauteur: number, fin: number): Grille {
  const ratio = largeur / Math.max(hauteur, 1);
  const l = ratio >= 1 ? fin : Math.round(fin * ratio);
  const h = ratio >= 1 ? Math.round(fin / ratio) : fin;
  return { largeur: Math.max(MIN, l), hauteur: Math.max(MIN, h) };
}

/** Ce que ce module demande au monde. Injecté pour être testable, et pour que
 *  la liste de ce qu'il touche tienne en six lignes. */
export type Fenetre = Pick<
  Window,
  'innerWidth' | 'innerHeight' | 'devicePixelRatio' | 'matchMedia'
> & {
  requestAnimationFrame: (cb: (t: number) => void) => number;
  cancelAnimationFrame: (id: number) => void;
  addEventListener: Window['addEventListener'];
  removeEventListener: Window['removeEventListener'];
};

/**
 * Le fluide peut-il tourner ?
 *
 * Deux refus, et aucun n'est une dégradation : sans WebGL2 ou sans flottants
 * rendus, la page reste exactement celle d'aujourd'hui, globe compris. Et le
 * mouvement refusé par le système l'emporte sur tout — une simulation qui
 * tourne en permanence est précisément ce que ce réglage demande d'éviter.
 */
export function peutFluide(win: Fenetre, gl: WebGL2RenderingContext | null): boolean {
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!gl) return false;
  return Boolean(
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'),
  );
}

type Cible = { tex: WebGLTexture; fbo: WebGLFramebuffer; l: number; h: number };
type Double = { lire: Cible; ecrire: Cible; echanger: () => void };

function compiler(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const s = gl.createShader(type) as WebGLShader;
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(`Shader refusé : ${gl.getShaderInfoLog(s) ?? ''}`);
  }
  return s;
}

function programme(gl: WebGL2RenderingContext, fragment: string): WebGLProgram {
  const p = gl.createProgram() as WebGLProgram;
  gl.attachShader(p, compiler(gl, gl.VERTEX_SHADER, SOMMET));
  gl.attachShader(p, compiler(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(`Programme refusé : ${gl.getProgramInfoLog(p) ?? ''}`);
  }
  return p;
}

function cible(gl: WebGL2RenderingContext, l: number, h: number, interne: number): Cible {
  const tex = gl.createTexture() as WebGLTexture;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, interne, l, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // Les bords se prolongent au lieu de se répéter : sans cela le fluide qui
  // sort à droite rentre à gauche, et on voit la couture.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const fbo = gl.createFramebuffer() as WebGLFramebuffer;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { tex, fbo, l, h };
}

function doubleCible(gl: WebGL2RenderingContext, l: number, h: number, interne: number): Double {
  const a = cible(gl, l, h, interne);
  const b = cible(gl, l, h, interne);
  const d: Double = {
    lire: a,
    ecrire: b,
    echanger: () => {
      const t = d.lire;
      d.lire = d.ecrire;
      d.ecrire = t;
    },
  };
  return d;
}

/** Lit un jeton de couleur de la feuille et le rend en 0–1. */
function teinte(el: Element, nom: string, defaut: [number, number, number]): [number, number, number] {
  const v = getComputedStyle(el).getPropertyValue(nom).trim();
  const m = /#?([0-9a-f]{6})/i.exec(v);
  if (!m) return defaut;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * Monte le fluide. Renvoie de quoi le démonter.
 *
 * Quand il ne peut pas tourner, rien n'est posé dans la page : pas de canevas
 * vide, pas de classe, rien à nettoyer dans la feuille.
 */
export function mountFluide(root: HTMLElement, win: Fenetre): () => void {
  const doc = root.ownerDocument;
  const rien = (): void => {};

  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return rien;

  const canvas = doc.createElement('canvas');
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  }) as WebGL2RenderingContext | null;

  if (!peutFluide(win, gl)) return rien;
  const g = gl as WebGL2RenderingContext;

  canvas.className = 'fluide';
  canvas.setAttribute('aria-hidden', 'true');
  root.prepend(canvas);

  // Le rendu suit l'écran, la simulation non : elle reste grossière et c'est
  // l'interpolation qui la lisse. Le coût est là, pas dans les pixels.
  // Un téléphone d'entrée de gamme fait tourner la même simulation sur un
  // écran quatre fois plus petit : la grille suit, sans quoi il paie pour des
  // cellules que personne ne distingue. La référence ne cache rien sur
  // téléphone, et nous non plus.
  const petit = win.innerWidth < 768;
  const FIN_SIM = petit ? 96 : 128;
  const FIN_DYE = petit ? 160 : 256;
  const PRESSION_PASSES = petit ? 12 : 18;

  // Les forces décident de tout. Trop faibles, la matière reste en disques au
  // lieu de s'étirer : ce n'est plus un fluide, ce sont des taches. L'ordre de
  // grandeur se lit dans la distance parcourue par image — dt × vitesse ×
  // texel — qui doit valoir une dizaine de cellules, pas une.
  const POUSSEE = 6000; // ce que la main pousse
  const COURANT = 900; // le courant d'entretien
  const RAYON_MAIN = 0.0024;
  const RAYON_COURANT = 0.0012;

  let sim = grilleDe(win.innerWidth, win.innerHeight, FIN_SIM);
  let dyeG = grilleDe(win.innerWidth, win.innerHeight, FIN_DYE);

  const RG = g.RGBA16F;
  let flow = doubleCible(g, sim.largeur, sim.hauteur, RG);
  let dye = doubleCible(g, dyeG.largeur, dyeG.hauteur, RG);
  let prs = doubleCible(g, sim.largeur, sim.hauteur, RG);
  let div = cible(g, sim.largeur, sim.hauteur, RG);
  let curl = cible(g, sim.largeur, sim.hauteur, RG);

  const progs = {
    splat: programme(g, SPLAT),
    advection: programme(g, ADVECTION),
    curl: programme(g, CURL),
    vorticite: programme(g, VORTICITE),
    divergence: programme(g, DIVERGENCE),
    pression: programme(g, PRESSION),
    gradient: programme(g, GRADIENT),
    rendu: programme(g, RENDU),
  };
  const vao = g.createVertexArray();
  g.bindVertexArray(vao);

  const unif = (p: WebGLProgram, nom: string): WebGLUniformLocation | null =>
    g.getUniformLocation(p, nom);

  function lier(p: WebGLProgram, nom: string, c: Cible, unite: number): void {
    g.activeTexture(g.TEXTURE0 + unite);
    g.bindTexture(g.TEXTURE_2D, c.tex);
    g.uniform1i(unif(p, nom), unite);
  }

  function vers(c: Cible | null): void {
    g.bindFramebuffer(g.FRAMEBUFFER, c ? c.fbo : null);
    g.viewport(0, 0, c ? c.l : canvas.width, c ? c.h : canvas.height);
  }

  const tracer = (): void => g.drawArrays(g.TRIANGLES, 0, 3);

  // --- ce que la main pousse ---
  const pointeur = { x: 0.5, y: 0.5, dx: 0, dy: 0, actif: false };
  const surPointeur = (e: Event): void => {
    const p = e as PointerEvent;
    const x = p.clientX / win.innerWidth;
    const y = 1 - p.clientY / win.innerHeight;
    pointeur.dx = (x - pointeur.x) * POUSSEE;
    pointeur.dy = (y - pointeur.y) * POUSSEE;
    pointeur.x = x;
    pointeur.y = y;
    pointeur.actif = true;
  };
  win.addEventListener('pointermove', surPointeur, { passive: true });

  function injecter(
    x: number,
    y: number,
    dx: number,
    dy: number,
    matiere: number,
    rayon: number,
  ): void {
    const ratio = canvas.width / Math.max(canvas.height, 1);
    g.useProgram(progs.splat);
    g.uniform2f(unif(progs.splat, 'u_pos'), x, y);
    g.uniform1f(unif(progs.splat, 'u_ratio'), ratio);
    g.uniform1f(unif(progs.splat, 'u_rayon'), rayon);

    vers(flow.ecrire);
    lier(progs.splat, 'u_cible', flow.lire, 0);
    g.uniform3f(unif(progs.splat, 'u_add'), dx, dy, 0);
    tracer();
    flow.echanger();

    vers(dye.ecrire);
    lier(progs.splat, 'u_cible', dye.lire, 0);
    g.uniform3f(unif(progs.splat, 'u_add'), matiere, 0, 0);
    tracer();
    dye.echanger();
  }

  // --- le courant d'entretien ---
  // Le site de référence bouge sans qu'on y touche : deux captures prises au
  // même endroit n'étaient pas identiques. Sans cela, une page ouverte et
  // laissée tranquille devient une image fixe.
  let phase = Math.random() * 6.283;

  const racine = doc.documentElement;
  let fond = teinte(racine, '--bg', [1, 0.988, 0.961]);
  let or = teinte(racine, '--gold', [0.91, 0.627, 0]);

  function dimensionner(): void {
    // La moitié des pixels : le fluide est flou par nature, et personne ne
    // verra la différence sur un fond. Le téléphone, lui, la sentira.
    const d = Math.min(win.devicePixelRatio || 1, 2) * 0.5;
    canvas.width = Math.max(1, Math.round(win.innerWidth * d));
    canvas.height = Math.max(1, Math.round(win.innerHeight * d));
    const s = grilleDe(win.innerWidth, win.innerHeight, FIN_SIM);
    const y = grilleDe(win.innerWidth, win.innerHeight, FIN_DYE);
    if (s.largeur === sim.largeur && y.largeur === dyeG.largeur) return;
    sim = s;
    dyeG = y;
    flow = doubleCible(g, sim.largeur, sim.hauteur, RG);
    dye = doubleCible(g, dyeG.largeur, dyeG.hauteur, RG);
    prs = doubleCible(g, sim.largeur, sim.hauteur, RG);
    div = cible(g, sim.largeur, sim.hauteur, RG);
    curl = cible(g, sim.largeur, sim.hauteur, RG);
  }
  dimensionner();
  const surTaille = (): void => dimensionner();
  win.addEventListener('resize', surTaille);

  // Une page qui s'ouvre sur un fond vide met une minute à se remplir, et
  // personne ne reste une minute. On sème le champ avant la première image.
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283;
    injecter(
      0.5 + 0.33 * Math.cos(a * 1.7),
      0.5 + 0.31 * Math.sin(a),
      Math.cos(a + 1.1) * COURANT * 1.6,
      Math.sin(a + 0.4) * COURANT * 1.6,
      0.42,
      RAYON_COURANT * 2.0,
    );
  }

  let boucle = 0;
  let dernier = 0;

  function image(t: number): void {
    boucle = win.requestAnimationFrame(image);
    // Pas de temps borné : un onglet revenu au premier plan après une minute
    // enverrait sinon le champ à l'infini en une image.
    const dt = Math.min((t - dernier) / 1000 || 0.016, 0.033);
    dernier = t;

    const texel = [1 / sim.largeur, 1 / sim.hauteur];

    // Ce que la main a poussé depuis la dernière image.
    if (pointeur.actif && (Math.abs(pointeur.dx) > 0.5 || Math.abs(pointeur.dy) > 0.5)) {
      injecter(pointeur.x, pointeur.y, pointeur.dx, pointeur.dy, 1.6, RAYON_MAIN);
      pointeur.dx *= 0.88;
      pointeur.dy *= 0.88;
    }

    // Le courant d'entretien : une source lente qui dérive, assez faible pour
    // qu'on ne la remarque pas, assez vive pour que rien ne se fige.
    // La source dérive vite : immobile, elle creuse une flaque saturée au lieu
    // de nourrir tout le champ.
    phase += dt * 0.46;
    const sx = 0.5 + 0.34 * Math.cos(phase * 0.7);
    const sy = 0.5 + 0.3 * Math.sin(phase);
    injecter(
      sx,
      sy,
      Math.cos(phase * 1.3) * COURANT,
      Math.sin(phase * 1.1) * COURANT,
      0.2,
      RAYON_COURANT,
    );

    // 2. advection de la vitesse, puis de la matière
    g.useProgram(progs.advection);
    g.uniform2f(unif(progs.advection, 'u_texel'), texel[0], texel[1]);
    g.uniform1f(unif(progs.advection, 'u_dt'), dt);

    vers(flow.ecrire);
    lier(progs.advection, 'u_flow', flow.lire, 0);
    lier(progs.advection, 'u_source', flow.lire, 1);
    g.uniform1f(unif(progs.advection, 'u_decay'), 0.998);
    tracer();
    flow.echanger();

    vers(dye.ecrire);
    lier(progs.advection, 'u_flow', flow.lire, 0);
    lier(progs.advection, 'u_source', dye.lire, 1);
    g.uniform1f(unif(progs.advection, 'u_decay'), 0.984);
    tracer();
    dye.echanger();

    // 3. rotationnel
    g.useProgram(progs.curl);
    g.uniform2f(unif(progs.curl, 'u_texel'), texel[0], texel[1]);
    vers(curl);
    lier(progs.curl, 'u_flow', flow.lire, 0);
    tracer();

    // 4. confinement de vorticité
    g.useProgram(progs.vorticite);
    g.uniform2f(unif(progs.vorticite, 'u_texel'), texel[0], texel[1]);
    g.uniform1f(unif(progs.vorticite, 'u_dt'), dt);
    g.uniform1f(unif(progs.vorticite, 'u_curlAmt'), 26);
    vers(flow.ecrire);
    lier(progs.vorticite, 'u_flow', flow.lire, 0);
    lier(progs.vorticite, 'u_curl', curl, 1);
    tracer();
    flow.echanger();

    // 5. divergence
    g.useProgram(progs.divergence);
    g.uniform2f(unif(progs.divergence, 'u_texel'), texel[0], texel[1]);
    vers(div);
    lier(progs.divergence, 'u_flow', flow.lire, 0);
    tracer();

    // 6. pression
    g.useProgram(progs.pression);
    g.uniform2f(unif(progs.pression, 'u_texel'), texel[0], texel[1]);
    for (let i = 0; i < PRESSION_PASSES; i++) {
      vers(prs.ecrire);
      lier(progs.pression, 'u_prev', prs.lire, 0);
      lier(progs.pression, 'u_div', div, 1);
      tracer();
      prs.echanger();
    }

    // 7. soustraction du gradient
    g.useProgram(progs.gradient);
    g.uniform2f(unif(progs.gradient, 'u_texel'), texel[0], texel[1]);
    vers(flow.ecrire);
    lier(progs.gradient, 'u_prs', prs.lire, 0);
    lier(progs.gradient, 'u_flow', flow.lire, 1);
    tracer();
    flow.echanger();

    // 8. rendu
    g.useProgram(progs.rendu);
    vers(null);
    lier(progs.rendu, 'u_dye', dye.lire, 0);
    g.uniform2f(unif(progs.rendu, 'u_texel'), 1 / dyeG.largeur, 1 / dyeG.hauteur);
    g.uniform3f(unif(progs.rendu, 'u_fond'), fond[0], fond[1], fond[2]);
    g.uniform3f(unif(progs.rendu, 'u_or'), or[0], or[1], or[2]);
    // La même source de lumière que tout le reste du site : en haut à droite.
    const sol = getComputedStyle(racine);
    const lx = parseFloat(sol.getPropertyValue('--sun-x')) || 0.8;
    const ly = parseFloat(sol.getPropertyValue('--sun-y')) || 0.1;
    g.uniform2f(unif(progs.rendu, 'u_soleil'), lx * 2 - 1, 1 - ly * 2);
    g.uniform1f(unif(progs.rendu, 'u_force'), FORCE);
    tracer();
  }
  boucle = win.requestAnimationFrame(image);

  // Le thème peut changer sous nos pieds : on relit les deux teintes.
  const observateur = new MutationObserver(() => {
    fond = teinte(racine, '--bg', fond);
    or = teinte(racine, '--gold', or);
  });
  observateur.observe(racine, { attributes: true, attributeFilter: ['data-theme'] });

  return () => {
    win.cancelAnimationFrame(boucle);
    win.removeEventListener('pointermove', surPointeur);
    win.removeEventListener('resize', surTaille);
    observateur.disconnect();
    canvas.remove();
  };
}
