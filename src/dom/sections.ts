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
  // Les portes disent ce qui se passe quand on clique, et non ce qu'elles
  // sont. « Parlons de votre projet » ouvre une conversation ; « Je m'inscris »
  // engageait quelqu'un qui ne sait pas encore à quoi.
  //
  // Chaque porte a son propre message pré-rempli : elles le partageaient, si
  // bien qu'une question devenait une demande d'inscription.
  const wa = whatsappUrl(site.contact);
  const waQuestion = whatsappUrl(site.contact, site.contact.whatsappAsk);
  const waInvite = whatsappUrl(site.contact, site.contact.whatsappGuest);
  const out: string[] = [];
  if (wa) {
    out.push(
      `<a class="btn" data-magnet data-door="inscription" href="${esc(wa)}" target="_blank" rel="noopener">${icone('inscription')}<span>Parlons de votre projet</span></a>`,
    );
  }
  // Celle-ci ne part pas sur WhatsApp : quelqu'un qui veut voir ce qu'on
  // propose n'a aucune raison d'ouvrir une conversation pour cela.
  out.push(
    `<a class="btn-ghost" data-magnet data-door="programmes" href="/formations.html">${icone('invite')}<span>Découvrir nos programmes</span></a>`,
  );
  if (combien === 'toutes') {
    if (waQuestion) {
      out.push(
        `<a class="btn-ghost" data-magnet data-door="contact" href="${esc(waQuestion)}" target="_blank" rel="noopener">${icone('contact')}<span>Poser une question</span></a>`,
      );
    }
    // La porte du club garde son propre message : elle annonce une venue, et
    // le club demande d'être prévenu. L'ancienne porte « Passer au local »
    // visait #adresse — une ancre qui ne vit plus que sur la page Contact,
    // donc un lien mort sur les six autres.
    if (waInvite) {
      out.push(
        `<a class="btn-ghost" data-magnet data-door="invite" href="${esc(waInvite)}" target="_blank" rel="noopener">${icone('local')}<span>Venir à une séance</span></a>`,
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
 * Le fond ne porte plus de décor : ni halos flous en parallaxe, ni sol en
 * fuite, ni fluide calculé. Ce qui bouge dans la page est ce que le lecteur
 * regarde — le globe, les blocs qui arrivent — et rien derrière.
 */
function hero(site: Site): string {
  return `
  <section class="hero" data-section="hero">
    <div class="stage">
      <div class="wrap hero-inner" data-recede>
        <div class="hero-copy">
          <img class="hero-logo" src="/logos/speaking-room.webp"
               alt="Speaking Room" width="818" height="341" fetchpriority="high" />
          <p class="motto">${esc(site.signature)}</p>
          <h1 data-reveal>Votre potentiel mérite<br /><span class="shine">de dépasser les frontières.</span></h1>
          <p class="lead">Formation, certification, accompagnement académique.
            Speaking Room vous donne de quoi transformer une ambition en projet
            qui tient debout.</p>
          ${doors(site, 'deux') || discover()}
        </div>
      </div>
    </div>

    <span class="scroll-hint" aria-hidden="true"><i></i>Scroll</span>
  </section>`;
}


/**
 * Les mots qui tournent autour de la Terre, puis qu'elle attire à elle au
 * premier défilement.
 *
 * Un angle sur le cercle et un rayon, en part du globe : ils s'écartent avec
 * lui au lieu de rester collés à la sphère sur un grand moniteur. Les angles
 * ne sont pas régulièrement espacés — six mots à soixante degrés font une
 * horloge, et une horloge se regarde une fois.
 *
 * Les rayons alternent : deux mots voisins sur le même cercle se touchent dès
 * que l'un est long.
 */
const WORDS: ReadonlyArray<readonly [string, number, number]> = [
  ['Hello', -62, 0.93],
  ['Think', 8, 1.0],
  ['Speak', 71, 0.92],
  ['Listen', 142, 1.0],
  ['Grow', 205, 0.94],
  ['Lead', 268, 0.99],
];

/**
 * Les terres émergées, en projection équirectangulaire sur une bande de 300
 * unités de large pour 360° de longitude, et 300 de haut pour 180° de
 * latitude, posée à y = 50.
 *
 * Ce ne sont pas des formes inventées : les contours viennent de Natural
 * Earth à 1:110 000 000, projetés une fois et figés ici. Rien n'est téléchargé
 * ni calculé à l'exécution.
 *
 * La bande est posée deux fois bout à bout et glissée sous un masque
 * circulaire : c'est ce glissement qui fait tourner le globe, sans la moindre
 * géométrie 3D. L'Eurasie franchit la couture du planisphère ; elle a donc été
 * découpée à l'antiméridien et refermée contre le bord, si bien que les deux
 * copies se rejoignent exactement et que la jointure ne se voit pas.
 *
 * Au-delà de 84° la projection étire sans fin : les latitudes y sont bornées.
 */
const LAND =
  'path d="M300 85.1L300 91.7L297.8 92.3L299.4 96.2L291.9 100.2L286.3 100.2L285.1 108.6L280.7 115L279.9 105.4L287.1 95.7L283.4 99.1L282.8 97L280.6 97.6L279.2 101.4L268.5 101.6L262.6 108.8L267.8 111.5L266.7 119.3L262.4 127.7L256.3 133.7L257.6 141.5L255.4 142.7L254.4 134.1L250.9 135.2L251.4 131.8L247.9 135.4L249.8 138.1L252 137.6L249.3 141.8L251.4 153L246.6 162L242 166.1L240.4 163.8L238.2 167.1L241.1 177.6L237.6 185.7L233.4 177.7L232.7 184.6L236.9 197.8L232 187L231 171.8L228.5 173.3L226.2 162.1L222.5 164.2L216.9 173.5L214.6 186.7L210.5 164.4L208.7 165.2L205.3 157.6L197.8 157.1L197.1 154.8L195.6 155.9L192.9 153.6L191.8 149.8L190 150L193.2 160L197 156L199.8 162.8L196.1 171.3L186.2 178.9L179.1 150.8L178.3 153.9L177 150.2L185.6 180.4L187.2 182.6L192.6 180L192.5 182.3L182.7 207.8L184 224.5L179 233L179.5 240.2L173.5 254.6L166.3 258L159.8 230.1L161.4 217.9L157.3 201.9L157.8 193.8L157.1 192L154.9 192.9L153.6 189.5L148.4 192.1L142.5 191.9L136.2 179.7L135.9 163.5L145.1 140.4L148.2 141.4L157.9 137.7L158.6 143.7L165.9 149.6L168 145.3L178.1 148.4L180.1 138.9L173 138.9L171.8 134.2L177.9 130L182 131.8L184.8 130.1L180.6 124.6L182.6 121.2L179.1 122.9L180.3 124.8L178.2 126.1L175.6 122.4L174 131.6L168.9 132.9L168.7 139.3L166.3 130.5L161 123.8L160.5 126.5L165.4 133.1L163.4 136.7L157.4 126.1L152.6 128.2L148.2 138.9L142.6 138.6L142.2 128.3L148.8 126.6L146.2 118.9L148.7 118.9L148.4 117L156.8 110.8L157.1 104.8L158.8 103.8L159.1 110L166.4 109.3L168 104.3L170.1 105L169.5 101.4L174.3 100L167.8 98.8L167.9 94.7L171.2 91.5L168.5 90.5L164.9 95.4L165.7 99.9L163.2 106.5L160.8 107.7L158.6 100.9L154.7 102.4L154.9 95.6L166 83.6L170.5 81.6L183.6 86.8L183.3 89.6L177.7 88.9L180.8 93.6L181 91.4L183 92.5L185.1 89.2L186.6 89.9L186.2 85.7L188.5 86.3L188.6 88.9L194.8 85.2L200 86.2L200.5 83.6L207.1 86.5L205.6 81.6L207.7 78.6L210.5 78.7L210.4 89.7L212.5 87.1L212.2 78.6L213.6 81.4L214.6 79.6L217.9 80.4L217.1 77.3L237 70.5L245.1 73.6L241.2 76.4L255.8 77.4L259.4 82L260.2 80.3L266.6 80.9L267.1 78.6L282.5 81.9L284.1 84.3L291.3 85.5L292 83.2L300 85.1Z"/><path d="M74.5 84.2L77.2 88L78.7 83.5L81.1 83.9L82.3 87.3L72.4 96.6L71.1 101.8L73.1 104.9L81.4 108.1L83.4 114.7L83.5 108.9L86.2 105.8L84.9 96.1L88.5 95.9L92 98.2L93.6 103L96.2 99.4L103.6 113.1L100 116.3L94.7 116.3L90.7 122L95.8 117.9L96.3 122.9L98.7 123.5L99.6 121.7L100.2 123.5L95.5 127.4L96.3 124.5L91.6 127.2L91.7 130.6L88.6 131.8L90 131.8L87.1 134.2L86.7 138L86.4 134.8L86.9 140.7L82.2 147.6L83 158L79.9 149.8L71.8 150.5L69.5 152.8L69.8 167.8L71.3 169.8L73.3 168.8L74.8 165L77.5 164.1L75.9 173.5L80.5 174.5L82.1 185.4L83.7 184L86 185.6L90.2 179.3L90.3 184.9L91.7 179.7L93.2 182.4L98.4 182.1L102.4 190L107.2 193L108 200.1L112.8 204.5L116.7 204.8L121.1 212.2L115.9 236.6L110.3 241.5L105.2 257.3L101.3 256.5L102.7 261.5L95.7 268.4L97.1 270.9L93.9 275.9L95 280.2L90.5 289.8L87.5 287.1L87 277.7L89.4 270.6L88.1 272L91.5 232.9L82.3 210.2L82.6 201.8L85.7 193.6L84.8 186.1L83.7 185.1L82.6 188L77.1 177.8L63.8 169.5L54.4 147L58.5 162L56.5 158.8L46.3 132.8L46.1 119.7L47.8 121.5L47.6 118.3L43.8 115.3L38.3 103.1L27.4 98.5L23.6 101.4L24.5 97.9L18 106.7L12.7 109.3L19.1 101.8L15 102.2L11.6 97.5L16 92L9.9 90.5L15.3 89.8L11 86.1L19.5 81.1L36.2 85.2L43.2 82.5L59.3 87.7L61.5 85.3L65.5 87.3L68.6 85.7L69.9 87.8L70.7 80.1L74.5 84.2Z"/><path d="M0 340L30.9 340L22 339.5L22.6 336.7L19.3 335.2L28 333.9L20.6 331.8L18 328.1L23.9 329L29.2 325.3L55 322.9L66.1 325.5L63.6 321L86.5 323.3L92.6 321.7L94 311.5L101.8 305.5L95.3 313.3L99.3 322.8L91.2 327.7L85.6 327.9L88.6 329.8L85 332L101.5 338.7L126.2 333.9L125.3 332.1L120.3 332.4L120.2 330.6L135.4 325.2L137.1 321.9L144.3 318.2L172.6 317.4L178.2 314.2L182.2 316.3L195.4 309.7L201.2 313.3L207.4 313.2L206.6 319.8L208.2 320.4L211.6 316.5L223.3 310.4L229.8 312.3L235.7 309.3L238.5 311.6L244.7 309.8L249.9 312.1L262.6 308.8L264.6 311.6L271.2 311.5L292.1 319L286.3 327.1L289.2 331.3L284.8 331.9L283.2 334.9L291.2 339.7L300 340Z"/><path d="M269.6 222.9L278 246.8L275 262.4L271.9 265.1L270.9 263.2L269.7 264.7L267.2 263.4L265.2 257.3L264 258.8L264.8 254.8L263.3 258.1L259.4 252.5L247.2 258.4L244.4 243.5L245.1 236.3L250.7 232.8L254.7 223.7L258 225L259.9 218.8L263.7 219.8L262.9 225L266.8 229.5L268.8 217.8L269.6 222.9Z"/><path d="M127.4 60.8L132.6 62.1L123.4 63L139.8 64.5L133.3 66.4L135.2 66.5L134.6 71.7L131.9 72.3L133.9 76.2L130.4 77.8L131.4 79.7L129.3 79.4L131.9 82.2L128.7 80.9L128 83L131.4 83.1L116.8 90.9L112.7 99.9L107 94L105 88L107.6 83.5L104.4 84L104.7 82L107.2 82.4L103.5 80.6L102.2 75.5L98.9 73.2L92.9 73.2L90.5 71.7L94.4 71L89 69.3L95.2 67.7L93.3 66.5L99.8 63.3L112.9 63.9L111 62.3L127.4 60.8Z"/><path d="M77.9 78.1L81.4 77.1L82.7 79.9L85.1 78.7L89.8 80.7L93.4 83.1L92.7 85.5L98.5 88.6L96.7 91.7L93.3 89.6L96.1 94.3L92.7 93.8L94.9 96.8L84.5 92.4L88.4 90.9L89.2 87.1L84.2 83.1L76.1 82.6L74.8 79.6L77.9 78.1Z"/><path d="M92.9 61.5L98.4 62.7L85.9 67.8L87.2 69.1L82.9 73L75.4 72.5L76.4 70.2L79.2 70.8L76.7 69.4L79.1 67.8L77.6 66.2L81.8 65.9L73.7 63.5L92.9 61.5Z"/><path d="M261.8 201.9L262.9 205.6L265.3 202.8L270.5 206.4L275.6 217.6L270.6 212.7L268.9 215.5L264.7 214L264.9 209L260.8 206.9L261.4 203.7L258.8 201.6L261.8 201.9Z"/><path d="M248.2 197L245.7 206.8L241.9 204.9L240.9 197.8L247.3 188.5L249.3 191L248.2 197Z"/><path d="M54.9 78.1L59.8 80.6L61.2 78.2L65.8 84L53.2 84.7L52.2 83.4L56.3 82.7L50.5 80.7L54.9 78.1Z"/><path d="M191.7 222.6L187.8 242.7L186.6 229L191 220.1L191.7 222.6Z"/><path d="M147.5 102.3L151.2 114.5L145.6 116.7L147.5 110L144.9 105.4L147.5 102.3Z"/><path d="M267.5 138.1L266.9 141.4L263.2 144.2L262.6 142.3L259.2 143.5L258.9 148.3L257.8 144.5L263.1 140.8L267.8 131L267.5 138.1Z"/><path d="M0 85.1L8.4 90L5.9 92.9L1.1 89.8L0 91.7L0 85.1Z"/><path d="M197.9 82.1L193 80.9L196.4 74.9L206.8 71.8L198.7 76.2L196.2 79.4L197.9 82.1Z"/><path d="M238.2 209.8L229.4 190.9L236.5 199.8L238.2 209.8Z"/><path d="M49.6 81L45.1 80.2L45.9 76.2L53.7 77.5L49.6 81Z"/><path d="M137.9 89.2L138.7 91.5L134.5 94.2L131 93.4L131.5 91L129.7 90.6L137.9 89.2Z"/><path d="M71.1 71.5L83.5 75.1L73 75.3L69.1 72.1L71.1 71.5Z"/><path d="M165.2 67.2L168 68.4L163.3 72.1L158.7 67.2L165.2 67.2Z"/><path d="M112.4 330.1L113.9 333.4L104.9 334.4L109.5 330.1L112.4 330.1Z"/><path d="M295.5 260.3L298.8 262.8L296 269.5L293.9 257.5L295.5 260.3Z"/><path d="M77.5 67.2L74.3 69.6L69.4 66.4L73 64.6L77.5 67.2Z"/><path d="M294.2 268.2L294.2 273.1L291.1 277.7L288.9 277L294.2 268.2Z"/><path d="M93 318.3L92.7 320.3L87.5 320.1L90.7 315.1L93 318.3Z"/><path d="M59.8 73L61.4 75L51.9 74.6L53.8 72.5L59.8 73Z"/><path d="M93.5 289.7L95.8 291.2L92.3 292.5L87.8 288.1L90.7 290.1L92.2 287.5L93.5 289.7Z"/><path d="M269.9 126.4L271.3 127.9L266.6 130.7L268.3 124.1L269.9 126.4Z"/><path d="M251.1 169.2L253.4 179.1L250.1 175L251.1 169.2Z"/><path d="M103.2 115.5L105.8 122.2L104.8 120.4L100.6 120.7L103.8 114L103.2 115.5Z"/><path d="M66.4 76.9L68.9 77.1L69.4 80.6L64.6 79.2L66.4 76.9Z"/><path d="M83.6 162.1L88.1 166.6L85.2 166.9L81.8 162.3L79.2 163.5L83.6 162.1Z"/><path d="M233.3 68.5L226 66.1L229.9 64.6L233.3 68.5Z"/><path d="M254.4 197.6L250.2 199.6L250.8 202.3L252.8 201L251.3 203.2L252.6 208.9L250.8 204.4L249.8 209.5L250 199.1L254.4 197.6Z"/><path d="M79 90.6L83.2 93.8L77.3 94.1L79 90.6Z"/><path d="M255.3 186L254.5 190.7L253 186.9L251.6 188L254.5 183.7L255.3 186Z"/>';

/**
 * Les six liaisons, de Bamako vers les destinations du site.
 *
 * Les quatre precedentes reliaient des points inventes et restaient fixes
 * pendant que la Terre tournait : elles finissaient en plein ocean. Celles-ci
 * sont posees aux coordonnees reelles, dans la meme bande que les terres
 * emergees -- 300 unites pour 360 degres de longitude, 300 pour 180 de
 * latitude, a partir de y = 50 -- et glissent avec elles.
 *
 * Bamako (12,64 N 8,00 O) vers Londres, Paris, Berlin, Moscou, Pekin et
 * Jakarta : l'Angleterre, la France, l'Allemagne, la Russie, la Chine et
 * l'Indonesie, les six destinations que le site annonce.
 *
 * `pathLength="1"` normalise la longueur : le trace s'anime alors par simple
 * `stroke-dashoffset` en CSS, sans que personne ait a mesurer le chemin.
 */
const ARCS =
  // Paris, Londres, Berlin, New York, Toronto, Moscou, Jakarta, Pekin,
  // Sydney -- de la plus proche a la plus lointaine. Le relevement grandit
  // avec le rang, pas avec la distance : proportionnel, les liaisons
  // europeennes se collaient en un faisceau illisible, leurs destinations
  // tenant dans 37 unites.
  '<path pathLength="1" d="M143.3 178.9Q123.9 145.4 152.0 118.6"/>' +
  '<path pathLength="1" d="M143.3 178.9Q111.8 143.0 149.9 114.2"/>' +
  '<path pathLength="1" d="M143.3 178.9Q107.8 133.8 161.2 112.5"/>' +
  '<path pathLength="1" d="M143.3 178.9Q152.8 112.1 88.3 132.1"/>' +
  '<path pathLength="1" d="M143.3 178.9Q158.2 101.8 83.8 127.2"/>' +
  '<path pathLength="1" d="M143.3 178.9Q92.5 106.1 181.3 107.1"/>' +
  '<path pathLength="1" d="M143.3 178.9Q219.3 109.1 239.0 210.3"/>' +
  '<path pathLength="1" d="M143.3 178.9Q154.6 63.7 247.0 133.5"/>' +
  '<path pathLength="1" d="M143.3 178.9Q266.2 121.0 276.0 256.4"/>';

/**
 * La pointe de chaque liaison. Sans elle, rien ne dit que le trait va du Mali
 * vers le monde et non l'inverse.
 *
 * Dessinee a part, et non posee en `marker` : un marqueur SVG apparait des le
 * premier pixel du trace, donc bien avant que la liaison ait rejoint sa ville.
 * Celle-ci vit avec les points des villes, qui n'arrivent qu'une fois les
 * traits bien engages.
 *
 * L'angle est la tangente de la quadratique a son arrivee, soit E moins C.
 */
const POINTES =
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(152.0 118.6) rotate(-43.7)"/>' +
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(149.9 114.2) rotate(-37.1)"/>' +
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(161.2 112.5) rotate(-21.8)"/>' +
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(88.3 132.1) rotate(162.7)"/>' +
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(83.8 127.2) rotate(161.1)"/>' +
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(181.3 107.1) rotate(0.7)"/>' +
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(239.0 210.3) rotate(78.9)"/>' +
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(247.0 133.5) rotate(37.1)"/>' +
  '<path d="M0 0L-13 5L-13 -5Z" transform="translate(276.0 256.4) rotate(85.8)"/>';

/** Méridiens et parallèles. Posés deux fois : sombres sur le fond crème tant
 *  que la sphère est vide, clairs sur l'océan une fois qu'elle est pleine. Un
 *  disque sans eux n'est pas un globe, c'est une pastille. */
const GRID =
  '<circle cx="200" cy="200" r="150"/>' +
  '<ellipse cx="200" cy="200" rx="52" ry="150"/><ellipse cx="200" cy="200" rx="104" ry="150"/>' +
  '<line x1="200" y1="50" x2="200" y2="350"/>' +
  '<ellipse cx="200" cy="200" rx="150" ry="42"/><ellipse cx="200" cy="200" rx="150" ry="88"/>' +
  '<line x1="50" y1="200" x2="350" y2="200"/>';

/** Les sept villes, dans le meme repere. Bamako porte le plus gros point :
 *  c'est le depart, et chacune des six liaisons en part. */
const CITIES =
  '<circle cx="143.3" cy="178.9" r="11"/>' +
  '<circle cx="83.8" cy="127.2" r="7"/><circle cx="88.3" cy="132.1" r="7"/>' +
  '<circle cx="149.9" cy="114.2" r="7"/><circle cx="152.0" cy="118.6" r="7"/>' +
  '<circle cx="161.2" cy="112.5" r="7"/><circle cx="181.3" cy="107.1" r="7"/>' +
  '<circle cx="247.0" cy="133.5" r="7"/><circle cx="239.0" cy="210.3" r="7"/>' +
  '<circle cx="276.0" cy="256.4" r="7"/>';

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

              <!-- Quatre copies du meme trace : il est defini une fois, hors
                   des SVG, et seulement reference ici. Ecrit quatre fois, il
                   pesait quatre fois. -->
              <g class="globe-land" clip-path="url(#globe-clip)">
                <g data-globe-land>
                  <!-- Deux translations qui s'additionnent : le script ecrit
                       celle du defilement sur le groupe au-dessus, celle-ci
                       tourne toute seule en CSS. Sur un meme element, la
                       propriete CSS ecraserait l'attribut. -->
                  <g class="globe-tourne">
                  <g class="globe-land-bas">
                    <use href="#terre-d"/>
                    <use href="#terre-d" transform="translate(300 0)"/>
                  </g>
                  <g class="globe-land-haut">
                    <use href="#terre-d"/>
                    <use href="#terre-d" transform="translate(300 0)"/>
                  </g>
                  <!-- Les liaisons glissent avec les terres : fixes, elles
                       restaient sur place pendant que les continents
                       passaient dessous, et tombaient en plein ocean. -->
                  <g class="globe-arcs" data-globe-arcs>
                    <use href="#liens-d"/>
                    <use href="#liens-d" transform="translate(300 0)"/>
                  </g>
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

/**
 * Le tracé des terres, défini une seule fois pour tout le document.
 *
 * Les autres identifiants des SVG sont suffixés par copie, parce que chaque
 * SVG a ses propres dégradés et son propre masque. Celui-ci ne l'est pas : la
 * géométrie est la même partout, et c'est tout l'intérêt.
 */
function terreDefs(): string {
  return (
    `<svg class="globe-defs" aria-hidden="true" focusable="false" width="0" height="0"><defs>` +
    `<g id="terre-d">${LAND}</g>` +
    `<g id="liens-d">` +
    `<g class="globe-lines" fill="none" stroke="var(--gold-light)">${ARCS}</g>` +
    `<g class="globe-cities" fill="var(--gold-light)">${CITIES}${POINTES}</g>` +
    `</g>` +
    `</defs></svg>`
  );
}

function globe(): string {
  // Deux éléments, et c'est nécessaire : l'extérieur place le mot sur le
  // cercle, l'intérieur le contre-tourne autour de son propre centre. Sur un
  // seul élément, la contre-rotation s'appliquait autour du centre du
  // conteneur — donc du globe — et annulait l'orbite elle-même.
  const words = WORDS.map(
    ([w, a, r]) =>
      `<span class="globe-word" style="--a:${a}deg;--r:${r}">` +
      `<span class="globe-mot">${esc(w)}</span></span>`,
  ).join('');

  return `
  ${terreDefs()}
  <div class="globe-stage" data-globe aria-hidden="true">
    <div class="globe-place">
      <div class="globe-holder" data-globe-zoom>
        ${globeSvg('', 0)}
        <div class="globe-orbit">${words}</div>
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

/** Les quatre pôles, nommés par ce que la personne veut accomplir.
 *
 *  Un visiteur ne cherche pas « nos services » : il cherche s'il est au bon
 *  endroit. L'objectif passe donc avant le nom du pôle, et chaque carte a son
 *  propre bouton — quatre portes, pas un parcours imposé.
 */
function poles(site: Site): string {
  if (site.poles.length === 0) return '';
  const cartes = site.poles
    .map(
      (p) => `
      <article class="card glass pole" data-arrive data-tilt>
        <h3>${esc(p.objectif)}</h3>
        <p class="pole-nom">${esc(p.name)}</p>
        <p>${esc(p.blurb)}</p>
        <a class="btn-ghost btn-sm" href="${p.href}">${esc(p.cta)}</a>
      </article>`,
    )
    .join('');
  return `
  <section id="poles" data-section="poles">
    <div class="wrap">
      <p class="kicker">Nos services</p>
      <h2 data-reveal>Que souhaitez-vous<br /><span class="shine">accomplir ?</span></h2>
      <p class="lead">Chaque service existe pour lui-même. Vous prenez celui qui
        répond à votre objectif, et rien d'autre.</p>
      <div class="grid grid-2 deep" data-arrive-group>${cartes}</div>
    </div>
  </section>`;
}

/**
 * Les trois chiffres, juste sous le heros.
 *
 * Pas de cartes : l'or est reserve et les boites aussi. Trois chiffres sur un
 * filet se lisent d'un coup, trois cartes dorees font une grille de plus.
 *
 * Aucun ne s'anime en comptant : les arrivees sont liees au defilement et non
 * au temps, donc un compteur qui s'arrete a mi-course afficherait un chiffre
 * faux tant que le lecteur ne bouge pas.
 */
function chiffres(site: Site): string {
  if (site.chiffres.length === 0) return '';
  const items = site.chiffres
    .map(
      (c) => `
        <div class="chiffre" data-arrive>
          <p class="chiffre-valeur">${esc(c.valeur)}</p>
          <p class="chiffre-libelle">${esc(c.libelle)}</p>
        </div>`,
    )
    .join('');
  return `
  <section id="chiffres" data-section="chiffres">
    <div class="wrap">
      <div class="chiffres" data-arrive-group>${items}</div>
    </div>
  </section>`;
}

/** Les programmes de formation. Les objectifs sont ce qui vend : on y lit ce
 *  qu'on saura faire, pas ce que le cours contient. */
function programmes(site: Site): string {
  if (site.programmes.length === 0) return '';
  const cartes = site.programmes
    .map(
      (p) => `
      <article class="card glass" id="${p.slug}" data-arrive data-tilt>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.blurb)}</p>
        <ul class="objectifs">${p.objectifs.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
      </article>`,
    )
    .join('');
  return `
  <section id="programmes" data-section="programmes">
    <div class="wrap">
      <p class="kicker">Nos programmes</p>
      <h2 data-reveal>Développez aujourd'hui<br /><span class="shine">ce qui comptera demain.</span></h2>
      <p class="lead">Quatre programmes, quatre points de départ. Le vôtre dépend
        de ce que vous savez déjà faire et de ce que vous visez.</p>
      <div class="grid grid-2 deep" data-arrive-group>${cartes}</div>
    </div>
  </section>`;
}

/** Comment la formation se déroule. C'est un argument commercial : on peut
 *  suivre sans habiter Bamako et sans y passer ses journées. */
function modalites(site: Site): string {
  if (site.modalites.length === 0) return '';
  const cartes = site.modalites
    .map(
      (m) => `
      <article class="card glass" data-arrive data-tilt>
        <h3>${esc(m.title)}</h3>
        <p>${esc(m.body)}</p>
      </article>`,
    )
    .join('');
  return `
  <section id="modalites" data-section="modalites">
    <div class="wrap">
      <p class="kicker">Comment ça se passe</p>
      <h2 data-reveal>Apprenez ensemble,<br /><span class="shine">à votre rythme.</span></h2>
      <div class="grid grid-2 deep" data-arrive-group>${cartes}</div>
    </div>
  </section>`;
}

/** Les certificats maison, et ce qu'ils ne sont pas.
 *
 *  La distinction n'est pas une précaution d'avocat : laisser croire que nous
 *  délivrons le TOEFL serait faux, et le jour où un dossier est refusé pour
 *  cela, c'est l'apprenant qui paie.
 */
function certificats(site: Site): string {
  const c = site.certificats;
  return `
  <section id="certificats" class="band" data-section="certificats">
    <div class="wrap">
      <p class="kicker">Ce que vous repartez avec</p>
      <h2 data-reveal>${esc(c.titre)}</h2>
      <p class="lead" data-arrive>${esc(c.corps)}</p>
      <p class="disclaimer" data-arrive>${esc(c.distinction)}</p>
    </div>
  </section>`;
}

/** Les préparations aux examens. Chaque carte nomme l'organisme qui délivre —
 *  jamais nous. */
/**
 * Le tableau des cinq certifications.
 *
 * Il vivait sur la page Formations, qui portait ainsi cinq blocs et 860 mots
 * pour une question — combien ça coûte. Sa place est ici : c'est lui qui dit
 * pourquoi c'est l'EF SET que le club fait passer, et sans lui « EFSET » n'est
 * qu'un sigle de plus.
 */
function tableauCertifs(site: Site): string {
  if (site.certifications.length === 0) return '';
  const lignes = site.certifications
    .map((c) => `<tr><th scope="row">${esc(c.name)}</th><td>${esc(c.note)}</td></tr>`)
    .join('');
  return `<table class="certifs">
        <caption>Les cinq certifications, et à quoi chacune sert</caption>
        <thead><tr><th scope="col">Certification</th><th scope="col">À quoi elle sert</th></tr></thead>
        <tbody>${lignes}</tbody>
      </table>`;
}

function preparations(site: Site): string {
  if (site.preparations.length === 0) return '';
  const cartes = site.preparations
    .map(
      (p) => `
      <article class="card glass" id="${p.slug}" data-arrive data-tilt>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.blurb)}</p>
        <p class="delivre">Certification délivrée par ${esc(p.delivre)}.</p>
      </article>`,
    )
    .join('');
  const etapes = site.methode
    .map(
      (m, i) => `
        <li data-joining data-arrive><span aria-hidden="true">${i + 1}</span>${esc(m)}</li>`,
    )
    .join('');
  return `
  <section id="preparations" data-section="preparations">
    <div class="wrap">
      <p class="kicker">Nos préparations</p>
      <h2 data-reveal>Vos compétences méritent<br /><span class="shine">d'être reconnues.</span></h2>
      <p class="lead">Une certification pèse sur une admission, une bourse, une
        embauche. Encore faut-il la préparer pour ce qu'elle demande vraiment.</p>
      <div class="grid grid-3 deep" data-arrive-group>${cartes}</div>
      ${tableauCertifs(site)}
      <h3 class="sous-titre" data-arrive>Notre méthode</h3>
      <ol class="joining" data-arrive-group>${etapes}</ol>
    </div>
  </section>`;
}

/** Les prestations d'accompagnement, vendues à l'unité, et l'avertissement. */
function prestations(site: Site): string {
  if (site.prestations.length === 0) return '';
  const cartes = site.prestations
    .map(
      (p) => `
      <article class="card glass" id="${p.slug}" data-arrive data-tilt>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.blurb)}</p>
      </article>`,
    )
    .join('');
  return `
  <section id="prestations" data-section="prestations">
    <div class="wrap">
      <p class="kicker">Accompagnement académique</p>
      <h2 data-reveal>Un projet d'études<br /><span class="shine">mérite un plan.</span></h2>
      <p class="lead">Trouver l'opportunité et monter le dossier est un travail :
        une prestation payante, adaptée à chaque profil.</p>
      <div class="grid grid-3 deep" data-arrive-group>${cartes}</div>
      <p class="disclaimer" data-arrive>${esc(site.avertissementBourses)}</p>
    </div>
  </section>`;
}

/** Mission, vision, valeurs, engagement. */
function identite(site: Site): string {
  const valeurs = site.valeurs
    .map(
      (v) => `
      <article class="card glass" data-arrive data-tilt>
        <h3>${esc(v.nom)}</h3>
        <p>${esc(v.corps)}</p>
      </article>`,
    )
    .join('');
  return `
  <section id="identite" data-section="identite">
    <div class="wrap">
      <p class="kicker">Qui nous sommes</p>
      <h2 data-reveal>Nous croyons au potentiel<br /><span class="shine">de ceux qui veulent aller plus loin.</span></h2>
      <p class="lead">Une entreprise de formation et d'accompagnement, pour
        les étudiants, les jeunes diplômés et les professionnels.</p>
      <h3 class="sous-titre" data-arrive>Notre mission</h3>
      <p class="lead" data-arrive>${esc(site.mission)}</p>
      <h3 class="sous-titre" data-arrive>Notre vision</h3>
      <p class="lead" data-arrive>${esc(site.vision)}</p>
      <h3 class="sous-titre" data-arrive>Nos valeurs</h3>
      <div class="grid grid-3 deep" data-arrive-group>${valeurs}</div>
      <p class="free" data-arrive>${esc(site.engagement)}</p>
    </div>
  </section>`;
}

/** Les questions qu'on se pose avant d'écrire. */
function faq(site: Site): string {
  if (site.faq.length === 0) return '';
  const items = site.faq
    .map(
      (f) => `
      <details class="question" data-arrive>
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.r)}</p>
      </details>`,
    )
    .join('');
  return `
  <section id="faq" class="band" data-section="faq">
    <div class="wrap">
      <p class="kicker">Questions fréquentes</p>
      <h2 data-reveal>Ce qu'on nous demande<br /><span class="shine">le plus souvent.</span></h2>
      <div class="faq" data-arrive-group>${items}</div>
    </div>
  </section>`;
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
  <section id="approche" class="band" data-section="steps">
    <div class="wrap">
      <p class="kicker">Notre approche</p>
      <h2 data-reveal>De l'apprentissage<br /><span class="shine">à l'action.</span></h2>
      <p class="lead">Une formation prend sa valeur quand elle permet d'obtenir
        quelque chose. C'est pourquoi nous associons apprentissage, pratique et
        accompagnement.</p>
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
      <p class="lead">${esc(site.rolesLede)}</p>
      <p class="note">Un thème, trois heures, des retours précis à la fin.</p>
      <ol class="roles" data-arrive-group>${roles}</ol>
    </div>
  </section>`;
}

