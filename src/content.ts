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

/** Une personne qui encadre le club : fiche complète, comme sur toute
 *  page d'équipe — un portrait, un titre, et ce qu'elle fait pour vous. */
export type Member = {
  slug: string;
  name: string;
  /** Son titre, tel que le club l'annonce. */
  role: string;
  /** Ce qu'elle fait le dimanche, en une phrase ou deux. */
  bio: string;
  /** Ses mots, les siens. Vide quand le club n'en publie aucun : une
   *  citation de distinction est celle du club, pas celle de la personne. */
  words: string;
  photo: string;
  width: number;
  height: number;
};


export type Contact = {
  whatsappE164: string;
  /** Le message de la porte « Je m'inscris ». */
  whatsappMessage: string;
  /** Celui de « Nous écrire ». Les deux portes partageaient le premier, si
   *  bien qu'une simple question faisait dire au visiteur qu'il s'inscrivait.
   *  Le texte est celui que le club emploie lui-même sur sa page Contact. */
  whatsappAsk: string;
  /** Celui de « Venir en invité ». Le club demande d'être prévenu avant. */
  whatsappGuest: string;
  email: string;
  tiktok: string;
  address: string;
  hours: string;
};

export type Site = {
  /** La devise du club, dans le titre de son site officiel. */
  motto: string;
  /** Le test de niveau précède l'adhésion : c'est un passage, pas une offre. */
  levelTest: string;
  offers: Offer[];
  destinations: Destination[];
  steps: Step[];
  team: Member[];
  /** Les trois temps d'une séance, tels que le club les nomme. */
  session: Step[];
  /** Ce que l'adhésion donne, point par point. */
  benefits: string[];
  /** Les formules que le club propose. */
  tracks: string[];
  /** Ce qui se passe entre le message et la première séance. */
  joining: string[];
  /** La phrase du club qui donne son sens à la liste des rôles. Sans elle,
   *  neuf mots anglais ne sont qu'une liste. */
  rolesLede: string;
  /** Les neuf rôles d'une séance, en anglais : c'est la langue du club, et
   *  c'est sous ces noms que les membres les reçoivent. */
  roles: string[];
  /** Ce qu'on fait pendant la séance. */
  activities: string[];
  /** Ce à quoi le club prépare, en termes de ce que tu sauras faire. */
  promises: string[];
  /** L'avertissement du club, mot pour mot. La vitrine ne promet pas plus que
   *  le site officiel. */
  disclaimer: string;
  /** Les certifications que le club situe, et pourquoi l'EF SET parmi elles. */
  certifications: { name: string; note: string }[];
  contact: Contact;
};

