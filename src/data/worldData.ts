import { CorridorRect, RoomHotspot, RoomNpc, WorldDef, WorldDoor, ZoneDef } from '../engine/types';

const COLS = 84;
const ROWS = 72;

function buildCollisionGrid(): string[] {
  const g: string[][] = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));

  const fillRect = (x: number, y: number, w: number, h: number, ch: string) => {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        if (yy >= 0 && yy < ROWS && xx >= 0 && xx < COLS) {
          g[yy][xx] = ch;
        }
      }
    }
  };

  // === 1. CARVE WALKABLE ROOM INTERIORS (matching world_map.png 1:1!) ===
  // Zone 1: Hall & Portail Gelé (Octagonal hub x=30..47, y=56..70)
  fillRect(31, 58, 16, 12, '.');
  fillRect(31, 58, 1, 1, '#');
  fillRect(46, 58, 1, 1, '#');
  fillRect(31, 69, 1, 1, '#');
  fillRect(46, 69, 1, 1, '#');
  fillRect(36, 61, 6, 5, '#'); // Cracked circular portal centerpiece

  // Zone 2: Atelier Jouets (Panoramic L-Wing x=25..53, y=39..53)
  fillRect(26, 43, 18, 10, '.'); // Main workshop floor
  fillRect(44, 46, 9, 7, '.');   // Extended East Shipping Wing!
  // Workbenches inside main workshop (leave wide aisles all around!)
  fillRect(28, 45, 5, 1, '#');
  fillRect(36, 45, 5, 1, '#');
  fillRect(28, 49, 5, 1, '#');
  fillRect(36, 49, 5, 1, '#');
  // Supervisor workbench inside East Wing
  fillRect(46, 49, 5, 2, '#');

  // Zone 3: Salle de Pause & Dortoir (Tall Vertical T-Wing x=3..18, y=39..58)
  fillRect(6, 41, 10, 11, '.'); // Upper break room
  fillRect(8, 52, 6, 6, '.');   // Lower extended dorm T-alcove!
  fillRect(9, 43, 4, 2, '#');   // Leaking coffee counter
  fillRect(9, 47, 4, 3, '#');   // Central mug table

  // Zone 4: Bureaux RH & Archives (Wide L-Wing x=3..26, y=18..34)
  fillRect(11, 21, 15, 13, '.'); // Main HR office floor
  fillRect(4, 25, 8, 7, '.');    // West mailbag archive annex!
  fillRect(16, 25, 3, 3, '#');   // Jammed photocopier island
  fillRect(21, 30, 4, 2, '#');   // Solange's desk & PC

  // Zone 5: Infirmerie Corporate (Rounded clinical hub x=34..51, y=22..36)
  fillRect(36, 25, 14, 11, '.');
  fillRect(40, 25, 6, 2, '#'); // Curved retro healing counter
  fillRect(36, 27, 2, 2, '#'); // Bed NW
  fillRect(36, 32, 2, 2, '#'); // Bed SW
  fillRect(48, 27, 2, 2, '#'); // Bed NE
  fillRect(48, 32, 2, 2, '#'); // Bed SE

  // Zone 6: Hangar des Traîneaux (Giant Panoramic Hangar x=56..81, y=25..41)
  fillRect(57, 29, 17, 12, '.'); // Main hangar floor
  fillRect(74, 30, 7, 10, '.');  // East stable extension!
  fillRect(67, 32, 6, 5, '#');   // Giant red-and-gold sleigh (mirrored East)
  fillRect(58, 31, 2, 2, '#');   // Exercise bike generator
  fillRect(57, 36, 4, 4, '#');   // West hay bales
  fillRect(76, 36, 4, 4, '#');   // East hay bales

  // Zone 7: Quai Polaire Extérieur (Open Arctic Clearing x=58..81, y=2..21)
  fillRect(60, 7, 20, 14, '.');
  fillRect(60, 7, 4, 4, '#'); // Cozy snow igloo
  // Gleaming frozen ice-skating lake (verified 4-move puzzle!)
  fillRect(65, 10, 12, 9, 'I');
  // 4 Snow-rock stoppers on the lake:
  // Path: (67,19) -> UP (67,12) -> RIGHT (73,12) -> DOWN (73,16) -> LEFT (70,16 KEY!) -> UP (70,9)
  g[11][67] = 'R'; // Rock A
  g[12][74] = 'R'; // Rock B
  g[17][73] = 'R'; // Rock C
  g[16][69] = 'R'; // Rock D

  // Zone 8: Conseil des Anciens & Cœur du Flocon (Octagonal Crimson Reactor x=26..47, y=2..19)
  fillRect(30, 7, 16, 12, '.');
  fillRect(34, 7, 6, 1, '#');  // Executive council desk
  fillRect(35, 10, 4, 5, '#'); // Giant glowing Magic Snowflake glass cylinder

  // === 2. CARVE ALL 8 CONNECTING CORRIDORS ===
  fillRect(38, 53, 2, 5, '.');  // 1 <-> 2 (Hall North <-> Atelier South)
  fillRect(16, 46, 10, 2, '.'); // 2 <-> 3 (Atelier West <-> Dorm East)
  fillRect(15, 34, 2, 7, '.');  // 3 <-> 4 (Dorm North-East <-> RH South)
  fillRect(26, 29, 10, 2, '.'); // 4 <-> 5 (RH East <-> Infirmary West)
  fillRect(50, 29, 7, 2, '.');  // 5 <-> 6 (Infirmary East <-> Hangar West)
  fillRect(65, 21, 3, 8, '.');  // 6 <-> 7 (Hangar North Garage <-> Polar Dock South)
  fillRect(46, 15, 14, 2, '.'); // 7 <-> 8 (Polar Dock West Glass Skybridge <-> Council East)
  fillRect(36, 19, 2, 6, '.');  // Express Epilogue Bridge (Council South <-> Infirmary North-Left)

  return g.map((row) => row.join(''));
}

