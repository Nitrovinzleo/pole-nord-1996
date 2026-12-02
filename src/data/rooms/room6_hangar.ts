import { RoomDef } from '../../engine/types';

export const room6Hangar: RoomDef = {
  id: 'room6',
  index: 6,
  name: 'Salle 6 — Hangar des Traîneaux & Écurie de Randolf',
  shortName: 'Hangar Randolf',
  bgAsset: './assets/rooms/room6.png',
  spawnX: 7,
  spawnY: 13,
  spawnDir: 'up',
  grid: [
    '################',
    '################',
    '################',
    '#####.....######',
    '#####..........#',
    '######.........#',
    '######.....###.#',
    '######.....###.#',
    '######.........#',
    '######.........#',
    '######....######',
    '#####.....######',
    '#####.....######',
    '####......######',
    '######...#######',
    '######...#######',
  ],
  npcs: [
    {
      id: 'npc_randolf',
      name: 'Randolf',
      x: 10,
      y: 7,
      sprite: 'randolf',
      spriteSaved: 'randolf',
      scale: 0.78,
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Randolf',
                portrait: 'randolf',
                text: "*Ses bois brillent de mille couleurs !* « BRRR-HIII ! » (Traduction : Les guirlandes sont à 100 %, le traîneau est prêt à décoller ! Merci Nicolas !)",
              },
            },
          };
        }
        if (state.flags.randolf_freed) {
          return {
            startId: 'freed',
            tree: {
              freed: {
                id: 'freed',
                speaker: 'Randolf',
                portrait: 'randolf',
                text: "*Renifle joyeusement* (Traduction : Regarde sous le siège du grand traîneau rouge à gauche pour l'Ancienne Carte de Vol de Monsieur Noël, puis rééquilibre les 5 fusibles en haut à droite !)",
              },
            },
          };
        }
        return {
          startId: 'r1',
          tree: {
            r1: {
              id: 'r1',
              speaker: 'Randolf',
              portrait: 'randolf',
              text: "*Pédale péniblement sur le vélo-générateur corporate, ses bois clignotant faiblement* « Hnnn-grrr… »",
              choices: [
                {
                  label: 'Débrancher les câbles du vélo-générateur !',
                  nextNodeId: 'unplug',
                  isOptimal: true,
                },
                {
                  label: 'Pédale plus vite, on manque de lumière !',
                  nextNodeId: 'angry',
                },
              ],
            },
            angry: {
              id: 'angry',
              speaker: 'Randolf',
              portrait: 'randolf',
              text: "*Te jette un regard noir et fait clignoter une ampoule rouge de colère* (Mauvaise idée, Nicolas…)",
            },
            unplug: {
              id: 'unplug',
              speaker: 'Randolf',
              portrait: 'randolf',
              text: "*CLAC ! Les câbles tombent !* Randolf saute du vélo et te lèche la joue ! Mais le secteur passe sur batterie de secours : il faut rééquilibrer le tableau des 5 fusibles muraux pour dégeler la porte de garage !",
              setFlag: 'randolf_freed',
              nextNodeId: 'tip',
            },
            tip: {
              id: 'tip',
              speaker: 'Randolf',
              portrait: 'randolf',
              text: "*Il pointe du museau le siège du grand traîneau rouge à gauche* (Il veut te montrer un secret caché sous le siège !)",
            },
          },
        };
      },
    },
  ],
  hotspots: [
    {
      id: 'hs_sleigh_map',
      label: 'Siège du Traîneau',
      x: 5,
      y: 7,
      w: 1,
      h: 3,
      sparkle: true,
      sparkleCondition: (s) => !s.clues.includes('clue_flight_map'),
      onInteract: (state) => {
        if (!state.flags.randolf_freed) {
          return {
            startId: 'locked',
            tree: {
              locked: {
                id: 'locked',
                speaker: 'Grand Traîneau',
                text: "Le traîneau est immobile sous sa bâche. Libère d'abord Randolf de cet horrible vélo-générateur !",
              },
            },
          };
        }
        return {
          startId: 'map',
          tree: {
            map: {
              id: 'map',
              speaker: 'Ancienne Carte de Vol de Monsieur Noël',
              portrait: 'nicolas_happy',
              text: "Sous le coussin rouge : l'Ancienne Carte de Vol ! Elle prouve que la magie du Flocon suffit à alléger la charge des 8 milliards d'enfants sans jamais épuiser les lutins ! (Preuve #5 ajoutée au CARNET !)",
              giveClue: 'clue_flight_map',
            },
          },
        };
      },
    },
    {
      id: 'hs_fuse_panel',
      label: 'Tableau des 5 Fusibles',
      x: 12,
      y: 4,
      w: 2,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.flags.room6_door_open,
      onInteract: (state) => {
        if (!state.flags.randolf_freed) {
          return {
            startId: 'first',
            tree: {
              first: {
                id: 'first',
                speaker: 'Tableau Électrique',
                text: "Débranche d'abord Randolf du vélo-générateur avant de toucher aux fusibles, sinon tu vas le secouer !",
              },
            },
          };
        }
        if (state.flags.room6_door_open) {
          return {
            startId: 'ok',
            tree: {
              ok: {
                id: 'ok',
                speaker: 'Tableau Électrique',
                text: "Tous les fusibles sont au vert ! La grande porte de garage vers le Quai Polaire est dégelée.",
              },
            },
          };
        }
        return {
          startId: 'fuses',
          tree: {
            fuses: {
              id: 'fuses',
              speaker: 'Tableau des 5 Fusibles ON/OFF',
              text: "Passe les 5 interrupteurs au VERT pour alimenter le dégivrage de la porte de garage. Attention : chaque interrupteur inverse aussi ses voisins !",
              choices: [
                { label: 'Manipuler les fusibles', openPuzzle: 'room6_fuses' },
                { label: 'Reculer' },
              ],
            },
          },
        };
      },
    },
  ],
  exits: [
    {
      id: 'exit_to_room5',
      x: 6,
      y: 15,
      w: 3,
      h: 1,
      targetRoom: 'room5',
      targetX: 13,
      targetY: 3,
      targetDir: 'down',
    },
    {
      id: 'exit_to_room7',
      x: 6,
      y: 3,
      w: 3,
      h: 1,
      targetRoom: 'room7',
      targetX: 7,
      targetY: 14,
      targetDir: 'up',
      requiredFlag: 'room6_door_open',
      lockedMessage:
        'La grande porte de garage est bloquée par la glace ! Libère Randolf puis rééquilibre le tableau des 5 fusibles en haut à droite.',
    },
  ],
};
