import type { Locale } from '../i18n/ui';

export type L10n = Record<Locale, string>;

/* ------------------------------------------------------------------
   Coordonnées et liens externes
   ------------------------------------------------------------------ */
export const contact = {
  /* Deux lignes distinctes, confirmees par la STSV le 26 aout 2026 :
     le 0600 pour le transport collectif et le Communobus, le 0155 pour le
     transport adapte. Ne pas les intervertir — un usager du transport adapte
     qui compose le 0600 tombe au mauvais guichet. */
  phoneDisplay: '450 370-0600',
  phoneHref: 'tel:+14503700600',
  phoneAdaptedDisplay: '450 370-0155',
  phoneAdaptedHref: 'tel:+14503700155',
  bookingUrl: 'https://taxibusvalleyfield.accestaxi.com/index.aspx',
  facebook: 'https://www.facebook.com/stsvtransport/',
  transitIos: 'https://apps.apple.com/us/app/transit-subway-bus-times/id498151501',
  transitAndroid:
    'https://play.google.com/store/apps/details?id=com.thetransitapp.droid',
  /* Page officielle du Cégep sur le transport en commun : c'est elle qui
     précise les conditions du tarif étudiant. */
  cegepTransit: 'https://www.cegepvalleyfield.ca/le-cegep/grand-public/transport-en-commun/',
};


/* ------------------------------------------------------------------
   Sujets du formulaire de contact.
   `value` est la clé technique envoyée dans le champ `subject` du webhook.
   Elle est en anglais et ne change jamais d'une langue à l'autre, pour que
   le routage eNovoOs reste stable. Seul `label` est traduit.
   ------------------------------------------------------------------ */
export type ContactSubject = { value: string; label: L10n };

export const contactSubjects: ContactSubject[] = [
  {
    value: 'sales',
    label: { fr: 'Ventes', en: 'Sales', es: 'Ventas' },
  },
  {
    value: 'support',
    label: { fr: 'Soutien', en: 'Support', es: 'Soporte' },
  },
];

/* ------------------------------------------------------------------
   Avis de service — modifier ici pour changer la bannière et les cartes
   Mettre `active: false` pour retirer un avis sans le supprimer.
   ------------------------------------------------------------------ */
export type Notice = {
  id: string;
  active: boolean;
  tone: 'info' | 'alert';
  eyebrow: L10n;
  title: L10n;
  body: L10n;
  ctaLabel?: L10n;
  ctaHref?: string;
  /**
   * Dernier jour d'affichage, au format AAAA-MM-JJ. Absent : l'avis reste
   * jusqu'à ce qu'une main le désactive.
   */
  until?: string;
};

/** Date du jour en AAAA-MM-JJ, UTC — celle dont dispose la construction. */
export function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Un avis est-il échu ?
 *
 * `until` est le dernier jour d'affichage : « 2026-10-12 » reste visible le
 * 12 octobre et disparaît le 13. Les chaînes AAAA-MM-JJ se comparent comme
 * des dates, sans passer par un fuseau.
 *
 * Le site est construit à l'avance : ce filtre ne retire l'avis qu'au
 * déploiement suivant. Un second contrôle tourne donc dans le navigateur, à
 * l'heure locale du visiteur — c'est lui qui fait tenir l'échéance quand
 * personne ne redéploie. D'où la marge d'un jour ici : la construction tourne
 * en UTC, où le 13 commence quatre heures avant minuit au Québec, et elle ne
 * doit pas retirer un avis encore valide pour un usager.
 */
export function isExpired(notice: { until?: string }, today: string, graceDays = 1): boolean {
  if (!notice.until) return false;
  const limite = new Date(`${notice.until}T00:00:00Z`);
  limite.setUTCDate(limite.getUTCDate() + graceDays);
  return today > limite.toISOString().slice(0, 10);
}