/** Ce qu'on fait pendant la séance.
 *
 *  Séparé des rôles : un rôle est une place qu'on tient, une activité est ce
 *  qu'on y fait. Les rôles se suivent et sont numérotés, les activités non.
 */
/**
 * Ce que l'adhésion donne.
 *
 * C'était sur la page Formations, où ça n'avait rien à faire : on n'adhère pas
 * à une formation, on adhère au club.
 */
function cequeDonne(site: Site): string {
  if (site.benefits.length === 0) return '';
  const lignes = site.benefits
    .map((b) => `<li data-benefit data-arrive>${esc(b)}</li>`)
    .join('');
  return `<div class="gives">
        <h3>Ce que l&rsquo;adhésion vous donne</h3>
        <ul data-arrive-group>${lignes}</ul>
      </div>`;
}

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
      ${cequeDonne(site)}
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
  <section id="offres" data-section="offers">
    <div class="wrap">
      <p class="kicker">Nos formules et nos tarifs</p>
      <h2 data-reveal>Ce que ça coûte,<br /><span class="shine">dit clairement.</span></h2>
      <p class="lead">Chaque formule a son tarif et ses modalités. Vous prenez
        celle qui répond à votre objectif — rien ne vous oblige à les cumuler.</p>
      <p class="note">On commence par un test de niveau à ${esc(site.levelTest)} :
        il situe où vous en êtes, rien de plus.</p>
      <div class="grid grid-4 deep" data-arrive-group>${cards}</div>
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
      <p class="lead">Une possibilité ouverte par nos partenaires, pas une
        promesse. On vous aide à y voir clair sur le dossier.</p>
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
      <h2 data-reveal>Vous ne serez<br /><span class="shine">jamais seul.</span></h2>
      <p class="lead">On vous accueille, on vous donne la parole, et on vous dit
        ensuite ce qui a marché.</p>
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
      <p class="kicker">Parlons de votre projet</p>
      <img class="cta-logo" src="/logos/speaking-room.webp" alt="" width="818" height="341" loading="lazy" />
      <h2 data-reveal>Chaque grande ambition<br /><span class="shine">commence par une décision.</span></h2>
      <p class="lead">Une formation, une certification, une bourse, une évolution
        professionnelle : dites-nous ce que vous visez, nous vous dirons quel
        service y répond.</p>
      <p class="free">Le premier échange ne coûte rien et ne vous engage à rien.
        On regarde votre objectif, votre niveau et vos délais — et vous décidez après.</p>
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
  { slug: '', fichier: 'index.html', nav: 'Accueil', label: 'Accueil',
    titre: 'Speaking Room — formation, certification, accompagnement' },
  { slug: 'formations', fichier: 'formations.html', nav: 'Formations', label: 'Formations',
    titre: 'Nos formations — Speaking Room' },
  { slug: 'certifications', fichier: 'certifications.html', nav: 'Certifications', label: 'Certifications',
    titre: 'Préparation aux certifications — Speaking Room' },
  { slug: 'bourses', fichier: 'bourses.html', nav: 'Bourses', label: 'Bourses & Opportunités',
    titre: "Bourses et accompagnement académique — Speaking Room" },
  // Les quatre onglets sont les quatre pôles qui se vendent. Le reste, qui
  // rassure et qui oriente, vit dans le menu : on ne met pas « À propos »
  // devant quelqu'un qui cherche d'abord ce que l'on fait pour lui.
  { slug: 'a-propos', fichier: 'a-propos.html', nav: null, label: 'À propos',
    titre: 'À propos — Speaking Room' },
  { slug: 'club', fichier: 'club.html', nav: null, label: 'Speaking Club',
    titre: 'Speaking Club — Speaking Room' },
  { slug: 'contact', fichier: 'contact.html', nav: null, label: 'Contact',
    titre: 'Contact — Speaking Room' },
] as const;

