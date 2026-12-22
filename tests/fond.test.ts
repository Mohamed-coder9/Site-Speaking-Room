import { readFileSync } from 'node:fs';

import { SITE } from '../src/content';
import { PAGES, pageHtml } from '../src/dom/sections';
import { CSS, bloc, regles } from './helpers/css';
import { siteEntier } from './helpers/site';

test('aucun décor ne bouge derrière le contenu', () => {
  // Le fond de la page ne s'anime plus : ni fluide calculé, ni halos flous
  // qui dérivent au défilement. Ce qui bouge dans la page, c'est ce que le
  // lecteur regarde, pas ce qui est derrière.
  const html = siteEntier();
  for (const marque of ['class="sky"', 'orb-a', 'orb-b', 'orb-c', 'floor-box']) {
    expect(html, `${marque} ne doit plus être posé`).not.toContain(marque);
  }
  expect(html, 'aucun canevas de fond').not.toContain('canvas');
});

test('la feuille ne garde pas le style d’un décor absent', () => {
  // Une règle orpheline attend qu'on la remette par distraction.
  for (const regle of ['.sky', '.orb', '.orb-a', '.floor-box', '.floor', '.fluide']) {
    expect(CSS, `${regle} doit avoir disparu`).not.toMatch(
      new RegExp(`^\\${regle}\\s*[,{]`, 'm'),
    );
  }
  for (const t of ['--orb-a', '--orb-b', '--orb-c', '--grid-a', '--grid-b']) {
    expect(CSS, `le jeton ${t} doit avoir disparu`).not.toContain(t);
  }
});

test('le héros garde son globe et ses mots', () => {
  // Ce qui part, c'est le décor. Pas ce que le lecteur est venu lire.
  const accueil = pageHtml(SITE, '');
  expect(accueil).toContain('hero-logo');
  expect(accueil).toContain('globe-stage');
  expect(accueil).toContain(SITE.signature);
});

test('la souris du système reste la souris du système', () => {
  // « Prenez la souris. » Un curseur dessiné remplace celui que la personne
  // connaît : il ne change pas de forme sur un champ de saisie, il traîne
  // d'une image, et il disparaît si le script tombe.
  expect(CSS, 'rien ne masque le curseur').not.toMatch(/cursor:\s*none/);
  for (const regle of ['.cursor-dot', '.cursor-halo']) {
    expect(CSS, `${regle} doit avoir disparu`).not.toContain(regle);
  }
  expect(CSS).not.toContain('has-cursor');
});

