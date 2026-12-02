import { RoomDef } from '../../engine/types';

export const room8Conseil: RoomDef = {
  id: 'room8',
  index: 8,
  name: 'Salle 8 — Conseil des Anciens & Cœur du Flocon Magique',
  shortName: 'Conseil & Flocon',
  bgAsset: './assets/rooms/room8.png',
  spawnX: 7,
  spawnY: 13,
  spawnDir: 'up',
  grid: [
    '################',
    '################',
    '################',
    '################',
    '#####......#####',
    '#####......#####',
    '####........####',
    '####........####',
    '####..####..####',
    '####..####..####',
    '####..####..####',
    '####..####..####',
    '####........####',
    '####........####',
    '######....######',
    '######....######',
  ],
  npcs: [
    {
      id: 'npc_victorien',
      name: 'Le Père Noël Victorien',
      x: 6,
      y: 7,
      sprite: 'victorien',
      spriteSaved: 'victorien',
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Le Père Noël Victorien',
                portrait: 'victorien',
                text: "*Rajuste son haut-de-forme en rougissant* Hmph… j'admets que… le bonheur des lutins améliore aussi la magie de Noël. File vers le Portail en Salle 1, jeune homme !",
              },
            },
          };
        }
        if (state.flags.council_convinced) {
          return {
            startId: 'beat',
            tree: {
              beat: {
                id: 'beat',
                speaker: 'Le Père Noël Victorien',
                portrait: 'victorien',
                text: "Mon monocle… ce rire d'enfant m'a fait perdre mon sérieux ! Approche du cylindre du Flocon Magique au centre si tu l'oses !",
              },
            },
          };
        }
        const hasSnowglobe = state.inventory.includes('item_snowglobe');
        return {
          startId: 'v1',
          tree: {
            v1: {
              id: 'v1',
              speaker: 'Le Père Noël Victorien',
              portrait: 'victorien',
              text: "HALTE NICOLAS ! Selon l'Article 12 du Règlement de Noël 1896, le Flocon Magique reste sous verre et les lutins DOIVENT produire 4 000 jouets par heure ! Qu'as-tu à répondre ?",
              choices: [
                {
                  label: 'Article 12 contredit : tes quotas vident les jouets de leur âme ! (Preuves #1 & #2)',
                  nextNodeId: 'v2',
                  isOptimal: true,
                },
                {
                  label: "S'il te plaît, sois gentil avec eux…",
                  nextNodeId: 'v_fail',
                },
              ],
            },
            v_fail: {
              id: 'v_fail',
              speaker: 'Le Père Noël Victorien',
              portrait: 'victorien',
              text: "De la sensiblerie ! L'Article 12 du Règlement 1896 ne tolère que les faits ! Reviens avec des arguments solides !",
            },
            v2: {
              id: 'v2',
              speaker: 'Le Père Noël Victorien',
              portrait: 'victorien',
              text: "Hmph ! Et si les lutins sont devenus des « légumes », c'est certainement une simple grippe saisonnière !",
              choices: [
                {
                  label: "Faux ! Le Dossier Médical & la Carte de Vol prouvent qu'ils manquent de magie et de joie ! (Preuves #3 & #5)",
                  nextNodeId: 'v3',
                  isOptimal: true,
                },
                {
                  label: 'Oui, il faudrait juste des vitamines.',
                  nextNodeId: 'v_fail',
                },
              ],
            },
            v3: {
              id: 'v3',
              speaker: 'Le Père Noël Victorien',
              portrait: 'victorien',
              text: "IMPOSSIBLE ! Même avec toutes tes preuves, les 8 milliards d'enfants ne croient plus à la magie simple ! Le Règlement 1896 est absolu !",
              choices: [
                ...(hasSnowglobe
                  ? [
                      {
                        label: 'Secouer la Boule à Neige « Éclat de Rire d\'Enfant » !',
                        nextNodeId: 'v4_win',
                        isOptimal: true,
                      },
                    ]
                  : []),
                {
                  label: 'Il me manque un vrai rire d\'enfant (Quai Polaire !)',
                  nextNodeId: 'v_need_globe',
                },
              ],
            },
            v_need_globe: {
              id: 'v_need_globe',
              speaker: 'Nicolas',
              portrait: 'nicolas_shock',
              text: "(Je dois redescendre sur le Quai Polaire en Salle 7 parler à Tim-Tim et Rufus pour obtenir la Boule à Neige « Éclat de Rire » !)",
            },
            v4_win: {
              id: 'v4_win',
              speaker: 'Le Père Noël Victorien',
              portrait: 'victorien',
              text: "*Un éclat de rire cristallin résonne dans toute la salle ! Le haut-de-forme du Père Noël victorien saute en l'air !* QUOI ?! CETTE JOIE… JE… JE NE PEUX PLUS CONTREDIRE LE RÈGLEMENT !",
              setFlag: 'council_convinced',
              nextNodeId: 'mn_join',
            },
            mn_join: {
              id: 'mn_join',
              speaker: 'Monsieur Noël',
              portrait: 'monsieur_noel',
              text: "*Ses énormes moustaches frémissent de bonheur* Bravo Nicolas ! J'aurais dû t'écouter plus tôt ! Maintenant approche du CYLINDRE DU FLOCON MAGIQUE au centre pour briser la cloche par résonance !",
            },
          },
        };
      },
    },
    {
      id: 'npc_monsieur_noel',
      name: 'Monsieur Noël',
      x: 9,
      y: 7,
      sprite: 'monsieur_noel',
      spriteSaved: 'monsieur_noel',
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Monsieur Noël',
                portrait: 'monsieur_noel',
                text: "Ho ho ho ! Tu es un vrai Père Noël, Nicolas ! Retraverse les salles pour voir tous les lutins reboostés, puis rejoins le Portail en Salle 1 !",
              },
            },
          };
        }
        if (state.flags.snowflake_freed) {
          return {
            startId: 'term',
            tree: {
              term: {
                id: 'term',
                speaker: 'Monsieur Noël',
                portrait: 'monsieur_noel',
                text: "La cloche est brisée ! Va vite au TERMINAL DE DIRECTION juste derrière moi pour abolir les Quotas 1996 et lancer l'onde magique !",
              },
            },
          };
        }
        if (state.flags.council_convinced) {
          return {
            startId: 'ok',
            tree: {
              ok: {
                id: 'ok',
                speaker: 'Monsieur Noël',
                portrait: 'monsieur_noel',
                text: "Je te couvre, Nicolas ! Utilise la Boule à Neige et le Thermomètre à Magie sur le cylindre du Flocon Magique au centre de la pièce !",
              },
            },
          };
        }
        return {
          startId: 'wait',
          tree: {
            wait: {
              id: 'wait',
              speaker: 'Monsieur Noël',
              portrait: 'monsieur_noel',
              text: "Ah, Nicolas… Le Père Noël victorien a repris le contrôle avec son Règlement 1896. Tiens-lui tête en QCM avec tes preuves et montre-lui que la vraie magie existe encore !",
            },
          },
        };
      },
    },
  ],
  hotspots: [
    {
      id: 'hs_snowflake_core',
      label: 'Cylindre du Flocon Magique',
      x: 6,
      y: 8,
      w: 4,
      h: 4,
      sparkle: true,
      sparkleCondition: (s) => !s.flags.snowflake_freed,
      onInteract: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'free',
            tree: {
              free: {
                id: 'free',
                speaker: 'Cœur du Flocon Magique',
                portrait: 'nicolas_happy',
                text: "Le Flocon Magique rayonne librement dans toute l'usine ! Tous les lutins sont reboostés en énergie pour Noël !",
              },
            },
          };
        }
        if (!state.flags.council_convinced) {
          return {
            startId: 'block',
            tree: {
              block: {
                id: 'block',
                speaker: 'Cylindre Blindé',
                text: "Le Père Noël victorien bloque l'accès ! Confronte-le d'abord en QCM avec tes preuves et la Boule à Neige.",
              },
            },
          };
        }
        if (state.flags.snowflake_freed) {
          return {
            startId: 'next',
            tree: {
              next: {
                id: 'next',
                speaker: 'Flocon Magique Libéré',
                text: "La cloche de verre est brisée ! Il ne reste plus qu'à choisir la nouvelle règle de l'usine sur le TERMINAL DE DIRECTION (au bureau tout en haut) !",
              },
            },
          };
        }
        return {
          startId: 'shatter_ask',
          tree: {
            shatter_ask: {
              id: 'shatter_ask',
              speaker: 'Cylindre du Flocon Magique',
              portrait: 'nicolas_happy',
              text: "Le Thermomètre à Magie et la Boule à Neige « Éclat de Rire » vibrent à l'unisson devant la cloche de verre !",
              choices: [
                {
                  label: 'Amplifier l\'Éclat de Rire pour briser la cloche par résonance !',
                  nextNodeId: 'shatter_do',
                  isOptimal: true,
                },
                { label: 'Attendre un instant' },
              ],
            },
            shatter_do: {
              id: 'shatter_do',
              speaker: 'CRAAAC-TING !!',
              portrait: 'nicolas_happy',
              text: "La cloche de verre éclate en mille paillettes inoffensives ! Le Flocon Magique s'élève en brillant ! Va vite valider la NOUVELLE RÈGLE sur le Terminal de Direction (au bureau en haut) !",
              setFlag: 'snowflake_freed',
            },
          },
        };
      },
    },
    {
      id: 'hs_director_terminal',
      label: 'Terminal de Direction',
      x: 7,
      y: 5,
      w: 3,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => Boolean(s.flags.snowflake_freed) && !s.factorySaved,
      onInteract: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'done',
            tree: {
              done: {
                id: 'done',
                speaker: 'Terminal de Direction',
                text: "PROTOCOLE ACTIF : « Rythme Humain, Pauses & Magie Partagée du Flocon ». Redescends admirer toute l'usine reboostée jusqu'au Portail en Salle 1 !",
              },
            },
          };
        }
        if (!state.flags.snowflake_freed) {
          return {
            startId: 'wait',
            tree: {
              wait: {
                id: 'wait',
                speaker: 'Terminal de Direction',
                text: "Le terminal affiche « PROTOCOLE QUOTAS 1996 VERROUILLÉ ». Convaincs d'abord le Conseil et libère le Flocon Magique au centre !",
              },
            },
          };
        }
        return {
          startId: 'open_term',
          tree: {
            open_term: {
              id: 'open_term',
              speaker: 'Terminal de Direction',
              portrait: 'nicolas_happy',
              text: "Accès Administrateur Père Noël débloqué ! Choisis la nouvelle règle de l'Usine du Pôle Nord pour déclencher l'onde de réveil :",
              choices: [
                {
                  label: 'Ouvrir le Terminal de Direction',
                  openPuzzle: 'room8_terminal',
                },
                { label: 'Annuler' },
              ],
            },
          },
        };
      },
    },
  ],
  exits: [
    {
      id: 'exit_to_room7',
      x: 6,
      y: 15,
      w: 4,
      h: 1,
      targetRoom: 'room7',
      targetX: 7,
      targetY: 5,
      targetDir: 'down',
    },
  ],
};
