import { beforeEach } from 'vitest';
import { SITE } from '../src/content';
import { MENU_ENTREES } from '../src/dom/menu';
import { PAGES, pageHtml } from '../src/dom/sections';
import { rendrePage, siteEntier } from './helpers/site';
import { renderSections } from '../src/dom/sections';

let root: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = '';
  root = document.createElement('div');
  document.body.appendChild(root);
});

test('les six destinations sont rendues', () => {
  rendrePage(root, 'bourses');
  expect(root.querySelectorAll('[data-destination]')).toHaveLength(6);
});

test('la section de l’équipe disparaît quand il n’y a personne à montrer', () => {
  rendrePage(root, 'a-propos');
  expect(root.querySelector('[data-section="team"]')).not.toBeNull();
  rendrePage(root, 'club', { ...SITE, team: [] });
  expect(root.querySelector('[data-section="team"]')).toBeNull();
});

test('chaque fiche porte un portrait, un nom, un rôle et une phrase', () => {
  rendrePage(root, 'a-propos');
  const fiches = [...root.querySelectorAll('[data-member]')];
  expect(fiches).toHaveLength(SITE.team.length);
  expect(
    fiches.every(
      (f) =>
        f.querySelector('img[src^="/photos/"]') !== null &&
        f.querySelector('[data-role]') !== null &&
        f.querySelector('[data-bio]') !== null,
    ),
  ).toBe(true);
});

test('le bandeau défilant a disparu de la page', () => {
  renderSections(root, SITE);
  expect(root.querySelector('.marquee')).toBeNull();
  expect(root.innerHTML).not.toMatch(/Get certified/i);
});

test("la section de l’équipe ne montre que l’équipe", () => {
  rendrePage(root, 'a-propos');
  expect(root.querySelectorAll('[data-voice]')).toHaveLength(0);
  expect(root.querySelectorAll('[data-member]')).toHaveLength(SITE.team.length);
});

test('le déroulé d’une séance est rendu par ses neuf rôles', () => {
  // Les trois temps (Warm-up, Speak, Grow) sont partis : le corps de « Speak »
  // était déjà la liste des neuf rôles en prose. Ce que seuls les deux autres
  // portaient — le thème du jour, les retours et « Best of the Week » — est
  // passé dans le chapô de la section, donc rien n'est perdu.
  rendrePage(root, 'club');
  expect(root.querySelectorAll('[data-section="session"] [data-role]')).toHaveLength(9);
});

test("le héros ne porte que deux portes : parler du projet, ou voir l'offre", () => {
  renderSections(root, SITE);
  const hero = root.querySelector('[data-section="hero"]');
  expect([...hero!.querySelectorAll('[data-door]')].map((d) => d.getAttribute('data-door'))).toEqual([
    'inscription',
    'programmes',
  ]);
  // Les quatre restent en bas de page, où le lecteur a tout lu.
  const bas = root.querySelector('[data-section="cta"]');
  expect(bas!.querySelectorAll('[data-door]')).toHaveLength(4);
});

test("venir à une séance a sa propre porte et son propre message", () => {
  renderSections(root, SITE);
  const porte = root.querySelector('[data-door="invite"]');
  expect(porte).not.toBeNull();
  expect(decodeURIComponent(porte?.getAttribute('href') ?? '')).toMatch(/Speaking Club/i);
});

test("aucune porte ne vise une ancre absente de sa page", () => {
  // « Passer au local » visait #adresse, qui ne vit plus que sur la page
  // Contact : la porte était morte sur les six autres pages.
  for (const p of ['', 'formations', 'certifications', 'bourses', 'a-propos', 'club', 'contact']) {
    rendrePage(root, p);
    for (const a of root.querySelectorAll('[data-door][href^="#"]')) {
      const id = a.getAttribute('href')!.slice(1);
      expect(root.querySelector(`#${id}`), `${p} : #${id} n'existe pas`).not.toBeNull();
    }
  }
});

test('les formules et leurs tarifs sont sur la page des formations', () => {
  rendrePage(root, 'formations');
  expect(root.querySelectorAll('[data-track]')).toHaveLength(SITE.tracks.length);
});

test("ce que l’adhésion donne est sur la page du club", () => {
  // On n'adhère pas à une formation : on adhère au club.
  rendrePage(root, 'club');
  expect(root.querySelectorAll('[data-benefit]')).toHaveLength(SITE.benefits.length);
  rendrePage(root, 'formations');
  expect(root.querySelectorAll('[data-benefit]')).toHaveLength(0);
});