/** Bandeau rouge en haut de page. Laisser `active: false` s'il n'y a rien. */
export const banner: Notice = {
  id: 'main-street-closure',
  /* Retire le 26 aout 2026 a la demande de la STSV : le detour n'etait plus
     d'actualite et l'avis est reste en ligne. Le texte est conserve, il
     resservira si la rue Main ferme de nouveau. */
  active: false,
  tone: 'alert',
  eyebrow: { fr: 'Détour', en: 'Detour', es: 'Desvío' },
  title: {
    fr: 'Fermeture de la rue Main : prévoyez des détours d’autobus jusqu’à nouvel ordre.',
    en: 'Main Street closure: expect bus detours until further notice.',
    es: 'Cierre de la calle Main: prevea desvíos de autobús hasta nuevo aviso.',
  },
  body: { fr: '', en: '', es: '' },
};

export const line99JanuarySchedule = 'horaire-ligne-99-2027-01-04.pdf';

export const outsideFareGuide = {
  file: 'grille-tarifaire-transport-adapte-2027.pdf',
  category: 'adapted',
  title: {
    fr: 'Grille tarifaire 2027 du transport adapté',
    en: '2027 adapted transportation fare guide (in French)',
    es: 'Guía de tarifas 2027 del transporte adaptado (en francés)',
  },
  note: {
    fr: 'Les tarifs hors territoire s’appliquent aux déplacements à compter du 1er février 2027. Ils figurent au bas de la grille.',
    en: 'Out-of-territory fares apply to trips on or after February 1, 2027. See the last table in the guide.',
    es: 'Las tarifas fuera del territorio se aplican a los viajes a partir del 1 de febrero de 2027. Consulte la última tabla de la guía.',
  },
} satisfies Doc;