export type Slug = (typeof PAGES)[number]['slug'];

/** Le corps d'une page, sans son enveloppe.
 *
 *  Les bandes du globe ne sont posées que sur l'accueil : ailleurs la page est
 *  courte, et trois actes n'y auraient pas la place de se jouer.
 */
function corps(site: Site, slug: string): string {
  switch (slug) {
    case 'formations':
      // `offers` porte les seuls tarifs que le club ait publiés. Tant que les
      // nouveaux programmes n'ont pas les leurs, c'est ici qu'un visiteur
      // trouve un prix — et un prix est ce qu'il cherche.
      return [programmes(site), offers(site), modalites(site), certificats(site), cta(site)].join('');
    case 'certifications':
      // Pas de section « certificats » ici : chaque carte de préparation nomme
      // déjà l'organisme qui délivre. C'est la distinction, écrite à l'endroit
      // exact où la confusion pourrait naître.
      return [preparations(site), cta(site)].join('');
    case 'bourses':
      return [prestations(site), destinations(site), cta(site)].join('');
    case 'a-propos':
      return [identite(site), team(site), cta(site)].join('');
    case 'club':
      return [session(site), activities(site), cta(site)].join('');
    case 'contact':
      return [address(site), faq(site), cta(site)].join('');
    default:
      return [
        hero(site),
        // La preuve avant l'offre : trois chiffres, dont le seul résultat que
        // le club publie.
        chiffres(site),
        // Sous 768 px le globe n'est plus fixé : il joue ses trois actes dans
        // trois bandes à lui, posées entre les sections.
        globeBand(1),
        // Ce qu'on vend, tout de suite : le visiteur cherche s'il est au bon
        // endroit, pas qui nous sommes.
        poles(site),
        globeBand(2),
        steps(site),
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
    //
    // Et seulement sur l'accueil. Le globe raconte les trois actes d'un
    // parcours — fil de fer, continents, bulle de dialogue. Une page de
    // service n'a pas ce récit à faire, et la sphère lui prendrait la moitié
    // droite de l'écran pour rien.
    (slug === '' ? globe() : '') +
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