test('le tableau des certifications est sur la page des certifications', () => {
  // Il dit pourquoi c'est l'EF SET que le club fait passer : sa place est là
  // où l'on choisit sa préparation, pas sur la page des tarifs.
  rendrePage(root, 'certifications');
  expect(root.querySelectorAll('.certifs tbody tr')).toHaveLength(
    SITE.certifications.length,
  );
  rendrePage(root, 'formations');
  expect(root.querySelector('.certifs')).toBeNull();
});

test("les trois temps de l’inscription sont affichés", () => {
  renderSections(root, SITE);
  expect(root.querySelectorAll('[data-joining]')).toHaveLength(SITE.joining.length);
});

test('aucune photo de groupe ne subsiste dans la page', () => {
  renderSections(root, SITE);
  const srcs = [...root.querySelectorAll('img')].map((i) => i.getAttribute('src') ?? '');
  expect(srcs.filter((s) => /local\.webp|distinction\.webp/.test(s))).toEqual([]);
});

test('« Nous écrire » et « Je m’inscris » ne portent pas le même message', () => {
  renderSections(root, SITE);
  const inscription = root.querySelector('[data-door="inscription"]')?.getAttribute('href') ?? '';
  const ecrire = root.querySelector('[data-door="contact"]')?.getAttribute('href') ?? '';
  expect(inscription).not.toBe(ecrire);
  expect(decodeURIComponent(ecrire)).not.toMatch(/inscrire/);
});

test("l'e-mail et le TikTok du club sont atteignables depuis la page", () => {
  rendrePage(root, 'contact');
  expect(root.querySelector('a[href^="mailto:"]')).not.toBeNull();
  expect(root.querySelector('a[href*="tiktok.com"]')).not.toBeNull();
});

test('aucun lien WhatsApp mort quand le numéro est vide', () => {
  rendrePage(root, 'contact', { ...SITE, contact: { ...SITE.contact, whatsappE164: '' } });
  expect(root.querySelector('a[href^="https://wa.me"]')).toBeNull();
  expect(root.querySelectorAll('a[href=""], a:not([href])')).toHaveLength(0);
});

test('la section adresse disparaît tant que l’adresse est vide', () => {
  rendrePage(root, 'contact', { ...SITE, contact: { ...SITE.contact, address: '' } });
  expect(root.querySelector('[data-section="address"]')).toBeNull();
});

test('les tarifs du club sont affichés sur leur carte', () => {
  rendrePage(root, 'formations');
  const prix = [...root.querySelectorAll('[data-section="offers"] .price')].map(
    (e) => e.textContent,
  );

  expect(prix).toContain('25 000 F CFA / mois');
  expect(prix).toContain('35 000 F CFA');
});

test('une offre sans tarif publié n’affiche pas de prix vide', () => {
  rendrePage(root, 'formations', { ...SITE, offers: SITE.offers.map((o) => ({ ...o, price: null })) });

  expect(root.querySelectorAll('[data-section="offers"] .price')).toHaveLength(0);
});

test('le tarif du test de niveau est annoncé avant les offres', () => {
  rendrePage(root, 'formations');
  const section = root.querySelector('[data-section="offers"]') as HTMLElement;

  expect(section.textContent).toContain('2 000 F CFA');
});

test('les portes disponibles sont atteignables au clavier', () => {
  renderSections(root, {
    ...SITE,
    contact: { ...SITE.contact, whatsappE164: '22300000000' },
  });
  const doors = [...root.querySelectorAll('[data-door]')] as HTMLElement[];
  expect(doors.length).toBeGreaterThan(0);
  expect(doors.every((d) => d.tagName === 'A' && d.tabIndex >= 0)).toBe(true);
});

test('la page offre un repère principal où le lien d’évitement peut atterrir', () => {
  const html = siteEntier();

  expect(html).toContain('<main id="contenu" tabindex="-1">');
  expect(html).toContain('</main>');
});

test('le nom du club n’est pas annoncé deux fois dans le pied de page', () => {
  const root = document.createElement('div');
  renderSections(root, SITE);
  const footer = root.querySelector('footer') as HTMLElement;

  const announced = [...footer.querySelectorAll('img')].map((i) => i.getAttribute('alt'));
  expect(announced.filter((a) => a === 'Speaking Room')).toHaveLength(0);
});

test('les numéros d’étape sont décoratifs, pas du contenu lu', () => {
  const root = document.createElement('div');
  renderSections(root, SITE);

  for (const num of root.querySelectorAll('.num')) {
    expect(num.getAttribute('aria-hidden')).toBe('true');
  }
  expect(root.querySelectorAll('.num').length).toBeGreaterThan(0);
});

