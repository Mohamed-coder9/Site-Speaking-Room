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

test('les témoignages nomment de vraies personnes du club', () => {
  expect(SITE.testimonials.map((t) => t.name)).toEqual([
    'Moussa Koita',
    'Lassina Koné',
    'Mohamed Dramé',
  ]);
  expect(SITE.testimonials.every((t) => t.quote.length > 0 && t.role.length > 0)).toBe(true);
});