export const notices: Notice[] = [
  {
    id: 'out-of-territory-fares-2027',
    active: true,
    until: '2027-02-28',
    tone: 'info',
    eyebrow: { fr: 'Transport adapté', en: 'Adapted transportation', es: 'Transporte adaptado' },
    title: {
      fr: 'Nouveaux tarifs hors territoire',
      en: 'New out-of-territory fares',
      es: 'Nuevas tarifas fuera del territorio',
    },
    body: outsideFareGuide.note,
    ctaLabel: {
      fr: 'Consulter la grille tarifaire (PDF)',
      en: 'View the fare guide (PDF in French)',
      es: 'Consultar las tarifas (PDF en francés)',
    },
    ctaHref: `/documents/${outsideFareGuide.file}`,
  },
  {
    id: 'sainte-martine-service',
    active: true,
    tone: 'info',
    eyebrow: { fr: 'Avis de service', en: 'Service notice', es: 'Aviso de servicio' },
    title: {
      fr: 'Fin de la desserte de Sainte-Martine',
      en: 'End of Sainte-Martine service',
      es: 'Fin del servicio de Sainte-Martine',
    },
    body: {
      fr: 'Le service de transport collectif à la demande entre Sainte-Martine et Salaberry-de-Valleyfield prend fin le 31 décembre 2026. Une réservation est requise pour les déplacements d’ici la fin du service.',
      en: 'On-demand public transit between Sainte-Martine and Salaberry-de-Valleyfield ends on December 31, 2026. Reservations are required for trips until the service ends.',
      es: 'El servicio de transporte colectivo a demanda entre Sainte-Martine y Salaberry-de-Valleyfield finaliza el 31 de diciembre de 2026. Se requiere reserva para viajar hasta el fin del servicio.',
    },
    ctaLabel: { fr: 'Voir l’horaire', en: 'View the schedule', es: 'Ver el horario' },
    ctaHref: '/documents/Horaire-Sainte-Martine_des-17-aout-2026.pdf',
  },
  {
    id: 'holiday-schedule-2026-2027-updated',
    active: true,
    until: '2027-01-02',
    tone: 'info',
    eyebrow: { fr: 'Avis de service', en: 'Service notice', es: 'Aviso de servicio' },
    title: {
      fr: 'Horaire de la période des fêtes',
      en: 'Holiday service schedule',
      es: 'Horario del período festivo',
    },
    body: {
      fr: 'Communibus et ligne 10 : horaire régulier. Ligne 99 : horaire réduit de fin de semaine. Billetterie fermée les 24, 25 et 31 décembre 2026 ainsi que le 1er janvier 2027. Réservations par téléphone fermées le 25 décembre et le 1er janvier, mais disponibles les 26 décembre 2026 et 2 janvier 2027.',
      en: 'Communibus and line 10: regular schedule. Line 99: reduced weekend schedule. The ticket office is closed December 24, 25 and 31, 2026, and January 1, 2027. Phone reservations are unavailable December 25 and January 1, but available December 26, 2026 and January 2, 2027.',
      es: 'Communibus y línea 10: horario habitual. Línea 99: horario reducido de fin de semana. La taquilla estará cerrada los días 24, 25 y 31 de diciembre de 2026 y el 1 de enero de 2027. No habrá reservas por teléfono el 25 de diciembre ni el 1 de enero, pero estarán disponibles el 26 de diciembre de 2026 y el 2 de enero de 2027.',
    },
  },
  {
    id: 'line-99-new-trips-january-2027',
    active: true,
    tone: 'info',
    eyebrow: { fr: 'Ligne 99', en: 'Line 99', es: 'Línea 99' },
    title: {
      fr: 'Nouveaux trajets à compter du 4 janvier 2027',
      en: 'New trips starting January 4, 2027',
      es: 'Nuevos trayectos a partir del 4 de enero de 2027',
    },
    body: {
      fr: 'Consultez le nouvel horaire de la ligne 99 entre Salaberry-de-Valleyfield et la gare de Vaudreuil.',
      en: 'See the new line 99 schedule between Salaberry-de-Valleyfield and Vaudreuil station.',
      es: 'Consulta el nuevo horario de la línea 99 entre Salaberry-de-Valleyfield y la estación de Vaudreuil.',
    },
    ctaLabel: { fr: 'Voir le nouvel horaire', en: 'View the new schedule', es: 'Ver el nuevo horario' },
    ctaHref: `/documents/${line99JanuarySchedule}`,
  },
  {
    id: 'line-10-downtown-reservation-december-2026',
    active: false,
    tone: 'info',
    eyebrow: { fr: 'Avis de service', en: 'Service notice', es: 'Aviso de servicio' },
    title: {
      fr: 'Ligne 10 – Centre-ville : sur réservation',
      en: 'Line 10 – Downtown: by reservation',
      es: 'Línea 10 – Centro: con reserva',
    },
    body: {
      fr: 'À partir du 1er décembre 2026, les arrêts de la ligne 10 – Centre-ville seront sur réservation.',
      en: 'Starting December 1, 2026, stops on line 10 – Downtown will operate by reservation.',
      es: 'A partir del 1 de diciembre de 2026, las paradas de la línea 10 – Centro funcionarán con reserva.',
    },
    ctaLabel: { fr: 'Réserver', en: 'Book a ride', es: 'Reservar' },
    ctaHref: contact.bookingUrl,
  },
  {
    id: 'holiday-schedule-fall-2026',
    active: true,
    /* Action de grace est le dernier des deux conges annonces. */
    until: '2026-10-12',
    tone: 'info',
    eyebrow: { fr: 'Jours fériés', en: 'Holidays', es: 'Días festivos' },
    title: {
      fr: 'Fête du travail et Action de grâce',
      en: 'Labour Day and Thanksgiving',
      es: 'Día del Trabajo y Acción de Gracias',
    },
    body: {
      /* La STSV precise que le changement porte sur la billetterie et les
         heures de l'agent : c'est donc ce qui vient en premier. Le service
         lui-meme circule normalement. Rien sur le transport adapte, faute
         d'information. */
      fr: 'Le service de réservation est ouvert de 8 h à 16 h les 7 septembre et 12 octobre. Le service régulier circule : Communobus et lignes 10, 30 et 99.',
      en: 'The reservation service is open from 8 a.m. to 4 p.m. on 7 September and 12 October. Regular service runs: Communobus and lines 10, 30 and 99.',
      es: 'El servicio de reservas abre de 8:00 a 16:00 el 7 de septiembre y el 12 de octubre. El servicio regular circula: Communobus y líneas 10, 30 y 99.',
    },
  },
  {
    id: 'line-30-new-route',
    active: false,
    tone: 'info',
    eyebrow: { fr: 'Ligne 30', en: 'Line 30', es: 'Línea 30' },
    title: {
      fr: 'Nouveau circuit',
      en: 'New route',
      es: 'Nuevo recorrido',
    },
    body: {
      fr: 'Le circuit de la ligne 30 a été révisé, avec de nouvelles plages horaires. Consultez l’horaire mis à jour.',
      en: 'The line 30 route has been revised, with new time slots. Check the updated schedule.',
      es: 'El recorrido de la línea 30 fue revisado, con nuevos horarios. Consulta el horario actualizado.',
    },
    ctaLabel: {
      fr: 'Voir le nouvel horaire',
      en: 'View the new schedule',
      es: 'Ver el nuevo horario',
    },
    ctaHref: '/documents/Horaires-lignes-10-30-99_du-3-nov-2025_v2.pdf',
  },
];

