export type Category = 'Tops' | 'Bottoms' | 'Outerwear' | 'Shoes' | 'Accessories';

export type WardrobeItem = {
  id: number;
  name: string;
  category: Category;
  color: string;
  hex: string;
  style: string;
  image: string;
  updatedAt?: number;
  garmentType?: string;
  material?: string;
  pattern?: string;
  styleContexts?: string[];
  regionTags?: string[];
};

export const categories: Category[] = ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'];

export function isWardrobeItem(value: unknown): value is WardrobeItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<WardrobeItem>;
  return typeof item.id === 'number' && typeof item.name === 'string' && item.name.trim().length > 0
    && categories.includes(item.category as Category) && typeof item.color === 'string'
    && /^#[0-9a-f]{6}$/i.test(item.hex || '') && typeof item.style === 'string' && typeof item.image === 'string'
    && (item.updatedAt === undefined || typeof item.updatedAt === 'number')
    && (item.garmentType === undefined || typeof item.garmentType === 'string')
    && (item.material === undefined || typeof item.material === 'string')
    && (item.pattern === undefined || typeof item.pattern === 'string')
    && (item.styleContexts === undefined || Array.isArray(item.styleContexts) && item.styleContexts.every((value) => typeof value === 'string'))
    && (item.regionTags === undefined || Array.isArray(item.regionTags) && item.regionTags.every((value) => typeof value === 'string'));
}

export interface StorageLike {
  getItem(key: string): string | null;
}

export interface WritableStorageLike extends StorageLike {
  setItem(key: string, value: string): void;
}

export interface WardrobeStore {
  mode: 'local' | 'firebase';
  configured: boolean;
  load(fallback: WardrobeItem[]): WardrobeItem[];
  save(items: WardrobeItem[]): void;
}

export function loadWardrobeItems(storage: StorageLike, fallback: WardrobeItem[]) {
  try {
    const stored = JSON.parse(storage.getItem('matchfit-items') || 'null');
    return Array.isArray(stored) ? stored.filter(isWardrobeItem) : fallback;
  } catch {
    return fallback;
  }
}

export function createLocalWardrobeStore(storage: WritableStorageLike): WardrobeStore {
  return {
    mode: 'local',
    configured: true,
    load: (fallback) => loadWardrobeItems(storage, fallback),
    save: (items) => storage.setItem('matchfit-items', JSON.stringify(items)),
  };
}

export function getFirebaseAdapterStatus() {
  return {
    mode: 'firebase' as const,
    configured: Boolean(import.meta.env.VITE_FIREBASE_API_KEY),
    message: import.meta.env.VITE_FIREBASE_API_KEY ? 'Firebase configured; sign in to enable Firestore wardrobe sync.' : 'Firebase optional; add VITE_FIREBASE_* values to enable cloud sync.',
  };
}

export function replaceWardrobeItem(items: WardrobeItem[], replacement: WardrobeItem[]) {
  const replacements = new Map(replacement.map((item) => [item.id, item]));
  return items.map((item) => replacements.get(item.id) || item);
}

export function mergeWardrobeItems(local: WardrobeItem[], cloud: WardrobeItem[]) {
  const merged = new Map(local.map((item) => [item.id, item]));
  for (const item of cloud) {
    const existing = merged.get(item.id);
    if (!existing || (item.updatedAt || 0) >= (existing.updatedAt || 0)) merged.set(item.id, item);
  }
  return [...merged.values()];
}

export function exportWardrobeBackup(items: WardrobeItem[]) {
  return JSON.stringify({ app: 'MatchFit', format: 1, exportedAt: new Date().toISOString(), items }, null, 2);
}

export function importWardrobeBackup(serialized: string) {
  const parsed: unknown = JSON.parse(serialized);
  const records = Array.isArray(parsed) ? parsed : parsed && typeof parsed === 'object' && 'items' in parsed ? (parsed as { items?: unknown }).items : null;
  if (!Array.isArray(records)) throw new Error('This file does not contain a MatchFit wardrobe backup.');
  const items = records.filter(isWardrobeItem);
  if (items.length === 0 && records.length > 0) throw new Error('The backup contains no valid wardrobe pieces.');
  return items;
}

export function hexToHsl(hex: string) {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16) / 255;
  const g = parseInt(n.slice(2, 4), 16) / 255;
  const b = parseInt(n.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: s * 100, l: l * 100 };
}

// MatchFit's custom scoring engine: hue distance + lightness balance + saturation restraint.
export function colourHarmonyScore(items: WardrobeItem[]) {
  if (items.length < 2) return 72;
  const hsl = items.map((item) => hexToHsl(item.hex));
  let harmony = 0;
  for (let i = 0; i < hsl.length; i += 1) for (let j = i + 1; j < hsl.length; j += 1) {
    const hueGap = Math.abs(hsl[i].h - hsl[j].h);
    const circularGap = Math.min(hueGap, 360 - hueGap);
    const hueCompatibility = circularGap < 28 || circularGap > 150 ? 1 : circularGap < 70 ? .84 : .66;
    const lightnessBalance = 1 - Math.min(Math.abs(hsl[i].l - hsl[j].l) / 100, .5);
    harmony += hueCompatibility * .62 + lightnessBalance * .38;
  }
  const raw = (harmony / (hsl.length * (hsl.length - 1) / 2)) * 100;
  return Math.round(Math.min(98, Math.max(68, raw)));
}
