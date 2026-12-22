/** Un pôle : l'une des quatre choses que l'entreprise vend. Chacun a son
 *  objectif, ses modalités, son tarif et son parcours — on n'oblige personne
 *  à passer par les quatre. */
/** Un chiffre de l'accueil. `valeur` se lit d'un coup, `libelle` dit de quoi
 *  il s'agit. Aucun n'est arrondi : 406 est le chiffre que le club publie,
 *  les deux autres se comptent dans le contenu du site. */
export type Chiffre = { valeur: string; libelle: string };

export type Pole = {
  slug: string;
  /** Ce que la personne veut accomplir, dans ses mots à elle. */
  objectif: string;
  name: string;
  blurb: string;
  /** Ce que dit le bouton : l'action, jamais « en savoir plus ». */
  cta: string;
  href: string;
};

/** Un programme de formation : ce qu'on y apprend, et à quoi ça sert. */
export type Programme = {
  slug: string;
  name: string;
  blurb: string;
  objectifs: string[];
};

/** Une préparation à un examen. `delivre` nomme l'organisme qui délivre la
 *  certification — jamais nous. */
export type Preparation = { slug: string; name: string; blurb: string; delivre: string };

/** Une prestation d'accompagnement, vendue à l'unité. */
export type Prestation = { slug: string; name: string; blurb: string };

/** Une question qu'un visiteur se pose avant d'écrire. */
export type Question = { q: string; r: string };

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
  /** Le message de la porte principale, « Parlons de votre projet ». */
  whatsappMessage: string;
  /** Celui de « Poser une question ». Les portes partageaient le premier, si
   *  bien qu'une simple question faisait dire au visiteur qu'il s'inscrivait.
   *  Le texte est celui que le club emploie lui-même sur sa page Contact. */
  whatsappAsk: string;
  /** Celui de « Venir à une séance » : le club demande d'être prévenu. */
  whatsappGuest: string;
  email: string;
  tiktok: string;
  address: string;
  hours: string;
};

