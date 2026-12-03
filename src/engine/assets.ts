export interface LoadedAssets {
  worldBg: HTMLImageElement;
  worldFg: HTMLImageElement;
  sprites: Record<string, HTMLImageElement>;
  portraits: Record<string, string>;
}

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
  const sprites: Record<string, HTMLImageElement> = {};
  const portraits: Record<string, string> = {};

  const [worldBg, worldFg] = await Promise.all([
    loadImage('./assets/world_bg.png'),
    loadImage('./assets/world_fg.png'),
    ...SPRITE_KEYS.map(async (k) => {
      sprites[k] = await loadImage(`./assets/sprites/${k}.png`);
    }),
  ]);

  for (const k of PORTRAIT_KEYS) {
    portraits[k] = `./assets/portraits/${k}.png`;
  }

  return { worldBg, worldFg, sprites, portraits };
}