/* ------------------------------------------------------------------
   Lignes fixes
   ------------------------------------------------------------------ */
export type Line = {
  number: string;
  name: L10n;
  route: L10n;
  frequency: L10n;
  schedule: string;
};

export const lines: Line[] = [
  {
    number: '10',
    name: { fr: 'Centre-ville', en: 'Downtown', es: 'Centro' },
    route: {
      fr: 'De la rue Jacques-Cartier / rue Louis-VI-Major au boulevard Monseigneur-Langlois / rue Lyrette',
      en: 'From Jacques-Cartier / Louis-VI-Major to Monseigneur-Langlois / Lyrette',
      es: 'De la calle Jacques-Cartier / Louis-VI-Major al bulevar Monseigneur-Langlois / Lyrette',
    },
    frequency: {
      fr: 'Service en semaine, plus fréquent aux heures de pointe. Service aussi la fin de semaine.',
      en: 'Weekday service, more frequent at peak hours. Weekend service as well.',
      es: 'Servicio entre semana, más frecuente en horas pico. También los fines de semana.',
    },
    schedule: '/documents/Horaires-lignes-10-30-99_du-3-nov-2025_v2.pdf',
  },
  {
    number: '30',
    name: { fr: 'Beauharnois', en: 'Beauharnois', es: 'Beauharnois' },
    route: {
      fr: 'De la rue Saint-Thomas (face à la bibliothèque du Cégep) à la rue Saint-Laurent / chemin Saint-Louis, le long du boulevard Hébert',
      en: 'From Saint-Thomas (across from the Cégep library) to Saint-Laurent / chemin Saint-Louis, along boulevard Hébert',
      es: 'De la calle Saint-Thomas (frente a la biblioteca del Cégep) a Saint-Laurent / chemin Saint-Louis, por el bulevar Hébert',
    },
    frequency: {
      fr: 'Circule 7 jours sur 7.',
      en: 'Runs 7 days a week.',
      es: 'Circula los 7 días de la semana.',
    },
    schedule: '/documents/Horaires-lignes-10-30-99_du-3-nov-2025_v2.pdf',
  },
  {
    number: '99',
    name: { fr: 'Gare de Vaudreuil', en: 'Vaudreuil station', es: 'Estación de Vaudreuil' },
    route: {
      fr: 'De St-Thomas / face à la bibliothèque du Cégep à la gare de Vaudreuil',
      en: 'From St-Thomas / across from the Cégep library to the Vaudreuil station',
      es: 'De St-Thomas / frente a la biblioteca del Cégep a la estación de Vaudreuil',
    },
    frequency: {
      fr: 'Service en semaine. Service aussi la fin de semaine.',
      en: 'Weekday service. Weekend service as well.',
      es: 'Servicio entre semana. También los fines de semana.',
    },
    schedule: '/documents/Horaires-lignes-10-30-99_du-3-nov-2025_v2.pdf',
  },
  {
    number: '338',
    name: { fr: 'Vaudreuil — sur réservation', en: 'Vaudreuil — by reservation', es: 'Vaudreuil — con reserva' },
    route: {
      fr: 'Direction Vaudreuil, sur réservation.',
      en: 'Towards Vaudreuil, by reservation.',
      es: 'Dirección Vaudreuil, con reserva.',
    },
    frequency: {
      fr: 'Sur réservation seulement.',
      en: 'By reservation only.',
      es: 'Solo con reserva.',
    },
    schedule: '/documents/Horaire-ligne-338_v2.pdf',
  },
];