const ZONES: ZoneDef[] = [
  {
    id: 'room1',
    index: 1,
    name: "Zone 1 — Hall d'Arrivée & Portail Gelé",
    shortName: 'Hall & Portail',
    color: '#4a8ec2',
    rects: [{ x: 30, y: 56, w: 18, h: 15 }],
    labelX: 39,
    labelY: 64,
  },
  {
    id: 'room2',
    index: 2,
    name: 'Zone 2 — Chaîne de Montage / Atelier Jouets',
    shortName: 'Atelier Jouets',
    color: '#b84e52',
    rects: [
      { x: 25, y: 39, w: 20, h: 15 },
      { x: 44, y: 42, w: 10, h: 12 },
    ],
    labelX: 39,
    labelY: 47,
  },
  {
    id: 'room3',
    index: 3,
    name: 'Zone 3 — Salle de Pause & Dortoir',
    shortName: 'Pause & Dortoir',
    color: '#6ca05c',
    rects: [
      { x: 3, y: 39, w: 16, h: 14 },
      { x: 5, y: 52, w: 12, h: 7 },
    ],
    labelX: 11,
    labelY: 48,
  },
  {
    id: 'room4',
    index: 4,
    name: 'Zone 4 — Bureaux RH & 8 Milliards de Lettres',
    shortName: 'Bureaux RH',
    color: '#5f7696',
    rects: [
      { x: 8, y: 18, w: 19, h: 17 },
      { x: 3, y: 20, w: 6, h: 13 },
    ],
    labelX: 16,
    labelY: 26,
  },
  {
    id: 'room5',
    index: 5,
    name: 'Zone 5 — Infirmerie Corporate',
    shortName: 'Infirmerie',
    color: '#56a68c',
    rects: [{ x: 34, y: 22, w: 18, h: 15 }],
    labelX: 43,
    labelY: 30,
  },
  {
    id: 'room6',
    index: 6,
    name: 'Zone 6 — Hangar des Traîneaux & Randolf',
    shortName: 'Hangar Randolf',
    color: '#3f5a96',
    rects: [
      { x: 56, y: 25, w: 19, h: 17 },
      { x: 74, y: 28, w: 8, h: 14 },
    ],
    labelX: 68,
    labelY: 34,
  },
  {
    id: 'room7',
    index: 7,
    name: 'Zone 7 — Quai Polaire Extérieur',
    shortName: 'Quai Polaire',
    color: '#4ea8de',
    rects: [{ x: 58, y: 2, w: 24, h: 20 }],
    labelX: 70,
    labelY: 12,
    ambientSnow: true,
  },
  {
    id: 'room8',
    index: 8,
    name: 'Zone 8 — Conseil des Anciens & Flocon Magique',
    shortName: 'Conseil & Flocon',
    color: '#a82630',
    rects: [{ x: 26, y: 2, w: 22, h: 18 }],
    labelX: 37,
    labelY: 11,
  },
];

const CORRIDORS: CorridorRect[] = [
  { x: 38, y: 54, w: 2, h: 2 },
  { x: 19, y: 46, w: 6, h: 2 },
  { x: 15, y: 35, w: 2, h: 4 },
  { x: 27, y: 29, w: 7, h: 2 },
  { x: 52, y: 29, w: 4, h: 2 },
  { x: 65, y: 22, w: 3, h: 3 },
  { x: 48, y: 15, w: 10, h: 2 },
  { x: 36, y: 20, w: 2, h: 2 },
];

const DOORS: WorldDoor[] = [
  {
    id: 'door_1_2',
    label: "Porte Blindée — Atelier Jouets",
    x: 38,
    y: 55,
    w: 2,
    h: 1,
    orientation: 'horizontal',
    requiredFlag: 'room1_door_open',
    lockedMessage:
      "La porte blindée vers l'Atelier Jouets exige un code PIN à 4 chiffres ! (Examine les murs du Hall et parle à Monsieur Rassi.)",
    lockedPuzzle: 'room1_digicode',
  },
  {
    id: 'door_2_3',
    label: 'Sas Ouest — Pause & Dortoir',
    x: 21,
    y: 46,
    w: 1,
    h: 2,
    orientation: 'vertical',
    requiredFlag: 'room2_door_open',
    lockedMessage:
      "Le couloir vers le Dortoir est verrouillé à clé ! Brise le déni d'Edgar en QCM puis ouvre son casier dans l'aile Est de l'atelier.",
  },
  {
    id: 'door_3_4',
    label: 'Porte Badge — Bureaux RH',
    x: 15,
    y: 36,
    w: 2,
    h: 1,
    orientation: 'horizontal',
    requiredFlag: 'room3_door_open',
    lockedMessage:
      "Le lecteur de badge vers les Bureaux RH est rouge ! Répare la machine à café (avec l'aide inversée de Contrario) pour éjecter le Badge RH.",
  },
  {
    id: 'door_4_5',
    label: 'Sas Médical — Infirmerie',
    x: 30,
    y: 29,
    w: 1,
    h: 2,
    orientation: 'vertical',
    requiredFlag: 'room4_door_open',
    lockedMessage:
      "Le couloir vers l'Infirmerie est verrouillé ! Débloque d'abord le PC RH de Solange Folichon (année de rupture).",
  },
  {
    id: 'door_5_6',
    label: 'Sas Est — Hangar des Traîneaux',
    x: 53,
    y: 29,
    w: 1,
    h: 2,
    orientation: 'vertical',
    requiredFlag: 'room5_door_open',
    lockedMessage:
      "Le sas vers le Hangar de Randolf est verrouillé ! Décode l'ordonnance illisible sur le tableau médical en haut à droite.",
    lockedPuzzle: 'room5_prescription',
  },
  {
    id: 'door_6_7',
    label: 'Porte de Garage Gelée — Quai Polaire',
    x: 65,
    y: 23,
    w: 3,
    h: 1,
    orientation: 'horizontal',
    requiredFlag: 'room6_door_open',
    lockedMessage:
      'La grande porte de garage est gelée ! Libère Randolf du vélo-générateur puis équilibre les 5 fusibles muraux.',
  },
  {
    id: 'door_7_8',
    label: 'Passerelle Vitrée — Conseil des Anciens',
    x: 52,
    y: 15,
    w: 1,
    h: 2,
    orientation: 'vertical',
    requiredFlag: 'room7_door_open',
    lockedMessage:
      "L'accès à la passerelle vitrée du Conseil exige la Clé du Monte-Charge ! Glisse sur le lac gelé (parle à Rufus pour l'astuce).",
  },
  {
    id: 'door_8_5_express',
    label: 'Passerelle Express du Conseil',
    x: 36,
    y: 20,
    w: 2,
    h: 1,
    orientation: 'horizontal',
    requiredFlag: 'factory_reboosted',
    lockedMessage:
      "Passerelle panoramique réservée au Conseil des Anciens. Elle s'ouvrira automatiquement dès que le Flocon Magique sera libéré !",
  },
];

