import type { Site } from '../content';
import { whatsappUrl } from '../content';
import { bulleD } from './globe';

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Les trois portes. Une porte dont la donnée manque n'est pas rendue :
 *  jamais de lien mort (spec, Review Focus 1). */
/** Les portes du club.
 *
 *  Le héros n'en porte que deux : s'inscrire, ou venir voir sans payer. Un
 *  premier écran qui propose quatre chemins n'en propose aucun. Les quatre
 *  reparaissent en bas de page, où le lecteur a tout lu et sait ce qu'il veut.
 */
/** Les glyphes des portes.
 *
 *  Tracés à la ligne, jamais remplis : une seule épaisseur, des extrémités et
 *  des angles arrondis. C'est la construction des symboles d'Apple, et c'est
 *  ce qui fait qu'ils forment une famille — un glyphe plein au milieu de
 *  glyphes tracés se voit immédiatement.
 *
 *  Chacun dit ce qui va se passer, pas ce que le bouton est : une flèche pour
 *  partir, une silhouette pour venir en personne, une bulle pour écrire, une
 *  épingle pour un lieu.
 */
const GLYPHES: Record<string, string> = {
  // flèche droite
  inscription: '<path d="M5 12h13"/><path d="m12.4 6.4 5.6 5.6-5.6 5.6"/>',
  // une personne
  invite: '<circle cx="12" cy="8.1" r="3.6"/><path d="M5 19.6c.9-3.1 3.7-5.1 7-5.1s6.1 2 7 5.1"/>',
  // une bulle de message
  contact:
    '<path d="M20 12.1c0 3.5-3.6 6.4-8 6.4-.9 0-1.8-.12-2.7-.37L4.8 19.8l1.3-3.5C4.8 15.1 4 13.7 4 12.1 4 8.6 7.6 5.7 12 5.7s8 2.9 8 6.4Z"/>',
  // une épingle de carte
  local: '<path d="M12 21s6.2-5.9 6.2-10.2a6.2 6.2 0 1 0-12.4 0C5.8 15.1 12 21 12 21Z"/><circle cx="12" cy="10.7" r="2.3"/>',
};

/** Le rond et son glyphe, posés en tête de bouton.
 *
 *  `aria-hidden` : le libellé dit déjà ce que fait le bouton. Sans ça, un
 *  lecteur d'écran annoncerait « flèche droite, Je m'inscris ».
 */
function icone(porte: string): string {
  const d = GLYPHES[porte];
  if (!d) return '';
  return (
    `<span class="btn-icon" aria-hidden="true">` +
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"` +
    ` stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`
  );
}

function doors(site: Site, combien: 'deux' | 'toutes' = 'toutes'): string {
  // Deux portes, deux messages. Elles partageaient le premier, si bien que
  // « Nous écrire » faisait dire au visiteur qu'il voulait s'inscrire alors
  // qu'il n'avait qu'une question.
  const wa = whatsappUrl(site.contact);
  const waQuestion = whatsappUrl(site.contact, site.contact.whatsappAsk);
  const waInvite = whatsappUrl(site.contact, site.contact.whatsappGuest);
  const out: string[] = [];
  if (wa) {
    out.push(
      `<a class="btn" data-magnet data-door="inscription" href="${esc(wa)}" target="_blank" rel="noopener">${icone('inscription')}<span>Je m'inscris</span></a>`,
    );
  }
  if (waInvite) {
    out.push(
      `<a class="btn-ghost" data-magnet data-door="invite" href="${esc(waInvite)}" target="_blank" rel="noopener">${icone('invite')}<span>Venir en invité</span></a>`,
    );
  }
  if (combien === 'toutes') {
    if (waQuestion) {
      out.push(
        `<a class="btn-ghost" data-magnet data-door="contact" href="${esc(waQuestion)}" target="_blank" rel="noopener">${icone('contact')}<span>Nous écrire</span></a>`,
      );
    }
    if (site.contact.address) {
      out.push(
        `<a class="btn-ghost" data-magnet data-door="local" href="#adresse">${icone('local')}<span>Passer au local</span></a>`,
      );
    }
  }
  return out.length ? `<div class="doors">${out.join('')}</div>` : '';
}

/** Tant que le club n'a pas donné son numéro, l'en-tête n'est pas muet pour
 *  autant : il envoie vers le parcours. Un lien interne n'est jamais mort. */