/* ------------------------------------------------------------------
   Arrêts du Cégep de Valleyfield
   Noms recopiés de l'horaire « lignes 10, 30 et 99 » (en vigueur depuis le
   3 novembre 2025) ; numéros tirés du catalogue de la carte des arrêts
   (public/carte/data.js). Les deux sources concordent. La ligne 10 ne passe
   pas au même arrêt dans les deux sens : vers Mgr-Langlois, elle s'arrête à
   l'entrée principale, pas rue Saint-Thomas.
   ------------------------------------------------------------------ */
export type CegepStop = {
  number: string;
  name: string;
  serves: { line: string; direction?: L10n }[];
};

export const cegepStops: CegepStop[] = [
  {
    number: '410',
    name: 'Rue Saint-Thomas / face à la bibliothèque du Cégep',
    serves: [
      { line: '10', direction: { fr: 'direction Centre-ville', en: 'towards Downtown', es: 'dirección Centro' } },
      { line: '30' },
      { line: '99' },
    ],
  },
  {
    number: '404',
    name: 'Collège de Valleyfield, entrée principale (169, rue Champlain)',
    serves: [
      { line: '10', direction: { fr: 'direction Mgr-Langlois', en: 'towards Mgr-Langlois', es: 'dirección Mgr-Langlois' } },
    ],
  },
];

/* ------------------------------------------------------------------
   Grille tarifaire — source : stsv.ca, section « Description des services »
   ------------------------------------------------------------------ */
export type FareRow = { label: L10n; regular: string; reduced?: string };
export type FareTable = { id: string; title: L10n; rows: FareRow[] };

const commonRows = (): FareRow[] => [];

export const fares: FareTable[] = [
  {
    id: 'fare-a',
    title: {
      fr: 'Déplacement dans la même municipalité — Titre A',
      en: 'Travel within the same municipality — Fare A',
      es: 'Viaje dentro del mismo municipio — Título A',
    },
    rows: [
      {
        label: { fr: 'Passage unique', en: 'Single ride', es: 'Pasaje sencillo' },
        regular: '4,60 $',
        reduced: '2,85 $',
      },
      {
        label: { fr: 'Passe mensuelle', en: 'Monthly pass', es: 'Pase mensual' },
        regular: '118,50 $',
        reduced: '72,00 $',
      },
      {
        label: {
          fr: 'Étudiant Cégep Valleyfield',
          en: 'Cégep Valleyfield student',
          es: 'Estudiante Cégep Valleyfield',
        },
        regular: '71,50 $',
      },
      {
        label: { fr: 'Pénalité pour absence', en: 'No-show penalty', es: 'Penalidad por ausencia' },
        regular: '12,00 $',
      },
    ],
  },
  {
    id: 'fare-b',
    title: {
      fr: 'Intermunicipal — Titre B',
      en: 'Intermunicipal — Fare B',
      es: 'Intermunicipal — Título B',
    },
    rows: [
      {
        label: { fr: 'Passage unique', en: 'Single ride', es: 'Pasaje sencillo' },
        regular: '8,25 $',
        reduced: '6,20 $',
      },
      {
        label: { fr: 'Passe mensuelle', en: 'Monthly pass', es: 'Pase mensual' },
        regular: '165,00 $',
        reduced: '98,00 $',
      },
      {
        label: {
          fr: 'Étudiant Cégep Valleyfield',
          en: 'Cégep Valleyfield student',
          es: 'Estudiante Cégep Valleyfield',
        },
        regular: '71,50 $',
      },
      {
        label: { fr: 'Pénalité pour absence', en: 'No-show penalty', es: 'Penalidad por ausencia' },
        regular: '12,00 $',
      },
    ],
  },
];