const NPCS: RoomNpc[] = [
  // === ZONE 1 ===
  {
    id: 'npc_rassi',
    zoneId: 'room1',
    name: 'Monsieur Rassi',
    x: 32,
    y: 60,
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
              text: "NICOLAS ! Mes paupières se sont rouvertes d'un coup ! Le Portail doré brille au centre du Hall — franchis-le quand tu veux !",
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
              { label: 'Allez, debout ! Noël est en retard !', nextNodeId: 'bad_work' },
              { label: "Tu as l'air vidé… ça va vraiment ?", nextNodeId: 'empathy', isOptimal: true },
              { label: 'Donne-moi le code de la porte Nord.', nextNodeId: 'bad_code' },
            ],
          },
          bad_work: {
            id: 'bad_work',
            speaker: 'Monsieur Rassi',
            portrait: 'elf_burnout',
            text: "*Soupir glacial* On dirait le Père Noël victorien… Laisse-moi végéter dans mon coin…",
          },
          bad_code: {
            id: 'bad_code',
            speaker: 'Monsieur Rassi',
            portrait: 'elf_burnout',
            text: "Le code ? J'ai oublié mon prénom depuis le 3e milliard d'humains… Essaie au moins d'être gentil…",
          },
          empathy: {
            id: 'empathy',
            speaker: 'Monsieur Rassi',
            portrait: 'elf_burnout',
            text: "Hein ? Personne m'a demandé si ça allait depuis 1994… On est tous devenus des légumes ici. Trop d'enfants, trop de quotas…",
            choices: [
              { label: 'Comment tu tiens au guichet ?', nextNodeId: 'coffee_clue', isOptimal: true },
              { label: 'Tu devrais faire du yoga corporate.', nextNodeId: 'bad_work' },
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

  // === ZONE 2 ===
  {
    id: 'npc_edgar',
    zoneId: 'room2',
    name: 'Edgar (Chef des Lutins)',
    x: 48,
    y: 47,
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
              text: "Par ma barbiche ! Les deux tapis roulent en musique et les lutins rient ! Merci Nicolas, tu m'as évité l'ulcère du siècle !",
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
              text: "Mon casier est juste ici au fond à droite de mon aile Est… code [ 4000 ]. Prends la Clé du Dortoir et file par le couloir Ouest !",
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
            text: "TOUT VA TRÈS BIEN NICOLAS ! Mes lutins font juste une… micro-sieste synchronisée de 14 heures ! N'insiste pas !",
            choices: [
              ...(hasReport
                ? [{ label: 'Montrer le Rapport Quotas 1996', nextNodeId: 'step2', isOptimal: true }]
                : []),
              { label: 'Mais ils ne bougent plus du tout !', nextNodeId: 'deny' },
              { label: "Je vais fouiller l'atelier d'abord.", nextNodeId: 'leave' },
            ],
          },
          deny: {
            id: 'deny',
            speaker: 'Edgar',
            portrait: 'edgar_stress',
            text: "Faux ! Sans preuves écrites ni constat qualité, j'ai interdiction d'ouvrir le couloir Ouest vers le Dortoir ! Fouille l'atelier !",
          },
          leave: {
            id: 'leave',
            speaker: 'Nicolas',
            portrait: 'nicolas_happy',
            text: "(Je devrais examiner l'imprimante, le tapis roulant et parler à Ronchon dans la grande salle à gauche.)",
          },
          step2: {
            id: 'step2',
            speaker: 'Edgar',
            portrait: 'edgar_stress',
            text: "Gloups… 4 000 jouets par heure… D'accord, les quotas sont serrés, MAIS la qualité des jouets reste irréprochable !",
            choices: [
              ...(hasToy
                ? [{ label: 'Brandir le Jouet sans visage', nextNodeId: 'step3', isOptimal: true }]
                : []),
              { label: 'Les jouets sont moches, avoue !', nextNodeId: 'need_toy' },
            ],
          },
          need_toy: {
            id: 'need_toy',
            speaker: 'Edgar',
            portrait: 'edgar_stress',
            text: "Des allégations sans échantillon ! Ramène-moi un jouet raté du tapis roulant si tu veux me convaincre !",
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
              { label: 'Ils ne peuvent même plus se plaindre…', nextNodeId: 'need_ronchon' },
            ],
          },
          need_ronchon: {
            id: 'need_ronchon',
            speaker: 'Edgar',
            portrait: 'edgar_stress',
            text: "Parle au moins à Ronchon près du tapis gauche ! Lui, il râle toujours quand ça va pas !",
          },
          crack: {
            id: 'crack',
            speaker: 'Edgar',
            portrait: 'edgar_stress',
            text: "*Ses lunettes glissent* Même Ronchon n'a plus la force de râler ?! Tiens : le code de mon casier (à ma droite dans cette aile Est) c'est [ 4000 ]. Prends la Clé du Dortoir !",
            setFlag: 'edgar_convinced',
          },
        },
      };
    },
  },
  {
    id: 'npc_ronchon',
    zoneId: 'room2',
    name: 'Ronchon',
    x: 30,
    y: 44,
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
            text: '… … …',
            choices: [
              { label: 'Ronchon ? Tu ne râles même plus ?', nextNodeId: 'r2', isOptimal: true },
              { label: "T'as fini ton quota horaire ?", nextNodeId: 'r3' },
            ],
          },
          r2: {
            id: 'r2',
            speaker: 'Ronchon',
            portrait: 'elf_burnout',
            text: "J'ai plus l'énergie de râler… On est devenus des légumes… Va secouer Edgar dans son aile Est à droite…",
            setFlag: 'heard_ronchon',
          },
          r3: {
            id: 'r3',
            speaker: 'Ronchon',
            portrait: 'elf_burnout',
            text: '…bzzzz… *fixe un écrou dans le vide*',
          },
        },
      };
    },
  },
  {
    id: 'npc_elf_a2',
    zoneId: 'room2',
    name: 'Lutin #108',
    x: 39,
    y: 44,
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
            ? "J'ai peint 12 étoiles dorées en chantant ! La magie est revenue d'un seul coup !"
            : "…tournevis… vis… tournevis… vis… *cligne d'un seul œil*",
        },
      },
    }),
  },

  // === ZONE 3 ===
  {
    id: 'npc_contrario',
    zoneId: 'room3',
    name: 'Contrario',
    x: 7,
    y: 45,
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
              { label: 'Où est le filtre à café ?', nextNodeId: 'ask_filter', isOptimal: true },
              { label: "Où trouver de l'eau chaude ?", nextNodeId: 'ask_water', isOptimal: true },
              { label: 'Et le grain de café secret ?', nextNodeId: 'ask_bean', isOptimal: true },
              { label: 'Laisse tomber…' },
            ],
          },
          ask_filter: {
            id: 'ask_filter',
            speaker: 'Contrario',
            portrait: 'elf_burnout',
            text: "Le filtre ? Il est CERTAINEMENT tout en haut ! Et surtout PAS planqué tout au fond de l'aile SUD du dortoir, côté gauche !",
            nextNodeId: 'c1',
          },
          ask_water: {
            id: 'ask_water',
            speaker: 'Contrario',
            portrait: 'elf_burnout',
            text: "Il n'y a JAMAIS de thermos d'eau chaude posé sous la GRANDE TABLE CENTRALE. Inutile d'y regarder.",
            nextNodeId: 'c1',
          },
          ask_bean: {
            id: 'ask_bean',
            speaker: 'Contrario',
            portrait: 'elf_burnout',
            text: "Le grain secret ? Personne ne l'a caché près du coin HAUT DROITE de la salle de pause. Surtout ne vérifie pas là-bas.",
            nextNodeId: 'c1',
          },
        },
      };
    },
  },
  {
    id: 'npc_dorm_1',
    zoneId: 'room3',
    name: 'Lutin Somnolent',
    x: 8,
    y: 48,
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
            : "Contrario dit toujours l'inverse de la vérité… même en plein burn-out…",
        },
      },
    }),
  },

  // === ZONE 4 ===
  {
    id: 'npc_solange',
    zoneId: 'room4',
    name: 'Solange Folichon',
    x: 20,
    y: 31,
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
              text: "J'ai jeté tous les formulaires d'heures supplémentaires en l'air ! Quelle libération, Nicolas !",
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
            text: "Bonjour matricule 001. Votre demande d'empathie a été classée en priorité P4. Veuillez prendre un ticket.",
            choices: [
              {
                label: "Solange ! C'est moi, Nicolas ! Arrête ce jargon RH !",
                nextNodeId: 's2',
                isOptimal: true,
              },
              { label: 'Quel est le mot de passe du PC RH ?', nextNodeId: 's_pw' },
              { label: 'Je vais fouiller les archives.' },
            ],
          },
          s_pw: {
            id: 's_pw',
            speaker: 'Solange Folichon',
            portrait: 'solange',
            text: "CONFIDENTIEL. Le mot de passe est l'ANNÉE exacte du dépassement démographique où tout a basculé… Consultez les classeurs et l'annexe Ouest !",
            setFlag: 'solange_hint',
          },
          s2: {
            id: 's2',
            speaker: 'Solange Folichon',
            portrait: 'solange',
            text: "*Ajuste ses lunettes* Nicolas… pardon… le Père Noël victorien m'a noyée sous la paperasse. Le vrai secret médical des lutins est verrouillé sur mon PC RH.",
            choices: [
              { label: 'Comment débloquer ton PC RH ?', nextNodeId: 's_pw', isOptimal: true },
              { label: 'Merci Solange, je vais trouver !' },
            ],
          },
        },
      };
    },
  },

  // === ZONE 5 ===
  {
    id: 'npc_pat_1',
    zoneId: 'room5',
    name: 'Patient #1 (Œil Vide)',
    x: 39,
    y: 27,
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
            : "Symptôme [ ŒIL VIDE ]… Grade médical : [ 3 ]. Le docteur m'a prescrit de « sourire plus fort »…",
        },
      },
    }),
  },
  {
    id: 'npc_pat_2',
    zoneId: 'room5',
    name: 'Patient #2 (Bonnet Mou)',
    x: 39,
    y: 32,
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
            ? 'Mon bonnet rayé tient tout droit tout seul ! Youhou !'
            : 'Symptôme [ BONNET MOU ]… Grade médical : [ 1 ]. Mon bonnet refuse de se lever depuis novembre…',
        },
      },
    }),
  },
  {
    id: 'npc_pat_3',
    zoneId: 'room5',
    name: 'Patient #3 (Tasse Glacée)',
    x: 46,
    y: 27,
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
            ? 'Du vrai chocolat chaud avec des guimauves ! Merci Nicolas !'
            : 'Symptôme [ TASSE GLACÉE ]… Grade médical : [ 4 ]. Ils nous perfusent au chocolat chaud à -5 °C…',
        },
      },
    }),
  },
  {
    id: 'npc_pat_4',
    zoneId: 'room5',
    name: 'Patient #4 (Soupir Infini)',
    x: 46,
    y: 32,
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
            ? 'Je ne soupire plus, je chante « Vive le Vent » !'
            : "Symptôme [ SOUPIR INFINI ]… Grade médical : [ 2 ]. Haaaaaa… même le Thermomètre à Magie sur le comptoir fait bip quand on parle de rires d'enfants…",
        },
      },
    }),
  },

  // === ZONE 6 ===
  {
    id: 'npc_randolf',
    zoneId: 'room6',
    name: 'Randolf',
    x: 61,
    y: 32,
    sprite: 'randolf',
    spriteSaved: 'randolf',
    scale: 0.8,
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
              text: "*Renifle joyeusement* (Regarde près du grand traîneau rouge à droite pour la Carte de Vol de Monsieur Noël, puis rééquilibre les 5 fusibles muraux en haut à gauche !)",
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
              { label: 'Débrancher les câbles du vélo-générateur !', nextNodeId: 'unplug', isOptimal: true },
              { label: 'Pédale plus vite, on manque de lumière !', nextNodeId: 'angry' },
            ],
          },
          angry: {
            id: 'angry',
            speaker: 'Randolf',
            portrait: 'randolf',
            text: '*Te jette un regard noir et fait clignoter une ampoule rouge* (Mauvaise idée, Nicolas…)',
          },
          unplug: {
            id: 'unplug',
            speaker: 'Randolf',
            portrait: 'randolf',
            text: "*CLAC ! Les câbles tombent !* Randolf te lèche la joue ! Il pointe le grand traîneau rouge à droite (un secret caché sous le siège !) et le panneau des 5 fusibles en haut à gauche pour dégeler la porte de garage Nord !",
            setFlag: 'randolf_freed',
          },
        },
      };
    },
  },

  // === ZONE 7 ===
  {
    id: 'npc_timtim',
    zoneId: 'room7',
    name: 'Tim-Tim',
    x: 62,
    y: 13,
    sprite: 'timtim',
    spriteSaved: 'timtim',
    scale: 0.78,
    getDialogue: (state) => {
      if (state.factorySaved) {
        return {
          startId: 'saved',
          tree: {
            saved: {
              id: 'saved',
              speaker: 'Tim-Tim',
              portrait: 'timtim',
              text: "WOUAH ! Les aurores boréales dansent et on entend les lutins rire depuis la neige ! Tu as sauvé Noël, Nicolas !",
            },
          },
        };
      }
      if (state.inventory.includes('item_snowglobe')) {
        return {
          startId: 'got',
          tree: {
            got: {
              id: 'got',
              speaker: 'Tim-Tim',
              portrait: 'timtim',
              text: "Garde bien notre Boule à Neige ! Pour la clé brillante sur le lac gelé, pars du bas gauche du lac (aligné sous le rocher) et glisse d'obstacle en obstacle !",
            },
          },
        };
      }
      return {
        startId: 't1',
        tree: {
          t1: {
            id: 't1',
            speaker: 'Tim-Tim',
            portrait: 'timtim',
            text: "Salut Nicolas ! Pourquoi tu fais une tête si sérieuse ? On dirait ta vieille « grande-personnelose » ! Viens jouer dans la neige avec Rufus et moi !",
            choices: [
              { label: "Les lutins sont en burn-out, c'est grave !", nextNodeId: 't2', isOptimal: true },
              { label: 'Pas le temps, 8 milliards de cadeaux attendent !', nextNodeId: 't_serious' },
            ],
          },
          t_serious: {
            id: 't_serious',
            speaker: 'Tim-Tim',
            portrait: 'timtim',
            text: "Oh là là, tu parles comme le Père Noël victorien ! Respire un bon coup d'air polaire et raconte-moi ce qui arrive aux lutins.",
            nextNodeId: 't1',
          },
          t2: {
            id: 't2',
            speaker: 'Tim-Tim',
            portrait: 'timtim',
            text: "Pauvres lutins… Nous les enfants, on s'en fiche d'avoir dix jouets fabriqués à la chaîne : ce qu'on aime à Noël, c'est rire ensemble !",
            choices: [
              {
                label: 'Rire ensemble… le Thermomètre à Magie vibre !!',
                nextNodeId: 't3',
                isOptimal: true,
              },
            ],
          },
          t3: {
            id: 't3',
            speaker: 'Tim-Tim',
            portrait: 'timtim',
            text: "Tiens ! Rufus et moi on a ri très fort dans cette BOULE À NEIGE MAGIQUE ! Prends cet « Éclat de Rire d'Enfant » et file par la passerelle vitrée Ouest vers le Conseil !",
            giveItem: 'item_snowglobe',
            giveClue: 'clue_child_laughter',
          },
        },
      };
    },
  },
  {
    id: 'npc_rufus',
    zoneId: 'room7',
    name: 'Rufus',
    x: 63,
    y: 16,
    sprite: 'rufus',
    spriteSaved: 'rufus',
    scale: 0.74,
    getDialogue: (state) => ({
      startId: 'r',
      tree: {
        r: {
          id: 'r',
          speaker: 'Rufus',
          portrait: 'rufus',
          text: state.factorySaved
            ? "*Fait une roulade dans la neige en secouant son gros nœud rose !* « GROU-GROU ! » (Joyeux Noël Nicolas !)"
            : "*Rufus glisse une boule de neige sur le lac en pointant la clé brillante !* « Grou-grou ! » (Astuce de Rufus : pars du bas gauche du lac → Haut → Droite → Bas → Gauche !)",
        },
      },
    }),
  },

  // === ZONE 8 ===
  {
    id: 'npc_victorien',
    zoneId: 'room8',
    name: 'Le Père Noël Victorien',
    x: 34,
    y: 9,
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
              text: "*Rajuste son haut-de-forme en rougissant* Hmph… j'admets que le bonheur des lutins améliore aussi Noël. Prends la passerelle Express Sud pour redescendre vers le Portail en Zone 1 !",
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
              text: "Mon monocle… ce rire d'enfant m'a désarmé ! Approche du cylindre du Flocon Magique au centre !",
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
            text: "HALTE NICOLAS ! Selon l'Article 12 du Règlement de Noël 1896, le Flocon reste sous verre et les lutins DOIVENT produire 4 000 jouets/heure !",
            choices: [
              {
                label: 'Article 12 contredit : tes quotas vident les jouets de leur âme ! (Preuves #1 & #2)',
                nextNodeId: 'v2',
                isOptimal: true,
              },
              { label: "S'il te plaît, sois gentil avec eux…", nextNodeId: 'v_fail' },
            ],
          },
          v_fail: {
            id: 'v_fail',
            speaker: 'Le Père Noël Victorien',
            portrait: 'victorien',
            text: "De la sensiblerie ! L'Article 12 ne tolère que les faits ! Reviens avec des arguments solides !",
          },
          v2: {
            id: 'v2',
            speaker: 'Le Père Noël Victorien',
            portrait: 'victorien',
            text: "Hmph ! Et si les lutins sont devenus des « légumes », c'est certainement une simple grippe saisonnière !",
            choices: [
              {
                label: "Faux ! Dossier Médical & Carte de Vol prouvent qu'ils manquent de magie et de joie !",
                nextNodeId: 'v3',
                isOptimal: true,
              },
              { label: 'Oui, il faudrait juste des vitamines.', nextNodeId: 'v_fail' },
            ],
          },
          v3: {
            id: 'v3',
            speaker: 'Le Père Noël Victorien',
            portrait: 'victorien',
            text: "IMPOSSIBLE ! Les 8 milliards d'enfants ne croient plus à la magie simple ! Le Règlement 1896 est absolu !",
            choices: [
              ...(hasSnowglobe
                ? [
                    {
                      label: "Secouer la Boule à Neige « Éclat de Rire d'Enfant » !",
                      nextNodeId: 'v4_win',
                      isOptimal: true,
                    },
                  ]
                : []),
              {
                label: "Il me manque la Boule à Neige (Quai Polaire !)",
                nextNodeId: 'v_need_globe',
              },
            ],
          },
          v_need_globe: {
            id: 'v_need_globe',
            speaker: 'Nicolas',
            portrait: 'nicolas_shock',
            text: '(Je dois retourner sur le Quai Polaire parler à Tim-Tim et Rufus pour la Boule à Neige !)',
          },
          v4_win: {
            id: 'v4_win',
            speaker: 'Le Père Noël Victorien',
            portrait: 'victorien',
            text: "*Un éclat de rire cristallin fait sauter son haut-de-forme !* QUOI ?! CETTE JOIE… JE NE PEUX PLUS CONTREDIRE LE RÈGLEMENT !",
            setFlag: 'council_convinced',
            nextNodeId: 'mn_join',
          },
          mn_join: {
            id: 'mn_join',
            speaker: 'Monsieur Noël',
            portrait: 'monsieur_noel',
            text: "*Ses énormes moustaches frémissent* Bravo Nicolas ! Maintenant approche du CYLINDRE DU FLOCON MAGIQUE au centre pour briser la cloche par résonance !",
          },
        },
      };
    },
  },
  {
    id: 'npc_monsieur_noel',
    zoneId: 'room8',
    name: 'Monsieur Noël',
    x: 40,
    y: 9,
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
              text: "Ho ho ho ! Tu es un vrai Père Noël, Nicolas ! La passerelle Express Sud est ouverte : redescends admirer l'usine reboostée jusqu'au Portail en Zone 1 !",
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
              text: "La cloche est brisée ! Va vite au TERMINAL DE DIRECTION juste derrière moi (sur le bureau Nord) pour abolir les Quotas 1996 !",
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
            text: state.flags.council_convinced
              ? 'Utilise ta Boule à Neige sur le cylindre du Flocon Magique au centre de la pièce !'
              : "Le Père Noël victorien a repris le contrôle avec son Règlement 1896. Tiens-lui tête en QCM avec tes preuves et ta Boule à Neige !",
          },
        },
      };
    },
  },
];