test("la colonne du globe est tenue par une règle, pas par une liste", () => {
  // La contrainte était posée composant par composant (.roles, .activities,
  // .certifs, .disclaimer). Toute section ajoutée ensuite l'oubliait — et son
  // texte passait sous la sphère. Mesuré : 124 lignes illisibles sur
  // /formations.html à 1280 px, parce que neuf sections neuves l'ignoraient.
  //
  // La règle porte donc sur le contenu d'une section, et ce qui doit
  // traverser s'en exempte en le disant.
  const generique = regles().find(
    (r) => /\.wrap\b/.test(r.sel) && /globe-clear/.test(r.corps),
  );
  expect(generique, 'une règle doit réserver la colonne sur .wrap').toBeTruthy();
  expect(generique!.sel, 'le héros héberge le globe : il garde sa largeur').toMatch(
    /:not\(/,
  );
  // Une largeur maximale ne dit rien du bord droit et ne voit que les enfants
  // directs : c'est une réserve qu'il faut, posée sur le cadre.
  expect(generique!.corps).toMatch(/padding-inline-end/);
  expect(generique!.sel, 'le pied de page passe sous le globe lui aussi').toMatch(
    /footer/,
  );
});

test('aucune grille ne réclame plus de place que le téléphone n’en a', () => {
  // Mesuré : à 320 px, les cartes de .grid-2 débordaient de 8 px, parce que
  // minmax(330px, 1fr) réclame 330 px même quand la colonne en fait 280.
  // min(330px, 100%) laisse la piste se replier.
  const fautes = regles()
    .filter((r) => /grid-template-columns/.test(r.corps))
    .flatMap((r) => [...r.corps.matchAll(/minmax\(\s*(\d+)px/g)].map((m) => `${r.sel} : ${m[1]}px`));
  expect(fautes, 'une largeur minimale fixe ne sait pas se replier').toEqual([]);
});

test('le globe ne vit que sur l’accueil', () => {
  // Il raconte les trois actes d'un parcours : fil de fer, continents, bulle.
  // Sur une page de service, ce récit n'a pas lieu — et il coûte à chaque
  // bloc de texte la moitié droite de l'écran.
  expect(pageHtml(SITE, ''), 'l’accueil le garde').toContain('globe-stage');
  for (const p of PAGES.filter((p) => p.slug !== '')) {
    expect(pageHtml(SITE, p.slug), `${p.fichier} ne doit pas le porter`).not.toContain(
      'globe-stage',
    );
    expect(pageHtml(SITE, p.slug), `${p.fichier} : pas de bande non plus`).not.toContain(
      'globe-band',
    );
  }
});

test('la colonne réservée disparaît avec le globe', () => {
  // Sans lui, la réserve n'est plus une protection : c'est un tiers d'écran
  // perdu. La règle se lie donc à sa présence, au lieu d'un drapeau par page.
  const r = regles().find((x) => /globe-clear/.test(x.corps) && /padding-inline-end/.test(x.corps));
  expect(r, 'la règle de réserve doit exister').toBeTruthy();
  expect(r!.sel, 'elle ne s’applique que là où le globe est monté').toMatch(
    /\.globe-stage\s*~/,
  );
});

test('le globe porte la vraie géographie de la Terre', () => {
  // Les continents étaient inventés : « un grand continent à l'ouest », « une
  // île-continent trapue ». Ils viennent maintenant des contours Natural Earth
  // à 1:110 000 000, projetés une fois et figés dans le code.
  const html = pageHtml(SITE, '');
  // La plus grande masse de terre du monde est d'un seul tenant de l'Atlantique
  // au Pacifique : si elle manque, c'est que la couture du planisphère l'a
  // coupée en deux et qu'un morceau a été perdu.
  const terres = html.match(/id="terre-d"[\s\S]*?<\/g>/);
  expect(terres, 'le tracé des terres doit être défini une fois').toBeTruthy();
  const chemins = terres![0].match(/<path /g) ?? [];
  expect(chemins.length, 'une Terre reconnaissable a des dizaines de côtes').toBeGreaterThan(25);
  // Posé une fois, réutilisé : quatre copies du tracé pèseraient quatre fois.
  expect((html.match(/<use href="#terre-d"/g) ?? []).length).toBeGreaterThanOrEqual(4);
  expect(html, 'aucun continent inventé ne doit subsister').not.toMatch(
    /M56 116C74 101/,
  );
});

test('une page de service ne fait pas de pavés', () => {
  // Ce qui alourdit une page n'est pas le nombre de mots — cinq programmes et
  // six tarifs en demandent — mais la prose posée autour. Mesuré avant coupe :
  // un chapô de 50 mots sur la page du club, quatre paragraphes de plus de 30
  // ailleurs. C'est cela qu'on ne lit pas.
  //
  // L'accueil n'est pas dans le compte : c'est elle qui présente tout.
  const trop: string[] = [];
  for (const p of PAGES.filter((p) => p.slug !== '')) {
    for (const m of pageHtml(SITE, p.slug).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
      // Les avertissements ne se raccourcissent pas pour le confort de
      // lecture : ils disent ce que le club ne garantit pas, et c'est leur
      // longueur qui les rend exacts.
      if (/class="disclaimer"/.test(m[0])) continue;
      const t = m[1].replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').trim();
      const n = t.split(/\s+/).length;
      if (n > 26) trop.push(`${p.fichier} : ${n} mots — ${t.slice(0, 40)}…`);
    }
  }
  expect(trop).toEqual([]);
});

test('la Terre tourne d’elle-même, sans qu’on défile', () => {
  // La rotation était tirée du seul défilement : page immobile, globe figé.
  // Une sphère arrêtée est un dessin ; une sphère qui tourne est un lieu.
  //
  // Elle est en CSS et non dans la boucle d'images : une boucle permanente
  // ferait tourner le processeur tant que la page est ouverte, pour un
  // mouvement que le compositeur produit seul.
  expect(pageHtml(SITE, ''), 'un groupe doit porter la rotation propre').toContain(
    'globe-tourne',
  );
  const r = bloc('.globe-tourne');
  expect(r, '.globe-tourne doit exister').toBeTruthy();
  expect(r).toMatch(/animation:[^;]*infinite/);
  // Deux translations qui s'additionnent : celle du défilement est écrite par
  // le script sur le groupe parent, celle-ci tourne toute seule. Sur un même
  // élément, la propriété CSS écraserait l'attribut.
  expect(pageHtml(SITE, '')).toMatch(
    /data-globe-land[^>]*>[\s\S]{0,400}?<g class="globe-tourne"/,
  );
});

test('rien ne tourne pour qui a demandé moins de mouvement', () => {
  const bloqueur = CSS.slice(CSS.indexOf('@media (prefers-reduced-motion: reduce)'));
  expect(bloqueur, 'la rotation propre doit s’arrêter').toMatch(
    /\.globe-tourne[^}]*animation:\s*none/,
  );
});

test('les mots orbitent autour de la Terre, et se lisent', () => {
  // Ils étaient posés à des écarts fixes, à moitié transparents et floutés :
  // un décor qu'on devine, pas des mots qu'on lit. Ils tournent maintenant
  // autour de la sphère, chacun à son angle et à son rayon.
  const html = pageHtml(SITE, '');
  expect(html, 'un cercle d’orbite doit porter les mots').toContain('globe-orbit');
  const mots = [...html.matchAll(/class="globe-word"[^>]*style="([^"]*)"/g)];
  expect(mots.length, 'six mots en orbite').toBe(6);
  for (const m of mots) {
    expect(m[1], 'chaque mot a son angle et son rayon').toMatch(/--a:\s*-?[\d.]+deg/);
    expect(m[1]).toMatch(/--r:/);
  }
  const w = bloc('.globe-word');
  expect(w, 'un mot ne se devine pas : il se lit').not.toMatch(/filter:\s*blur/);
});

test('un mot en orbite reste droit', () => {
  // Il tourne autour de la Terre, pas sur lui-même : sans contre-rotation il
  // passerait la moitié du tour à l'envers.
  //
  // La contre-rotation est sur un élément à part, à l'intérieur. Posée sur le
  // mot lui-même, elle s'appliquait autour du centre du conteneur — donc du
  // globe — et annulait l'orbite au lieu de la seule orientation : mesuré,
  // 5° parcourus en six secondes au lieu de 40, et des rayons qui variaient
  // de 176 à 201 là où ils devaient suivre --r.
  expect(bloc('.globe-orbit')).toMatch(/animation:[^;]*infinite/);
  expect(pageHtml(SITE, ''), 'le texte du mot a son propre élément').toMatch(
    /class="globe-word"[^>]*><span class="globe-mot"/,
  );
  expect(bloc('.globe-word'), 'le mot est seulement placé').not.toMatch(/animation:/);
  expect(bloc('.globe-mot'), 'c’est lui qui contre-tourne').toMatch(
    /animation:[^;]*infinite/,
  );
  const bloqueur = CSS.slice(CSS.indexOf('@media (prefers-reduced-motion: reduce)'));
  expect(bloqueur).toMatch(/\.globe-orbit[^}]*animation:\s*none/);
  expect(bloqueur).toMatch(/\.globe-mot[^}]*animation:\s*none/);
});

