import { RoomDef } from '../../engine/types';

/**
 * Room 7 — Quai Polaire Extérieur (Tim-Tim & Rufus + Verified 4-step Ice-Sliding Puzzle!)
 *
 * Verified Ice Puzzle Solution to reach the Elevator Key at (8, 11):
 *   1. Stand on bottom snow bank at (6, 14) -> press UP -> slides to (6, 8) (stopped by rock R at (6,7))
 *   2. Press RIGHT -> slides to (10, 8) (stopped by rock R at (11,8))
 *   3. Press DOWN -> slides to (10, 11) (stopped by rock R at (10,12))
 *   4. Press LEFT -> slides to (8, 11) (stopped by rock R at (7,11)) -> PICK UP CLÉ DU MONTE-CHARGE!
 *   5. Press UP from (8, 11) -> slides smoothly onto north snow bank (8, 5) right in front of the Elevator!
 */
export const room7Quai: RoomDef = {
  id: 'room7',
  index: 7,
  name: 'Salle 7 — Quai Polaire Extérieur',
  shortName: 'Quai Polaire',
  bgAsset: './assets/rooms/room7.png',
  spawnX: 7,
  spawnY: 14,
  spawnDir: 'up',
  ambientSnow: true,
  grid: [
    '################',
    '################',
    '################',
    '################',
    '######....######',
    '####..........##',
    '####.IIIIIIII.##',
    '####.IRIIIIII.##',
    '####.IIIIIIRI.##',
    '###..IIIIIIII.##',
    '###..IIIIIIII.##',
    '###..IIRIIIII.##',
    '###..IIIIIRII.##',
    '###..IIIIIIII.##',
    '####..........##',
    '######....######',
  ],
  npcs: [
    {
      id: 'npc_timtim',
      name: 'Tim-Tim',
      x: 3,
      y: 9,
      sprite: 'timtim',
      spriteSaved: 'timtim',
      scale: 0.76,
      getDialogue: (state) => {
        if (state.factorySaved) {
          return {
            startId: 'saved',
            tree: {
              saved: {
                id: 'saved',
                speaker: 'Tim-Tim',
                portrait: 'timtim',
                text: "WOUAH ! Les aurores boréales dansent et on entend les lutins rire depuis le dehors ! Tu as sauvé Noël, Nicolas !",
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
                text: "Garde bien notre Boule à Neige ! Et pour attraper la clé brillante au milieu du lac gelé, essaie de partir tout en bas à gauche du lac (sous le rocher) et de glisser d'obstacle en obstacle !",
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
              text: "Salut Nicolas ! Pourquoi tu fais une tête si sérieuse ? On dirait encore ta vieille « grande-personnelose » ! Viens jouer dans la neige avec Rufus et moi !",
              choices: [
                {
                  label: "Les lutins sont en burn-out, c'est grave !",
                  nextNodeId: 't2',
                  isOptimal: true,
                },
                {
                  label: 'Pas le temps, il y a 8 milliards de cadeaux à livrer !',
                  nextNodeId: 't_serious',
                },
              ],
            },
            t_serious: {
              id: 't_serious',
              speaker: 'Tim-Tim',
              portrait: 'timtim',
              text: "Oh là là, tu parles comme le Père Noël victorien ! Respire un bon coup d'air polaire et explique-moi vraiment ce qui arrive aux lutins.",
              nextNodeId: 't1',
            },
            t2: {
              id: 't2',
              speaker: 'Tim-Tim',
              portrait: 'timtim',
              text: "Pauvres lutins… Tu sais, nous les enfants, on s'en fiche d'avoir dix jouets fabriqués à la chaîne : ce qu'on aime à Noël, c'est rire ensemble !",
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
              text: "Tiens ! Rufus et moi on a ri très fort dans cette BOULE À NEIGE MAGIQUE ! Prends cet « Éclat de Rire d'Enfant » et va le faire entendre au Conseil des Anciens !",
              giveItem: 'item_snowglobe',
              giveClue: 'clue_child_laughter',
            },
          },
        };
      },
    },
    {
      id: 'npc_rufus',
      name: 'Rufus',
      x: 4,
      y: 11,
      sprite: 'rufus',
      spriteSaved: 'rufus',
      scale: 0.72,
      getDialogue: (state) => ({
        startId: 'r',
        tree: {
          r: {
            id: 'r',
            speaker: 'Rufus',
            portrait: 'rufus',
            text: state.factorySaved
              ? "*Fait une roulade dans la neige en secouant son gros nœud rose !* « GROU-GROU ! » (Joyeux Noël Nicolas !)"
              : "*Rufus fait glisser une boule de neige sur le lac gelé en pointant la clé brillante coincée près des rochers !* « Grou-grou ! » (Astuce de Rufus : pars du bas gauche du lac → Haut → Droite → Bas → Gauche !)",
          },
        },
      }),
    },
  ],
  hotspots: [
    {
      id: 'hs_ice_key',
      label: 'Clé du Monte-Charge',
      x: 8,
      y: 11,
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
                text: "Tu as déjà ramassé la Clé du Monte-Charge ! Glisse vers le HAUT pour rejoindre l'ascenseur.",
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
              text: "Glissade parfaite ! Tu récupères la CLÉ DU MONTE-CHARGE coincée dans la glace ! (Maintenant glisse vers le HAUT pour rejoindre l'ascenseur privé vers la Salle 8 !)",
              giveItem: 'item_elevator_key',
              setFlag: 'room7_door_open',
            },
          },
        };
      },
    },
  ],
  exits: [
    {
      id: 'exit_to_room6',
      x: 6,
      y: 15,
      w: 4,
      h: 1,
      targetRoom: 'room6',
      targetX: 7,
      targetY: 4,
      targetDir: 'down',
    },
    {
      id: 'exit_to_room8',
      x: 6,
      y: 4,
      w: 4,
      h: 1,
      targetRoom: 'room8',
      targetX: 7,
      targetY: 13,
      targetDir: 'up',
      requiredFlag: 'room7_door_open',
      lockedMessage:
        "Le monte-charge privé du Conseil des Anciens nécessite la Clé du Monte-Charge ! Glisse sur le lac gelé (parle à Rufus pour l'astuce).",
    },
  ],
};