export const SITE: Site = {
  motto: 'Learn Today, Lead Tomorrow',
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
  // L'équipe telle que le club la publie : trois fiches sur sa page « À
  // propos », plus le président, annoncé sur sa page « Membres ». Les titres
  // sont les siens, mot pour mot. Les phrases sont une réécriture des
  // descriptions du club, raccourcies et mises à la deuxième personne.
  team: [
    {
      slug: 'mr-kouyate',
      name: 'Mr Kouyaté',
      role: 'CEO & fondateur',
      bio: "Il a ouvert la salle pour que plus personne n'ait peur de parler anglais à voix haute. Sa devise est devenue celle du club : Learn today, lead tomorrow.",
      words: '',
      photo: '/photos/mr-kouyate.webp',
      width: 420,
      height: 525,
    },
    {
      slug: 'moussa-koita',
      name: 'Moussa Koita',
      role: 'Président · modérateur des séances',
      bio: "C'est lui qui ouvre le dimanche, distribue les rôles, et vient te chercher quand tu n'oses pas lever la main.",
      words: "You don't just speak English, you open doors to the world.",
      photo: '/photos/moussa-koita.webp',
      width: 420,
      height: 525,
    },
    {
      slug: 'mariam-sacko',
      name: 'Mariam Sacko',
      role: 'Vice-présidente',
      bio: "Elle tient l'organisation des séances et veille à ce que les plus discrets passent, eux aussi, devant le groupe.",
      words: '',
      photo: '/photos/mariam-sacko.webp',
      width: 420,
      height: 525,
    },
    {
      slug: 'mr-drame',
      name: 'Mr Dramé',
      role: 'Évaluateur des séances',
      bio: 'Après chaque prise de parole, il te rend un avis précis : prononciation, structure, aisance. Pour te faire progresser, jamais pour te juger.',
      words: '',
      photo: '/photos/mr-drame.webp',
      width: 420,
      height: 525,
    },
  ],

  // Les trois temps d'une séance, repris du site du club. C'est la réponse
  // à la question que se pose quelqu'un qui n'est jamais venu : il se passe
  // quoi, exactement, un dimanche à 14 h ?
  session: [
    {
      slug: 'warm-up',
      title: 'Warm-up',
      body: "On se présente et on se met en confiance autour du thème du jour — Communication, Technologie, et ce qui vient.",
    },
    {
      slug: 'speak',
      title: 'Speak',
      body: 'Discussion, débat, discours, interprétation, grammaire et jeux : chacun a un rôle, et chacun passe.',
    },
    {
      slug: 'grow',
      title: 'Grow',
      body: "Retours bienveillants, temps chronométré, et les distinctions « Best of the Week ». On repart en sachant quoi travailler.",
    },
  ],

  // Repris de la page Adhésion du club, dans son ordre.
  benefits: [
    'Accès à toutes les séances du club',
    'Un feedback personnalisé sur tes prises de parole',
    "Des rôles de leadership dans l'animation des séances",
    'La participation aux défis et aux compétitions',
    'Les informations sur les bourses, les formations et les certifications',
    'Un réseau de membres motivés à Bamako',
  ],

  tracks: [
    'Anglais général',
    'Anglais professionnel',
    'Préparation aux voyages',
    'Préparation aux entretiens',
    'Conversation club',
    "Préparation à l'EF SET English Certificate",
  ],

  // Le club fait passer par un formulaire ; ici la porte est WhatsApp, mais
  // la suite est la sienne, test de niveau compris.
  joining: [
    'Tu écris au club sur WhatsApp.',
    'Le club te répond et fixe le rendez-vous.',
    'Tu passes le test de niveau (2 000 F) et tu commences.',
  ],

  // Ce que le club dit de lui-même sur son site officiel, et que la vitrine
  // taisait. Les faits sont les siens ; seule la tournure est reprise pour
  // tutoyer comme le reste de la page.
  rolesLede: 'Chaque membre reçoit un rôle, chaque dimanche.',
  roles: [
    'Moderator',
    'Warm-up',
    'Discussion',
    'Debate',
    'Interpreting',
    'Grammar',
    'Speech',
    'Game',
    'Timer',
  ],
  activities: [
    'Des débats sur des sujets qui te concernent',
    'Des jeux de vocabulaire, en équipe',
    'Des simulations d’entretien d’embauche',
    'Des discours chronométrés, devant tout le monde',
    'Des exercices de leadership et de prise de parole',
    'Des défis entre membres, et des distinctions à la clé',
  ],
  promises: [
    'Te présenter en 60 secondes, sans chercher tes mots',
    'Répondre à un jury ou à un recruteur',
    'Présenter ton parcours clairement, à l’oral',
    'Gérer ton stress quand c’est à toi de parler',
  ],
  disclaimer:
    'Les bourses, certificats et admissions dépendent des conditions des organismes concernés. ' +
    'The Speaking Room vous informe, vous prépare et vous accompagne, mais ne peut garantir aucun résultat.',
  certifications: [
    {
      name: 'EF SET',
      note: 'Le test que le club fait passer : gratuit à l’international, reconnu, et il situe ton niveau sur l’échelle européenne en moins d’une heure.',
    },
    { name: 'IELTS', note: 'Demandé par les universités du Royaume-Uni, du Canada et de l’Australie.' },
    { name: 'TOEFL', note: 'Demandé par la plupart des universités américaines.' },
    { name: 'Cambridge English', note: 'Des certificats à vie, qui ne se repassent pas tous les deux ans.' },
    { name: 'TOEIC', note: 'Celui que regardent les entreprises, pour l’anglais au travail.' },
  ],
  contact: {
    whatsappE164: '+223 94 19 93 60',
    whatsappMessage: "Bonjour The Speaking Room ! Je voudrais m'inscrire au club.",
    whatsappAsk: "Bonjour The Speaking Room ! J'aimerais avoir des informations sur le club.",
    whatsappGuest: 'Bonjour The Speaking Room ! Je voudrais venir à une séance en invité, un dimanche.',
    email: 'mrkouyate99@gmail.com',
    tiktok: 'https://www.tiktok.com/@the.speaking.room',
    address: 'EUTG, ACI 2000 — non loin de Bougie Ba, Bamako',
    hours: 'Chaque dimanche, de 14 h à 17 h',
  },
};

export function whatsappUrl(c: Contact, message: string = c.whatsappMessage): string | null {
  // wa.me n'accepte que des chiffres. Le numéro sera saisi à la main par
  // quelqu'un qui ne lit pas ce fichier : on nettoie ici plutôt que d'espérer
  // la bonne forme, parce que ce champ nourrit toutes les portes du site.
  const digits = c.whatsappE164.replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
