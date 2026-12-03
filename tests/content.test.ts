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

test('aucun tarif n’est renseigné', () => {
  expect(SITE.offers.every((o) => o.price === null)).toBe(true);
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