/** Libellé FR qui repère la ligne du tarif étudiant dans `fares`. */
export const studentFareLabel = 'Étudiant Cégep Valleyfield';

/**
 * Tarif étudiant du Cégep, lu dans la grille plutôt que recopié : la page
 * /cegep affiche ainsi toujours le même prix que /services.
 */
export function studentFare(tableId: string): string | undefined {
  return fares
    .find((t) => t.id === tableId)
    ?.rows.find((r) => r.label.fr === studentFareLabel)?.regular;
}

export const fareHeadings: { label: L10n; regular: L10n; reduced: L10n } = {
  label: {
    fr: 'Description du titre de transport',
    en: 'Fare description',
    es: 'Descripción del título de transporte',
  },
  regular: { fr: 'Tarif régulier', en: 'Regular fare', es: 'Tarifa regular' },
  reduced: { fr: 'Tarif réduit', en: 'Reduced fare', es: 'Tarifa reducida' },
};

/* ------------------------------------------------------------------
   Territoire desservi
   ------------------------------------------------------------------ */
export const territory = {
  collective: [
    'Salaberry-de-Valleyfield',
    'Saint-Polycarpe',
    'Saint-Zotique',
    'Les Coteaux',
    'Coteau-du-Lac',
    'Les Cèdres',
    'Pointe-des-Cascades',
  ],
  adapted: [
    'Rivière-Beaudette',
    'Saint-Polycarpe',
    'Saint-Zotique',
    'Les Coteaux',
    'Coteau-du-Lac',
    'Salaberry-de-Valleyfield',
    'Saint-Louis-de-Gonzague',
    'Saint-Stanislas-de-Kostka',
    'Saint-Étienne-de-Beauharnois',
    'Saint-Télesphore',
  ],
};

/* Dernier départ à 00 h 30, conformément à la grille du PDF
   « Communobus — réservation et billetterie ». */
export const communobusHours = {
  fr: 'De 5 h 20 à 00 h 30, 7 jours sur 7.',
  en: 'From 5:20 a.m. to 12:30 a.m., 7 days a week.',
  es: 'De 5:20 a 00:30, los 7 días de la semana.',
};

/* Heures confirmées par la STSV (via RevUp CMO). Une seule source : la page
   Nous joindre affiche `lines`, le bandeau supérieur affiche `summary`, pour
   qu'aucun des deux ne puisse dériver de l'autre. Distinct des heures du
   service de réservation par téléphone, qui ne changent pas. */
export const ticketOffice = {
  /* Adresse confirmée par RevUp CMO ; le code postal vient du PDF
     « Communobus — réservation et billetterie ». Odonyme : identique partout. */
  address: '57, rue Ste-Cécile, Salaberry-de-Valleyfield (Québec) J6T 1L6',
  title: { fr: 'Heures de la billetterie', en: 'Ticket office hours', es: 'Horario de la taquilla' },
  lines: {
    fr: ['Lundi au jeudi : 10 h 00 à 17 h 00', 'Vendredi : fermé', 'Samedi : fermé', 'Dimanche : fermé'],
    en: ['Monday to Thursday: 10:00 a.m. to 5:00 p.m.', 'Friday: closed', 'Saturday: closed', 'Sunday: closed'],
    es: ['Lunes a jueves: 10:00 a 17:00', 'Viernes: cerrada', 'Sábado: cerrada', 'Domingo: cerrada'],
  },
  summary: {
    fr: 'Billetterie : du lundi au jeudi, de 10 h à 17 h. Fermée le vendredi, le samedi et le dimanche.',
    en: 'Ticket office: Monday to Thursday, 10 a.m. to 5 p.m. Closed Friday, Saturday and Sunday.',
    es: 'Taquilla: de lunes a jueves, de 10:00 a 17:00. Cerrada los viernes, sábados y domingos.',
  },
};