export type Site = {
  /** La signature de la marque. Elle couvre les quatre pôles sans enfermer
   *  l'entreprise dans le seul apprentissage de l'anglais. */
  signature: string;
  chiffres: Chiffre[];
  poles: Pole[];
  programmes: Programme[];
  preparations: Preparation[];
  /** La méthode de préparation, étape par étape. */
  methode: string[];
  prestations: Prestation[];
  /** Ce que l'accompagnement ne promet pas. Mot pour mot, et visible. */
  avertissementBourses: string;
  /** Les modalités : en groupe, en ligne, à son rythme. */
  modalites: Step[];
  /** Ce que vaut un certificat Speaking Room, et ce qu'il ne vaut pas. */
  certificats: { titre: string; corps: string; distinction: string };
  mission: string;
  vision: string;
  valeurs: { nom: string; corps: string }[];
  engagement: string;
  faq: Question[];
  /** La devise du club, dans le titre de son site officiel. */
  motto: string;
  /** Le test de niveau précède l'adhésion : c'est un passage, pas une offre. */
  levelTest: string;
  offers: Offer[];
  destinations: Destination[];
  steps: Step[];
  team: Member[];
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
  signature: 'Learn. Qualify. Grow. Go Beyond.',
  levelTest: '2 000 F CFA',

  // Quatre pôles, quatre portes. Chacun se vend seul : on vient pour une
  // préparation à l'IELTS sans rejoindre le club, et l'inverse est vrai.
  // L'objectif est écrit à la première personne, parce que c'est ainsi que le
  // visiteur se reconnaît — il ne cherche pas « nos services ».
  chiffres: [
    { valeur: '406', libelle: 'personnes formées' },
    { valeur: '6', libelle: "destinations d'études" },
    { valeur: '3', libelle: 'certifications préparées' },
  ],
  poles: [
    {
      slug: 'formations',
      objectif: "Je veux apprendre l'anglais",
      name: 'Formation linguistique',
      blurb:
        "Comprendre, parler, écrire. En groupe et en ligne, à un rythme qui tient avec le reste de votre vie.",
      cta: 'Voir les programmes',
      href: '/formations.html',
    },
    {
      slug: 'certifications',
      objectif: 'Je veux une certification',
      name: 'Préparation aux certifications',
      blurb:
        "TOEFL, IELTS, EF SET. Un programme bâti sur votre niveau de départ et sur l'examen que vous passez.",
      cta: 'Choisir ma préparation',
      href: '/certifications.html',
    },
    {
      slug: 'bourses',
      objectif: "Je veux étudier à l'étranger",
      name: 'Accompagnement académique',
      blurb:
        "Trouver le programme, comprendre les conditions, monter un dossier qui tient. Prestation par prestation.",
      cta: 'Demander un accompagnement',
      href: '/bourses.html',
    },
    {
      slug: 'leadership',
      objectif: 'Je veux évoluer professionnellement',
      name: 'Leadership et développement personnel',
      blurb:
        "Prendre la parole, défendre une idée, mener une équipe. Les compétences qu'aucun diplôme ne donne.",
      cta: 'Développer mes compétences',
      href: '/formations.html#leadership',
    },
  ],

  programmes: [
    {
      slug: 'anglais-general',
      name: 'Anglais général',
      blurb:
        "Les bases, solides : comprendre ce qu'on vous dit, et vous faire comprendre. C'est par là qu'on commence quand on part de loin.",
      objectifs: [
        'Acquérir le vocabulaire du quotidien',
        'Maîtriser les structures essentielles',
        'Comprendre un échange à vitesse normale',
      ],
    },
    {
      slug: 'anglais-conversationnel',
      name: 'Anglais conversationnel',
      blurb:
        "Vous comprenez déjà, mais les mots ne viennent pas assez vite. Ce programme-là est fait pour ce moment précis.",
      objectifs: [
        'Gagner en fluidité',
        'Travailler la prononciation',
        'Tenir une conversation sans la préparer',
      ],
    },
    {
      slug: 'anglais-professionnel',
      name: 'Anglais professionnel',
      blurb:
        "L'anglais du travail : la réunion, le courriel, la présentation, l'entretien. Celui qui se juge.",
      objectifs: [
        'Participer à une réunion',
        'Rédiger un courriel professionnel',
        'Présenter un projet',
      ],
    },
    {
      slug: 'leadership',
      name: 'Leadership et développement personnel',
      blurb:
        "Ce qui décide d'une candidature autant que la langue : savoir se tenir, parler devant, trancher.",
      objectifs: [
        'Prendre la parole en public',
        'Diriger et prendre une initiative',
        'Gagner en confiance',
      ],
    },
  ],

  preparations: [
    {
      slug: 'toefl',
      name: 'TOEFL',
      blurb:
        "Les quatre épreuves, une par une, et le niveau de langue qu'elles demandent vraiment.",
      delivre: 'ETS',
    },
    {
      slug: 'ielts',
      name: 'IELTS',
      blurb:
        "Le format, le minutage, et l'entraînement à chaque composante — l'oral compris.",
      delivre: 'British Council, IDP et Cambridge',
    },
    {
      slug: 'efset',
      name: 'EF SET',
      blurb:
        "Votre niveau situé sur l'échelle européenne A1–C2, et de quoi le présenter.",
      delivre: 'EF Education First',
    },
  ],

  methode: [
    'Évaluation de votre niveau de départ',
    'Identification de ce qui vous coûte des points',
    'Programme de préparation bâti sur ces deux-là',
    'Entraînement régulier, pas de bachotage de dernière minute',
    'Simulations et tests blancs, selon le programme',
    'Suivi de progression entre le départ et le jour J',
  ],

  prestations: [
    {
      slug: 'recherche',
      name: "Recherche d'opportunités",
      blurb: "Les programmes de bourses qui correspondent à votre profil, pas une liste générale.",
    },
    {
      slug: 'orientation',
      name: 'Orientation académique',
      blurb: "Clarifier le projet : quelle filière, quel pays, quel établissement.",
    },
    {
      slug: 'eligibilite',
      name: "Analyse des conditions d'éligibilité",
      blurb: "Savoir avant de postuler si le dossier a une chance, et ce qui lui manque.",
    },
    {
      slug: 'dossier',
      name: 'Constitution du dossier',
      blurb: "Les pièces, l'ordre, les traductions, les délais. C'est là que les candidatures tombent.",
    },
    {
      slug: 'lettre-cv',
      name: 'Lettre de motivation et CV académique',
      blurb: "Présenter votre parcours et vos ambitions d'une façon qui se lit en deux minutes.",
    },
    {
      slug: 'entretien',
      name: "Préparation à l'entretien",
      blurb: "Défendre votre projet devant un jury, et répondre à ce qu'on vous demandera vraiment.",
    },
  ],

  avertissementBourses:
    "Speaking Room fournit un accompagnement et une assistance à la candidature. La décision d'admission ou d'attribution d'une bourse appartient exclusivement aux établissements et organismes concernés.",

  modalites: [
    {
      slug: 'groupe',
      title: 'En groupe',
      body: "On apprend une langue avec d'autres gens. Le groupe vous donne quelqu'un à qui parler, et une raison de venir.",
    },
    {
      slug: 'en-ligne',
      title: 'En ligne',
      body: "Les formations se tiennent principalement à distance. Vous n'avez pas besoin d'habiter Bamako pour suivre.",
    },
    {
      slug: 'adapte',
      title: 'Adapté à votre niveau',
      body: "Le contenu et le rythme dépendent du programme choisi et du point d'où vous partez.",
    },
    {
      slug: 'suivi',
      title: 'Suivi pédagogique',
      body: "On vous dit où vous progressez et ce qui vous retient encore. Autrement, on avance à l'aveugle.",
    },
  ],

  certificats: {
    titre: 'Chaque compétence acquise mérite une trace',
    corps:
      "Selon le programme et ses conditions de validation, Speaking Room délivre sa propre attestation. Elle justifie votre parcours auprès d'un employeur ou d'un établissement.",
    distinction:
      "Un certificat Speaking Room atteste d'une formation suivie chez nous. Le TOEFL, l'IELTS et l'EF SET sont délivrés par leurs organismes, et par eux seuls.",
  },

  mission:
    "Donner à chacun les moyens de concrétiser ses ambitions : développer son potentiel, renforcer son profil, et saisir les occasions qui se présentent.",
  vision:
    "Former une génération compétente, confiante et ouverte sur le monde — capable de communiquer, d'innover et de diriger dans un environnement de plus en plus international.",

  valeurs: [
    { nom: 'Excellence', corps: "La qualité d'abord, dans ce qu'on enseigne et dans la façon dont on accompagne." },
    { nom: 'Engagement', corps: "On s'investit dans la progression de chacun, pas seulement dans son inscription." },
    { nom: 'Accessibilité', corps: "L'apprentissage et l'orientation doivent rester à portée de profils différents." },
    { nom: 'Innovation', corps: "Des méthodes vivantes, adaptées à la façon dont le monde travaille aujourd'hui." },
    { nom: 'Ouverture', corps: "La curiosité, l'échange, et des perspectives qui dépassent les frontières." },
  ],

  engagement:
    "Une formation n'est pas une transmission de connaissances : c'est un endroit où l'on pratique, et d'où l'on repart avec de quoi préparer la suite.",

  faq: [
    {
      q: 'Les formations se déroulent-elles en présentiel ou en ligne ?',
      r: "Principalement en ligne et en groupe. Les modalités varient selon le programme et les besoins des apprenants.",
    },
    {
      q: 'Puis-je suivre une seule formation sans rejoindre le Speaking Club ?',
      r: "Oui. Chaque service est indépendant : vous prenez celui qui correspond à votre objectif, et rien d'autre.",
    },
    {
      q: 'Speaking Room délivre-t-elle des certificats ?',
      r: "Oui, ses propres attestations et certificats de formation, pour les programmes concernés et selon les conditions de validation.",
    },
    {
      q: "Les formations préparent-elles au TOEFL et à l'IELTS ?",
      r: "Oui, ainsi qu'à l'EF SET. Les certifications officielles, elles, sont délivrées par leurs organismes respectifs.",
    },
    {
      q: "L'accompagnement aux bourses est-il gratuit ?",
      r: "Non. C'est une prestation professionnelle payante, dont le tarif dépend de la nature de l'accompagnement demandé.",
    },
    {
      q: 'Faut-il déjà un bon niveau pour commencer ?',
      r: "Non. Les formations s'adaptent à différents niveaux, une fois votre point de départ identifié.",
    },
    {
      q: 'Comment s’inscrire ?',
      r: "Écrivez-nous. On regarde ensemble votre objectif, et on vous dit quel service y répond.",
    },
  ],

  // Notre approche. Ce ne sont pas trois étapes obligatoires : c'est ce que
  // l'accompagnement recouvre. On peut n'en prendre qu'une.
  steps: [
    {
      slug: 'apprendre',
      title: 'Apprendre',
      body: "Acquérir une langue, une méthode, une aisance. Le point de départ se mesure avant de commencer, pour savoir où l'on va.",
    },
    {
      slug: 'se-preparer',
      title: 'Se préparer',
      body: "S'entraîner aux exigences réelles d'un examen, d'un jury, d'un dossier. C'est là que se gagne une candidature.",
    },
    {
      slug: 'evoluer',
      title: 'Évoluer',
      body: "Mettre ces compétences au service d'un projet : un poste, une admission, un départ. La formation n'est pas une fin.",
    },
  ],

  offers: [
    {
      kind: 'formation',
      slug: 'en-ligne',
      name: 'Cours en ligne, en tête-à-tête',
      blurb: "Un professeur pour vous seul, par Zoom. Vous n'avez pas besoin d'être à Bamako, ni d'être libre le dimanche.",
      // Le club n'a pas publié de tarif pour ce cours : la carte n'affiche
      // rien plutôt qu'un « sur demande » que personne n'a dit.
      price: null,
    },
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
      blurb: "Votre niveau d'anglais, certifié et vérifiable, sur l'échelle européenne A1–C2.",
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
      bio: "Il a ouvert la salle pour que plus personne n'ait peur de parler anglais. Sa devise est devenue celle du club.",
      words: '',
      photo: '/photos/mr-kouyate.webp',
      width: 420,
      height: 525,
    },
    {
      slug: 'moussa-koita',
      name: 'Moussa Koita',
      role: 'Président · modérateur des séances',
      bio: "C'est lui qui ouvre le dimanche, distribue les rôles, et vient vous chercher quand vous n'osez pas lever la main.",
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
      bio: 'Après chaque prise de parole, il vous rend un avis précis : prononciation, structure, aisance. Pour vous faire progresser, jamais pour vous juger.',
      words: '',
      photo: '/photos/mr-drame.webp',
      width: 420,
      height: 525,
    },
  ],

  // Les trois temps d'une séance, repris du site du club. C'est la réponse
  // à la question que se pose quelqu'un qui n'est jamais venu : il se passe
  // quoi, exactement, un dimanche à 14 h ?

  // Repris de la page Adhésion du club, dans son ordre.
  benefits: [
    'Accès à toutes les séances du club',
    'Un retour personnalisé sur vos prises de parole',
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
  // la suite est la sienne.
  //
  // Le test de niveau n'est plus une etape : son tarif se lit sur la page du
  // club, dans la note qui annonce l'adhesion. Ecrit ici, le prix etait la
  // derniere chose qu'on lisait avant d'ecrire au club.
  joining: [
    'Vous écrivez au club sur WhatsApp.',
    'Le club vous répond et fixe le rendez-vous.',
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
    'Des débats sur des sujets qui vous concernent',
    'Des jeux de vocabulaire, en équipe',
    'Des simulations d’entretien d’embauche',
    'Des discours chronométrés, devant tout le monde',
    'Des exercices de leadership et de prise de parole',
    'Des défis entre membres, et des distinctions à la clé',
  ],
  promises: [
    'Vous présenter en 60 secondes, sans chercher vos mots',
    'Répondre à un jury ou à un recruteur',
    'Présenter votre parcours clairement, à l’oral',
    'Gérer votre stress quand c’est à vous de parler',
  ],
  disclaimer:
    'Les bourses, certificats et admissions dépendent des conditions des organismes concernés. ' +
    'The Speaking Room vous informe, vous prépare et vous accompagne, mais ne peut garantir aucun résultat.',
  certifications: [
    {
      name: 'EF SET',
      note: 'Le test que le club fait passer : gratuit à l’international, reconnu, et il situe votre niveau sur l’échelle européenne en moins d’une heure.',
    },
    { name: 'IELTS', note: 'Demandé par les universités du Royaume-Uni, du Canada et de l’Australie.' },
    { name: 'TOEFL', note: 'Demandé par la plupart des universités américaines.' },
    { name: 'Cambridge English', note: 'Des certificats à vie, qui ne se repassent pas tous les deux ans.' },
    { name: 'TOEIC', note: 'Celui que regardent les entreprises, pour l’anglais au travail.' },
  ],
  contact: {
    whatsappE164: '+223 94 19 93 60',
    whatsappMessage:
      "Bonjour Speaking Room ! J'aimerais parler de mon projet : je vous explique mon objectif.",
    whatsappAsk: "Bonjour Speaking Room ! J'ai une question sur vos services.",
    whatsappGuest:
      'Bonjour Speaking Room ! Je voudrais venir à une séance du Speaking Club, un dimanche.',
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
