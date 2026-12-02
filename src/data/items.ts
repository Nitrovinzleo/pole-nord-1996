import { ItemDef } from '../engine/types';

export const ITEMS: Record<string, ItemDef> = {
  // === OBJETS DU SAC ===
  item_note_rh: {
    id: 'item_note_rh',
    name: 'Note RH du Hall',
    category: 'item',
    roomFound: 'Salle 1 — Hall & Portail',
    description:
      'Ordre officiel du digicode d\'atelier : 1) Population (en milliards), 2) Record de jours sans burn-out, 3) Heure du 1er shift, 4) Tasses de café froid du guichet.',
  },
  item_broken_toy: {
    id: 'item_broken_toy',
    name: 'Jouet sans visage',
    category: 'item',
    roomFound: 'Salle 2 — Atelier Jouets',
    description:
      'Une poupée en bois tout droit sortie de la chaîne : aucune peinture, aucun sourire. Preuve concrète de la production déshumanisée.',
  },
  item_dorm_key: {
    id: 'item_dorm_key',
    name: 'Clé du Dortoir',
    category: 'item',
    roomFound: 'Salle 2 — Atelier Jouets',
    description:
      'Trouvée dans le casier d\'Edgar. Ouvre la porte blindée vers la Salle de Pause & Dortoir des Lutins.',
  },
  item_filter: {
    id: 'item_filter',
    name: 'Filtre à café propre',
    category: 'item',
    roomFound: 'Salle 3 — Pause & Dortoir',
    description:
      'Planqué sous le matelas du lit du fond gauche (exactement l\'opposé de ce que prétendait Contrario).',
  },
  item_thermos: {
    id: 'item_thermos',
    name: 'Thermos d\'eau chaude',
    category: 'item',
    roomFound: 'Salle 3 — Pause & Dortoir',
    description:
      'Seul liquide encore au-dessus de 0 °C dans toute l\'usine. Parfait pour relancer la machine à café.',
  },
  item_coffee_bean: {
    id: 'item_coffee_bean',
    name: 'Grain de café secret',
    category: 'item',
    roomFound: 'Salle 3 — Pause & Dortoir',
    description:
      'Variété « Éveil Polaire 1996 », cachée tout en haut du dortoir de droite.',
  },
  item_hr_badge: {
    id: 'item_hr_badge',
    name: 'Badge d\'Accès RH',
    category: 'item',
    roomFound: 'Salle 3 — Pause & Dortoir',
    description:
      'Recraché par la machine à café ! Déverrouille les Bureaux RH & Archives de Solange Folichon.',
  },
  item_magic_thermo: {
    id: 'item_magic_thermo',
    name: 'Thermomètre à Magie',
    category: 'item',
    roomFound: 'Salle 5 — Infirmerie',
    description:
      'Capteur de fréquence féerique. Indique que les lutins ne répondent plus qu\'à une fréquence : le rire authentique + l\'éclat du Flocon Magique.',
  },
  item_elevator_key: {
    id: 'item_elevator_key',
    name: 'Clé du Monte-Charge',
    category: 'item',
    roomFound: 'Salle 7 — Quai Polaire',
    description:
      'Récupérée au centre du lac gelé. Déverrouille l\'ascenseur privé vers la Salle du Conseil des Anciens.',
  },
  item_snowglobe: {
    id: 'item_snowglobe',
    name: 'Boule à Neige « Éclat de Rire »',
    category: 'item',
    roomFound: 'Salle 7 — Quai Polaire',
    description:
      'Confiée par Tim-Tim et Rufus. Renferme un vrai éclat de rire d\'enfant vibrant pile sur la fréquence du Thermomètre à Magie !',
  },

  // === PREUVES DU CARNET D'ENQUÊTE ===
  clue_quotas: {
    id: 'clue_quotas',
    name: 'Preuve #1 : Rapport Quotas 1996',
    category: 'clue',
    roomFound: 'Salle 2 — Atelier Jouets',
    description:
      'Cadence imposée de 4 000 jouets/heure. Temps de créativité ramené à 0 seconde. Les jouets n\'ont plus aucune âme.',
  },
  clue_old_photo: {
    id: 'clue_old_photo',
    name: 'Preuve #2 : Photo de Monsieur Noël',
    category: 'clue',
    roomFound: 'Salle 3 — Pause & Dortoir',
    description:
      'Ancienne photo cachée derrière une affiche corporate : autrefois, les lutins travaillaient à un rythme humain, avec pauses et éclats de rire.',
  },
  clue_medical_file: {
    id: 'clue_medical_file',
    name: 'Preuve #3 : Dossier Médical Secret',
    category: 'clue',
    roomFound: 'Salle 4 — Bureaux RH',
    description:
      'Les lutins n\'ont aucune maladie physique : leur batterie de magie de Noël s\'est vidée parce qu\'ils ne voient jamais la joie des enfants.',
  },
  clue_magic_freq: {
    id: 'clue_magic_freq',
    name: 'Preuve #4 : Fréquence de Réveil',
    category: 'clue',
    roomFound: 'Salle 5 — Infirmerie',
    description:
      'Le Thermomètre à Magie confirme une seule fréquence active chez les lutins-légumes : le rire d\'enfant amplifié par le Flocon Magique.',
  },
  clue_flight_map: {
    id: 'clue_flight_map',
    name: 'Preuve #5 : Carte de Vol de M. Noël',
    category: 'clue',
    roomFound: 'Salle 6 — Hangar de Randolf',
    description:
      'Prouve que le Flocon Magique libre suffit à alléger la charge des 8 milliards d\'enfants sans jamais épuiser un seul lutin.',
  },
  clue_child_laughter: {
    id: 'clue_child_laughter',
    name: 'Preuve #6 : Résonance du Rire',
    category: 'clue',
    roomFound: 'Salle 7 — Quai Polaire',
    description:
      'La Boule à Neige de Tim-Tim et Rufus vibre à l\'unisson avec le Flocon Magique — assez fort pour briser sa cloche de verre !',
  },
};