const HOTSPOTS: RoomHotspot[] = [
  // === ZONE 1 ===
  {
    id: 'hs_portal',
    zoneId: 'room1',
    label: 'Portail Gelé',
    x: 36,
    y: 61,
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
              text: "Le Portail rayonne d'une lumière dorée ! Tous les lutins de l'usine sont reboostés. Prêt à rentrer chez toi, Nicolas ?",
              choices: [
                { label: 'OUI ! Franchir le Portail !', nextNodeId: 'go_win' },
                { label: "Pas encore, je veux continuer d'explorer.", nextNodeId: 'stay' },
              ],
            },
            go_win: {
              id: 'go_win',
              speaker: 'Nicolas',
              portrait: 'nicolas_happy',
              text: 'Mission accomplie ! Joyeux Noël à tous les lutins !',
              triggerVictory: true,
            },
            stay: {
              id: 'stay',
              speaker: 'Nicolas',
              portrait: 'nicolas_happy',
              text: 'Allons encore saluer tout le monde dans les couloirs !',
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
            text: "ERREUR 1996 : « POPULATION MONDIALE > QUOTA LUTINS. Énergie à 0 %. Explore toute l'usine (touche M pour la Carte !) et libère le Flocon Magique au Nord ! »",
          },
        },
      };
    },
  },
  {
    id: 'hs_counter_pop',
    zoneId: 'room1',
    label: 'Compteur Mondial',
    x: 32,
    y: 57,
    w: 2,
    h: 1,
    sparkle: true,
    onInteract: () => ({
      startId: 'pop',
      tree: {
        pop: {
          id: 'pop',
          speaker: 'Compteur Démographique',
          text: "Afficheur rouge : « 8 MILLIARDS D'ENFANTS — OBJECTIF : 100 % ». Le chiffre [ 8 ] clignote.",
        },
      },
    }),
  },
  {
    id: 'hs_board_burnout',
    zoneId: 'room1',
    label: 'Tableau Corporate',
    x: 42,
    y: 57,
    w: 2,
    h: 1,
    sparkle: true,
    onInteract: () => ({
      startId: 'board',
      tree: {
        board: {
          id: 'board',
          speaker: 'Tableau RH',
          text: "« RECORD DE JOURS SANS BURN-OUT : 000 ». Post-it : « 2e chiffre = notre beau score : [ 0 ] ».",
        },
      },
    }),
  },
  {
    id: 'hs_clock',
    zoneId: 'room1',
    label: 'Pointeuse Murale',
    x: 45,
    y: 58,
    w: 2,
    h: 2,
    sparkle: true,
    onInteract: () => ({
      startId: 'clock',
      tree: {
        clock: {
          id: 'clock',
          speaker: 'Pointeuse Grippée',
          text: "Gelée sur [ 04:00 ] du matin. Autocollant : « 1er shift des lutins : 4h pile. Cligner des yeux compte comme une pause. »",
        },
      },
    }),
  },
  {
    id: 'hs_note_rh',
    zoneId: 'room1',
    label: 'Note RH au sol',
    x: 38,
    y: 66,
    sparkle: true,
    sparkleCondition: (s) => !s.inventory.includes('item_note_rh'),
    onInteract: () => ({
      startId: 'note',
      tree: {
        note: {
          id: 'note',
          speaker: 'Note RH froissée',
          portrait: 'nicolas_happy',
          text: "« Ordre du digicode Nord : 1) Population en milliards, 2) Jours sans burn-out, 3) Heure du 1er shift, 4) Tasses de café de Rassi au guichet. » (Ajouté au SAC !)",
          giveItem: 'item_note_rh',
        },
      },
    }),
  },

  // === ZONE 2 ===
  {
    id: 'hs_printer',
    zoneId: 'room2',
    label: 'Imprimante Saturée',
    x: 43,
    y: 43,
    sparkle: true,
    sparkleCondition: (s) => !s.clues.includes('clue_quotas'),
    onInteract: () => ({
      startId: 'p',
      tree: {
        p: {
          id: 'p',
          speaker: 'Rapport de Production 1996',
          portrait: 'nicolas_shock',
          text: "« QUOTA HORAIRE : 4 000 JOUETS/H. Création personnelle interdite. » Voilà pourquoi les jouets n'ont plus d'âme ! (Preuve #1 ajoutée au CARNET !)",
          giveClue: 'clue_quotas',
        },
      },
    }),
  },
  {
    id: 'hs_toy_belt',
    zoneId: 'room2',
    label: 'Tapis Roulant (Jouet)',
    x: 33,
    y: 42,
    w: 2,
    h: 1,
    sparkle: true,
    sparkleCondition: (s) => !s.inventory.includes('item_broken_toy'),
    onInteract: () => ({
      startId: 't',
      tree: {
        t: {
          id: 't',
          speaker: 'Tapis Roulant Figé',
          portrait: 'nicolas_shock',
          text: "Une poupée en bois sans visage ni peinture pend entre deux rubans emmêlés ! Preuve imparable pour Edgar (ajoutée au SAC !).",
          giveItem: 'item_broken_toy',
        },
      },
    }),
  },
  {
    id: 'hs_edgar_locker',
    zoneId: 'room2',
    label: "Casier d'Edgar",
    x: 52,
    y: 45,
    w: 1,
    h: 2,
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
              text: 'Le casier est déjà ouvert. Le couloir Ouest vers le Dortoir est déverrouillé !',
            },
          },
        };
      }
      return {
        startId: 'lock',
        tree: {
          lock: {
            id: 'lock',
            speaker: "Casier d'Edgar (Aile Est)",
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

  // === ZONE 3 ===
  {
    id: 'hs_coffee_machine',
    zoneId: 'room3',
    label: 'Machine à Café HS',
    x: 9,
    y: 43,
    w: 4,
    h: 2,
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
              text: 'La machine ronronne ! Le Badge RH a ouvert le couloir Nord vers les Bureaux RH.',
            },
          },
        };
      }
      const missing: string[] = [];
      if (!state.inventory.includes('item_filter')) missing.push('Filtre propre');
      if (!state.inventory.includes('item_thermos')) missing.push('Eau chaude');
      if (!state.inventory.includes('item_coffee_bean')) missing.push('Grain secret');
      if (missing.length > 0) {
        return {
          startId: 'need',
          tree: {
            need: {
              id: 'need',
              speaker: 'Machine à Café HS',
              text: `Un badge métallique brille dans le broyeur ! Il manque pour la relancer : ${missing.join(', ')}. (Parle à Contrario !)`,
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
            text: "PFFFFCHHHH ! La machine redémarre et recrache le BADGE D'ACCÈS RH ! La porte du couloir Nord vers les Bureaux RH s'ouvre !",
            giveItem: 'item_hr_badge',
            setFlag: 'room3_door_open',
          },
        },
      };
    },
  },
  {
    id: 'hs_poster_photo',
    zoneId: 'room3',
    label: 'Affiche Corporate',
    x: 7,
    y: 40,
    w: 2,
    h: 1,
    sparkle: true,
    sparkleCondition: (s) => !s.clues.includes('clue_old_photo'),
    onInteract: () => ({
      startId: 'p',
      tree: {
        p: {
          id: 'p',
          speaker: "Derrière l'affiche « LE SOMMEIL EST UN MYTHE »",
          portrait: 'nicolas_happy',
          text: "Une vieille photo de l'époque de Monsieur Noël ! Les lutins travaillaient à un rythme humain, avec pauses et rires. (Preuve #2 ajoutée au CARNET !)",
          giveClue: 'clue_old_photo',
        },
      },
    }),
  },
  {
    id: 'hs_bed_filter',
    zoneId: 'room3',
    label: 'Couchette Sud-Ouest',
    x: 8,
    y: 56,
    sparkle: true,
    sparkleCondition: (s) => !s.inventory.includes('item_filter'),
    onInteract: () => ({
      startId: 'f',
      tree: {
        f: {
          id: 'f',
          speaker: 'Aile Sud du Dortoir (Gauche)',
          text: "Exactement l'inverse de ce que jurait Contrario : tu trouves un FILTRE À CAFÉ PROPRE !",
          giveItem: 'item_filter',
        },
      },
    }),
  },
  {
    id: 'hs_table_thermos',
    zoneId: 'room3',
    label: 'Table Centrale',
    x: 9,
    y: 47,
    w: 4,
    h: 3,
    sparkle: true,
    sparkleCondition: (s) => !s.inventory.includes('item_thermos'),
    onInteract: () => ({
      startId: 'w',
      tree: {
        w: {
          id: 'w',
          speaker: 'Sous la Table Centrale',
          text: "Accroché sous le plateau : un THERMOS D'EAU CHAUDE encore fumant !",
          giveItem: 'item_thermos',
        },
      },
    }),
  },
  {
    id: 'hs_bed_bean',
    zoneId: 'room3',
    label: 'Coin Haut Droite',
    x: 15,
    y: 42,
    sparkle: true,
    sparkleCondition: (s) => !s.inventory.includes('item_coffee_bean'),
    onInteract: () => ({
      startId: 'b',
      tree: {
        b: {
          id: 'b',
          speaker: 'Couchette Haut Droite',
          text: 'Planqué dans une chaussette rayée : un sachet de GRAIN DE CAFÉ SECRET « Éveil Polaire 1996 » !',
          giveItem: 'item_coffee_bean',
        },
      },
    }),
  },

  // === ZONE 4 ===
  {
    id: 'hs_file_a',
    zoneId: 'room4',
    label: 'Classeur Démographie',
    x: 13,
    y: 20,
    sparkle: true,
    onInteract: () => ({
      startId: 'a',
      tree: {
        a: {
          id: 'a',
          speaker: 'Classeur A — Courbe Démographique',
          text: 'Dossier rouge : « Année de rupture des cadences et lancement du Protocole Quotas : 1996. »',
        },
      },
    }),
  },
  {
    id: 'hs_file_b',
    zoneId: 'room4',
    label: 'Annexe Ouest (Dossier Rassi)',
    x: 5,
    y: 25,
    sparkle: true,
    onInteract: () => ({
      startId: 'b',
      tree: {
        b: {
          id: 'b',
          speaker: 'Annexe Ouest — Dossier M. Rassi',
          text: "« 1er symptôme légume constaté en [ 19__ ]. Cause officielle : manque d'enthousiasme corporate. »",
        },
      },
    }),
  },
  {
    id: 'hs_file_c',
    zoneId: 'room4',
    label: 'Dossier Ronchon',
    x: 24,
    y: 25,
    sparkle: true,
    onInteract: () => ({
      startId: 'c',
      tree: {
        c: {
          id: 'c',
          speaker: 'Classeur C — Dossier Ronchon',
          text: '« A cessé de râler au mois de décembre [ __96 ]. Fait sans précédent depuis 300 ans. »',
        },
      },
    }),
  },
  {
    id: 'hs_hr_pc',
    zoneId: 'room4',
    label: 'PC RH de Solange',
    x: 21,
    y: 30,
    w: 4,
    h: 2,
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
              text: "Le Dossier Médical Secret est déjà dans ton CARNET et le couloir Est vers l'Infirmerie est ouvert !",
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

  // === ZONE 5 ===
  {
    id: 'hs_heal_machine',
    zoneId: 'room5',
    label: 'Machine de Soin Corporate',
    x: 40,
    y: 25,
    w: 6,
    h: 2,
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
              text: '♪ Din-din-din-din-DIN ! ♪ Vos lutins sont à 100 % de bonheur authentique !',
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
              ? "Quelle machine absurde… Heureusement j'ai déjà le Thermomètre à Magie !"
              : "Tiens ! Posé sur le comptoir : un THERMOMÈTRE À MAGIE ! Il prouve que les lutins réagissent encore à une seule fréquence : le rire authentique + l'éclat du Flocon Magique !",
            giveItem: 'item_magic_thermo',
            giveClue: 'clue_magic_freq',
          },
        },
      };
    },
  },
  {
    id: 'hs_prescription',
    zoneId: 'room5',
    label: 'Ordonnance Illisible',
    x: 48,
    y: 24,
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
              text: "Ordonnance décodée (3142) ! Le couloir Est vers le Hangar de Randolf est ouvert.",
            },
          },
        };
      }
      return {
        startId: 'rx',
        tree: {
          rx: {
            id: 'rx',
            speaker: "Ordonnance du Médecin de l'Usine",
            text: 'Ordre des 4 symboles pour le sas Est du Hangar : [ ŒIL VIDE ] → [ BONNET MOU ] → [ TASSE GLACÉE ] → [ SOUPIR INFINI ]. Associe les grades des 4 patients !',
            choices: [
              { label: 'Entrer le code du sas', openPuzzle: 'room5_prescription' },
              { label: "Examiner les 4 patients d'abord" },
            ],
          },
        },
      };
    },
  },

  // === ZONE 6 ===
  {
    id: 'hs_sleigh_map',
    zoneId: 'room6',
    label: 'Siège du Traîneau',
    x: 67,
    y: 32,
    w: 6,
    h: 5,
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
              text: "Libère d'abord Randolf du vélo-générateur à gauche avant de fouiller son traîneau !",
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
    zoneId: 'room6',
    label: 'Tableau des 5 Fusibles',
    x: 58,
    y: 28,
    w: 3,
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
              text: "Débranche d'abord Randolf du vélo-générateur avant de toucher aux fusibles !",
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
              text: 'Les 5 fusibles sont au VERT ! La grande porte de garage Nord vers le Quai Polaire est dégelée.',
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
            text: 'Passe les 5 interrupteurs au VERT pour dégeler la grande porte Nord. Attention : chaque levier inverse aussi ses voisins !',
            choices: [
              { label: 'Manipuler les fusibles', openPuzzle: 'room6_fuses' },
              { label: 'Reculer' },
            ],
          },
        },
      };
    },
  },

  // === ZONE 7 ===
  {
    id: 'hs_ice_key',
    zoneId: 'room7',
    label: 'Clé du Monte-Charge',
    x: 70,
    y: 16,
    sparkle: true,
    sparkleCondition: (s) => !s.inventory.includes('item_elevator_key'),
    onInteract: (state) => {
      if (state.inventory.includes('item_elevator_key')) {
        return {
          startId: 'got',
          tree: {
            got: {
              id: 'got',
              speaker: 'Lac Gelé',
              text: 'Tu as déjà la Clé du Monte-Charge ! Glisse vers le HAUT pour quitter le lac.',
            },
          },
        };
      }
      return {
        startId: 'key',
        tree: {
          key: {
            id: 'key',
            speaker: 'Bravo !',
            portrait: 'nicolas_happy',
            text: 'Glissade parfaite ! Tu attrapes la CLÉ DU MONTE-CHARGE ! La passerelle vitrée Ouest vers la Salle du Conseil (Zone 8) est déverrouillée !',
            giveItem: 'item_elevator_key',
            setFlag: 'room7_door_open',
          },
        },
      };
    },
  },

  // === ZONE 8 ===
  {
    id: 'hs_snowflake_core',
    zoneId: 'room8',
    label: 'Cylindre du Flocon Magique',
    x: 35,
    y: 10,
    w: 4,
    h: 5,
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
              text: "Le Père Noël victorien bloque l'accès ! Confronte-le d'abord en QCM avec tes preuves et ta Boule à Neige.",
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
              text: 'La cloche est brisée ! Va vite valider la nouvelle règle sur le TERMINAL DE DIRECTION (au bureau tout au Nord) !',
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
                label: "Amplifier l'Éclat de Rire pour briser la cloche par résonance !",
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
            text: "La cloche de verre éclate en paillettes ! Le Flocon Magique s'élève ! Va vite au TERMINAL DE DIRECTION (au bureau Nord) pour abolir les quotas !",
            setFlag: 'snowflake_freed',
          },
        },
      };
    },
  },
  {
    id: 'hs_director_terminal',
    zoneId: 'room8',
    label: 'Terminal de Direction',
    x: 34,
    y: 7,
    w: 6,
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
              text: "PROTOCOLE ACTIF : « Rythme Humain, Pauses & Magie Partagée ». Redescends admirer toute l'usine reboostée jusqu'au Portail en Zone 1 !",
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
              text: "« PROTOCOLE QUOTAS 1996 VERROUILLÉ ». Convaincs d'abord le Conseil et libère le Flocon Magique au centre !",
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
            text: "Accès Administrateur Père Noël débloqué ! Choisis la nouvelle règle de l'Usine du Pôle Nord :",
            choices: [
              { label: 'Ouvrir le Terminal de Direction', openPuzzle: 'room8_terminal' },
              { label: 'Annuler' },
            ],
          },
        },
      };
    },
  },
];

export const WORLD: WorldDef = {
  cols: COLS,
  rows: ROWS,
  spawnX: 38,
  spawnY: 67,
  spawnDir: 'up',
  grid: buildCollisionGrid(),
  zones: ZONES,
  corridors: CORRIDORS,
  doors: DOORS,
  npcs: NPCS,
  hotspots: HOTSPOTS,
};
