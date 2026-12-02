import { RoomDef } from '../../engine/types';

export const room5Infirmerie: RoomDef = {
  id: 'room5',
  index: 5,
  name: 'Salle 5 — Infirmerie Corporate',
  shortName: 'Infirmerie',
  bgAsset: './assets/rooms/room5.png',
  spawnX: 7,
  spawnY: 13,
  spawnDir: 'up',
  grid: [
    '################',
    '################',
    '###..######..###',
    '#....######...##',
    '#....######....#',
    '#..............#',
    '####........####',
    '####........####',
    '####........####',
    '#..............#',
    '####........####',
    '####........####',
    '####........####',
    '#..............#',
    '######...#######',
    '######...#######',
  ],
  npcs: [
    {
      id: 'npc_pat_1',
      name: 'Patient #1 (Regard Vide)',
      x: 4,
      y: 7,
      sprite: 'elf_burnout',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => ({
        startId: 'p',
        tree: {
          p: {
            id: 'p',
            speaker: 'Lutin Patient #1',
            portrait: state.factorySaved ? 'elf_happy' : 'elf_burnout',
            text: state.factorySaved
              ? "J'ai retrouvé des étoiles plein les yeux ! Plus jamais d'infirmerie corporate !"
              : "Symptôme [ ŒIL VIDE ]… Grade médical : [ 3 ]. Le docteur m'a prescrit de « sourire plus fort »… ça marche pas…",
          },
        },
      }),
    },
    {
      id: 'npc_pat_2',
      name: 'Patient #2 (Bonnet Mou)',
      x: 4,
      y: 11,
      sprite: 'elf_burnout_sit',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => ({
        startId: 'p',
        tree: {
          p: {
            id: 'p',
            speaker: 'Lutin Patient #2',
            portrait: state.factorySaved ? 'elf_happy' : 'elf_burnout',
            text: state.factorySaved
              ? "Mon bonnet rayé tient tout droit tout seul ! Youhou !"
              : "Symptôme [ BONNET MOU ]… Grade médical : [ 1 ]. Mon bonnet refuse de se lever depuis novembre…",
          },
        },
      }),
    },
    {
      id: 'npc_pat_3',
      name: 'Patient #3 (Tasse Glacée)',
      x: 11,
      y: 7,
      sprite: 'elf_burnout',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => ({
        startId: 'p',
        tree: {
          p: {
            id: 'p',
            speaker: 'Lutin Patient #3',
            portrait: state.factorySaved ? 'elf_happy' : 'elf_burnout',
            text: state.factorySaved
              ? "Du vrai chocolat chaud avec des guimauves ! Merci Nicolas !"
              : "Symptôme [ TASSE GLACÉE ]… Grade médical : [ 4 ]. Ils nous perfusent au chocolat chaud à -5 °C…",
          },
        },
      }),
    },
    {
      id: 'npc_pat_4',
      name: 'Patient #4 (Soupir Infini)',
      x: 11,
      y: 11,
      sprite: 'elf_burnout_sit',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => ({
        startId: 'p',
        tree: {
          p: {
            id: 'p',
            speaker: 'Lutin Patient #4',
            portrait: state.factorySaved ? 'elf_happy' : 'elf_burnout',
            text: state.factorySaved
              ? "Je ne soupire plus, je chante « Vive le Vent » !"
              : "Symptôme [ SOUPIR INFINI ]… Grade médical : [ 2 ]. Haaaaaa… même le Thermomètre à Magie sur le comptoir fait bip quand on parle de rires d'enfants…",
          },
        },
      }),
    },
  ],
  hotspots: [
    {
      id: 'hs_heal_machine',
      label: 'Machine de Soin Corporate',
      x: 5,
      y: 4,
      w: 6,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.inventory.includes('item_magic_thermo'),
      onInteract: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'ok',
            tree: {
              ok: {
                id: 'ok',
                speaker: 'Machine de Soin',
                text: "♪ Din-din-din-din-DIN ! ♪ Vos lutins sont maintenant à 100 % de bonheur authentique !",
              },
            },
          };
        }
        return {
          startId: 'm1',
          tree: {
            m1: {
              id: 'm1',
              speaker: 'Machine de Soin Corporate',
              portrait: 'nicolas_shock',
              text: "♪ Bzz-krrrk-DOUING… ♪ « ERREUR : Vos lutins sont à 0 % de bonheur ! Conseil RH : faites-les travailler plus vite ! »",
              nextNodeId: 'm2',
            },
            m2: {
              id: 'm2',
              speaker: 'Nicolas',
              portrait: 'nicolas_happy',
              text: state.inventory.includes('item_magic_thermo')
                ? "Quelle machine absurde… Heureusement j'ai déjà pris le Thermomètre à Magie sur le comptoir !"
                : "Tiens ! Posé à côté de la machine, un THERMOMÈTRE À MAGIE ! Son aiguille prouve que les lutins réagissent encore à une seule fréquence : le rire authentique + l'éclat du Flocon Magique !",
              giveItem: 'item_magic_thermo',
              giveClue: 'clue_magic_freq',
            },
          },
        };
      },
    },
    {
      id: 'hs_prescription',
      label: 'Ordonnance Illisible',
      x: 12,
      y: 3,
      w: 2,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.flags.room5_door_open,
      onInteract: (state) => {
        if (state.flags.room5_door_open) {
          return {
            startId: 'done',
            tree: {
              done: {
                id: 'done',
                speaker: 'Tableau Médical',
                text: "Tu as déjà décodé l'ordonnance (3142) ! Le sas Nord-Est vers le Hangar de Randolf est ouvert.",
              },
            },
          };
        }
        return {
          startId: 'rx',
          tree: {
            rx: {
              id: 'rx',
              speaker: 'Ordonnance du Médecin de l\'Usine',
              text: "Ordre des 4 symboles pour le sas du Hangar : [ ŒIL VIDE ] → [ BONNET MOU ] → [ TASSE GLACÉE ] → [ SOUPIR INFINI ]. Associe les grades des 4 patients !",
              choices: [
                { label: 'Entrer le code du sas', openPuzzle: 'room5_prescription' },
                { label: 'Examiner les 4 patients d\'abord' },
              ],
            },
          },
        };
      },
    },
  ],
  exits: [
    {
      id: 'exit_to_room4',
      x: 6,
      y: 15,
      w: 3,
      h: 1,
      targetRoom: 'room4',
      targetX: 7,
      targetY: 3,
      targetDir: 'down',
    },
    {
      id: 'exit_to_room6',
      x: 13,
      y: 2,
      w: 2,
      h: 1,
      targetRoom: 'room6',
      targetX: 7,
      targetY: 13,
      targetDir: 'up',
      requiredFlag: 'room5_door_open',
      lockedMessage:
        "Le sas vers le Hangar des Traîneaux est verrouillé ! Décode l'ordonnance sur le tableau médical en haut à droite.",
      lockedPuzzle: 'room5_prescription',
    },
  ],
};
