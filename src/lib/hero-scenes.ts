export const HERO_SCENES = [
  { id: 'drift', title: '水下漂浮', src: '/images/hero-scenes/drift.webp', mobileSrc: '/images/hero-scenes/drift-mobile.webp' },
  { id: 'shard', title: '镜片折光', src: '/images/hero-scenes/shard.webp' },
  { id: 'dive', title: '倒影入水', src: '/images/hero-scenes/dive.webp', mobileSrc: '/images/hero-scenes/dive-mobile.webp' },
  { id: 'hall', title: '沉没大厅', src: '/images/hero-scenes/hall.webp', mobileSrc: '/images/hero-scenes/hall-mobile.webp' },
  { id: 'train', title: '海边列车', src: '/images/hero-scenes/train.webp', mobileSrc: '/images/hero-scenes/train-compact.webp' },
] as const;

export type HeroScene = typeof HERO_SCENES[number];
export type HeroSceneId = HeroScene['id'];
export const HERO_SCENE_KEY = 'hf.hero-scene.v1';

type SceneStorage = Pick<Storage, 'getItem' | 'setItem'>;
let inMemory: HeroSceneId | undefined;

export function isHeroSceneId(value: unknown): value is HeroSceneId {
  return HERO_SCENES.some(scene => scene.id === value);
}

export function pickHeroScene(saved: string | null, random = Math.random): HeroSceneId {
  if (isHeroSceneId(saved)) return saved;
  return HERO_SCENES[Math.floor(random() * HERO_SCENES.length)].id;
}

export function resolveHeroScene(storage: SceneStorage | undefined, fallback: HeroSceneId | undefined, random = Math.random) {
  let saved: string | null = null;
  let canRead = false;
  try {
    if (storage) { saved = storage.getItem(HERO_SCENE_KEY); canRead = true; }
  } catch {
    // Privacy settings can disallow sessionStorage.
  }
  if (isHeroSceneId(saved)) return { id: saved, first: false };
  if (!canRead && fallback) return { id: fallback, first: false };
  return { id: pickHeroScene(null, random), first: true };
}

function sessionStore(): SceneStorage | undefined {
  try { return window.sessionStorage; } catch { return undefined; }
}

export function rememberHeroScene(id: HeroSceneId, storage = sessionStore()): void {
  inMemory = id;
  try { storage?.setItem(HERO_SCENE_KEY, id); } catch {
    // Retain the choice for client-side navigation when storage is unavailable.
  }
}

export function loadHeroScene() {
  const storage = sessionStore();
  const result = resolveHeroScene(storage, inMemory);
  rememberHeroScene(result.id, storage);
  return result;
}