/* ------------------------------------------------------------------
   Documents — les fichiers vivent dans /public/documents
   ------------------------------------------------------------------ */
export type DocCategory = 'schedules' | 'communobus' | 'adapted' | 'policies';

export type Doc = {
  file: string;
  category: DocCategory;
  title: L10n;
  note?: L10n;
};

export const docCategories: Record<DocCategory, L10n> = {
  schedules: { fr: 'Horaires', en: 'Schedules', es: 'Horarios' },
  communobus: {
    fr: 'Communobus et services',
    en: 'Communobus and services',
    es: 'Communobus y servicios',
  },
  adapted: { fr: 'Transport adapté', en: 'Adapted transportation', es: 'Transporte adaptado' },
  policies: {
    fr: 'Politiques institutionnelles',
    en: 'Institutional policies',
    es: 'Políticas institucionales',
  },
};

export const transportRequest: Doc = {
  file: 'demande-de-transport.docx',
  category: 'adapted',
  title: {
    fr: 'Demande de transport',
    en: 'Transportation request (French)',
    es: 'Solicitud de transporte (en francés)',
  },
  note: {
    fr: 'Pour réserver, modifier ou annuler un déplacement.',
    en: 'To book, change or cancel a trip.',
    es: 'Para reservar, modificar o cancelar un viaje.',
  },
};

