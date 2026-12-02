import { RoomDef } from '../../engine/types';

export const room3Dortoir: RoomDef = {
  id: 'room3',
  index: 3,
  name: 'Salle 3 — Salle de Pause & Dortoir des Lutins',
  shortName: 'Pause & Dortoir',
  bgAsset: './assets/rooms/room3.png',
  spawnX: 7,
  spawnY: 13,
  spawnDir: 'up',
  grid: [
    '################',
    '################',
    '###........#####',
    '###........#####',
    '###...####..####',
    '###...####..####',
    '###..........###',
    '###..........###',
    '###..######..###',
    '###..######..###',
    '###..######..###',
    '###..######..###',
    '###..........###',
    '###..........###',
    '######....######',
    '######....######',
  ],
  npcs: [
    {
      id: 'npc_contrario',
      name: 'Contrario',
      x: 3,
      y: 6,
      sprite: 'elf_burnout',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Contrario',
                portrait: 'elf_happy',
                text: "Je suis TELLEMENT triste que tu nous aies sauvés ! …Non, attends : cette fois je dis VRAIMENT la vérité : MERCI NICOLAS !",
              },
            },
          };
        }
        return {
          startId: 'c1',
          tree: {
            c1: {
              id: 'c1',
              speaker: 'Contrario',
              portrait: 'elf_burnout',
              text: "Oh oui, je déborde d'énergie ! Surtout n'essaie PAS de réparer la machine à café, il n'y a AUCUN Badge RH coincé dedans… *bâille*",
              choices: [
                {
                  label: 'Où est le filtre à café ?',
                  nextNodeId: 'ask_filter',
                  isOptimal: true,
                },
                {
                  label: "Où trouver de l'eau chaude ?",
                  nextNodeId: 'ask_water',
                  isOptimal: true,
                },
                {
                  label: 'Et le grain de café secret ?',
                  nextNodeId: 'ask_bean',
                  isOptimal: true,
                },
                { label: 'Laisse tomber…' },
              ],
            },
            ask_filter: {
              id: 'ask_filter',
              speaker: 'Contrario',
              portrait: 'elf_burnout',
              text: "Le filtre ? Il est CERTAINEMENT tout en haut à droite ! Et surtout PAS planqué au pied du lit tout en BAS À GAUCHE !",
              nextNodeId: 'c1',
            },
            ask_water: {
              id: 'ask_water',
              speaker: 'Contrario',
              portrait: 'elf_burnout',
              text: "Il n'y a JAMAIS de thermos d'eau chaude posé au milieu de la GRANDE TABLE CENTRALE. Inutile d'y regarder.",
              nextNodeId: 'c1',
            },
            ask_bean: {
              id: 'ask_bean',
              speaker: 'Contrario',
              portrait: 'elf_burnout',
              text: "Le grain secret ? Personne ne l'a caché près du lit tout en HAUT À DROITE. Surtout ne vérifie pas là-bas.",
              nextNodeId: 'c1',
            },
          },
        };
      },
    },
    {
      id: 'npc_dorm_1',
      name: 'Lutin Somnolent',
      x: 4,
      y: 9,
      sprite: 'elf_burnout_sit',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => ({
        startId: 's',
        tree: {
          s: {
            id: 's',
            speaker: 'Lutin Somnolent',
            portrait: state.factorySaved ? 'elf_happy' : 'elf_burnout',
            text: state.factorySaved
              ? "Une vraie pause chocolat chaud ! C'est le plus beau Noël de ma vie !"
              : "Contrario dit toujours l'inverse de la vérité… même quand il est à deux doigts du coma…",
          },
        },
      }),
    },
    {
      id: 'npc_dorm_2',
      name: 'Lutin Éteint',
      x: 11,
      y: 9,
      sprite: 'elf_burnout_sit',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => ({
        startId: 's',
        tree: {
          s: {
            id: 's',
            speaker: 'Lutin Éteint',
            portrait: state.factorySaved ? 'elf_happy' : 'elf_burnout',
            text: state.factorySaved
              ? "On a retiré toutes les affiches horribles du mur !"
              : "Regarde derrière l'affiche du mur en haut à gauche… il y a un souvenir de l'époque où on souriait…",
          },
        },
      }),
    },
  ],
  hotspots: [
    {
      id: 'hs_coffee_machine',
      label: 'Machine à Café HS',
      x: 6,
      y: 5,
      w: 4,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.flags.room3_door_open,
      onInteract: (state) => {
        if (state.flags.room3_door_open) {
          return {
            startId: 'done',
            tree: {
              done: {
                id: 'done',
                speaker: 'Machine à Café',
                text: "La machine ronronne doucement. Tu as déjà récupéré le Badge RH ! La porte vers les Bureaux RH (en haut à droite) est ouverte.",
              },
            },
          };
        }
        const hasAll =
          state.inventory.includes('item_filter') &&
          state.inventory.includes('item_thermos') &&
          state.inventory.includes('item_coffee_bean');

        if (!hasAll) {
          const missing: string[] = [];
          if (!state.inventory.includes('item_filter')) missing.push('Filtre propre');
          if (!state.inventory.includes('item_thermos')) missing.push('Eau chaude');
          if (!state.inventory.includes('item_coffee_bean')) missing.push('Grain secret');
          return {
            startId: 'need',
            tree: {
              need: {
                id: 'need',
                speaker: 'Machine à Café HS',
                text: `Quelque chose de métallique brille dans le broyeur ! Pour la relancer et l'éjecter, il manque : ${missing.join(', ')}. (Parle à Contrario !)`,
              },
            },
          };
        }
        return {
          startId: 'fix',
          tree: {
            fix: {
              id: 'fix',
              speaker: 'Machine à Café',
              portrait: 'nicolas_happy',
              text: "PFFFFCHHHH ! La machine redémarre et recrache un BADGE D'ACCÈS RH coincé dans le broyeur ! La porte vers la Salle 4 (tout en haut) se déverrouille !",
              giveItem: 'item_hr_badge',
              setFlag: 'room3_door_open',
            },
          },
        };
      },
    },
    {
      id: 'hs_poster_photo',
      label: 'Affiche Corporate',
      x: 3,
      y: 2,
      w: 2,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.clues.includes('clue_old_photo'),
      onInteract: () => ({
        startId: 'p',
        tree: {
          p: {
            id: 'p',
            speaker: 'Derrière l\'affiche « LE SOMMEIL EST UN MYTHE »',
            portrait: 'nicolas_happy',
            text: "Une vieille photo de l'époque de Monsieur Noël ! Les lutins y travaillaient à un rythme humain, avec de vraies pauses et des rires. (Preuve #2 ajoutée au CARNET !)",
            giveClue: 'clue_old_photo',
          },
        },
      }),
    },
    {
      id: 'hs_bed_filter',
      label: 'Lit bas gauche',
      x: 3,
      y: 12,
      sparkle: true,
      sparkleCondition: (s) => !s.inventory.includes('item_filter'),
      onInteract: () => ({
        startId: 'f',
        tree: {
          f: {
            id: 'f',
            speaker: 'Sous le matelas (Bas Gauche)',
            text: "Bien vu ! Exactement à l'opposé de ce que disait Contrario : tu trouves un FILTRE À CAFÉ PROPRE !",
            giveItem: 'item_filter',
          },
        },
      }),
    },
    {
      id: 'hs_table_thermos',
      label: 'Table Centrale',
      x: 6,
      y: 11,
      w: 3,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.inventory.includes('item_thermos'),
      onInteract: () => ({
        startId: 'w',
        tree: {
          w: {
            id: 'w',
            speaker: 'Sous la Table Centrale',
            text: "Accroché sous le plateau : un THERMOS D'EAU CHAUDE encore fumant ! Contrario ne déçoit jamais.",
            giveItem: 'item_thermos',
          },
        },
      }),
    },
    {
      id: 'hs_bed_bean',
      label: 'Lit haut droite',
      x: 11,
      y: 6,
      sparkle: true,
      sparkleCondition: (s) => !s.inventory.includes('item_coffee_bean'),
      onInteract: () => ({
        startId: 'b',
        tree: {
          b: {
            id: 'b',
            speaker: 'Couchette Haut Droite',
            text: "Planqué dans une chaussette rayée : un sachet de GRAIN DE CAFÉ SECRET « Éveil Polaire 1996 » !",
            giveItem: 'item_coffee_bean',
          },
        },
      }),
    },
  ],
  exits: [
    {
      id: 'exit_to_room2',
      x: 6,
      y: 15,
      w: 4,
      h: 1,
      targetRoom: 'room2',
      targetX: 6,
      targetY: 3,
      targetDir: 'down',
    },
    {
      id: 'exit_to_room4',
      x: 9,
      y: 2,
      w: 2,
      h: 1,
      targetRoom: 'room4',
      targetX: 7,
      targetY: 13,
      targetDir: 'up',
      requiredFlag: 'room3_door_open',
      lockedMessage:
        'Le lecteur de badge vers les Bureaux RH est rouge ! Il faut récupérer le Badge RH coincé dans la machine à café.',
    },
  ],
};
