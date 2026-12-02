import { RoomDef } from '../../engine/types';

export const room1Hall: RoomDef = {
  id: 'room1',
  index: 1,
  name: "Salle 1 — Hall d'Arrivée & Portail Gelé",
  shortName: 'Hall & Portail',
  bgAsset: './assets/rooms/room1.png',
  spawnX: 7,
  spawnY: 12,
  spawnDir: 'up',
  grid: [
    '################',
    '################',
    '#######..#######',
    '##............##',
    '#..............#',
    '#....######....#',
    '#....######....#',
    '#....######....#',
    '#....######....#',
    '#....######....#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#####......#####',
    '################',
  ],
  npcs: [
    {
      id: 'npc_rassi',
      name: 'Monsieur Rassi',
      x: 2,
      y: 4,
      sprite: 'elf_burnout_sit',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Monsieur Rassi',
                portrait: 'elf_happy',
                text: "NICOLAS ! Mes paupières se sont rouvertes d'un coup ! Le Portail de retour brille à nouveau au centre du Hall — fonce quand tu veux, ou viens fêter ça !",
              },
            },
          };
        }
        return {
          startId: 'intro',
          tree: {
            intro: {
              id: 'intro',
              speaker: 'Monsieur Rassi',
              portrait: 'elf_burnout',
              text: "Bzzzz… Bienvenue à SantaCorp… Je suis Monsieur Rassi… ou une courgette en salopette, je sais plus… Tu veux quoi ?",
              choices: [
                {
                  label: 'Allez, debout ! Noël est en retard !',
                  nextNodeId: 'bad_work',
                },
                {
                  label: "Tu as l'air vidé… ça va vraiment ?",
                  nextNodeId: 'empathy',
                  isOptimal: true,
                },
                {
                  label: 'Donne-moi le code de la porte Nord.',
                  nextNodeId: 'bad_code',
                },
              ],
            },
            bad_work: {
              id: 'bad_work',
              speaker: 'Monsieur Rassi',
              portrait: 'elf_burnout',
              text: "*Soupir glacial* « Noël est en retard »… On dirait le Père Noël victorien… Laisse-moi végéter dans mon coin…",
            },
            bad_code: {
              id: 'bad_code',
              speaker: 'Monsieur Rassi',
              portrait: 'elf_burnout',
              text: "Le code ? J'ai oublié mon propre prénom depuis le 3e milliard d'humains… Essaie au moins de me parler gentiment…",
            },
            empathy: {
              id: 'empathy',
              speaker: 'Monsieur Rassi',
              portrait: 'elf_burnout',
              text: "Hein ? Personne m'a demandé si ça allait depuis 1994… On est tous devenus des légumes ici. Trop d'enfants, trop de quotas…",
              choices: [
                {
                  label: 'Comment tu tiens au guichet ?',
                  nextNodeId: 'coffee_clue',
                  isOptimal: true,
                },
                {
                  label: 'Tu devrais faire du yoga corporate.',
                  nextNodeId: 'bad_work',
                },
              ],
            },
            coffee_clue: {
              id: 'coffee_clue',
              speaker: 'Monsieur Rassi',
              portrait: 'elf_burnout',
              text: "NEUF… Neuf tasses de café froid par nuit. C'est même le 4e chiffre du digicode de l'atelier… Maintenant laisse-moi fixer ce carrelage…",
              setFlag: 'rassi_gave_digit',
            },
          },
        };
      },
    },
  ],
  hotspots: [
    {
      id: 'hs_portal',
      label: 'Portail Gelé',
      x: 5,
      y: 5,
      w: 6,
      h: 5,
      sparkle: true,
      onInteract: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'win_prompt',
            tree: {
              win_prompt: {
                id: 'win_prompt',
                speaker: 'Portail de Retour',
                portrait: 'nicolas_happy',
                text: "Le Portail rayonne d'une lumière dorée ! L'usine tourne à plein régime et tous les lutins sourient. Prêt à rentrer chez toi, Nicolas ?",
                choices: [
                  {
                    label: 'OUI ! Franchir le Portail !',
                    nextNodeId: 'go_win',
                  },
                  {
                    label: 'Pas encore, je veux revisiter l\'usine.',
                    nextNodeId: 'stay',
                  },
                ],
              },
              go_win: {
                id: 'go_win',
                speaker: 'Nicolas',
                portrait: 'nicolas_happy',
                text: "Mission accomplie ! Joyeux Noël à tous les lutins !",
                triggerVictory: true,
              },
              stay: {
                id: 'stay',
                speaker: 'Nicolas',
                portrait: 'nicolas_happy',
                text: "Allons saluer tout le monde dans les salles d'abord !",
              },
            },
          };
        }
        return {
          startId: 'frozen',
          tree: {
            frozen: {
              id: 'frozen',
              speaker: 'Portail Gelé',
              portrait: 'nicolas_shock',
              text: "ÉCRAN D'ERREUR 1996 : « POPULATION MONDIALE > QUOTA LUTINS. Énergie de Noël à 0 %. Réveillez l'usine et trouvez la solution au Cœur du Flocon pour rentrer ! »",
            },
          },
        };
      },
    },
    {
      id: 'hs_counter_pop',
      label: 'Compteur Mondial',
      x: 1,
      y: 2,
      w: 2,
      h: 1,
      sparkle: true,
      onInteract: () => ({
        startId: 'pop',
        tree: {
          pop: {
            id: 'pop',
            speaker: 'Compteur Démographique',
            text: "Afficheur rouge clignotant : « 8 MILLIARDS D'ENFANTS — OBJECTIF : 100 % ». Le chiffre [ 8 ] clignote frénétiquement.",
          },
        },
      }),
    },
    {
      id: 'hs_board_burnout',
      label: 'Tableau Corporate',
      x: 11,
      y: 2,
      w: 2,
      h: 1,
      sparkle: true,
      onInteract: () => ({
        startId: 'board',
        tree: {
          board: {
            id: 'board',
            speaker: 'Tableau RH',
            text: "Panneau lumineux : « RECORD DE JOURS SANS BURN-OUT : 000 ». Un post-it griffonné indique : « 2e chiffre = notre beau score : [ 0 ] ».",
          },
        },
      }),
    },
    {
      id: 'hs_clock',
      label: 'Pointeuse Murale',
      x: 14,
      y: 2,
      w: 2,
      h: 2,
      sparkle: true,
      onInteract: () => ({
        startId: 'clock',
        tree: {
          clock: {
            id: 'clock',
            speaker: 'Pointeuse Grippée',
            text: "L'aiguille est gelée sur [ 04:00 ] du matin. Autocollant : « Début du 1er shift des lutins : 4h pile. Cligner des yeux compte comme une pause. »",
          },
        },
      }),
    },
    {
      id: 'hs_note_rh',
      label: 'Note RH au sol',
      x: 6,
      y: 11,
      w: 2,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.inventory.includes('item_note_rh'),
      onInteract: () => ({
        startId: 'note',
        tree: {
          note: {
            id: 'note',
            speaker: 'Note RH froissée',
            portrait: 'nicolas_happy',
            text: "« Rappel code porte Atelier : 1) Population en milliards, 2) Jours sans burn-out, 3) Heure du 1er shift, 4) Tasses de café de Rassi au guichet. » (Ajouté au SAC !)",
            giveItem: 'item_note_rh',
          },
        },
      }),
    },
  ],
  exits: [
    {
      id: 'exit_to_room2',
      x: 7,
      y: 2,
      w: 2,
      h: 1,
      targetRoom: 'room2',
      targetX: 7,
      targetY: 13,
      targetDir: 'up',
      requiredFlag: 'room1_door_open',
      lockedMessage:
        "La porte blindée vers l'Atelier Jouets exige un code PIN à 4 chiffres !",
      lockedPuzzle: 'room1_digicode',
    },
  ],
};