export const documents: Doc[] = [
  {
    file: line99JanuarySchedule,
    category: 'schedules',
    title: { fr: 'Nouvel horaire — ligne 99', en: 'New schedule — line 99', es: 'Nuevo horario — línea 99' },
    note: {
      fr: 'À compter du 4 janvier 2027',
      en: 'Starting January 4, 2027',
      es: 'A partir del 4 de enero de 2027',
    },
  },
  {
    file: 'decharge-parentale.pdf',
    category: 'communobus',
    title: {
      fr: 'Décharge parentale — transport collectif d’un enfant mineur',
      en: 'Parental consent form — public transit for a minor',
      es: 'Formulario de consentimiento parental — transporte colectivo de menores',
    },
  },
  {
    file: 'Horaires-lignes-10-30-99_du-3-nov-2025_v2.pdf',
    category: 'schedules',
    title: {
      fr: 'Horaires — lignes 10, 30 et 99',
      en: 'Schedules — lines 10, 30 and 99',
      es: 'Horarios — líneas 10, 30 y 99',
    },
    note: {
      fr: 'Pour la ligne 99, cet horaire s’applique jusqu’au 3 janvier 2027.',
      en: 'For line 99, this schedule applies through January 3, 2027.',
      es: 'Para la línea 99, este horario se aplica hasta el 3 de enero de 2027.',
    },
  },
  {
    file: 'Horaire-ligne-338_v2.pdf',
    category: 'schedules',
    title: {
      fr: 'Horaire — ligne 338, direction Vaudreuil',
      en: 'Schedule — line 338, towards Vaudreuil',
      es: 'Horario — línea 338, dirección Vaudreuil',
    },
    note: {
      fr: 'Sur réservation',
      en: 'By reservation',
      es: 'Con reserva',
    },
  },
  {
    file: 'Horaire-Sainte-Martine_des-17-aout-2026.pdf',
    category: 'schedules',
    title: {
      fr: 'Horaire — desserte de Sainte-Martine',
      en: 'Schedule — Sainte-Martine service',
      es: 'Horario — servicio a Sainte-Martine',
    },
    note: {
      fr: 'En service dès le 17 août 2026',
      en: 'Service starts 17 August 2026',
      es: 'En servicio desde el 17 de agosto de 2026',
    },
  },
  {
    file: 'Communobus-reservation-et-billetterie.pdf',
    category: 'communobus',
    title: {
      fr: 'Communobus — réservation et billetterie',
      en: 'Communobus — reservation and ticketing',
      es: 'Communobus — reserva y boletería',
    },
    /* Le document imprime le 450 370-0155, qui est la ligne du transport
       adapte. Tant qu'il n'est pas reedite, la note donne le bon numero au
       moment du telechargement. */
    note: {
      fr: 'Réservation du Communobus : 450 370-0600',
      en: 'Communobus booking: 450 370-0600',
      es: 'Reserva del Communobus: 450 370-0600',
    },
  },
  {
    file: 'Description-du-service.pdf',
    category: 'communobus',
    title: {
      fr: 'Description du service',
      en: 'Description of service',
      es: 'Descripción del servicio',
    },
  },
  {
    file: 'Application-Transit.pdf',
    category: 'communobus',
    title: {
      fr: 'Application Transit — mode d’emploi',
      en: 'Transit app — how it works',
      es: 'Aplicación Transit — cómo funciona',
    },
  },
  transportRequest,
  outsideFareGuide,
  {
    file: 'TA_Criteres-admission.pdf',
    category: 'adapted',
    title: {
      fr: 'Critères d’admission',
      en: 'Eligibility criteria',
      es: 'Criterios de admisión',
    },
  },
  {
    file: 'TA_Demande-admission_FR.pdf',
    category: 'adapted',
    title: {
      fr: 'Demande d’admission au transport adapté',
      en: 'Paratransit eligibility application (French)',
      es: 'Solicitud de admisión al transporte adaptado (francés)',
    },
  },
  {
    file: 'TA_Application-for-paratransit-eligibility_EN.pdf',
    category: 'adapted',
    title: {
      fr: 'Demande d’admission — version anglaise',
      en: 'Application for paratransit eligibility',
      es: 'Solicitud de admisión — versión en inglés',
    },
  },
  {
    file: 'TA_Information-complementaire_attestation-incapacites.pdf',
    category: 'adapted',
    title: {
      fr: 'Information complémentaire — attestation des incapacités',
      en: 'Additional information — attestation of disabilities',
      es: 'Información complementaria — certificación de incapacidades',
    },
  },
  {
    file: 'TA_Demande-transport-hors-territoire.pdf',
    category: 'adapted',
    title: {
      fr: 'Demande de transport hors territoire',
      en: 'Out-of-territory transportation request',
      es: 'Solicitud de transporte fuera del territorio',
    },
  },
  {
    file: 'TA_Feuille-informations-a-completer.pdf',
    category: 'adapted',
    title: {
      fr: 'Feuille d’informations à compléter',
      en: 'Information sheet to complete',
      es: 'Hoja de información para completar',
    },
  },
  {
    file: 'Guide-usager-transport-adapte_FR.pdf',
    category: 'adapted',
    title: {
      fr: 'Guide de l’usager',
      en: 'User guide (French)',
      es: 'Guía del usuario (francés)',
    },
  },
  {
    file: 'Guide-usager-transport-adapte_EN.pdf',
    category: 'adapted',
    title: {
      fr: 'Guide de l’usager — version anglaise',
      en: 'User guide',
      es: 'Guía del usuario (inglés)',
    },
  },
  {
    file: 'Politique-confidentialite-Loi-25.pdf',
    category: 'policies',
    title: {
      fr: 'Loi 25 — politique de confidentialité',
      en: 'Law 25 — privacy policy',
      es: 'Ley 25 — política de privacidad',
    },
  },
  {
    file: 'Politique-qualite-de-services.pdf',
    category: 'policies',
    title: {
      fr: 'Politique de qualité de services',
      en: 'Service quality policy',
      es: 'Política de calidad de servicio',
    },
  },
  {
    file: 'Politique-prevention-harcelement.pdf',
    category: 'policies',
    title: {
      fr: 'Politique de prévention du harcèlement psychologique ou sexuel',
      en: 'Policy on preventing psychological and sexual harassment',
      es: 'Política de prevención del acoso psicológico o sexual',
    },
  },
  {
    file: 'Politique-captation-images.pdf',
    category: 'policies',
    title: {
      fr: 'Politique de captation d’images',
      en: 'Image capture policy',
      es: 'Política de captación de imágenes',
    },
  },
];

export const privacyDoc = '/documents/Politique-confidentialite-Loi-25.pdf';
