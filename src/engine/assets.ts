export interface LoadedAssets {
  rooms: Record<string, HTMLImageElement>;
  sprites: Record<string, HTMLImageElement>;
  portraits: Record<string, string>;
}

const ROOM_KEYS = [
  'room1',
  'room2',
  'room3',
  'room4',
  'room5',
  'room6',
  'room7',
  'room8',
];

const SPRITE_KEYS = [
  'nicolas_down',
  'nicolas_up',
  'nicolas_left',
  'nicolas_right',
  'elf_burnout',
  'elf_burnout_sit',
  'elf_happy',
  'elf_back',
  'edgar_down',
  'edgar_up',
  'edgar_left',
  'edgar_right',
  'monsieur_noel',
  'solange',
  'victorien',
  'randolf',
  'timtim',
  'rufus',
];

const PORTRAIT_KEYS = [
  'nicolas_happy',
  'nicolas_shock',
  'elf_burnout',
  'elf_happy',
  'edgar_stress',
  'edgar_happy',
  'monsieur_noel',
  'solange',
  'victorien',
  'randolf',
  'timtim',
  'rufus',
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load asset: ${src}`));
    img.src = src;
  });
}

export async function preloadAssets(): Promise<LoadedAssets> {
  const rooms: Record<string, HTMLImageElement> = {};
  const sprites: Record<string, HTMLImageElement> = {};
  const portraits: Record<string, string> = {};

  await Promise.all([
    ...ROOM_KEYS.map(async (k) => {
      rooms[k] = await loadImage(`./assets/rooms/${k}.png`);
    }),
    ...SPRITE_KEYS.map(async (k) => {
      sprites[k] = await loadImage(`./assets/sprites/${k}.png`);
    }),
  ]);

  for (const k of PORTRAIT_KEYS) {
    portraits[k] = `./assets/portraits/${k}.png`;
  }

  return { rooms, sprites, portraits };
}
