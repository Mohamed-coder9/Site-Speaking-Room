/**
 * Les passes d'une simulation de fluide incompressible, sur la carte
 * graphique.
 *
 * Relevé sur le site de référence : son fond n'est pas une image animée, c'est
 * un solveur de Navier-Stokes. Huit passes, dans cet ordre, à chaque image —
 * injection, advection, rotationnel, confinement de vorticité, divergence,
 * pression par itérations, soustraction du gradient, rendu. C'est pour cela
 * qu'aucune de leurs formes ne sonne faux : rien n'est dessiné, tout est
 * calculé, et la matière obéit à une loi.
 *
 * Écrit à la main en GLSL ES 3.0 : pas de bibliothèque, pas de modèle 3D,
 * pas de texture. Environ deux cents lignes pour tout le fond.
 */

/** En-tête commun. `v_uv` vient du sommet, `o` sort vers la cible. */
const TETE = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 o;
`;

/** Un seul triangle couvre l'écran : moins de sommets qu'un quadrilatère, et
 *  pas de couture au milieu. */
export const SOMMET = `#version 300 es
precision highp float;
out vec2 v_uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  v_uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/** 1. Injection. Une tache gaussienne de vitesse et de matière là où le
 *     curseur est passé. C'est la seule chose que la main pousse. */
export const SPLAT = `${TETE}
uniform sampler2D u_cible;
uniform vec2 u_pos;
uniform vec3 u_add;
uniform float u_rayon;
uniform float u_ratio;
void main() {
  vec2 d = v_uv - u_pos;
  d.x *= u_ratio;
  float f = exp(-dot(d, d) / max(u_rayon, 1e-6));
  o = vec4(texture(u_cible, v_uv).xyz + u_add * f, 1.0);
}`;

/** 2. Advection. Le champ se laisse porter par lui-même : on remonte le
 *     courant d'un pas de temps et on lit ce qui s'y trouvait. */
export const ADVECTION = `${TETE}
uniform sampler2D u_flow;
uniform sampler2D u_source;
uniform vec2 u_texel;
uniform float u_dt;
uniform float u_decay;
void main() {
  vec2 amont = v_uv - u_dt * texture(u_flow, v_uv).xy * u_texel;
  o = u_decay * texture(u_source, amont);
  o.a = 1.0;
}`;

/** 3. Rotationnel. Combien le champ tourne, en chaque point. */
export const CURL = `${TETE}
uniform sampler2D u_flow;
uniform vec2 u_texel;
void main() {
  float haut = texture(u_flow, v_uv + vec2(0.0, u_texel.y)).x;
  float bas = texture(u_flow, v_uv - vec2(0.0, u_texel.y)).x;
  float droite = texture(u_flow, v_uv + vec2(u_texel.x, 0.0)).y;
  float gauche = texture(u_flow, v_uv - vec2(u_texel.x, 0.0)).y;
  o = vec4(droite - gauche - (haut - bas), 0.0, 0.0, 1.0);
}`;

/** 4. Confinement de vorticité. Sans lui, la discrétisation mange les
 *     tourbillons en quelques images et le champ devient une bouillie : on
 *     leur rend l'énergie que le calcul leur a prise. */
export const VORTICITE = `${TETE}
uniform sampler2D u_flow;
uniform sampler2D u_curl;
uniform vec2 u_texel;
uniform float u_dt;
uniform float u_curlAmt;
void main() {
  float haut = texture(u_curl, v_uv + vec2(0.0, u_texel.y)).x;
  float bas = texture(u_curl, v_uv - vec2(0.0, u_texel.y)).x;
  float droite = texture(u_curl, v_uv + vec2(u_texel.x, 0.0)).x;
  float gauche = texture(u_curl, v_uv - vec2(u_texel.x, 0.0)).x;
  float ici = texture(u_curl, v_uv).x;

  vec2 n = vec2(abs(haut) - abs(bas), abs(gauche) - abs(droite));
  n /= length(n) + 1e-5;
  vec2 force = n * ici * u_curlAmt;

  vec2 v = texture(u_flow, v_uv).xy + force * u_dt;
  o = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`;

