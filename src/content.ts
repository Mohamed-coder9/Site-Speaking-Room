export type Offer = {
  kind: 'formation' | 'certification';
  slug: string;
  name: string;
  blurb: string;
  /** Le tarif public, tel que le club l'annonce. `null` quand le club n'en
   *  publie pas : on n'en invente pas, et la carte n'affiche alors rien. */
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
  /** Le test de niveau précède l'adhésion : c'est un passage, pas une offre. */
  levelTest: string;
  offers: Offer[];
  destinations: Destination[];
  steps: Step[];
  testimonials: Testimonial[];
  contact: Contact;
};

export const SITE: Site = {
  levelTest: '2 000 F CFA',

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
      blurb: "Le programme du club : de grand débutant à l'aise à l'oral. Paiement à chaque fin de mois.",
      price: '25 000 F CFA / mois',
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
      blurb: "Ton niveau d'anglais, certifié et vérifiable, sur l'échelle européenne A1–C2.",
      price: '35 000 F CFA',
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

  // Relevés sur le site officiel du club (thespeakingroom.site, page Membres).
  // Moussa Koita parle en son nom ; les deux autres lignes sont les citations
  // des distinctions remises par le club — d'où le mot « distingué » dans
  // leur rôle, pour ne pas faire dire à quelqu'un ce qu'il n'a pas dit.
  testimonials: [
    {
      name: 'Moussa Koita',
      role: 'Président du club · modérateur des séances',
      quote: "You don't just speak English, you open doors to the world.",
    },
    {
      name: 'Lassina Koné',
      role: 'Distingué « Best of the Week »',
      quote:
        "The Best of our Club — pour son travail, sa discipline et sa participation active, un exemple pour tous.",
    },
    {
      name: 'Mohamed Dramé',
      role: 'Distingué « Best Speaker »',
      quote: 'You spoke. You inspired. You were the best!',
    },
  ],

  contact: {
    whatsappE164: '+223 94 19 93 60',
    whatsappMessage: "Bonjour The Speaking Room ! Je voudrais m'inscrire au club.",
    address: 'EUTG, ACI 2000 — non loin de Bougie Ba, Bamako',
    hours: 'Chaque dimanche, de 14 h à 17 h',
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
