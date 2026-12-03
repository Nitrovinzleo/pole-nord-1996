import { CorridorRect, RoomHotspot, RoomNpc, WorldDef, WorldDoor, ZoneDef } from '../engine/types';

const COLS = 84;
const ROWS = 72;

/**
 * Pixel-exact collision grid calibrated directly against world_map.png (qa_grid_south & qa_grid_north).
 * Every wall, pipe, filing cabinet, conveyor belt, workbench, stool, bunk bed, coffee counter,
 * photocopier, clinic bed, sleigh, bike, hay bale, igloo, pine tree, snowman, desk, and Snowflake
 * cylinder is solid '#' so Nicolas can never clip through walls or furniture.
 */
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

  // === ZONE 1: Hall & Portail Gelé (Octagon: walls/pipes y=56..60, pure ice floor y=61..67!) ===
  fillRect(31, 61, 16, 7, '.');
  fillRect(31, 61, 1, 1, '#'); // left frosted snowdrift edge
  fillRect(46, 61, 1, 1, '#'); // right frosted snowdrift edge
  fillRect(36, 63, 6, 4, '#'); // Cracked circular portal centerpiece

  // === ZONE 2: Atelier Jouets (Main 20x15 + East Supervisor Wing 10x12) ===
  // Top wall & conveyor belt (y=39..43) stay SOLID '#'
  fillRect(26, 44, 18, 8, '.'); // Main workshop floor (y=44..51)
  fillRect(27, 45, 6, 2, '#');  // Bench NW
  fillRect(29, 47, 2, 1, '#');  // Stool NW
  fillRect(37, 45, 6, 2, '#');  // Bench NE
  fillRect(39, 47, 2, 1, '#');  // Stool NE
  fillRect(27, 48, 6, 2, '#');  // Bench SW
  fillRect(27, 50, 5, 1, '#');  // Stools SW
  fillRect(37, 48, 6, 2, '#');  // Bench SE
  fillRect(37, 50, 5, 1, '#');  // Stools SE

  // East Supervisor Wing (wall & belt y=42..44 stay SOLID '#')
  fillRect(44, 45, 9, 8, '.');  // East wing walkable floor (y=45..52)
  fillRect(46, 49, 5, 2, '#');  // Cutout mahogany workbench
  fillRect(48, 51, 1, 1, '#');  // Cutout stool

  // === ZONE 3: Salle de Pause & Dortoir (Upper Breakroom + Lower T-Alcove) ===
  // Top wall & posters (y=39..42) and side bunks (x=3..5, x=16..18) stay SOLID '#'
  fillRect(6, 43, 10, 9, '.');  // Upper breakroom floor (y=43..51)
  fillRect(9, 43, 4, 1, '#');   // Coffee counter front
  fillRect(9, 45, 4, 4, '#');   // Central mug table + stools
  // Lower T-Alcove (bunks x=5..7 & x=14..16 stay SOLID '#')
  fillRect(8, 52, 6, 6, '.');   // Central dorm aisle (y=52..57)

  // === ZONE 4: Bureaux RH & Archives (Main Hall + West Mailbag Annex) ===
  // Top cabinets & mailbags (y=18..22) stay SOLID '#'
  fillRect(14, 23, 7, 11, '.'); // Central main vertical hall (x=14..20, y=23..33)
  fillRect(11, 23, 15, 1, '.'); // Upper cross aisle below mailbags
  fillRect(14, 28, 12, 2, '.'); // Mid cross aisle (connects straight to Corridor 4->5!)
  fillRect(21, 32, 5, 2, '.');  // Lower aisle below Solange's desk
  fillRect(16, 25, 3, 3, '#');  // Jammed photocopier island
  // West Mailbag Annex (mailbags y=20..24 stay SOLID '#')
  fillRect(4, 25, 5, 7, '.');   // West annex walkable floor
  fillRect(8, 27, 6, 3, '.');   // Clean opening between West Annex and Main Hall

  // === ZONE 5: Infirmerie Corporate (Rounded Clinic) ===
  // Back wall & medical boards (y=22..25) stay SOLID '#'
  fillRect(36, 26, 14, 10, '.'); // Clinic floor (y=26..35)
  fillRect(40, 25, 6, 3, '#');   // Curved retro healing counter (y=25..27)
  fillRect(35, 30, 5, 2, '#');   // Bed NW
  fillRect(35, 33, 5, 2, '#');   // Bed SW
  fillRect(46, 30, 5, 2, '#');   // Bed NE
  fillRect(46, 33, 5, 2, '#');   // Bed SE

  // === ZONE 6: Hangar des Traîneaux & Écurie de Randolf ===
  // Back wall, frosted garage & fuse wall (y=25..29) stay SOLID '#'
  fillRect(57, 30, 17, 11, '.'); // Main hangar floor (y=30..40)
  fillRect(74, 30, 7, 11, '.');  // East stable bay floor
  fillRect(57, 30, 4, 3, '#');   // Exercise bike generator (leave x=57..60, y=30 open? Wait: bike is y=31..32!)
  fillRect(57, 30, 4, 1, '.');   // Walkable strip right below fuse box (y=30!)
  fillRect(57, 31, 4, 2, '#');   // Exercise bike generator
  fillRect(56, 35, 5, 6, '#');   // West hay bales & fence
  fillRect(66, 31, 8, 9, '#');   // Giant red sleigh & tarp
  fillRect(76, 36, 5, 4, '#');   // East hay pen

  // === ZONE 7: Quai Polaire Extérieur (Open Snowy Arctic Clearing) ===
  // Cliffs, elevator wall (y=2..8), pine edges (x=58..60, x=77..81), bottom pines (y=20..21) stay SOLID '#'
  fillRect(61, 9, 16, 11, '.');  // Snowy clearing floor (y=9..19)
  fillRect(60, 7, 5, 4, '#');    // Cozy snow igloo (y=7..10)
  fillRect(60, 16, 3, 3, '#');   // Cute pixel snowman
  // Gleaming frozen ice-skating lake (verified 4-move puzzle!)
  // Start (66,19) -> UP (66,13) -> RIGHT (73,13) -> DOWN (73,16) -> LEFT (69,16 KEY!) -> UP (69,10)
  fillRect(65, 11, 11, 8, 'I');
  g[12][66] = 'R'; // Rock A
  g[13][74] = 'R'; // Rock B
  g[17][73] = 'R'; // Rock C
  g[16][68] = 'R'; // Rock D

  // === ZONE 8: Conseil des Anciens & Cœur du Flocon Magique (Octagonal Reactor) ===
  // Back wall, KPI chart & top cabinets (y=2..6) stay SOLID '#'
  fillRect(27, 7, 20, 12, '.');  // Crimson carpet floor (y=7..18)
  fillRect(35, 7, 6, 1, '#');    // Executive council desk
  fillRect(26, 10, 6, 4, '#');   // Left mid filing cabinets
  fillRect(44, 10, 4, 4, '#');   // Right mid filing cabinets
  fillRect(35, 10, 4, 6, '#');   // Giant glowing Magic Snowflake glass cylinder

  // === CONNECTING CORRIDORS (CLEAN WALL-TO-WALL PASSAGES!) ===
  fillRect(38, 52, 2, 9, '.');   // 1 <-> 2 (Hall North door y=56..60 -> Corridor y=54..55 -> Atelier y=52..53)
  fillRect(16, 46, 11, 2, '.');  // 2 <-> 3 (Atelier West <-> Dorm East)
  fillRect(15, 34, 2, 9, '.');   // 3 <-> 4 (Dorm North-East y=41..42 -> Corridor y=35..40 -> RH South y=34)
  fillRect(14, 41, 2, 2, '.');   // Clean elbow from Dorm upper floor (y=43) up into Corridor 3->4!
  fillRect(26, 29, 10, 2, '.');  // 4 <-> 5 (RH East <-> Infirmary West)
  fillRect(50, 29, 7, 2, '.');   // 5 <-> 6 (Infirmary East <-> Hangar West)
  fillRect(65, 20, 3, 10, '.');  // 6 <-> 7 (Hangar Frosted Garage Bay <-> Polar Dock South)
  fillRect(46, 15, 16, 2, '.');  // 7 <-> 8 (Polar Dock West Glass Skybridge <-> Council East)
  fillRect(36, 19, 2, 7, '.');   // Express Epilogue Bridge (Council South <-> Infirmary North-Left)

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
    y: 62,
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
              text: "Mon casier métallique est tout en haut à droite de cette aile Est… code [ 4000 ]. Prends la Clé du Dortoir et file par le couloir Ouest !",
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
            text: "*Ses lunettes glissent* Même Ronchon n'a plus la force de râler ?! Tiens : le code de mon casier métallique (en haut à droite ici) c'est [ 4000 ]. Prends la Clé du Dortoir !",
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
    x: 33,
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
    x: 43,
    y: 46,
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
            text: "Le filtre ? Il est CERTAINEMENT tout en haut ! Et surtout PAS planqué au pied du lit tout en BAS À GAUCHE de l'aile Sud du dortoir !",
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
    y: 50,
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
    x: 40,
    y: 30,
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
    x: 40,
    y: 34,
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
    x: 45,
    y: 30,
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
    x: 45,
    y: 34,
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
    y: 31,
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
              text: "*Renifle joyeusement* (Regarde près du grand traîneau rouge à droite pour la Carte de Vol de Monsieur Noël, puis rééquilibre les 5 fusibles muraux au-dessus de moi !)",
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
            text: "*CLAC ! Les câbles tombent !* Randolf te lèche la joue ! Il pointe le grand traîneau rouge à droite (un secret caché sous le siège !) et le panneau des 5 fusibles sur le mur en haut à gauche !",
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
    y: 15,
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
    y: 63,
    w: 6,
    h: 4,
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
    x: 31,
    y: 60,
    w: 2,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.flags.room1_door_open,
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
    x: 41,
    y: 60,
    w: 3,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.flags.room1_door_open,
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
    x: 44,
    y: 60,
    w: 3,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.flags.room1_door_open,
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
    x: 35,
    y: 67,
    sparkle: true,
    isActive: (s) => !s.inventory.includes('item_note_rh'),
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
    isActive: (s) => !s.clues.includes('clue_quotas'),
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
    y: 43,
    w: 2,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.inventory.includes('item_broken_toy'),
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
    y: 43,
    w: 1,
    h: 2,
    sparkle: true,
    isActive: (s) => !s.flags.room2_door_open,
    onInteract: () => ({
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
    }),
  },

  // === ZONE 3 ===
  {
    id: 'hs_coffee_machine',
    zoneId: 'room3',
    label: 'Machine à Café HS',
    x: 9,
    y: 43,
    w: 4,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.flags.room3_door_open,
    onInteract: (state) => {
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
    x: 6,
    y: 42,
    w: 2,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.clues.includes('clue_old_photo'),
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
    x: 7,
    y: 56,
    sparkle: true,
    isActive: (s) => !s.inventory.includes('item_filter'),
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
    y: 48,
    w: 4,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.inventory.includes('item_thermos'),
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
    y: 43,
    sparkle: true,
    isActive: (s) => !s.inventory.includes('item_coffee_bean'),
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
    x: 14,
    y: 22,
    sparkle: true,
    isActive: (s) => !s.flags.room4_door_open,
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
    y: 24,
    sparkle: true,
    isActive: (s) => !s.flags.room4_door_open,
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
    x: 23,
    y: 27,
    sparkle: true,
    isActive: (s) => !s.flags.room4_door_open,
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
    isActive: (s) => !s.flags.room4_door_open,
    onInteract: () => ({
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
    }),
  },

  // === ZONE 5 ===
  {
    id: 'hs_heal_machine',
    zoneId: 'room5',
    label: 'Machine de Soin Corporate',
    x: 41,
    y: 27,
    w: 4,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.inventory.includes('item_magic_thermo') || s.factorySaved,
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
            text: "Tiens ! Posé sur le comptoir : un THERMOMÈTRE À MAGIE ! Il prouve que les lutins réagissent encore à une seule fréquence : le rire authentique + l'éclat du Flocon Magique !",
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
    x: 47,
    y: 25,
    w: 3,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.flags.room5_door_open,
    onInteract: () => ({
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
    }),
  },

  // === ZONE 6 ===
  {
    id: 'hs_sleigh_map',
    zoneId: 'room6',
    label: 'Siège du Traîneau',
    x: 66,
    y: 31,
    w: 8,
    h: 9,
    sparkle: true,
    isActive: (s) => !s.clues.includes('clue_flight_map'),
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
    x: 57,
    y: 29,
    w: 4,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.flags.room6_door_open,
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
    x: 69,
    y: 16,
    sparkle: true,
    isActive: (s) => !s.inventory.includes('item_elevator_key'),
    onInteract: () => ({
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
    }),
  },

  // === ZONE 8 ===
  {
    id: 'hs_snowflake_core',
    zoneId: 'room8',
    label: 'Cylindre du Flocon Magique',
    x: 35,
    y: 10,
    w: 4,
    h: 6,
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
    x: 35,
    y: 7,
    w: 6,
    h: 1,
    sparkle: true,
    isActive: (s) => !s.factorySaved,
    sparkleCondition: (s) => Boolean(s.flags.snowflake_freed) && !s.factorySaved,
    onInteract: (state) => {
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
