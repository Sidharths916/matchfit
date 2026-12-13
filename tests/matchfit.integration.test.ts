import { describe, expect, it } from 'vitest';
import {
  colourHarmonyScore,
  createLocalWardrobeStore,
  exportWardrobeBackup,
  getFirebaseAdapterStatus,
  importWardrobeBackup,
  isWardrobeItem,
  loadWardrobeItems,
  mergeWardrobeItems,
  replaceWardrobeItem,
  type WardrobeItem,
} from '../src/matchfit-core';

const blueTop: WardrobeItem = {
  id: 1,
  name: 'Relaxed Oxford',
  category: 'Tops',
  color: 'Sky blue',
  hex: '#9ec6d4',
  style: 'Classic',
  image: 'shirt-blue',
};
const sandBottom: WardrobeItem = {
  id: 2,
  name: 'Pleated trousers',
  category: 'Bottoms',
  color: 'Sand',
  hex: '#c8b79c',
  style: 'Tailored',
  image: 'pants-sand',
};
const brownShoes: WardrobeItem = {
  id: 3,
  name: 'Leather loafers',
  category: 'Shoes',
  color: 'Espresso',
  hex: '#513b32',
  style: 'Classic',
  image: 'shoes-brown',
};

function storageWith(value: string | null) {
  return { getItem: () => value };
}

describe('MatchFit wardrobe integration', () => {
  it('loads valid wardrobe data from the persistence boundary', () => {
    const loaded = loadWardrobeItems(storageWith(JSON.stringify([blueTop, sandBottom])), []);
    expect(loaded).toEqual([blueTop, sandBottom]);
  });

  it('filters malformed records without discarding valid pieces', () => {
    const malformed = { ...sandBottom, hex: 'not-a-colour' };
    const loaded = loadWardrobeItems(storageWith(JSON.stringify([blueTop, malformed])), []);
    expect(loaded).toEqual([blueTop]);
    expect(isWardrobeItem(malformed)).toBe(false);
  });

  it('produces a bounded harmony score for a representative outfit', () => {
    const score = colourHarmonyScore([blueTop, sandBottom, brownShoes]);
    expect(score).toBeGreaterThanOrEqual(68);
    expect(score).toBeLessThanOrEqual(98);
  });

  it('returns the safe minimum score for incomplete recommendations', () => {
    expect(colourHarmonyScore([blueTop])).toBe(72);
    expect(colourHarmonyScore([])).toBe(72);
  });

  it('saves and reloads through the local-first store boundary', () => {
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) || null, setItem: (key: string, value: string) => values.set(key, value) };
    const store = createLocalWardrobeStore(storage);
    store.save([blueTop]);
    expect(store.mode).toBe('local');
    expect(store.configured).toBe(true);
    expect(store.load([])).toEqual([blueTop]);
  });

  it('reports Firebase as optional until public environment variables are supplied', () => {
    expect(getFirebaseAdapterStatus()).toEqual({
      mode: 'firebase',
      configured: false,
      message: 'Firebase optional; add VITE_FIREBASE_* values to enable cloud sync.',
    });
  });

  it('replaces an edited wardrobe piece without changing other pieces', () => {
    const updated = { ...blueTop, name: 'Updated Oxford', color: 'Deep blue' };
    expect(replaceWardrobeItem([blueTop, sandBottom], [updated])).toEqual([updated, sandBottom]);
  });

  it('accepts Indian wardrobe pieces as normal editable wardrobe records', () => {
    const kurta: WardrobeItem = { id: 7, name: 'Handblock cotton kurta', category: 'Tops', color: 'Indigo print', hex: '#46627a', style: 'Indian heritage', image: 'kurta-indigo' };
    const dupatta: WardrobeItem = { id: 9, name: 'Block-print dupatta', category: 'Accessories', color: 'Marigold', hex: '#d8a33e', style: 'Indian craft', image: 'dupatta-marigold' };
    expect(isWardrobeItem(kurta)).toBe(true);
    expect(isWardrobeItem(dupatta)).toBe(true);
    expect(loadWardrobeItems(storageWith(JSON.stringify([kurta, dupatta])), [])).toEqual([kurta, dupatta]);
  });

  it('accepts optional flexible clothing metadata and rejects malformed metadata', () => {
    const structured = { ...blueTop, garmentType: 'Shirt', material: 'Linen', pattern: 'Stripe', styleContexts: ['Contemporary fusion'], regionTags: ['Personal'] };
    expect(isWardrobeItem(structured)).toBe(true);
    expect(isWardrobeItem({ ...structured, styleContexts: ['valid', 42] })).toBe(false);
    expect(isWardrobeItem({ ...structured, regionTags: 'South Asia' })).toBe(false);
  });

  it('exports and imports a portable JSON wardrobe backup', () => {
    const backup = exportWardrobeBackup([blueTop, sandBottom]);
    expect(backup).toContain('"app": "MatchFit"');
    expect(importWardrobeBackup(backup)).toEqual([blueTop, sandBottom]);
  });

  it('rejects a backup with no valid wardrobe records', () => {
    expect(() => importWardrobeBackup(JSON.stringify({ app: 'MatchFit', items: [{ bad: true }] }))).toThrow('no valid wardrobe pieces');
  });

  it('merges local and cloud records by item ID with the latest timestamp winning', () => {
    const local = { ...blueTop, updatedAt: 100 };
    const cloud = { ...blueTop, name: 'Cloud Oxford', updatedAt: 200 };
    const newCloudItem = { ...sandBottom, updatedAt: 200 };
    expect(mergeWardrobeItems([local], [cloud, newCloudItem])).toEqual([cloud, newCloudItem]);
  });

  it('preserves flexible metadata when the cloud version wins a merge', () => {
    const local = { ...blueTop, material: 'Cotton', updatedAt: 100 };
    const cloud = { ...blueTop, material: 'Linen', pattern: 'Stripe', styleContexts: ['Contemporary fusion'], updatedAt: 200 };
    expect(mergeWardrobeItems([local], [cloud])).toEqual([cloud]);
  });
});
