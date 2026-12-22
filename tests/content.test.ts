import { SITE, whatsappUrl } from '../src/content';

test('six destinations, dans l’ordre de la spec', () => {
  expect(SITE.destinations.map((d) => d.name)).toEqual([
    'Chine',
    'Indonésie',
    'Russie',
    'France',
    'Angleterre',
    'Allemagne',
  ]);
});

test('l’offre couvre les trois formations et les deux certifications', () => {
  expect(SITE.offers.map((o) => o.name)).toEqual([
    'Cours en ligne, en tête-à-tête',
    'Speaking Room Formation',
    "Baly's Group",
    'TOEFL',
    'EFSET',
  ]);
});

test('les tarifs publics du club sont renseignés', () => {
  const prix = Object.fromEntries(SITE.offers.map((o) => [o.slug, o.price]));

  expect(prix['speaking-room']).toBe('25 000 F CFA / mois');
  expect(prix['efset']).toBe('35 000 F CFA');
});

test('une offre dont le club ne publie pas le tarif n’en invente pas', () => {
  const prix = Object.fromEntries(SITE.offers.map((o) => [o.slug, o.price]));

  expect(prix['balys-group']).toBeNull();
  expect(prix['toefl']).toBeNull();
});

test('le test de niveau est chiffré à part : ce n’est pas une offre', () => {
  expect(SITE.levelTest).toBe('2 000 F CFA');
});

test('whatsappUrl rend null tant que le numéro est vide', () => {
  expect(whatsappUrl({ ...SITE.contact, whatsappE164: '' })).toBeNull();
});

test('whatsappUrl encode le message pré-rempli', () => {
  const url = whatsappUrl({
    ...SITE.contact,
    whatsappE164: '22300000000',
    whatsappMessage: 'Bonjour Speaking Room',
  });
  expect(url).toBe('https://wa.me/22300000000?text=Bonjour%20Speaking%20Room');
});

test('le numéro est nettoyé : wa.me ne veut que des chiffres', () => {
  const url = whatsappUrl({ ...SITE.contact, whatsappE164: '+223 70 12 34 56' });

  expect(url).toContain('wa.me/22370123456?');
  expect(url).not.toMatch(/[ +]/);
});

test('un numéro sans le moindre chiffre ne fabrique pas de lien', () => {
  expect(whatsappUrl({ ...SITE.contact, whatsappE164: '  ' })).toBeNull();
});

test('le numéro du club est renseigné : toutes les portes du site en dépendent', () => {
  const url = whatsappUrl(SITE.contact);

  expect(url).not.toBeNull();
  expect(url).toContain('wa.me/22394199360?');
});

test('l’adresse et les horaires du local sont renseignés', () => {
  expect(SITE.contact.address).toContain('ACI 2000');
  expect(SITE.contact.hours).toContain('dimanche');
});

test("l'équipe publiée est celle que le club annonce, avec les rôles qu'il donne", () => {
  expect(SITE.team.map((m) => m.name)).toEqual([
    'Mr Kouyaté',
    'Moussa Koita',
    'Mariam Sacko',
    'Mr Dramé',
  ]);
  expect(SITE.team.every((m) => m.role !== '' && m.bio !== '')).toBe(true);
  expect(SITE.team.every((m) => /^\/photos\/[a-z-]+\.webp$/.test(m.photo))).toBe(true);
  expect(SITE.team.every((m) => m.width > 0 && m.height > 0)).toBe(true);
});

test('une seule citation, celle du président : le club ne publie que la sienne', () => {
  expect(SITE.team.filter((m) => m.words !== '').map((m) => m.name)).toEqual(['Moussa Koita']);
});

test('le déroulé d’une séance est celui que le club publie', () => {
  // Les neuf rôles ont remplacé les trois temps : le corps de « Speak » était
  // déjà leur liste en prose. Aucune donnée ne doit rester sans lecteur — un
  // jeu de données que rien n'affiche et qu'un test garde vert est un piège
  // pour qui reprendra le code.
  expect(SITE.roles.every((r) => r.length > 0)).toBe(true);
  expect(SITE).not.toHaveProperty('session');
});

test("ce que l'adhésion donne est repris du club, point par point", () => {
  expect(SITE.benefits).toHaveLength(6);
  // « feedback » est devenu « retour » : le site est en français, et le mot
  // français dit exactement la même chose.
  expect(SITE.benefits.some((b) => /retour/i.test(b))).toBe(true);
  expect(SITE.benefits.some((b) => /bourses/i.test(b))).toBe(true);
});

test('les formules du club sont listées, EF SET compris', () => {
  expect(SITE.tracks.length).toBeGreaterThanOrEqual(6);
  expect(SITE.tracks.some((t) => /EF ?SET/i.test(t))).toBe(true);
});

test("venir à une séance annonce une venue, pas une inscription", () => {
  expect(SITE.contact.whatsappGuest).toMatch(/Speaking Club/i);
  expect(SITE.contact.whatsappGuest).not.toMatch(/inscrire/);
});

