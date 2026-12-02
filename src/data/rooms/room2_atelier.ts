import { RoomDef } from '../../engine/types';

export const room2Atelier: RoomDef = {
  id: 'room2',
  index: 2,
  name: 'Salle 2 — Chaîne de Montage / Atelier Jouets',
  shortName: 'Atelier Jouets',
  bgAsset: './assets/rooms/room2.png',
  spawnX: 7,
  spawnY: 13,
  spawnDir: 'up',
  grid: [
    '################',
    '#####...########',
    '#####...########',
    '#####...########',
    '#####...########',
    '#..............#',
    '#..####..####..#',
    '#..####..####..#',
    '#..............#',
    '#..............#',
    '#..####..####..#',
    '#..####..####..#',
    '#..............#',
    '#..............#',
    '######...#######',
    '######...#######',
  ],
  npcs: [
    {
      id: 'npc_edgar',
      name: 'Edgar (Chef des Lutins)',
      x: 8,
      y: 8,
      sprite: 'edgar_down',
      spriteSaved: 'edgar_down',
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Edgar',
                portrait: 'edgar_happy',
                text: "Par ma barbiche ! Les tapis roulent en musique et les lutins rient en peignant les jouets ! Merci Nicolas, tu m'as évité l'ulcère du siècle !",
              },
            },
          };
        }
        if (state.flags.edgar_convinced) {
          return {
            startId: 'already',
            tree: {
              already: {
                id: 'already',
                speaker: 'Edgar',
                portrait: 'edgar_stress',
                text: "Mon casier est tout en haut à droite près du tapis… le code c'est 4000, comme nos quotas absurdes. Prends la Clé du Dortoir et trouve une vraie solution !",
              },
            },
          };
        }

        const hasReport = state.clues.includes('clue_quotas');
        const hasToy = state.inventory.includes('item_broken_toy');
        const heardRonchon = Boolean(state.flags.heard_ronchon);

        return {
          startId: 'intro',
          tree: {
            intro: {
              id: 'intro',
              speaker: 'Edgar',
              portrait: 'edgar_stress',
              text: "TOUT VA TRÈS BIEN NICOLAS ! Pas de panique ! Mes lutins font juste une… micro-sieste synchronisée de 14 heures ! Retourne dans le Hall !",
              choices: [
                ...(hasReport
                  ? [
                      {
                        label: 'Montrer le Rapport Quotas 1996',
                        nextNodeId: 'step2',
                        isOptimal: true,
                      },
                    ]
                  : []),
                {
                  label: "Mais ils ne bougent plus du tout !",
                  nextNodeId: 'deny',
                },
                {
                  label: 'Je vais fouiller l\'atelier d\'abord.',
                  nextNodeId: 'leave',
                },
              ],
            },
            deny: {
              id: 'deny',
              speaker: 'Edgar',
              portrait: 'edgar_stress',
              text: "Faux ! Sans preuves écrites ni constat qualité, j'ai interdiction d'ouvrir la Salle de Pause ! Fouille l'atelier si tu ne me crois pas !",
            },
            leave: {
              id: 'leave',
              speaker: 'Nicolas',
              portrait: 'nicolas_happy',
              text: "(Je devrais examiner le tapis roulant, l'imprimante et parler à Ronchon pour avoir des preuves solides contre le déni d'Edgar.)",
            },
            step2: {
              id: 'step2',
              speaker: 'Edgar',
              portrait: 'edgar_stress',
              text: "Gloups… 4 000 jouets par heure… D'accord, les quotas sont un peu serrés, MAIS la qualité des jouets reste irréprochable !",
              choices: [
                ...(hasToy
                  ? [
                      {
                        label: 'Brandir le Jouet sans visage',
                        nextNodeId: 'step3',
                        isOptimal: true,
                      },
                    ]
                  : []),
                {
                  label: 'Les jouets sont moches, avoue !',
                  nextNodeId: 'need_toy',
                },
              ],
            },
            need_toy: {
              id: 'need_toy',
              speaker: 'Edgar',
              portrait: 'edgar_stress',
              text: "Des allégations sans échantillon ! Montre-moi un jouet raté du tapis roulant si tu veux me convaincre !",
            },
            step3: {
              id: 'step3',
              speaker: 'Edgar',
              portrait: 'edgar_stress',
              text: "Aïe… cette poupée n'a même pas d'yeux… Bon, mais mes lutins adorent leur poste, personne ne s'est plaint !",
              choices: [
                ...(heardRonchon
                  ? [
                      {
                        label: 'Citer Ronchon : « On est devenus des légumes »',
                        nextNodeId: 'crack',
                        isOptimal: true,
                      },
                    ]
                  : []),
                {
                  label: 'Ils ne peuvent même plus se plaindre…',
                  nextNodeId: 'need_ronchon',
                },
              ],
            },
            need_ronchon: {
              id: 'need_ronchon',
              speaker: 'Edgar',
              portrait: 'edgar_stress',
              text: "Parle au moins à Ronchon sur l'établi de gauche ! Lui, il râle toujours quand ça va pas !",
            },
            crack: {
              id: 'crack',
              speaker: 'Edgar',
              portrait: 'edgar_stress',
              text: "*Sa lunette glisse* Même Ronchon n'a plus la force de râler ?! On est foutus… Tiens : le code de mon casier de chef (au fond à droite du tapis) c'est [ 4000 ]. Prends la Clé du Dortoir !",
              setFlag: 'edgar_convinced',
            },
          },
        };
      },
    },
    {
      id: 'npc_ronchon',
      name: 'Ronchon',
      x: 3,
      y: 5,
      sprite: 'elf_burnout',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Ronchon',
                portrait: 'elf_happy',
                text: "Râler me manquait ! Maintenant je râle de BONHEUR ! Ce train en bois va être magnifique !",
              },
            },
          };
        }
        return {
          startId: 'r1',
          tree: {
            r1: {
              id: 'r1',
              speaker: 'Ronchon',
              portrait: 'elf_burnout',
              text: "… … …",
              choices: [
                {
                  label: 'Ronchon ? Tu ne râles même plus ?',
                  nextNodeId: 'r2',
                  isOptimal: true,
                },
                {
                  label: 'T\'as fini ton quota horaire ?',
                  nextNodeId: 'r3',
                },
              ],
            },
            r2: {
              id: 'r2',
              speaker: 'Ronchon',
              portrait: 'elf_burnout',
              text: "J'ai plus l'énergie de râler… On est devenus des légumes… Dis à Edgar qu'il regarde en face ce que les quotas ont fait de nous…",
              setFlag: 'heard_ronchon',
            },
            r3: {
              id: 'r3',
              speaker: 'Ronchon',
              portrait: 'elf_burnout',
              text: "…bzzzz… *fixe un écrou dans le vide*",
            },
          },
        };
      },
    },
    {
      id: 'npc_elf_a2',
      name: 'Lutin #108',
      x: 12,
      y: 5,
      sprite: 'elf_burnout_sit',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => ({
        startId: 's',
        tree: {
          s: {
            id: 's',
            speaker: 'Lutin #108',
            portrait: state.factorySaved ? 'elf_happy' : 'elf_burnout',
            text: state.factorySaved
              ? "J'ai peint 12 étoiles dorées en chantant ! On dirait que la magie est revenue d'un seul coup !"
              : "…tournevis… vis… tournevis… vis… *cligne d'un seul œil*",
          },
        },
      }),
    },
    {
      id: 'npc_elf_a3',
      name: 'Lutin #214',
      x: 12,
      y: 9,
      sprite: 'elf_burnout',
      spriteSaved: 'elf_happy',
      getDialogue: (state) => ({
        startId: 's',
        tree: {
          s: {
            id: 's',
            speaker: 'Lutin #214',
            portrait: state.factorySaved ? 'elf_happy' : 'elf_burnout',
            text: state.factorySaved
              ? "Fini la cadence infernale ! Vive Nicolas !"
              : "Je crois que mon bonnet est plus motivé que moi aujourd'hui…",
          },
        },
      }),
    },
  ],
  hotspots: [
    {
      id: 'hs_printer',
      label: 'Imprimante Saturée',
      x: 14,
      y: 5,
      sparkle: true,
      sparkleCondition: (s) => !s.clues.includes('clue_quotas'),
      onInteract: () => ({
        startId: 'p',
        tree: {
          p: {
            id: 'p',
            speaker: 'Rapport de Production 1996',
            portrait: 'nicolas_shock',
            text: "« QUOTA HORAIRE : 4 000 JOUETS/H. Création personnelle interdite. » Voilà pourquoi les jouets n'ont plus aucune âme ! (Preuve #1 ajoutée au CARNET !)",
            giveClue: 'clue_quotas',
          },
        },
      }),
    },
    {
      id: 'hs_toy_belt',
      label: 'Tapis Roulant (Jouet)',
      x: 5,
      y: 5,
      sparkle: true,
      sparkleCondition: (s) => !s.inventory.includes('item_broken_toy'),
      onInteract: () => ({
        startId: 't',
        tree: {
          t: {
            id: 't',
            speaker: 'Tapis Roulant Figé',
            portrait: 'nicolas_shock',
            text: "Une poupée en bois sans visage ni peinture pend entre deux rubans emmêlés. Une preuve imparable pour Edgar ! (Jouet sans visage ajouté au SAC !)",
            giveItem: 'item_broken_toy',
          },
        },
      }),
    },
    {
      id: 'hs_edgar_locker',
      label: "Casier d'Edgar",
      x: 13,
      y: 4,
      w: 2,
      h: 1,
      sparkle: true,
      sparkleCondition: (s) => !s.flags.room2_door_open,
      onInteract: (state) => {
        if (state.flags.room2_door_open) {
          return {
            startId: 'done',
            tree: {
              done: {
                id: 'done',
                speaker: "Casier d'Edgar",
                text: "Le casier est déjà ouvert. Tu as la Clé du Dortoir !",
              },
            },
          };
        }
        return {
          startId: 'lock',
          tree: {
            lock: {
              id: 'lock',
              speaker: "Casier d'Edgar",
              text: "Un cadenas à 4 chiffres protège la Clé du Dortoir. Tenter une combinaison ?",
              choices: [
                { label: 'Entrer le code', openPuzzle: 'room2_locker' },
                { label: 'Plus tard' },
              ],
            },
          },
        };
      },
    },
  ],
  exits: [
    {
      id: 'exit_to_room1',
      x: 6,
      y: 15,
      w: 3,
      h: 1,
      targetRoom: 'room1',
      targetX: 7,
      targetY: 3,
      targetDir: 'down',
    },
    {
      id: 'exit_to_room3',
      x: 5,
      y: 2,
      w: 3,
      h: 1,
      targetRoom: 'room3',
      targetX: 7,
      targetY: 13,
      targetDir: 'up',
      requiredFlag: 'room2_door_open',
      lockedMessage:
        "La porte vers la Salle de Pause & Dortoir est fermée à clé ! Ouvre d'abord le casier d'Edgar.",
    },
  ],
};