test('le numéro du club ouvre bien les portes du site', () => {
  renderSections(root, SITE);

  expect(root.querySelectorAll('a[href^="https://wa.me/22394199360"]').length).toBeGreaterThan(0);
});

test('le local et ses horaires sont affichés', () => {
  rendrePage(root, 'contact');
  const section = root.querySelector('[data-section="address"]') as HTMLElement;

  expect(section).not.toBeNull();
  expect(section.textContent).toContain('ACI 2000');
  expect(section.textContent).toContain('dimanche');
});

test('le globe est rendu hors du héros, pour traverser toute la page', () => {
  const html = siteEntier();
  const avantMain = html.slice(0, html.indexOf('<main'));

  expect(avantMain).toContain('data-globe');
});

test('la pile de verre et l’arc ont cédé la place au globe', () => {
  renderSections(root, SITE);

  expect(root.querySelector('.stack')).toBeNull();
  expect(root.querySelector('.arc')).toBeNull();
  expect(root.querySelector('[data-globe]')).not.toBeNull();
});

test('le globe est décoratif : il n’est pas lu à voix haute', () => {
  renderSections(root, SITE);
  const globe = root.querySelector('[data-globe]') as HTMLElement;

  expect(globe.getAttribute('aria-hidden')).toBe('true');
});

test('les arcs se tracent par longueur normalisée, sans mesurer le DOM', () => {
  renderSections(root, SITE);
  // Les liaisons sont définies une fois, dans les `defs`, et seulement
  // référencées par les quatre scènes : le tracé n'est plus sous
  // `[data-globe-arcs]`, qui ne porte plus que deux `<use>`.
  // Les liaisons seules : les pointes vivent avec les villes et ne se
  // tracent pas, elles apparaissent d'un bloc.
  const arcs = [...root.querySelectorAll('#liens-d .globe-lines path')];

  expect(arcs.length).toBeGreaterThan(0);
  expect(arcs.every((a) => a.getAttribute('pathLength') === '1')).toBe(true);
  expect(
    [...root.querySelectorAll('[data-globe-arcs]')].every(
      (g) => g.querySelectorAll('use').length === 4,
    ),
    'chaque scène pose ses copies bout à bout',
  ).toBe(true);
});

test("aucun élément à révéler n'est laissé hors de son groupe", () => {
  renderSections(root, SITE);
  // `html.motion-on [data-arrive] { opacity: 0 }`, et seul le parcours des
  // `[data-arrive-group]` les ramène à 1. Un `data-arrive` posé hors groupe
  // n'est donc pas une animation ratée : c'est un bloc invisible à jamais.
  const orphelins = [...root.querySelectorAll('[data-arrive]')]
    .filter((e) => !e.closest('[data-arrive-group]'))
    .map((e) => e.className || e.tagName);
  expect(orphelins).toEqual([]);
});


/**
 * Les sept éléments d'identité du site officiel entrent dans la page.
 *
 * Sans une section de plus : huit sections avant, huit après. Une page qui
 * double de longueur ne se lit pas, et le propriétaire a demandé « les
 * essentiels », pas tout.
 */

const html = siteEntier();