function discover(): string {
  return `<div class="doors"><a class="btn-ghost" data-magnet href="#parcours">Découvrir le club</a></div>`;
}

/**
 * L'en-tête. La profondeur vient de quatre plans qui ne bougent pas à la
 * même vitesse : le ciel, le sol en fuite, l'arc du logo, et la pile de
 * verre. C'est le décalage entre eux qui fait le relief, pas une vraie 3D.
 */
function hero(site: Site): string {
  return `
  <section class="hero" data-section="hero">
    <div class="sky" aria-hidden="true">
      <span class="orb orb-a"></span>
      <span class="orb orb-b" data-parallax="0.3"></span>
      <span class="orb orb-c" data-parallax="0.18"></span>
      <div class="floor-box" data-parallax="0.55"><div class="floor"></div></div>
    </div>

    <div class="stage">
      <div class="wrap hero-inner" data-recede>
        <div class="hero-copy">
          <img class="hero-logo" src="/logos/speaking-room.webp"
               alt="Speaking Room" width="818" height="341" fetchpriority="high" />
          <p class="motto">${esc(site.motto)}</p>
          <h1 data-reveal>Ici, on parle anglais<br /><span class="shine">pour de vrai.</span></h1>
          <p class="lead">Débutant ou pas, on te laisse parler dès le premier jour.
            Et ça ne s'arrête pas à la salle : certification, bourse, départ.</p>
          ${doors(site, 'deux') || discover()}
        </div>
      </div>
    </div>

    <span class="scroll-hint" aria-hidden="true"><i></i>Scroll</span>
  </section>`;
}


/** Les mots que le globe attire à lui dès le premier défilement. Position en
 *  vmin depuis le centre : ils s'éloignent avec l'écran plutôt que de rester
 *  collés à la sphère sur un grand moniteur. */
const WORDS: ReadonlyArray<readonly [string, string, string]> = [
  ['Hello', '-27vmin', '-18vmin'],
  ['Think', '25vmin', '-22vmin'],
  ['Speak', '-31vmin', '6vmin'],
  ['Listen', '29vmin', '10vmin'],
  ['Grow', '-19vmin', '24vmin'],
  ['Lead', '20vmin', '27vmin'],
];

/** Les continents, dessinés une fois sur une bande de 300 unités. La bande est
 *  posée deux fois bout à bout et glissée sous un masque circulaire : c'est ce
 *  glissement qui fait tourner le globe, sans la moindre géométrie 3D. */
const LAND =
  // Un grand continent à l'ouest, découpé, avec un golfe et une pointe sud.
  '<path d="M56 116C74 101 106 105 118 124C130 143 125 163 133 181C141 199 139 227 124 246' +
  'C112 262 93 257 86 237C79 217 71 197 62 180C52 162 42 131 56 116Z"/>' +
  // Une masse septentrionale large, qui s'étire et pousse une presqu'île.
  '<path d="M126 70C158 57 207 62 238 77C256 86 261 101 247 111C232 122 207 116 187 125' +
  'C170 133 151 130 139 117C132 110 128 98 125 88C123 81 121 73 126 70Z"/>' +
  // Une langue de terre qui s'effile vers le sud.
  '<path d="M250 147C268 139 284 152 281 171C278 190 268 203 265 221C262 240 254 264 243 259' +
  'C233 254 236 230 233 211C231 193 232 159 250 147Z"/>' +
  // Une île-continent trapue, posée bas.
  '<path d="M90 281C111 270 141 274 152 289C163 305 153 321 134 323C115 325 95 316 87 303' +
  'C81 293 83 285 90 281Z"/>' +
  // Un archipel : c'est lui qui empêche la sphère de ressembler à un pois.
  '<path d="M197 166C208 160 219 169 214 180C209 191 195 188 193 177Z"/>' +
  '<path d="M174 210C183 204 193 211 190 220C187 230 175 229 171 221Z"/>' +
  '<path d="M36 194C45 188 54 196 50 205C46 214 35 211 33 203Z"/>' +
  '<path d="M269 94C278 88 288 95 284 104C280 114 269 111 267 103Z"/>' +
  '<path d="M212 299C222 293 232 301 228 310C224 320 212 317 210 308Z"/>' +
  '<path d="M152 246C160 242 168 248 165 255C162 262 153 260 151 253Z"/>';

