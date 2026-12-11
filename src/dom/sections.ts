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
      <svg class="arc" data-parallax="0.85" viewBox="0 0 1200 240" preserveAspectRatio="none" focusable="false">
        <path d="M-40 214 C 320 84, 880 84, 1240 214" />
        <path class="spark" d="M-40 214 C 320 84, 880 84, 1240 214" />
      </svg>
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

        <div class="stack" aria-hidden="true">
          <div class="sheet glass sheet-c"><span class="sheet-tag">Bourses d'études</span><strong>Six pays</strong></div>
          <div class="sheet glass sheet-b"><span class="sheet-tag">Certifications</span><strong>TOEFL · EFSET</strong></div>
          <div class="sheet glass sheet-a"><span class="sheet-tag">Le club</span><strong>Speaking Room</strong></div>
        </div>
      </div>
    </div>

    <span class="scroll-hint" aria-hidden="true"><i></i>Scroll</span>
  </section>`;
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
    `<main id="contenu" tabindex="-1">${body}</main>` +
    footer()
  );
}

export function renderSections(root: HTMLElement, site: Site): void {
  root.innerHTML = sectionsHtml(site);
}
