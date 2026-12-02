import { RoomDef, RoomId } from '../../engine/types';
import { room1Hall } from './room1_hall';
import { room2Atelier } from './room2_atelier';
import { room3Dortoir } from './room3_dortoir';
import { room4Rh } from './room4_rh';
import { room5Infirmerie } from './room5_infirmerie';
import { room6Hangar } from './room6_hangar';
import { room7Quai } from './room7_quai';
import { room8Conseil } from './room8_conseil';

export const ROOMS: Record<RoomId, RoomDef> = {
  room1: room1Hall,
  room2: room2Atelier,
  room3: room3Dortoir,
  room4: room4Rh,
  room5: room5Infirmerie,
  room6: room6Hangar,
  room7: room7Quai,
  room8: room8Conseil,
};

export const ROOM_ORDER: RoomId[] = [
  'room1',
  'room2',
  'room3',
  'room4',
  'room5',
  'room6',
  'room7',
  'room8',
];