/** Quatre liaisons entre capitales anglophones. `pathLength="1"` normalise la
 *  longueur : le tracé s'anime alors par simple `stroke-dashoffset` en CSS,
 *  sans que personne ait à mesurer le chemin dans le document. */
const ARCS =
  '<path pathLength="1" d="M150 168Q186 96 222 150"/>' +
  '<path pathLength="1" d="M142 148Q182 76 222 150"/>' +
  '<path pathLength="1" d="M222 150Q300 180 268 272"/>' +
  '<path pathLength="1" d="M150 168Q170 280 268 272"/>';

/** Méridiens et parallèles. Posés deux fois : sombres sur le fond crème tant
 *  que la sphère est vide, clairs sur l'océan une fois qu'elle est pleine. Un
 *  disque sans eux n'est pas un globe, c'est une pastille. */
const GRID =
  '<circle cx="200" cy="200" r="150"/>' +
  '<ellipse cx="200" cy="200" rx="52" ry="150"/><ellipse cx="200" cy="200" rx="104" ry="150"/>' +
  '<line x1="200" y1="50" x2="200" y2="350"/>' +
  '<ellipse cx="200" cy="200" rx="150" ry="42"/><ellipse cx="200" cy="200" rx="150" ry="88"/>' +
  '<line x1="50" y1="200" x2="350" y2="200"/>';

const CITIES =
  '<circle cx="222" cy="150" r="5"/><circle cx="150" cy="168" r="5"/>' +
  '<circle cx="142" cy="148" r="5"/><circle cx="268" cy="272" r="5"/>';

/**
 * Le globe qui traverse la page.
 *
 * Il vit hors du `<main>` et reste fixé au centre de l'écran : c'est le même
 * objet du premier au dernier écran, pas trois illustrations qui se relaient.
 * Tout son état tient dans des propriétés personnalisées écrites par
 * `motion.ts` — une seule écriture par image, le reste est du CSS.
 *
 * `aria-hidden` : la scène ne dit rien que le texte ne dise déjà. La faire
 * lire à voix haute n'ajouterait que six mots isolés hors contexte.
 */
/**
 * Le SVG du globe.
 *
 * `suffixe` désassocie les identifiants. La page en porte quatre copies — la
 * scène fixée et les trois bandes du téléphone — et sans suffixe chaque
 * `url(#globe-face)` du document pointerait vers les défs de la première, en
 * plus de rendre le document invalide. Les classes, elles, se répètent : ce
 * sont des classes.
 *
 * `bulleT` fige le tracé de la bulle. Une page sans script doit montrer une
 * bulle de dialogue dans la bande qui en porte l'acte, pas le cercle de départ.
 */