test("l'inscription se dit en deux temps, sans tarif", () => {
  // Le tarif du test de niveau se lit sur la page du club, dans la note qui
  // annonce l'adhesion. Repete ici, le prix etait la derniere chose qu'on
  // lisait avant d'ecrire.
  expect(SITE.joining).toHaveLength(2);
  expect(SITE.joining.some((s) => /2 000|test de niveau/i.test(s))).toBe(false);
});

test('chaque porte ouvre WhatsApp sur son propre sujet', () => {
  // Trois portes, trois messages. Partagés, « Poser une question » faisait
  // dire au visiteur qu'il s'inscrivait.
  const { whatsappMessage, whatsappAsk, whatsappGuest } = SITE.contact;
  expect(new Set([whatsappMessage, whatsappAsk, whatsappGuest]).size).toBe(3);
  expect(whatsappMessage).toMatch(/projet/i);
  expect(whatsappAsk).toMatch(/question/i);
});

test("l'e-mail et le TikTok du club sont renseignés", () => {
  expect(SITE.contact.email).toContain('@');
  expect(SITE.contact.tiktok).toContain('tiktok.com/@');
});

/**
 * Ce que le site officiel publie et que la vitrine taisait.
 *
 * Sept éléments d'identité : la devise, les neuf rôles du dimanche, les six
 * activités, les quatre promesses de préparation, l'avertissement, les cinq
 * certifications. Les titres bilingues vivent dans les sur-titres (tâche 7).
 *
 * Le relevé était incomplet jusqu'au 18 décembre : la vitrine promettait plus
 * que le site officiel, qui dit en toutes lettres ne garantir aucun résultat.
 */

test('la devise du club est celle de son site', () => {
  expect(SITE.motto).toBe('Learn Today, Lead Tomorrow');
});

test('les neuf rôles du dimanche, en anglais, dans l’ordre publié', () => {
  expect(SITE.roles).toEqual([
    'Moderator', 'Warm-up', 'Discussion', 'Debate', 'Interpreting',
    'Grammar', 'Speech', 'Game', 'Timer',
  ]);
});

test('la phrase qui donne son sens à la liste est celle du club', () => {
  // Neuf mots anglais sans elle ne sont qu'une liste. « Chaque membre reçoit un
  // rôle » est ce qui fait que c'est un club et non un cours.
  expect(SITE.rolesLede).toContain('reçoit un rôle');
});

test('les six activités et les quatre promesses', () => {
  expect(SITE.activities).toHaveLength(6);
  expect(SITE.promises).toHaveLength(4);
  expect(SITE.promises[0]).toMatch(/60 secondes/);
});

test("l'avertissement est celui du club, mot pour mot", () => {
  expect(SITE.disclaimer).toContain('ne peut garantir aucun résultat');
});

test('les cinq certifications, EF SET en tête', () => {
  expect(SITE.certifications.map((c) => c.name)).toEqual([
    'EF SET', 'IELTS', 'TOEFL', 'Cambridge English', 'TOEIC',
  ]);
  for (const c of SITE.certifications) expect(c.note.length).toBeGreaterThan(20);
});

test('rien ne promet plus que le site officiel', () => {
  // Les valeurs seulement, jamais les noms de champs : `promises` est un nom
  // de champ, et aucun visiteur ne le lit. Et l'avertissement est retiré avant
  // la recherche — il emploie « garantir », mais au négatif, c'est le contraire
  // d'une promesse, et le chercher dedans ferait échouer le test sur le texte
  // même qui protège le club.
  const textes: string[] = [];
  const parcourir = (v: unknown): void => {
    if (typeof v === 'string') textes.push(v);
    else if (Array.isArray(v)) v.forEach(parcourir);
    else if (v && typeof v === 'object') Object.values(v).forEach(parcourir);
  };
  parcourir(SITE);
  const tout = textes.join(' ').toLowerCase().replace(SITE.disclaimer.toLowerCase(), '');
  for (const mot of ['garanti', 'garantie', 'assuré', 'promis']) {
    expect(tout).not.toContain(mot);
  }
});

test("le cours en ligne par Zoom est dans l'offre", () => {
  // Le club se tient le dimanche, à Bamako. Le cours en tête-à-tête par Zoom
  // lève les deux conditions — c'est la seule offre qui s'adresse à quelqu'un
  // qui n'habite pas la ville ou qui travaille ce jour-là.
  const enLigne = SITE.offers.find((o) => o.slug === 'en-ligne');
  expect(enLigne, "l'offre en ligne doit exister").toBeDefined();
  expect(enLigne!.blurb).toMatch(/Zoom/);
});

test('les chiffres de l’accueil sont ceux du site, pas des arrondis', () => {
  // 406 personnes formées : le seul chiffre de résultat que le club publie.
  // Les deux autres se comptent dans le contenu lui-même, donc ils ne peuvent
  // pas vieillir sans que ce test le dise.
  const c = SITE.chiffres;
  expect(c, 'trois chiffres, pas une grille').toHaveLength(3);
  expect(c[0].valeur).toBe('406');
  const destinations = c.find((x) => /destination/i.test(x.libelle))!;
  expect(Number(destinations.valeur)).toBe(SITE.destinations.length);
  const certifs = c.find((x) => /certification/i.test(x.libelle))!;
  expect(Number(certifs.valeur)).toBe(SITE.preparations.length);
});