/** 5. Divergence. Où la matière s'accumule et où elle se vide. */
export const DIVERGENCE = `${TETE}
uniform sampler2D u_flow;
uniform vec2 u_texel;
void main() {
  float droite = texture(u_flow, v_uv + vec2(u_texel.x, 0.0)).x;
  float gauche = texture(u_flow, v_uv - vec2(u_texel.x, 0.0)).x;
  float haut = texture(u_flow, v_uv + vec2(0.0, u_texel.y)).y;
  float bas = texture(u_flow, v_uv - vec2(0.0, u_texel.y)).y;
  o = vec4(0.5 * (droite - gauche + haut - bas), 0.0, 0.0, 1.0);
}`;

/** 6. Pression, par itérations de Jacobi. Chaque passe rapproche un peu la
 *     solution ; une vingtaine suffit à l'œil. */
export const PRESSION = `${TETE}
uniform sampler2D u_prev;
uniform sampler2D u_div;
uniform vec2 u_texel;
void main() {
  float droite = texture(u_prev, v_uv + vec2(u_texel.x, 0.0)).x;
  float gauche = texture(u_prev, v_uv - vec2(u_texel.x, 0.0)).x;
  float haut = texture(u_prev, v_uv + vec2(0.0, u_texel.y)).x;
  float bas = texture(u_prev, v_uv - vec2(0.0, u_texel.y)).x;
  float div = texture(u_div, v_uv).x;
  o = vec4((gauche + droite + bas + haut - div) * 0.25, 0.0, 0.0, 1.0);
}`;

/** 7. Soustraction du gradient. C'est elle qui rend le champ incompressible —
 *     la différence entre un fluide et un simple flou qui dérive. */
export const GRADIENT = `${TETE}
uniform sampler2D u_prs;
uniform sampler2D u_flow;
uniform vec2 u_texel;
void main() {
  float droite = texture(u_prs, v_uv + vec2(u_texel.x, 0.0)).x;
  float gauche = texture(u_prs, v_uv - vec2(u_texel.x, 0.0)).x;
  float haut = texture(u_prs, v_uv + vec2(0.0, u_texel.y)).x;
  float bas = texture(u_prs, v_uv - vec2(0.0, u_texel.y)).x;
  vec2 v = texture(u_flow, v_uv).xy - vec2(droite - gauche, haut - bas);
  o = vec4(v, 0.0, 1.0);
}`;

/** 8. Rendu. La matière ne devient pas une couleur de plus : elle fonce le
 *     fond de la page vers l'or, et son relief vient d'une lumière rasante,
 *     la même que celle du reste du site. */
export const RENDU = `${TETE}
uniform sampler2D u_dye;
uniform vec2 u_texel;
uniform vec3 u_fond;
uniform vec3 u_or;
uniform vec2 u_soleil;
uniform float u_force;
void main() {
  float d = texture(u_dye, v_uv).x;

  // Relief : la pente de la matière, éclairée par la source du site.
  float dx = texture(u_dye, v_uv + vec2(u_texel.x, 0.0)).x
           - texture(u_dye, v_uv - vec2(u_texel.x, 0.0)).x;
  float dy = texture(u_dye, v_uv + vec2(0.0, u_texel.y)).x
           - texture(u_dye, v_uv - vec2(0.0, u_texel.y)).x;
  vec3 n = normalize(vec3(-dx * 24.0, -dy * 24.0, 1.0));
  vec3 l = normalize(vec3(u_soleil, 0.85));
  // Le relief module la lumière, il ne l'éteint pas : sous 0.8 l'or vire au
  // brun et la page prend un coup de vieux.
  float lum = 0.82 + 0.3 * max(dot(n, l), 0.0);

  float a = clamp(d, 0.0, 1.0) * u_force;
  vec3 c = mix(u_fond, u_or * lum, a);
  o = vec4(c, 1.0);
}`;
