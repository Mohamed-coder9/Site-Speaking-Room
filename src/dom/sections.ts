import type { Site } from '../content';
import { whatsappUrl } from '../content';

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Les trois portes. Une porte dont la donnée manque n'est pas rendue :
 *  jamais de lien mort (spec, Review Focus 1). */
function doors(site: Site): string {
  const wa = whatsappUrl(site.contact);
  const out: string[] = [];
  if (wa) {
    out.push(
      `<a class="btn" data-magnet data-door="inscription" href="${esc(wa)}" target="_blank" rel="noopener">Je m'inscris</a>`,
      `<a class="btn-ghost" data-magnet data-door="contact" href="${esc(wa)}" target="_blank" rel="noopener">Nous écrire</a>`,
    );
  }
  if (site.contact.address) {
    out.push(`<a class="btn-ghost" data-magnet data-door="local" href="#adresse">Passer au local</a>`);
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
          <p class="kicker">Club d'anglais · Tous niveaux · Tout le monde est invité</p>
          <h1 data-reveal>Ici, on parle anglais<br /><span class="shine">pour de vrai.</span></h1>
          <p class="lead">Débutant ou pas, on te laisse parler dès le premier jour.
            Et ça ne s'arrête pas à la salle : certification, bourse, départ.</p>
          ${doors(site) || discover()}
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
  '<path d="M70 150C95 130 130 135 145 160C160 185 150 215 125 230C100 245 72 225 68 195Z"/>' +
  '<path d="M165 120C185 112 205 125 198 142C191 159 168 158 160 142Z"/>' +
  '<path d="M215 170C245 155 285 170 292 200C299 230 275 258 245 252C215 246 200 215 215 170Z"/>' +
  '<path d="M110 265C135 255 165 268 168 290C171 312 145 325 122 315C99 305 92 278 110 265Z"/>' +
  '<path d="M300 110C318 102 335 115 330 132C325 149 302 150 296 133Z"/>' +
  '<path d="M318 215C338 205 352 222 345 240C338 258 315 255 310 236Z"/>';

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
function globe(): string {
  const words = WORDS.map(
    ([w, x, y]) => `<span class="globe-word" style="--x:${x};--y:${y}">${esc(w)}</span>`,
  ).join('');

  return `
  <div class="globe-stage" data-globe aria-hidden="true">
    <div class="globe-place">
      <div class="globe-holder" data-globe-zoom>
        <svg class="globe" viewBox="0 0 400 400" focusable="false">
          <defs>
            <clipPath id="globe-clip"><circle cx="200" cy="200" r="150"/></clipPath>
            <!-- L'océan. Ces deux bleus n'existent pas en jeton : ils ne servent
                 qu'ici, à creuser la sphère entre sa face éclairée et son bord. -->
            <radialGradient id="globe-face" cx="36%" cy="30%" r="78%">
              <stop offset="0%" stop-color="#36488A"/>
              <stop offset="100%" stop-color="var(--ink)"/>
            </radialGradient>
            <radialGradient id="globe-shade" cx="38%" cy="32%" r="72%">
              <stop offset="55%" stop-color="rgba(18,26,54,0)"/>
              <stop offset="100%" stop-color="rgba(18,26,54,.30)"/>
            </radialGradient>
          </defs>

          <g class="globe-sphere">
            <circle class="globe-ball" cx="200" cy="200" r="150" fill="url(#globe-face)"/>

            <g class="globe-land" clip-path="url(#globe-clip)">
              <g data-globe-land>
                <g>${LAND}</g>
                <g transform="translate(300 0)">${LAND}</g>
              </g>
            </g>

            <circle class="globe-shade" cx="200" cy="200" r="150" fill="url(#globe-shade)"/>

            <g class="globe-wire" fill="none" stroke="var(--ink-soft)" stroke-opacity=".34">${GRID}</g>
            <g class="globe-grid" fill="none" stroke="var(--band)">${GRID}</g>

            <g class="globe-pulse" fill="none" stroke="var(--gold)">
              <circle cx="200" cy="200" r="150"/>
              <circle cx="200" cy="200" r="150"/>
            </g>

            <g class="globe-arcs" data-globe-arcs>
              <g class="globe-lines" fill="none" stroke="var(--gold-light)">${ARCS}</g>
              <g class="globe-cities" fill="var(--gold-light)">${CITIES}</g>
            </g>
          </g>

          <g class="globe-bubble">
            <path d="M110 128H290Q316 128 316 154V238Q316 264 290 264H212L176 300L182 264H110Q84 264 84 238V154Q84 128 110 128Z"
                  fill="var(--gold-light)" stroke="var(--gold-deep)" stroke-width="3"/>
            <g fill="var(--ink)">
              <circle cx="160" cy="196" r="11"/>
              <circle cx="200" cy="196" r="11"/>
              <circle cx="240" cy="196" r="11"/>
            </g>
          </g>
        </svg>
        ${words}
      </div>
    </div>
  </div>`;
}

/** Un bandeau qui ne s'arrête jamais : il donne le pouls de la page entre
 *  deux blocs, et il porte les touches d'anglais du club. */
function marquee(): string {
  const words = ['Speak up', 'On parle', 'Get certified', 'On se certifie', 'Fly', 'On part'];
  const group = words.map((w) => `<span>${esc(w)}</span><b aria-hidden="true"></b>`).join('');
  return `<div class="marquee" aria-hidden="true"><div class="marquee-row">${group}${group}</div></div>`;
}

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

function offers(site: Site): string {
  const label = { formation: 'Formation', certification: 'Certification' } as const;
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
  <section data-section="offers">
    <div class="wrap">
      <p class="kicker">Ce que le club t'apporte</p>
      <h2 data-reveal>On te prépare,<br /><span class="shine">et on t'y emmène.</span></h2>
      <p class="lead">Le TOEFL et l'EFSET ne sont pas des murs. Le club t'entraîne,
        t'explique l'inscription et reste avec toi jusqu'au jour de l'examen.</p>
      <p class="note">On commence par un test de niveau à ${esc(site.levelTest)} :
        il situe où tu en es, rien de plus.</p>
      <div class="grid grid-4 deep" data-arrive-group>${cards}</div>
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
  <section class="destinations" data-section="destinations">
    <div class="wrap">
      <p class="kicker">Et après</p>
      <h2 data-reveal>Des bourses, <span class="shine">quand c'est le moment.</span></h2>
      <p class="lead">Partir étudier à l'étranger est une possibilité ouverte par nos
        partenaires — pas une promesse du club. Quand ton niveau suit, on t'aide à y
        voir clair sur le dossier et sur l'anglais qu'il demande.</p>
      <div class="grid grid-6 deep" data-arrive-group>${cards}</div>
    </div>
  </section>`;
}

/** Rendue seulement s'il existe de vraies personnes à citer. On n'en invente pas. */
function testimonials(site: Site): string {
  if (site.testimonials.length === 0) return '';
  const cards = site.testimonials
    .map(
      (t) => `
      <article class="card glass" data-arrive data-tilt>
        <span class="quote-mark" aria-hidden="true">&ldquo;</span>
        <blockquote>${esc(t.quote)}</blockquote>
        <div class="who"><strong>${esc(t.name)}</strong><span>${esc(t.role)}</span></div>
      </article>`,
    )
    .join('');
  return `
  <section data-section="testimonials">
    <div class="wrap">
      <p class="kicker">Le club, ce sont eux</p>
      <h2 data-reveal>Ceux qui prennent<br /><span class="shine">la parole.</span></h2>
      <div class="grid grid-3 deep" data-arrive-group>${cards}</div>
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
      <img class="cta-logo" src="/logos/speaking-room.webp" alt="" width="818" height="341" loading="lazy" />
      <h2 data-reveal>Viens parler.<br /><span class="shine">On t'attend.</span></h2>
      <p class="lead">Pas de test d'entrée. Pas de niveau minimum.
        Tu viens, tu t'assois, tu parles.</p>
      ${d}${fallbackNote}
    </div>
  </section>`;
}

/** Rendue seulement si l'adresse existe (spec, Review Focus 1). */
function address(site: Site): string {
  const { address: addr, hours } = site.contact;
  if (!addr) return '';
  return `
  <section id="adresse" data-section="address">
    <div class="wrap">
      <p class="kicker">Nous trouver</p>
      <h2 data-reveal>Le local.</h2>
      <p class="lead">${esc(addr)}${hours ? `<br />${esc(hours)}` : ''}</p>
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
export function sectionsHtml(site: Site): string {
  const body = [
    hero(site),
    steps(site),
    marquee(),
    offers(site),
    testimonials(site),
    // Les bourses viennent après le club lui-même : c'est une porte qui
    // s'ouvre ensuite, pas ce qu'on vend en premier.
    destinations(site),
    marquee(),
    cta(site),
    address(site),
  ].join('');

  // Un repère principal, focalisable : sans lui, le lien d'évitement déplace
  // la lecture mais pas le focus clavier, et le Tab suivant repart du haut.
  return (
    `<div class="progress" data-progress aria-hidden="true"></div>` +
    // Hors du `<main>` : fixé à l'écran, il ne doit hériter d'aucune
    // perspective ni d'aucune transformation de section, sans quoi
    // `position: fixed` se recalerait sur elles.
    globe() +
    `<main id="contenu" tabindex="-1">${body}</main>` +
    footer()
  );
}

export function renderSections(root: HTMLElement, site: Site): void {
  root.innerHTML = sectionsHtml(site);
}
