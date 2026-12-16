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

test('l’offre couvre les deux formations et les deux certifications', () => {
  expect(SITE.offers.map((o) => o.name)).toEqual([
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
  expect(SITE.session.map((s) => s.title)).toEqual(['Warm-up', 'Speak', 'Grow']);
  expect(SITE.session.every((s) => s.body.length > 0)).toBe(true);
});

test("ce que l'adhésion donne est repris du club, point par point", () => {
  expect(SITE.benefits).toHaveLength(6);
  expect(SITE.benefits.some((b) => /feedback/i.test(b))).toBe(true);
  expect(SITE.benefits.some((b) => /bourses/i.test(b))).toBe(true);
});

test('les formules du club sont listées, EF SET compris', () => {
  expect(SITE.tracks.length).toBeGreaterThanOrEqual(6);
  expect(SITE.tracks.some((t) => /EF ?SET/i.test(t))).toBe(true);
});

test("venir en invité est gratuit, et ne dit pas qu'on s'inscrit", () => {
  expect(SITE.contact.whatsappGuest).toMatch(/invité/i);
  expect(SITE.contact.whatsappGuest).not.toMatch(/inscrire/);
});

test("les trois temps de l'inscription sont dits, test de niveau compris", () => {
  expect(SITE.joining).toHaveLength(3);
  expect(SITE.joining.some((s) => s.includes('2 000 F'))).toBe(true);
});

test("« Nous écrire » ne fait pas dire au visiteur qu'il s'inscrit", () => {
  expect(SITE.contact.whatsappMessage).toMatch(/inscrire/);
  expect(SITE.contact.whatsappAsk).not.toMatch(/inscrire/);
  expect(SITE.contact.whatsappAsk).toMatch(/informations/);
});

test("l'e-mail et le TikTok du club sont renseignés", () => {
  expect(SITE.contact.email).toContain('@');
  expect(SITE.contact.tiktok).toContain('tiktok.com/@');
});