test('chaque page tient en peu de sections', () => {
  // Une page qui enchaîne six sections redevient la vitrine d'un seul
  // défilement qu'on vient de quitter. Chacune répond à UNE question.
  for (const p of PAGES) {
    const n = [...pageHtml(SITE, p.slug).matchAll(/data-section="/g)].length;
    expect(n, p.fichier).toBeLessThanOrEqual(5);
    expect(n, p.fichier).toBeGreaterThan(0);
  }
});

test('aucun contenu ne se répète d’une page à l’autre', () => {
  // Deux pages qui portent la même section, c'est un lecteur qui ne sait plus
  // où il est. L'appel à l'action est la seule chose qu'on redit partout.
  const vues = new Map<string, string>();
  for (const p of PAGES) {
    for (const [, nom] of pageHtml(SITE, p.slug).matchAll(/data-section="([a-z]+)"/g)) {
      if (nom === 'cta') continue;
      const ailleurs = vues.get(nom);
      expect(ailleurs, `${nom} est sur ${p.fichier} et sur ${ailleurs}`).toBeUndefined();
      vues.set(nom, p.fichier);
    }
  }
});

test('la signature de la marque est à l’accueil, sous le logo', () => {
  // « Learn. Qualify. Grow. Go Beyond. » couvre les quatre pôles ; l'ancienne
  // devise ne parlait que d'apprendre.
  expect(html).toMatch(/hero-logo[\s\S]{0,400}?Learn\. Qualify\. Grow\. Go Beyond\./);
});

test('les neuf rôles sont numérotés : c’est une séquence', () => {
  // Une liste numérotée dit « ceci se suit » ; les rôles d'une séance se
  // suivent vraiment, du Warm-up au Timer. Les activités, non.
  // `[^>]*` : la liste porte aussi `data-arrive-group`, et ce que ce test garde
  // est `<ol>` contre `<ul>`, pas l'ordre des attributs.
  const bloc = /<ol class="roles"[^>]*>[\s\S]*?<\/ol>/.exec(html)![0];
  expect([...bloc.matchAll(/<li/g)]).toHaveLength(9);
  expect(bloc).toContain('Moderator');
});

test('les six activités ne sont pas numérotées : ce n’en est pas une', () => {
  const bloc = /<ul class="activities"[^>]*>[\s\S]*?<\/ul>/.exec(html)![0];
  expect([...bloc.matchAll(/<li/g)]).toHaveLength(6);
  expect(html).not.toMatch(/<ol class="activities"/);
});

test('les quatre promesses ouvrent la section des formations', () => {
  // Ce que tu sauras faire vient avant ce que ça coûte.
  const s = /<section[^>]*data-section="offers"[\s\S]*?<\/section>/.exec(html)![0];
  expect(s.indexOf('class="promises"')).toBeLessThan(s.indexOf('class="card'));
});

test('le tableau des certifications dit pourquoi l’EF SET', () => {
  const bloc = /<table class="certifs"[^>]*>[\s\S]*?<\/table>/.exec(html)![0];
  expect([...bloc.matchAll(/<tr/g)]).toHaveLength(6);
  expect(bloc).toContain('EF SET');
});

test("l'avertissement ferme la section des bourses", () => {
  const s = /<section[^>]*data-section="destinations"[\s\S]*?<\/section>/.exec(html)![0];
  expect(s).toContain('ne peut garantir aucun résultat');
});

test('aucun sur-titre ne porte de tiret', () => {
  // Les mentions anglaises sont parties avec leur tiret : « UN DIMANCHE AU
  // CLUB — A SUNDAY AT THE CLUB » faisait de chaque sur-titre une ligne à deux
  // temps, là où il n'a qu'un mot à dire.
  const kickers = [...html.matchAll(/class="kicker">([^<]*)</g)].map((m) => m[1]);
  expect(kickers.length).toBeGreaterThan(4);
  for (const k of kickers) expect(k, k).not.toMatch(/—/);
});

test('les ancres du menu visent des sections qui existent', () => {
  for (const e of MENU_ENTREES) {
    const ancre = e.href.split('#')[1];
    if (!ancre) continue;
    const slug = e.href.startsWith('/#') ? '' : e.href.slice(1).split('.')[0];
    expect(pageHtml(SITE, slug), e.label).toContain(`id="${ancre}"`);
  }
});

test('les chiffres sont sur l’accueil, et nulle part ailleurs', () => {
  const accueil = pageHtml(SITE, '');
  expect(accueil).toContain('406');
  for (const p of PAGES.filter((p) => p.slug !== '')) {
    expect(pageHtml(SITE, p.slug), p.fichier).not.toContain('406');
  }
});

test('un chiffre n’est pas une carte', () => {
  // L'or est réservé et les boîtes aussi : trois chiffres sur un filet se
  // lisent d'un coup, trois cartes dorées font une grille de plus.
  const bloc = pageHtml(SITE, '').match(
    /<div class="chiffres"[\s\S]*?<\/div>\s*<\/div>/,
  )?.[0];
  expect(bloc, 'le bloc doit exister').toBeTruthy();
  expect(bloc).not.toMatch(/class="[^"]*\bcard\b/);
  expect((bloc!.match(/class="chiffre"/g) ?? []).length).toBe(3);
});

test('les chiffres ferment la section « Notre approche »', () => {
  // La preuve se lit apres la promesse, pas avant : la section dit ce que
  // nous faisons, les chiffres disent ce que cela a donne. Separes, ils
  // n'etaient qu'une ligne de plus sous le heros.
  const accueil = pageHtml(SITE, '');
  const approche = accueil.match(/<section[^>]*data-section="steps"[\s\S]*?<\/section>/)?.[0];
  expect(approche, 'la section doit exister').toBeTruthy();
  expect(approche, 'les chiffres sont dedans').toContain('class="chiffres"');
  expect(
    approche!.indexOf('class="chiffres"'),
    'et apres les trois cartes',
  ).toBeGreaterThan(approche!.indexOf('grid-3'));
  // Et plus rien entre le heros et les poles.
  expect(accueil).not.toMatch(/data-section="chiffres"/);
});
