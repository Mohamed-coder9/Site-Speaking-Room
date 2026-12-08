export type Offer = {
  kind: 'formation' | 'certification';
  slug: string;
  name: string;
  blurb: string;
  /** Emplacement réservé : les tarifs ne sont pas affichés (spec §3). */
  price: string | null;
};

export type Destination = { slug: string; name: string; label: string };

export type Step = { slug: string; title: string; body: string };

export type Testimonial = { name: string; role: string; quote: string };

export type Contact = {
  whatsappE164: string;
  whatsappMessage: string;
  address: string;
  hours: string;
};

export type Site = {
  offers: Offer[];
  destinations: Destination[];
  steps: Step[];
  testimonials: Testimonial[];
  contact: Contact;
};

export const SITE: Site = {
  steps: [
    {
      slug: 'parler',
      title: 'On parle',
      body: "Des séances de conversation en petit groupe. On te laisse parler dès le premier jour, et on corrige en douceur — jamais devant tout le monde.",
    },
    {
      slug: 'certifier',
      title: 'On se certifie',
      body: "Une préparation encadrée au TOEFL et à l'EFSET, avec un vrai entraînement à l'oral.",
    },
    {
      slug: 'partir',
      title: 'On part',
      body: "Un accompagnement sur le dossier de bourse et sur le choix du pays.",
    },
  ],

  offers: [
    {
      kind: 'formation',
      slug: 'speaking-room',
      name: 'Speaking Room Formation',
      blurb: "Le programme du club : de grand débutant à l'aise à l'oral.",
      price: null,
    },
    {
      kind: 'formation',
      slug: 'balys-group',
      name: "Baly's Group",
      blurb: 'Programme de notre partenaire, en complément du club.',
      price: null,
    },
    {
      kind: 'certification',
      slug: 'toefl',
      name: 'TOEFL',
      blurb: "La référence pour candidater à l'étranger.",
      price: null,
    },
    {
      kind: 'certification',
      slug: 'efset',
      name: 'EFSET',
      blurb: "Ton niveau d'anglais, certifié et vérifiable.",
      price: null,
    },
  ],

  destinations: [
    { slug: 'chine', name: 'Chine', label: "Bourse d'études" },
    { slug: 'indonesie', name: 'Indonésie', label: "Bourse d'études" },
    { slug: 'russie', name: 'Russie', label: "Bourse d'études" },
    { slug: 'france', name: 'France', label: "Bourse d'études" },
    { slug: 'angleterre', name: 'Angleterre', label: "Bourse d'études" },
    { slug: 'allemagne', name: 'Allemagne', label: "Bourse d'études" },
  ],

  // Vide tant que le client ne les a pas fournis : les sections concernées
  // ne sont alors pas rendues du tout (spec §10).
  testimonials: [],

  contact: {
    whatsappE164: '',
    whatsappMessage: "Bonjour Speaking Room, je voudrais m'inscrire.",
    address: '',
    hours: '',
  },
};

export function whatsappUrl(c: Contact): string | null {
  // wa.me n'accepte que des chiffres. Le numéro sera saisi à la main par
  // quelqu'un qui ne lit pas ce fichier : on nettoie ici plutôt que d'espérer
  // la bonne forme, parce que ce champ nourrit toutes les portes du site.
  const digits = c.whatsappE164.replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(c.whatsappMessage)}`;
}
