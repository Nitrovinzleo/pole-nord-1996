import { RoomDef } from '../../engine/types';

export const room4Rh: RoomDef = {
  id: 'room4',
  index: 4,
  name: 'Salle 4 — Bureaux RH & Archives des 8 Milliards de Lettres',
  shortName: 'Bureaux RH',
  bgAsset: './assets/rooms/room4.png',
  spawnX: 7,
  spawnY: 13,
  spawnDir: 'up',
  grid: [
    '################',
    '################',
    '######...#######',
    '###..........###',
    '#..............#',
    '#..............#',
    '####..###..#####',
    '####..###..#####',
    '####..###..#####',
    '#..............#',
    '#..............#',
    '####......######',
    '####......######',
    '####......######',
    '######...#######',
    '######...#######',
  ],
  npcs: [
    {
      id: 'npc_solange',
      name: 'Solange Folichon',
      x: 9,
      y: 12,
      sprite: 'solange',
      spriteSaved: 'solange',
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Solange Folichon',
                portrait: 'solange',
                text: "J'ai jeté tous les formulaires d'heures supplémentaires par la fenêtre ! Quelle libération, Nicolas !",
              },
            },
          };
        }
        return {
          startId: 's1',
          tree: {
            s1: {
              id: 's1',
              speaker: 'Solange Folichon',
              portrait: 'solange',
              text: "Bonjour matricule 001. Votre demande d'empathie a été classée en priorité P4. Veuillez prendre un ticket pour les 8 milliards de lettres.",
              choices: [
                {
                  label: "Solange ! C'est moi, Nicolas ! Arrête ce jargon RH !",
                  nextNodeId: 's2',
                  isOptimal: true,
                },
                {
                  label: 'Quel est le mot de passe du PC RH ?',
                  nextNodeId: 's_pw',
                },
                { label: 'Je vais fouiller les archives.' },
              ],
            },
            s_pw: {
              id: 's_pw',
              speaker: 'Solange Folichon',
              portrait: 'solange',
              text: "CONFIDENTIEL. Le mot de passe est l'ANNÉE exacte du dépassement démographique où tout a basculé… Consultez les 4 classeurs si vous avez le cran.",
              setFlag: 'solange_hint',
            },
            s2: {
              id: 's2',
              speaker: 'Solange Folichon',
              portrait: 'solange',
              text: "*Ajuste ses lunettes* Nicolas… pardon… le Père Noël victorien m'a noyée sous la paperasse. Le vrai secret sur la santé des lutins est verrouillé sur mon PC RH.",
              choices: [
                {
                  label: 'Comment débloquer ton PC RH ?',
                  nextNodeId: 's_pw',
                  isOptimal: true,
                },
                {
                  label: 'Merci Solange, je vais trouver !',
                },
              ],
            },
          },
        };
      },
    },
  ],
  hotspots: [
    {
      id: 'hs_file_a',
      label: 'Classeur Démographie',
      x: 2,
      y: 4,
      sparkle: true,
      onInteract: () => ({
        startId: 'a',
        tree: {
          a: {
            id: 'a',
            speaker: 'Classeur A — Courbe Démographique',
            text: "Dossier rouge : « Année de rupture des cadences et lancement du Protocole Quotas : 1996. »",
            setFlag: 'read_file_a',
          },
        },
      }),
    },
    {
      id: 'hs_file_b',
      label: 'Arrêts Maladie — Rassi',
      x: 1,
      y: 9,
      sparkle: true,
      onInteract: () => ({
        startId: 'b',
        tree: {
          b: {
            id: 'b',
            speaker: 'Classeur B — Dossier M. Rassi',
            text: "« 1er symptôme légume constaté en [ 19__ ]. Cause officielle : manque d'enthousiasme corporate. »",
          },
        },
      }),
    },
    {
      id: 'hs_file_c',
      label: 'Arrêts Maladie — Ronchon',
      x: 13,
      y: 9,
      sparkle: true,
      onInteract: () => ({
        startId: 'c',
        tree: {
          c: {
            id: 'c',
            speaker: 'Classeur C — Dossier Ronchon',
            text: "« A cessé de râler au mois de décembre [ __96 ]. Fait sans précédent depuis 300 ans. »",
          },
        },
      }),
    },
    {
      id: 'hs_file_d',
      label: 'Montagne de Lettres',
      x: 13,
      y: 4,
      sparkle: true,
      onInteract: () => ({
        startId: 'd',
        tree: {
          d: {
            id: 'd',
            speaker: 'Sacs des 8 Milliards de Lettres',
            text: "Des lettres d'enfants joyeux empilées jusqu'au plafond… et pas une seule n'est jamais descendue jusqu'à l'atelier des lutins !",
          },
        },
      }),
    },
    {
      id: 'hs_hr_pc',
      label: 'PC RH de Solange',
      x: 10,
      y: 11,
      w: 2,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.flags.room4_door_open,
      onInteract: (state) => {
        if (state.flags.room4_door_open) {
          return {
            startId: 'done',
            tree: {
              done: {
                id: 'done',
                speaker: 'PC RH (Déverrouillé)',
                text: "Le Dossier Médical Secret est déjà copié dans ton CARNET et le sas Nord vers l'Infirmerie est ouvert !",
              },
            },
          };
        }
        return {
          startId: 'pc',
          tree: {
            pc: {
              id: 'pc',
              speaker: 'Terminal RH 1996',
              text: "« ACCÈS DOSSIER MÉDICAL SECRET & SAS INFIRMERIE — Entrez l'année du mot de passe (4 chiffres) : »",
              choices: [
                { label: 'Saisir le mot de passe', openPuzzle: 'room4_hr_pc' },
                { label: 'Quitter le terminal' },
              ],
            },
          },
        };
      },
    },
  ],
  exits: [
    {
      id: 'exit_to_room3',
      x: 6,
      y: 15,
      w: 3,
      h: 1,
      targetRoom: 'room3',
      targetX: 9,
      targetY: 3,
      targetDir: 'down',
    },
    {
      id: 'exit_to_room5',
      x: 6,
      y: 2,
      w: 3,
      h: 1,
      targetRoom: 'room5',
      targetX: 7,
      targetY: 13,
      targetDir: 'up',
      requiredFlag: 'room4_door_open',
      lockedMessage:
        "Le sas vers l'Infirmerie est verrouillé ! Débloque d'abord le PC RH de Solange.",
    },
  ],
};