function globeSvg(suffixe: string, bulleT: number): string {
  const brut = `<svg class="globe" viewBox="0 0 400 400" focusable="false">
          <defs>
            <clipPath id="globe-clip"><circle cx="200" cy="200" r="150"/></clipPath>
            <!-- L'océan. Ces deux bleus n'existent pas en jeton : ils ne servent
                 qu'ici, à creuser la sphère entre sa face éclairée et son bord.
                 Le centre est à droite : la source est en haut à droite, et une
                 face éclairée du mauvais côté suffit à faire retomber la sphère
                 au rang de dessin collé sur la page. -->
            <radialGradient id="globe-face" cx="64%" cy="30%" r="78%">
              <stop offset="0%" stop-color="#36488A"/>
              <stop offset="100%" stop-color="var(--ink)"/>
            </radialGradient>
            <!-- Le terminateur, et devant lui la pénombre chaude : le crème de
                 la page qui rebondit sur la face sombre. Sans elle, le bord du
                 globe se referme en noir et la sphère redevient une pastille. -->
            <radialGradient id="globe-shade" cx="64%" cy="30%" r="74%">
              <stop offset="46%" stop-color="rgba(18,26,54,0)"/>
              <stop offset="78%" stop-color="rgba(74,48,8,.30)"/>
              <stop offset="100%" stop-color="rgba(18,26,54,.58)"/>
            </radialGradient>

            <!-- Les méridiens ne se voient que du côté éclairé. C'est ce détail
                 qui fait lire un globe plutôt qu'une boule : une surface qui
                 tourne, dont le quadrillage s'efface en passant à l'ombre. -->
            <radialGradient id="globe-lit-g">
              <stop offset="0%" stop-color="#fff"/>
              <stop offset="52%" stop-color="#fff" stop-opacity=".82"/>
              <stop offset="86%" stop-color="#fff" stop-opacity=".18"/>
              <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
            </radialGradient>
            <mask id="globe-lit">
              <circle class="globe-lit-disc" cx="266" cy="150" r="236" fill="url(#globe-lit-g)"/>
            </mask>

            <!-- L'ombre de contact : ce qui pose le globe sur quelque chose. -->
            <radialGradient id="globe-contact-g">
              <stop offset="0%" stop-color="rgba(120,78,0,.34)"/>
              <stop offset="58%" stop-color="rgba(120,78,0,.18)"/>
              <stop offset="100%" stop-color="rgba(120,78,0,0)"/>
            </radialGradient>

            <!-- Ce qui fait qu'une sphere est une sphere et non une pastille :
                 un reflet, un bord qui s'allume, une ombre portee et du grain.
                 Tout en degrades, aucun filtre sur ce qui bouge : le globe
                 tourne a chaque image, et un filtre s'y recalculerait a chaque
                 fois. Seul le grain en porte un, et il ne bouge jamais. -->
            <radialGradient id="globe-spec" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="rgba(255,255,255,.52)"/>
              <stop offset="48%" stop-color="rgba(255,255,255,.14)"/>
              <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
            </radialGradient>
            <radialGradient id="globe-rim">
              <stop offset="84%" stop-color="rgba(154,178,255,0)"/>
              <stop offset="96%" stop-color="rgba(154,178,255,.50)"/>
              <stop offset="100%" stop-color="rgba(154,178,255,0)"/>
            </radialGradient>
            <radialGradient id="globe-halo">
              <stop offset="66%" stop-color="rgba(84,112,212,0)"/>
              <stop offset="80%" stop-color="rgba(84,112,212,.17)"/>
              <stop offset="100%" stop-color="rgba(84,112,212,0)"/>
            </radialGradient>
            <radialGradient id="globe-ombre">
              <stop offset="0%" stop-color="rgba(18,26,54,.22)"/>
              <stop offset="60%" stop-color="rgba(18,26,54,.17)"/>
              <stop offset="100%" stop-color="rgba(18,26,54,0)"/>
            </radialGradient>
            <linearGradient id="globe-or" x1="16%" y1="4%" x2="82%" y2="98%">
              <stop offset="0%" stop-color="var(--gold-light)"/>
              <stop offset="54%" stop-color="var(--gold)"/>
              <stop offset="100%" stop-color="var(--gold-deep)"/>
            </linearGradient>
            <filter id="globe-grain-f" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/>
              <feColorMatrix type="saturate" values="0"/>
            </filter>
          </defs>

          <g class="globe-sphere">
            <ellipse class="globe-contact" cx="162" cy="366" rx="104" ry="15" fill="url(#globe-contact-g)"/>
            <circle class="globe-ombre" cx="188" cy="222" r="164" fill="url(#globe-ombre)"/>
            <circle class="globe-halo" cx="200" cy="200" r="196" fill="url(#globe-halo)"/>

            <!-- Tout ce qui a de la matiere vit dans un seul groupe, dont
                 l'opacite est la seule chose qui change quand la Terre se
                 remplit. Le grain garde ainsi une opacite fixe : son filtre
                 est calcule une fois, puis recompose. -->
            <g class="globe-terre">
              <circle class="globe-ball" cx="200" cy="200" r="150" fill="url(#globe-face)"/>

              <g class="globe-land" clip-path="url(#globe-clip)">
                <g data-globe-land>
                  <g class="globe-land-bas">
                    <g>${LAND}</g>
                    <g transform="translate(300 0)">${LAND}</g>
                  </g>
                  <g class="globe-land-haut">
                    <g>${LAND}</g>
                    <g transform="translate(300 0)">${LAND}</g>
                  </g>
                </g>
              </g>

              <circle class="globe-shade" cx="200" cy="200" r="150" fill="url(#globe-shade)"/>
              <rect class="globe-grain" x="50" y="50" width="300" height="300"
                    clip-path="url(#globe-clip)" filter="url(#globe-grain-f)"/>
              <ellipse class="globe-spec" cx="252" cy="132" rx="64" ry="47"
                       transform="rotate(26 252 132)" clip-path="url(#globe-clip)"
                       fill="url(#globe-spec)"/>
              <circle class="globe-rim" cx="200" cy="200" r="150" fill="url(#globe-rim)"/>
            </g>

            <g class="globe-wire" fill="none" stroke="var(--ink-soft)" stroke-opacity=".34">${GRID}</g>
            <g class="globe-grid" fill="none" stroke="var(--band)" mask="url(#globe-lit)">${GRID}</g>

            <g class="globe-pulse" fill="none" stroke="var(--gold)">
              <circle cx="200" cy="200" r="150"/>
              <circle cx="200" cy="200" r="150"/>
            </g>

            <g class="globe-arcs" data-globe-arcs>
              <g class="globe-lines" fill="none" stroke="#FFE4A0">${ARCS}</g>
              <g class="globe-cities" fill="var(--gold-light)">${CITIES}</g>
            </g>
          </g>

          <g class="globe-bubble">
            <path data-globe-bulle d="${bulleD(bulleT)}"
                  fill="url(#globe-or)" stroke="var(--gold-deep)" stroke-width="3"/>
            <g class="globe-bubble-dots" fill="var(--ink)">
              <circle cx="160" cy="196" r="11"/>
              <circle cx="200" cy="196" r="11"/>
              <circle cx="240" cy="196" r="11"/>
            </g>
          </g>
        </svg>`;

  return suffixe ? brut.replace(/(\sid="|url\(#)(globe-[\w-]+)/g, `$1$2${suffixe}`) : brut;
}

function globe(): string {
  const words = WORDS.map(
    ([w, x, y]) => `<span class="globe-word" style="--x:${x};--y:${y}">${esc(w)}</span>`,
  ).join('');

  return `
  <div class="globe-stage" data-globe aria-hidden="true">
    <div class="globe-place">
      <div class="globe-holder" data-globe-zoom>
        ${globeSvg('', 0)}
        ${words}
      </div>
    </div>
  </div>`;
}

/**
 * Une bande pleine largeur, sur téléphone seulement : le globe y joue un acte,
 * seul. Rien d'autre dans la bande — c'est ce qui garantit qu'aucun mot ne
 * passe jamais par-dessus, et donc qu'aucun contraste n'est en jeu.
 */
function globeBand(acte: 1 | 2 | 3): string {
  return `<div class="globe-band" data-globe-act="${acte}" aria-hidden="true">${globeSvg(`-b${acte}`, acte === 3 ? 1 : 0)}</div>`;
}

/** Un bandeau qui ne s'arrête jamais : il donne le pouls de la page entre
 *  deux blocs, et il porte les touches d'anglais du club. */

function steps(site: Site): string {
  const cards = site.steps
    .map(
      (s, i) => `
      <article class="card glass" data-arrive data-tilt>
        <span class="num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.body)}</p>
      </article>`,
    )
    .join('');
  return `
  <section id="parcours" data-section="steps">
    <div class="wrap">
      <p class="kicker">Comment ça marche</p>
      <h2 data-reveal>Trois étapes,<br /><span class="shine">un seul chemin.</span></h2>
      <div class="grid grid-3 deep" data-arrive-group>${cards}</div>
    </div>
  </section>`;
}

function session(site: Site): string {
  if (site.roles.length === 0) return '';
  // La question de quelqu'un qui n'est jamais venu n'est pas « que propose le
  // club », c'est « il se passe quoi, un dimanche à 14 h ». Neuf rôles nommés y
  // répondent mieux que trois temps : ils disent que chacun passe.
  //
  // Numérotés, parce qu'ils se suivent vraiment — du Warm-up au Timer. Les
  // activités, en dessous, ne se suivent pas : elles ne sont pas numérotées.
  const roles = site.roles
    .map(
      (r, i) => `
        <li data-role data-arrive>
          <span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${esc(r)}
        </li>`,
    )
    .join('');
  return `
  <section id="dimanche" data-section="session">
    <div class="wrap">
      <p class="kicker">Un dimanche au club</p>
      <h2 data-reveal>Chacun a son rôle,<br /><span class="shine">chacun passe.</span></h2>
      <p class="lead">${esc(site.rolesLede)} Le format ne change pas d&rsquo;une semaine à
        l&rsquo;autre : un thème, trois heures, et à la fin des retours précis et les
        distinctions « Best of the Week ». Tu sais, en arrivant, à quel moment ce
        sera ton tour.</p>
      <ol class="roles" data-arrive-group>${roles}</ol>
    </div>
  </section>`;
}

/** Ce qu'on fait pendant la séance.
 *
 *  Séparé des rôles : un rôle est une place qu'on tient, une activité est ce
 *  qu'on y fait. Les rôles se suivent et sont numérotés, les activités non.
 */
function activities(site: Site): string {
  if (site.activities.length === 0) return '';
  const faire = site.activities
    .map((a) => `<li data-activity data-arrive>${esc(a)}</li>`)
    .join('');
  return `
  <section id="activites" data-section="activities">
    <div class="wrap">
      <p class="kicker">Ce qu'on fait</p>
      <h2 data-reveal>On ne révise pas,<br /><span class="shine">on pratique.</span></h2>
      <ul class="activities" data-arrive-group>${faire}</ul>
    </div>
  </section>`;
}

function offers(site: Site): string {
  const label = { formation: 'Formation', certification: 'Certification' } as const;

  // Ce que tu sauras faire vient avant ce que ça coûte : ce sont les phrases
  // les plus vendeuses du site officiel, et elles parlent au lecteur de lui.
  const promesses = site.promises.length
    ? `<ul class="promises" data-arrive-group>${site.promises
        .map((p) => `<li data-promise data-arrive>${esc(p)}</li>`)
        .join('')}</ul>`
    : '';

  // Le tableau situe les cinq certifications et dit pourquoi c'est l'EF SET que
  // le club fait passer. Sans lui, « EFSET » n'est qu'un sigle de plus.
  const certifs = site.certifications.length
    ? `<table class="certifs">
        <caption>Les certifications, et à quoi chacune sert</caption>
        <thead><tr><th scope="col">Certification</th><th scope="col">À quoi elle sert</th></tr></thead>
        <tbody>${site.certifications
          .map(
            (c) =>
              `<tr><th scope="row">${esc(c.name)}</th><td>${esc(c.note)}</td></tr>`,
          )
          .join('')}</tbody>
      </table>`
    : '';
  const cards = site.offers
    .map(
      (o) => `
      <article class="card glass" data-arrive data-tilt>
        <span class="tag">${label[o.kind]}</span>
        <h3>${esc(o.name)}</h3>
        <p>${esc(o.blurb)}</p>
        ${o.price ? `<p class="price">${esc(o.price)}</p>` : ''}
      </article>`,
    )
    .join('');
  return `
  <section id="offres" data-section="offers">
    <div class="wrap">
      <p class="kicker">Ce que le club t'apporte</p>
      <h2 data-reveal>On te prépare,<br /><span class="shine">et on t'y emmène.</span></h2>
      <p class="lead">Le TOEFL et l'EFSET ne sont pas des murs. Le club t'entraîne,
        t'explique l'inscription et reste avec toi jusqu'au jour de l'examen.</p>
      ${promesses}
      <p class="note">On commence par un test de niveau à ${esc(site.levelTest)} :
        il situe où tu en es, rien de plus.</p>
      <div class="grid grid-4 deep" data-arrive-group>${cards}</div>
      ${certifs}
      ${
        site.benefits.length
          ? `<div class="gives">
        <h3>Ce que l&rsquo;adhésion te donne</h3>
        <ul data-arrive-group>${site.benefits
          .map((b) => `<li data-benefit data-arrive>${esc(b)}</li>`)
          .join('')}</ul>
      </div>`
          : ''
      }
      ${
        site.tracks.length
          ? `<p class="tracks">${site.tracks
              .map((t) => `<span data-track>${esc(t)}</span>`)
              .join('')}</p>`
          : ''
      }
    </div>
  </section>`;
}

function destinations(site: Site): string {
  const cards = site.destinations
    .map(
      (d) => `
      <article class="dest glass" data-destination="${esc(d.slug)}" data-arrive data-tilt>
        <span class="flag flag-${esc(d.slug)}" aria-hidden="true"></span>
        <div class="name"><strong>${esc(d.name)}</strong><span>${esc(d.label)}</span></div>
      </article>`,
    )
    .join('');
  return `
  <section id="bourses" class="destinations" data-section="destinations">
    <div class="wrap">
      <p class="kicker">Et après</p>
      <h2 data-reveal>Des bourses, <span class="shine">quand c'est le moment.</span></h2>
      <p class="lead">Partir étudier à l'étranger est une possibilité ouverte par nos
        partenaires — pas une promesse du club. Quand ton niveau suit, on t'aide à y
        voir clair sur le dossier et sur l'anglais qu'il demande.</p>
      <div class="grid grid-6 deep" data-arrive-group>${cards}</div>
      <p class="disclaimer">${esc(site.disclaimer)}</p>
    </div>
  </section>`;
}

/** Rendue seulement s'il existe de vraies personnes à citer. On n'en invente pas. */
function team(site: Site): string {
  if (site.team.length === 0) return '';
  // La fiche standard d'une page d'équipe : portrait, nom, titre, puis ce que
  // la personne fait pour le lecteur. Chaque carte est un passe-partout
  // opaque — les portraits traversent la colonne où passe le globe, et un nom
  // posé à nu par-dessus l'océan tombe sous le plancher de contraste.
  const fiches = site.team
    .map((m) => {
      const mots = m.words ? `<blockquote>${esc(m.words)}</blockquote>` : '';
      return `
        <li class="member" data-member data-arrive>
          <img class="member-face" src="${esc(m.photo)}" width="${m.width}" height="${m.height}"
               loading="lazy" decoding="async" alt="${esc(m.name)}" />
          <div class="member-who">
            <strong>${esc(m.name)}</strong>
            <span data-role>${esc(m.role)}</span>
            <p data-bio>${esc(m.bio)}</p>${mots}
          </div>
        </li>`;
    })
    .join('');
  const grille = site.team.length ? `<ul class="members" data-arrive-group>${fiches}</ul>` : '';
  return `
  <section id="equipe" data-section="team">
    <div class="wrap">
      <p class="kicker">L&rsquo;équipe</p>
      <h2 data-reveal>Tu ne seras<br /><span class="shine">jamais seul.</span></h2>
      <p class="lead">Le dimanche, tu n&rsquo;arrives pas dans une salle vide. On t&rsquo;accueille,
        on te donne la parole, et on te dit ensuite ce qui a marché et ce qui reste à travailler.</p>
      ${grille}
    </div>
  </section>`;
}

function cta(site: Site): string {
  const d = doors(site);
  const fallbackNote = d
    ? ''
    : `<p class="pending">Les coordonnées du club seront ajoutées ici dès qu'elles seront fournies.</p>`;
  return `
  <section class="cta" data-section="cta">
    <div class="wrap">
      <p class="kicker">Viens voir</p>
      <img class="cta-logo" src="/logos/speaking-room.webp" alt="" width="818" height="341" loading="lazy" />
      <h2 data-reveal>Viens parler.<br /><span class="shine">On t'attend.</span></h2>
      <p class="lead">Pas de test d'entrée. Pas de niveau minimum.
        Tu viens, tu t'assois, tu parles.</p>
      <p class="free">La première séance ne coûte rien. Tu viens en invité, tu écoutes,
        tu parles si tu veux — et tu décides après. Préviens juste le club avant de venir.</p>
      ${d}${fallbackNote}
      ${
        site.joining.length
          ? `<ol class="joining" data-arrive-group>${site.joining
              .map(
                (t, i) =>
                  `<li data-joining data-arrive><span aria-hidden="true">${i + 1}</span>${esc(t)}</li>`,
              )
              .join('')}</ol>`
          : ''
      }
    </div>
  </section>`;
}

/** Rendue seulement si l'adresse existe (spec, Review Focus 1). */
function address(site: Site): string {
  const { address: addr, hours, email, tiktok } = site.contact;
  if (!addr) return '';
  const joindre = [
    email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : '',
    tiktok
      ? `<a href="${esc(tiktok)}" target="_blank" rel="noopener">Nos séances sur TikTok</a>`
      : '',
  ]
    .filter(Boolean)
    .join('');
  return `
  <section id="adresse" data-section="address">
    <div class="wrap">
      <p class="kicker">Nous trouver</p>
      <h2 data-reveal>Le local.</h2>
      <p class="lead">${esc(addr)}${hours ? `<br />${esc(hours)}` : ''}</p>
      ${joindre ? `<p class="reach">${joindre}</p>` : ''}
    </div>
  </section>`;
}

function footer(): string {
  return `
  <footer>
    <div class="wrap foot-row">
      <!-- Le nom est déjà écrit juste à côté : répéter l'alt le fait annoncer deux fois. -->
      <img src="/logos/speaking-room.webp" alt="" width="818" height="341"
           style="width:132px" loading="lazy" />
      <small>&copy; Speaking Room</small>
      <a class="to-top" href="#contenu">Revenir en haut</a>
      <div class="partner">
        <span>Partenaire</span>
        <img src="/logos/balys-group.webp" alt="Baly's Group" width="874" height="552" loading="lazy" />
      </div>
    </div>
  </footer>`;
}

/** La page entière, en une chaîne. Aucune dépendance au DOM : c'est ce qui
 *  permet de l'écrire dans index.html à la construction (scripts/prerender.ts)
 *  et donc d'avoir une page lisible avant le moindre script. */
/** Les pages du site.
 *
 *  Ce n'est plus une vitrine qui se parcourt d'un seul défilement : le club a
 *  des services, et chacun mérite sa page. L'accueil dit qui on est et où
 *  aller ; les quatre autres répondent chacune à une question entière.
 *
 *  `nav` : l'étiquette de l'onglet dans le bandeau, ou `null` si la page n'en
 *  a pas. C'est la SEULE source : le menu s'en sert pour savoir ce que le
 *  bandeau affiche déjà et ne pas le redire. Changer les onglets ici suffit.
 */
export const PAGES = [
  { slug: '', fichier: 'index.html', nav: 'Accueil', label: 'Accueil', titre: "Speaking Room — le club où on parle anglais pour de vrai" },
  { slug: 'club', fichier: 'club.html', nav: 'Club', label: 'Club', titre: 'Le club — Speaking Room' },
  { slug: 'formation', fichier: 'formation.html', nav: 'Formation', label: 'Formation', titre: 'Les formations — Speaking Room' },
  // Les activités n'ont pas d'onglet : quatre suffisent dans le bandeau, et
  // c'est la page la moins décisive des cinq. Le menu la porte.
  { slug: 'activites', fichier: 'activites.html', nav: null, label: 'Activités', titre: 'Les activités — Speaking Room' },
  { slug: 'bourses', fichier: 'bourses.html', nav: 'Bourses', label: 'Bourses', titre: "Les bourses d'études — Speaking Room" },
] as const;

export type Slug = (typeof PAGES)[number]['slug'];

/** Le corps d'une page, sans son enveloppe.
 *
 *  Les bandes du globe ne sont posées que sur l'accueil : ailleurs la page est
 *  courte, et trois actes n'y auraient pas la place de se jouer.
 */
function corps(site: Site, slug: string): string {
  switch (slug) {
    case 'club':
      return [session(site), team(site), cta(site)].join('');
    case 'formation':
      return [offers(site), cta(site)].join('');
    case 'activites':
      return [activities(site), cta(site)].join('');
    case 'bourses':
      return [destinations(site), cta(site)].join('');
    default:
      return [
        hero(site),
        // Sous 768 px le globe n'est plus fixé : il joue ses trois actes dans
        // trois bandes à lui, posées entre les sections.
        globeBand(1),
        steps(site),
        globeBand(2),
        // Où c'est, avant d'inviter à venir : l'adresse répond à la question
        // que pose l'invitation.
        address(site),
        globeBand(3),
        cta(site),
      ].join('');
  }
}

/** La page entière, telle qu'elle est écrite dans le fichier à la construction. */
export function pageHtml(site: Site, slug = ''): string {
  // Un repère principal, focalisable : sans lui, le lien d'évitement déplace
  // la lecture mais pas le focus clavier, et le Tab suivant repart du haut.
  return (
    `<div class="progress" data-progress aria-hidden="true"></div>` +
    // Hors du `<main>` : fixé à l'écran, il ne doit hériter d'aucune
    // perspective ni d'aucune transformation de section, sans quoi
    // `position: fixed` se recalerait sur elles.
    globe() +
    `<main id="contenu" tabindex="-1">${corps(site, slug)}</main>` +
    footer()
  );
}

/** L'accueil. Gardé pour tout ce qui ne parle que d'elle. */
export function sectionsHtml(site: Site): string {
  return pageHtml(site, '');
}

export function renderSections(root: HTMLElement, site: Site): void {
  root.innerHTML = sectionsHtml(site);
}