test('l’orbite des mots ne sort pas de l’écran', () => {
  // Le globe peut mordre le bord droit — une planète qui entre par la droite
  // se lit très bien. Un mot coupé, non : il n'est plus un mot.
  // Mesuré avant la borne : « Think » sortait de 133 px à 1024, de 160 à 768.
  // Le décalage et le rayon d'orbite sont deux jetons de la racine, lus par
  // la scène comme par la réserve de colonne. Déclarés plus bas, ils étaient
  // invisibles de `.globe-place` — la règle devenait invalide et le globe ne
  // bougeait plus du tout.
  expect(bloc(':root'), 'le rayon d’orbite est nommé une fois').toMatch(/--orbite-r:/);
  expect(bloc(':root'), 'le décalage est borné par la place qui reste').toMatch(
    /--globe-x:\s*min\([\s\S]*?var\(--orbite-r\)/,
  );
  const place = regles().filter((x) => /\.globe-place/.test(x.sel));
  expect(
    place.some((x) => /translate:\s*var\(--globe-x\)/.test(x.corps)),
    'et la scène le lit',
  ).toBe(true);
});

test('les liaisons partent de Bamako et tombent sur les vraies villes', () => {
  // Les quatre arcs reliaient des points inventés — 150,168 à 222,150 — et ne
  // bougeaient pas pendant que la Terre tournait : ils finissaient en plein
  // océan. Ils relient maintenant Bamako aux six destinations du site, aux
  // coordonnées réelles, dans le groupe qui tourne.
  const html = pageHtml(SITE, '');
  // La projection inverse de la bande : 300 unités pour 360° de longitude,
  // 300 pour 180° de latitude, posée à y = 50. La même que les terres.
  const lire = (x: number, y: number) => ({
    lon: (x * 6) / 5 - 180,
    lat: 90 - ((y - 50) * 3) / 5,
  });
  // Les six destinations que le site annonce, et elles seules : une
  // liaison vers une ville que le club ne propose pas promet un départ
  // qui n'existe pas.
  const attendu: Record<string, [number, number]> = {
    Bamako: [12.64, -8.0],
    Londres: [51.51, -0.13],
    Paris: [48.86, 2.35],
    Berlin: [52.52, 13.41],
    Moscou: [55.76, 37.62],
    Pékin: [39.9, 116.41],
    Jakarta: [-6.21, 106.85],
  };
  const points = [...html.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="(\d+)"\/>/g)]
    .map((m) => ({ ...lire(Number(m[1]), Number(m[2])), r: Number(m[3]) }))
    .filter((p) => Object.values(attendu).some(([a, o]) =>
      Math.abs(p.lat - a) < 0.6 && Math.abs(p.lon - o) < 0.6));
  expect(points.length, 'les sept villes sont placées').toBe(7);
  // Elles s'étendent de Londres à Jakarta : les six destinations du site,
  // sur trois continents.
  const lons = points.map((p) => p.lon);
  expect(Math.max(...lons) - Math.min(...lons), 'de Londres à Jakarta').toBeGreaterThan(
    100,
  );
  // Bamako est le départ : son point est le plus gros, et chaque arc en part.
  const depart = points.find((p) => Math.abs(p.lat - 12.64) < 0.6)!;
  expect(depart.r, 'Bamako porte le plus gros point').toBeGreaterThan(
    Math.max(...points.filter((p) => p !== depart).map((p) => p.r)),
  );
  const arcs = [...html.matchAll(/<path pathLength="1" d="M([\d.]+) ([\d.]+)Q/g)];
  expect(arcs.length, 'une par destination du site').toBe(6);
  for (const a of arcs) {
    const d = lire(Number(a[1]), Number(a[2]));
    expect(Math.abs(d.lat - 12.64), 'chaque arc part de Bamako').toBeLessThan(0.6);
    expect(Math.abs(d.lon + 8.0)).toBeLessThan(0.6);
  }
});

test('chaque liaison arrive par une pointe, dans le bon sens', () => {
  // Sans pointe, rien ne dit que le trait va du Mali vers le monde. Elle est
  // dessinée à part et non en `marker` : un marqueur apparaît dès le premier
  // pixel du trait, donc avant que la liaison ait rejoint sa ville.
  const html = pageHtml(SITE, '');
  const pointes = [...html.matchAll(
    /<path d="M0 0L-13 5L-13 -5Z" transform="translate\(([\d.]+) ([\d.]+)\) rotate\((-?[\d.]+)\)"\/>/g,
  )];
  expect(pointes.length, 'une par liaison').toBe(6);
  // Chaque pointe se pose sur la fin d'un arc, et regarde dans sa direction :
  // la tangente d'une quadratique en t = 1 vaut E − C.
  const arcs = [...html.matchAll(
    /<path pathLength="1" d="M[\d.]+ [\d.]+Q([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"\/>/g,
  )];
  expect(arcs.length).toBe(6);
  for (let i = 0; i < arcs.length; i++) {
    const [cx, cy, ex, ey] = arcs[i].slice(1).map(Number);
    expect(Number(pointes[i][1]), 'posée sur la fin de l’arc').toBeCloseTo(ex, 1);
    expect(Number(pointes[i][2])).toBeCloseTo(ey, 1);
    const attendu = (Math.atan2(ey - cy, ex - cx) * 180) / Math.PI;
    expect(Number(pointes[i][3]), 'tournée vers l’arrivée').toBeCloseTo(attendu, 0);
  }
});

test('les liaisons tournent avec la Terre', () => {
  // Fixes, elles restaient sur place pendant que les continents glissaient
  // dessous. Elles vivent donc dans le groupe qui tourne, et comme les
  // terres, en copies posées bout à bout : au bout d'une bande, la suivante
  // a pris sa place. Combien de copies, c'est geographie.test.ts qui le dit
  // — il les compte sur la course des deux translations.
  const html = pageHtml(SITE, '');
  const tourne = html.slice(html.indexOf('<g class="globe-tourne">'));
  const fin = tourne.indexOf('</g>\n                </g>');
  expect(tourne.slice(0, fin), 'les liaisons sont dans le groupe qui tourne').toContain(
    'globe-arcs',
  );
  // Une scène pour le globe fixé, trois pour les bandes du téléphone.
  const parScene = [...html.matchAll(/<g class="globe-arcs"[^>]*>([\s\S]*?)<\/g>/g)];
  expect(parScene.length, 'les quatre scènes portent les liaisons').toBe(4);
  for (const g of parScene) {
    expect(
      g[1].match(/href="#liens-d"/g)?.length,
      'autant de copies que les terres',
    ).toBe(4);
  }
});

test('les liaisons se voient à la taille où elles sont dessinées', () => {
  // À l'échelle réelle, Bamako–Londres ne fait que 65 unités sur un disque de
  // 300 : le trait de 3,2 et les points de 5 se lisaient comme une rayure.
  const l = bloc('.globe-lines');
  expect(Number(l.match(/stroke-width:\s*([\d.]+)/)![1])).toBeGreaterThanOrEqual(5);
  const villes = [...pageHtml(SITE, '').matchAll(/<circle cx="14[39]\.[39]"[^>]*r="(\d+)"/g)];
  expect(villes.length, 'Bamako est bien là').toBeGreaterThan(0);
  expect(Number(villes[0][1]), 'et son point se voit').toBeGreaterThanOrEqual(8);
});

test('les en-têtes de cache distinguent ce qui change de ce qui ne change pas', () => {
  // Les fichiers d'`assets` portent un condensé dans leur nom : un contenu
  // nouveau a un nom nouveau, donc on peut les garder un an. Les pages, elles,
  // gardent leur nom quand leur contenu change — les mettre en cache servirait
  // du vieux texte après chaque mise en ligne.
  //
  // Sans ce fichier, Cloudflare revalide tout à chaque visite : 316 Ko
  // retéléchargés en données mobiles pour une page qui n'a pas bougé.
  const h = readFileSync('public/_headers', 'utf8');
  const bloc = (chemin: string) => {
    const i = h.indexOf(chemin);
    expect(i, `règle pour ${chemin}`).toBeGreaterThan(-1);
    const suite = h.slice(i + chemin.length);
    const fin = suite.search(/\n\/[^\s]/);
    return fin === -1 ? suite : suite.slice(0, fin);
  };
  expect(bloc('/assets/*')).toMatch(/max-age=31536000/);
  expect(bloc('/assets/*')).toMatch(/immutable/);
  expect(bloc('/*.html'), 'une page ne se garde pas').toMatch(/max-age=0|no-cache/);
});
