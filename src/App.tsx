import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine, ArrowRight, ArrowUpFromLine, Check, ChevronDown, CirclePlus, Cloud, Heart, Layers3,
  Menu, Pencil, Plus, Search, Shirt, Sparkles, Sun, Trash2, UserRound, X,
} from 'lucide-react';
import { categories, colourHarmonyScore, createLocalWardrobeStore, exportWardrobeBackup, getFirebaseAdapterStatus, importWardrobeBackup, mergeWardrobeItems, replaceWardrobeItem, type Category, type WardrobeItem } from './matchfit-core';
import { loadCloudWardrobe, saveCloudWardrobe, signIn, signOutUser, signUp, watchFirebaseUser, type User } from './firebase-adapter';

type Occasion = 'Everyday' | 'Work' | 'Evening' | 'Weekend';

type Outfit = { id: number; title: string; occasion: Occasion; note: string; items: number[]; score: number; palette: string[] };

const garmentTypes = ['Shirt', 'Trousers', 'Jacket', 'Kurta', 'Dhoti', 'Sari', 'Lehenga', 'Dupatta', 'Shoes', 'Accessory'];
const materials = ['Cotton', 'Linen', 'Silk', 'Wool', 'Leather', 'Denim', 'Synthetic', 'Other'];
const patterns = ['Plain', 'Stripe', 'Check', 'Block print', 'Embroidered', 'Textured', 'Other'];
const stylePacks = [
  { id: 'south-asian-festive', label: 'South Asian festivewear', description: 'An evolving collection of textiles, silhouettes, and occasion ideas.' },
  { id: 'indian-craft', label: 'Indian craft and textiles', description: 'Optional material and pattern context, not a complete cultural definition.' },
  { id: 'contemporary-fusion', label: 'Contemporary fusion', description: 'Modern combinations that bridge familiar style contexts.' },
];

const initialItems: WardrobeItem[] = [
  { id: 1, name: 'Relaxed Oxford', category: 'Tops', color: 'Sky blue', hex: '#9ec6d4', style: 'Classic', image: 'shirt-blue' },
  { id: 2, name: 'Pleated trousers', category: 'Bottoms', color: 'Sand', hex: '#c8b79c', style: 'Tailored', image: 'pants-sand' },
  { id: 3, name: 'Leather loafers', category: 'Shoes', color: 'Espresso', hex: '#513b32', style: 'Classic', image: 'shoes-brown' },
  { id: 4, name: 'Ribbed knit', category: 'Tops', color: 'Ivory', hex: '#f1ece2', style: 'Minimal', image: 'knit-ivory' },
  { id: 5, name: 'Charcoal overshirt', category: 'Outerwear', color: 'Charcoal', hex: '#3d4247', style: 'Utility', image: 'jacket-charcoal' },
  { id: 6, name: 'Everyday sneakers', category: 'Shoes', color: 'White', hex: '#f8f8f5', style: 'Casual', image: 'shoes-white' },
  { id: 7, name: 'Handblock cotton kurta', category: 'Tops', color: 'Indigo print', hex: '#46627a', style: 'Indian heritage', image: 'kurta-indigo', garmentType: 'Kurta', material: 'Cotton', pattern: 'Block print', styleContexts: ['Indian craft and textiles'], regionTags: ['South Asia'] },
  { id: 8, name: 'Nehru jacket', category: 'Outerwear', color: 'Saffron', hex: '#c8793d', style: 'Indian formal', image: 'nehru-saffron', garmentType: 'Jacket', material: 'Cotton', pattern: 'Plain', styleContexts: ['South Asian festivewear'], regionTags: ['South Asia'] },
  { id: 9, name: 'Block-print dupatta', category: 'Accessories', color: 'Marigold', hex: '#d8a33e', style: 'Indian craft', image: 'dupatta-marigold', garmentType: 'Dupatta', material: 'Cotton', pattern: 'Block print', styleContexts: ['Indian craft and textiles'], regionTags: ['South Asia'] },
  { id: 10, name: 'Cotton dhoti', category: 'Bottoms', color: 'Ivory', hex: '#eee5d2', style: 'Indian traditional', image: 'dhoti-ivory', garmentType: 'Dhoti', material: 'Cotton', pattern: 'Plain', styleContexts: ['South Asian festivewear'], regionTags: ['South Asia'] },
  { id: 11, name: 'Embroidered sherwani', category: 'Outerwear', color: 'Deep maroon', hex: '#713b42', style: 'Indian ceremonial', image: 'sherwani-maroon', garmentType: 'Jacket', material: 'Silk', pattern: 'Embroidered', styleContexts: ['South Asian festivewear'], regionTags: ['South Asia'] },
  { id: 12, name: 'Silk lehenga', category: 'Bottoms', color: 'Rose pink', hex: '#c66b79', style: 'Indian festive', image: 'lehenga-rose', garmentType: 'Lehenga', material: 'Silk', pattern: 'Embroidered', styleContexts: ['South Asian festivewear'], regionTags: ['South Asia'] },
  { id: 13, name: 'Leather jutti', category: 'Shoes', color: 'Tan', hex: '#ad7448', style: 'Indian craft', image: 'jutti-tan', garmentType: 'Shoes', material: 'Leather', pattern: 'Embroidered', styleContexts: ['Indian craft and textiles'], regionTags: ['South Asia'] },
];

const initialOutfits: Outfit[] = [
  { id: 1, title: 'Soft contrast', occasion: 'Work', note: 'A calm, polished palette with just enough contrast.', items: [1, 2, 3], score: 94, palette: ['#9ec6d4', '#c8b79c', '#513b32'] },
  { id: 2, title: 'Clean layers', occasion: 'Everyday', note: 'Easy neutrals built for busy days and cooler weather.', items: [4, 5, 6], score: 91, palette: ['#f1ece2', '#3d4247', '#f8f8f5'] },
];

const occasions: Occasion[] = ['Everyday', 'Work', 'Evening', 'Weekend'];

export function GarmentIllustration({ item }: { item: WardrobeItem }) {
  const ink = 'rgba(38, 39, 35, .52)';
  const highlight = 'rgba(255, 255, 255, .25)';
  if (item.image === 'kurta-indigo') return <svg className="garment-illustration indian-illustration kurta-illustration" viewBox="0 0 240 190" aria-hidden="true">
    <path d="m87 20 33-9 33 9 25 25-14 28-14-12v109H90V61L76 73 62 45l25-25Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M106 13c2 20 26 20 28 0M120 34v91M103 45h34M98 157h44" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <path d="M80 31 67 47M160 31l13 16M105 53h30" fill="none" stroke={highlight} strokeWidth="5" strokeLinecap="round" />
    <circle cx="120" cy="54" r="3" fill={ink} /><circle cx="120" cy="68" r="3" fill={ink} /><circle cx="120" cy="82" r="3" fill={ink} />
    <path d="M71 91h10M159 91h10M71 111h10M159 111h10M71 131h10M159 131h10" stroke={highlight} strokeWidth="3" strokeLinecap="round" />
  </svg>;
  if (item.image === 'nehru-saffron') return <svg className="garment-illustration indian-illustration nehru-illustration" viewBox="0 0 240 190" aria-hidden="true">
    <path d="m90 23 30-11 30 11 31 30-17 24-16-13v88H92V64L76 77 59 53l31-30Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="m101 16 19 26 19-26M120 42v109M102 52h36M101 91h38" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M101 42 91 72l11 8M139 42l10 30-11 8M104 112h32" fill="none" stroke={highlight} strokeWidth="6" strokeLinecap="round" />
    <circle cx="120" cy="61" r="4" fill={ink} /><circle cx="120" cy="78" r="4" fill={ink} /><circle cx="120" cy="96" r="4" fill={ink} />
  </svg>;
  if (item.image === 'sari-rose') return <svg className="garment-illustration indian-illustration sari-illustration" viewBox="0 0 240 190" aria-hidden="true">
    <path d="M78 18h44l7 43 68 72-13 40H55l12-46 36-46-25-28Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M122 18v43M103 53l-23 37M89 77l89 74M76 94l87 57M67 119l79 32" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <path d="M78 25h44M151 81l32 35M144 96l36 35" fill="none" stroke={highlight} strokeWidth="6" strokeLinecap="round" />
    <path d="M155 116 204 155l-18 24-44-35Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" />
  </svg>;
  if (item.image === 'dupatta-marigold') return <svg className="garment-illustration indian-illustration dupatta-illustration" viewBox="0 0 240 190" aria-hidden="true">
    <path d="M61 20h118l18 24-19 126H62L43 44l18-24Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M66 25h108M74 33l-6 125M91 31l-4 127M109 29l-2 129M128 29l2 129M146 31l5 127M164 33l7 125" fill="none" stroke={highlight} strokeWidth="4" strokeLinecap="round" />
    <path d="M46 44h148M62 170h116" fill="none" stroke={ink} strokeWidth="3" />
    <circle cx="72" cy="24" r="3" fill={ink} /><circle cx="168" cy="24" r="3" fill={ink} />
  </svg>;
  if (item.image === 'dhoti-ivory') return <svg className="garment-illustration indian-illustration dhoti-illustration" viewBox="0 0 240 190" aria-hidden="true">
    <path d="M68 22h104l9 45-24 104h-41l-7-64-8 64H57L59 67l9-45Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M68 22h104l5 24c-32 8-76 8-114 0l5-24ZM108 48l-1 48M132 48l2 48M64 68l47 28M176 68l-45 28" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <path d="M64 31h112M61 153h42M137 153h42" fill="none" stroke={highlight} strokeWidth="6" strokeLinecap="round" />
  </svg>;
  if (item.image === 'sherwani-maroon') return <svg className="garment-illustration indian-illustration sherwani-illustration" viewBox="0 0 240 190" aria-hidden="true">
    <path d="m90 20 30-10 30 10 29 31-16 24-14-13v85H91V62L77 75 61 51l29-31Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="m103 14 17 27 17-27M120 41v105M100 55h40M101 93h38" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M100 42 89 73l12 8M140 42l11 31-12 8M100 124h40" fill="none" stroke={highlight} strokeWidth="6" strokeLinecap="round" />
    <circle cx="120" cy="60" r="4" fill={ink} /><circle cx="120" cy="78" r="4" fill={ink} /><circle cx="120" cy="96" r="4" fill={ink} /><circle cx="120" cy="114" r="4" fill={ink} />
  </svg>;
  if (item.image === 'lehenga-rose') return <svg className="garment-illustration indian-illustration lehenga-illustration" viewBox="0 0 240 190" aria-hidden="true">
    <path d="M79 19h82l-7 30c22 30 40 67 53 111H33c13-44 31-81 53-111l-7-30Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M79 19h82M72 52h96M52 103h136M41 139h158M101 54l-8 122M121 54v122M141 54l8 122" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <path d="M82 28h76M61 111h118M47 147h146" fill="none" stroke={highlight} strokeWidth="6" strokeLinecap="round" />
  </svg>;
  if (item.image === 'jutti-tan') return <svg className="garment-illustration indian-illustration jutti-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <path d="M32 91c25-7 52-18 78-33l28 8c11 3 21 12 27 23l32 9c18 5 29 15 30 29H28c-8-2-11-8-8-17 2-7 6-14 12-19Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M28 121h177c8 0 13 3 13 8 0 5-5 8-14 8H27c-10 0-15-3-15-8 0-5 6-8 16-8Z" fill={highlight} stroke={ink} strokeWidth="4" />
    <path d="M101 62c9 12 19 20 33 26M108 58l14 25M126 59l13 25M145 67l10 20" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <path d="M57 99c19 3 36 3 52-1" fill="none" stroke={highlight} strokeWidth="5" strokeLinecap="round" />
  </svg>;
  if (item.category === 'Shoes') return <svg className="garment-illustration shoe-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <path d="M23 83c19-8 42-18 69-26l33 9c10 3 18 12 24 21l35 9c18 5 31 15 32 27H25c-8-1-12-8-9-17 2-8 4-16 7-23Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M29 116h183c6 0 9 3 9 7 0 5-4 8-11 8H27c-9 0-14-3-14-8 0-4 6-7 16-7Z" fill={highlight} stroke={ink} strokeWidth="4" />
    <path d="M93 59c10 14 21 23 37 29M101 55l15 28M119 58l14 28M138 65l10 23" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <path d="M40 103c20 4 39 4 57 1" fill="none" stroke={highlight} strokeWidth="5" strokeLinecap="round" />
  </svg>;
  if (item.category === 'Bottoms') return <svg className="garment-illustration" viewBox="0 0 240 180" aria-hidden="true">
    <path d="M66 20h108l8 53-24 86h-43l-9-70-10 70H54L58 73l8-53Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M66 20h108l4 23c-33 7-75 7-116 0l4-23Z" fill={highlight} stroke={ink} strokeWidth="4" />
    <path d="M110 48l-4 39M130 48l2 39M74 36h90" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <path d="M65 81l-9 69M174 81l10 69" fill="none" stroke={highlight} strokeWidth="5" strokeLinecap="round" />
  </svg>;
  if (item.category === 'Outerwear') return <svg className="garment-illustration" viewBox="0 0 240 180" aria-hidden="true">
    <path d="M76 24 45 42 24 103l34 11 13-35 1 78h96l1-78 13 35 34-11-21-61-31-18-28-9H96l-20 9Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="m96 19 24 27 24-27M120 46v111M91 60h22M127 60h22" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M78 31 60 43M162 31l18 12M79 114h24M137 114h24" fill="none" stroke={highlight} strokeWidth="6" strokeLinecap="round" />
    <circle cx="120" cy="73" r="4" fill={ink} /><circle cx="120" cy="91" r="4" fill={ink} /><circle cx="120" cy="109" r="4" fill={ink} />
  </svg>;
  return <svg className="garment-illustration" viewBox="0 0 240 180" aria-hidden="true">
    <path d="m77 25 28-13h30l28 13 33 26-19 34-20-16v72H83V69L63 85 44 51l33-26Z" fill="var(--fabric)" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="m105 12 15 17 15-17M104 13c3 22 29 22 32 0M120 31v93M92 68h56" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M79 32 55 52M161 32l24 20M91 144h58" fill="none" stroke={highlight} strokeWidth="6" strokeLinecap="round" />
    <circle cx="120" cy="52" r="3" fill={ink} /><circle cx="120" cy="67" r="3" fill={ink} /><circle cx="120" cy="82" r="3" fill={ink} />
  </svg>;
}

const ItemVisual = memo(function ItemVisual({ item, large = false }: { item: WardrobeItem; large?: boolean }) {
  return <div className={`item-visual ${large ? 'item-visual-large' : ''} ${item.image}`} style={{ '--fabric': item.hex } as React.CSSProperties}>
    <GarmentIllustration item={item} />
    <span>{item.category === 'Shoes' ? 'LOAFERS' : item.category === 'Bottoms' ? 'TROUSERS' : item.category === 'Outerwear' ? 'OVERSHIRT' : 'ESSENTIAL'}</span>
  </div>;
});

export default function App() {
  const [store] = useState(() => createLocalWardrobeStore(window.localStorage));
  const [items, setItems] = useState<WardrobeItem[]>(() => store.load(initialItems));
  const [outfits, setOutfits] = useState(initialOutfits);
  const [activeTab, setActiveTab] = useState<'discover' | 'wardrobe'>('discover');
  const [selectedOccasion, setSelectedOccasion] = useState<Occasion>('Work');
  const [filter, setFilter] = useState<'All' | Category>('All');
  const [query, setQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<WardrobeItem | null>(null);
  const [toast, setToast] = useState('');
  const [storageWarning, setStorageWarning] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudReady, setCloudReady] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [enabledStylePacks, setEnabledStylePacks] = useState<string[]>(() => {
    try { const saved = JSON.parse(window.localStorage.getItem('matchfit-style-packs') || '[]'); return Array.isArray(saved) ? saved.filter((value): value is string => typeof value === 'string') : []; } catch { return []; }
  });
  const firebaseStatus = getFirebaseAdapterStatus();

  useEffect(() => {
    try {
      store.save(items);
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }, [items, store]);
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(''), 2600); return () => clearTimeout(timer); } }, [toast]);
  useEffect(() => watchFirebaseUser(setFirebaseUser), []);
  useEffect(() => {
    if (!firebaseUser) { setCloudReady(false); return; }
    setCloudReady(false); setSyncError('');
    loadCloudWardrobe(firebaseUser.uid).then((cloud) => { setItems((local) => mergeWardrobeItems(local, cloud)); setCloudReady(true); }).catch(() => setSyncError('Cloud sync unavailable; local changes are safe.'));
  }, [firebaseUser]);
  useEffect(() => {
    if (firebaseUser && cloudReady) saveCloudWardrobe(firebaseUser.uid, items).catch(() => setSyncError('Cloud save failed; your local copy is safe.'));
  }, [firebaseUser, cloudReady, items]);
  useEffect(() => { try { window.localStorage.setItem('matchfit-style-packs', JSON.stringify(enabledStylePacks)); } catch { /* optional preference */ } }, [enabledStylePacks]);

  const visibleItems = useMemo(() => items.filter((item) => (filter === 'All' || item.category === filter) && item.name.toLowerCase().includes(query.toLowerCase())), [items, filter, query]);
  const currentOutfit = outfits.find((outfit) => outfit.occasion === selectedOccasion) || outfits[0];
  const currentItems = useMemo(() => currentOutfit.items.map((id) => items.find((item) => item.id === id)).filter(Boolean) as WardrobeItem[], [currentOutfit, items]);

  function removeItem(id: number) { setItems((all) => all.filter((item) => item.id !== id)); setToast('Item removed from your wardrobe'); }
  function openAddModal() { setEditingItem(null); setShowModal(true); }
  function openEditModal(item: WardrobeItem) { setEditingItem(item); setShowModal(true); }
  function createQuickOutfit() {
    const candidates = items.filter((item) => ['Tops', 'Bottoms', 'Shoes'].includes(item.category));
    if (candidates.length >= 3) {
      const chosen = [candidates.find((i) => i.category === 'Tops'), candidates.find((i) => i.category === 'Bottoms'), candidates.find((i) => i.category === 'Shoes')].filter(Boolean) as WardrobeItem[];
      const next: Outfit = { id: Date.now(), title: 'Your new match', occasion: selectedOccasion, note: 'A fresh combination from your wardrobe.', items: chosen.map((item) => item.id), score: colourHarmonyScore(chosen), palette: chosen.map((item) => item.hex) };
      setOutfits((all) => [next, ...all.filter((outfit) => outfit.occasion !== selectedOccasion)]); setToast('New outfit match created');
    } else setToast('Add a top, bottom, and shoe to generate a match');
  }
  function exportBackup() {
    const blob = new Blob([exportWardrobeBackup(items)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = `matchfit-wardrobe-${new Date().toISOString().slice(0, 10)}.json`; link.click(); URL.revokeObjectURL(url);
    setToast('Wardrobe backup downloaded');
  }
  async function importBackup(event: { currentTarget: HTMLInputElement }) {
    const file = event.currentTarget.files?.[0]; event.currentTarget.value = '';
    if (!file) return;
    try { setItems(importWardrobeBackup(await file.text())); setToast('Wardrobe backup restored'); }
    catch (error) { setToast(error instanceof Error ? error.message : 'Could not restore that backup'); }
  }
  function toggleStylePack(id: string) { setEnabledStylePacks((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]); }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Sparkles size={17} /></div><span>matchfit</span></div>
      <div className="profile-card"><div className="avatar">A</div><div><strong>Alex Morgan</strong><span>Style explorer</span></div><ChevronDown size={15} /></div>
      <nav className="side-nav">
        <button className={activeTab === 'discover' ? 'active' : ''} onClick={() => setActiveTab('discover')}><Sparkles size={18} />Discover</button>
        <button className={activeTab === 'wardrobe' ? 'active' : ''} onClick={() => setActiveTab('wardrobe')}><Layers3 size={18} />My wardrobe <b>{items.length}</b></button>
        <button onClick={() => setToast('Saved outfits are coming next')}><Heart size={18} />Saved looks</button>
      </nav>
      <div className="sidebar-bottom"><button className="sync-status" onClick={() => setShowAuth(true)}><Cloud size={16} /><span><strong>{firebaseUser ? 'Cloud sync active' : 'Saved on this device'}</strong><small>{firebaseUser ? firebaseUser.email : (firebaseStatus.configured ? 'Sign in to sync across devices' : 'Firebase not connected')}</small></span><span className="online-dot" /></button>{syncError && <div className="sync-error">{syncError}</div>}<button className="settings" onClick={() => firebaseUser ? signOutUser() : setShowAuth(true)}><UserRound size={17} />{firebaseUser ? 'Sign out' : 'Sign in to sync'}</button></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><button className="mobile-menu"><Menu size={20} /></button><div className="breadcrumbs"><span>Good morning, Alex</span><span className="slash">/</span><strong>{activeTab === 'discover' ? 'Discover' : 'My wardrobe'}</strong></div><div className="top-actions"><button className="icon-button" onClick={() => setToast('All caught up')}><Cloud size={18} /></button><button className="user-chip" onClick={() => setToast('Profile settings opened')}><span className="avatar avatar-small">A</span><ChevronDown size={14} /></button></div></header>
      {storageWarning && <div className="storage-warning" role="status">Your browser could not save the latest wardrobe change. Keep this tab open and try again.</div>}
      {activeTab === 'discover' ? <>
        <section className="hero"><div><div className="eyebrow"><Sun size={15} /> THURSDAY, 05 NOVEMBER</div><h1>Dress like you<br /><em>mean it.</em></h1><p>Letâ€™s make something great from what you already own.</p></div><div className="hero-graphic"><div className="sun-disc" /><div className="hero-shape hero-shape-one" /><div className="hero-shape hero-shape-two" /><Sparkles className="hero-sparkle" size={22} /></div></section>
        <section className="section-head"><div><span className="eyebrow">YOUR NEXT LOOK</span><h2>What are you dressing for?</h2></div><button className="text-button" onClick={createQuickOutfit}>Refresh matches <ArrowRight size={16} /></button></section>
        <div className="occasion-row">{occasions.map((occasion) => <button key={occasion} className={selectedOccasion === occasion ? 'occasion active' : 'occasion'} onClick={() => setSelectedOccasion(occasion)}><span className={`occasion-icon ${occasion.toLowerCase()}`}>{occasion === 'Work' ? 'â–¦' : occasion === 'Evening' ? 'â—' : occasion === 'Weekend' ? 'âŒ' : 'â—‹'}</span>{occasion}</button>)}</div>
        <section className="recommendation-card"><div className="recommendation-copy"><div className="match-label"><span className="match-dot" /> MATCHFIT PICK <span className="match-line" /></div><h3>{currentOutfit.title}</h3><p>{currentOutfit.note}</p><div className="score"><div className="score-ring"><span>{currentOutfit.score}</span><small>%</small></div><div><strong>Colour harmony</strong><span>Strong tonal balance</span></div></div><button className="primary-button" onClick={() => setToast('Look saved to your collection')}><Heart size={16} /> Save this look</button></div><div className="outfit-stack">{currentItems.map((item, index) => <div className={`stack-item stack-${index}`} key={item.id}><ItemVisual item={item} large /></div>)}<div className="palette">{currentOutfit.palette.map((color) => <span key={color} style={{ background: color }} />)}</div></div></section>
        <section className="closet-preview"><div className="section-head"><div><span className="eyebrow">FROM YOUR CLOSET</span><h2>Pieces that play well together</h2></div><button className="text-button" onClick={() => setActiveTab('wardrobe')}>View all <ArrowRight size={16} /></button></div><div className="piece-grid">{items.slice(0, 4).map((item) => <article className="piece-card" key={item.id} onClick={() => setActiveTab('wardrobe')}><ItemVisual item={item} /><div className="piece-info"><span>{item.category}</span><strong>{item.name}</strong><small>{item.color}</small></div><button className="heart-button" onClick={(event) => { event.stopPropagation(); setToast('Added to favourites'); }}><Heart size={16} /></button></article>)}</div></section>
      </> : <section className="wardrobe-page"><div className="wardrobe-title"><div><span className="eyebrow">YOUR COLLECTION</span><h1>My wardrobe</h1><p>Keep track of the pieces that make your personal style.</p></div><div className="wardrobe-actions"><button className="secondary-button" onClick={exportBackup}><ArrowDownToLine size={15} /> Export</button><button className="secondary-button" onClick={() => backupInputRef.current?.click()}><ArrowUpFromLine size={15} /> Import</button><input ref={backupInputRef} className="visually-hidden" type="file" accept="application/json,.json" onChange={importBackup} /><button className="primary-button" onClick={openAddModal}><Plus size={17} /> Add a piece</button></div></div><section className="style-pack-panel"><div><span className="eyebrow">OPTIONAL STYLE CONTEXT</span><h2>Build faster with style packs</h2><p>These are evolving, community-informed collections—not complete representations of any country or community. You can enable, disable, rate, or correct them as MatchFit improves.</p></div><div className="style-pack-list">{stylePacks.map((pack) => <button key={pack.id} className={enabledStylePacks.includes(pack.id) ? 'style-pack active' : 'style-pack'} onClick={() => toggleStylePack(pack.id)}><strong>{pack.label}</strong><span>{enabledStylePacks.includes(pack.id) ? 'Enabled' : 'Enable'}</span><small>{pack.description}</small></button>)}</div></section><div className="wardrobe-toolbar"><div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your wardrobe" /></div><div className="filter-row"><button className={filter === 'All' ? 'filter active' : 'filter'} onClick={() => setFilter('All')}>All <span>{items.length}</span></button>{categories.map((category) => <button key={category} className={filter === category ? 'filter active' : 'filter'} onClick={() => setFilter(category)}>{category}</button>)}</div></div><div className="wardrobe-grid">{visibleItems.map((item) => <article className="wardrobe-card" key={item.id}><ItemVisual item={item} large /><div className="wardrobe-card-copy"><div><span>{item.category}</span><strong>{item.name}</strong><small>{item.color} Â· {item.style}</small></div><div className="card-actions"><button className="edit-button" onClick={() => openEditModal(item)} aria-label={`Edit ${item.name}`}><Pencil size={15} /></button><button className="delete-button" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`}><Trash2 size={16} /></button></div></div></article>)}{visibleItems.length === 0 && <div className="empty-state"><Shirt size={28} /><strong>No pieces found</strong><span>Try another search or add something new.</span></div>}<button className="add-card" onClick={openAddModal}><CirclePlus size={22} /><strong>Add another piece</strong><span>Build your closet</span></button></div></section>}
    </main>

    {showModal && <AddPieceModal initialItem={editingItem} onClose={() => { setShowModal(false); setEditingItem(null); }} onSave={(item) => { const updatedAt = Date.now(); setItems((all) => editingItem ? replaceWardrobeItem(all, [{ ...item, id: editingItem.id, updatedAt }]) : [...all, { ...item, id: updatedAt, updatedAt }]); setShowModal(false); setEditingItem(null); setToast(editingItem ? 'Wardrobe piece updated' : 'Added to your wardrobe'); }} />}
    {showAuth && <AuthModal user={firebaseUser} onClose={() => setShowAuth(false)} onSignedIn={() => { setShowAuth(false); setToast('Cloud sync enabled'); }} />}
    {toast && <div className="toast"><Check size={16} />{toast}<button onClick={() => setToast('')}><X size={14} /></button></div>}
  </div>;
}

function AddPieceModal({ initialItem, onClose, onSave }: { initialItem: WardrobeItem | null; onClose: () => void; onSave: (item: Omit<WardrobeItem, 'id'>) => void }) {
  const [name, setName] = useState(initialItem?.name || ''); const [category, setCategory] = useState<Category>(initialItem?.category || 'Tops'); const [color, setColor] = useState(initialItem?.color || ''); const [hex, setHex] = useState(initialItem?.hex || '#c7d7d1');
  const [garmentType, setGarmentType] = useState(initialItem?.garmentType || 'Shirt'); const [material, setMaterial] = useState(initialItem?.material || 'Cotton'); const [pattern, setPattern] = useState(initialItem?.pattern || 'Plain'); const [contexts, setContexts] = useState<string[]>(initialItem?.styleContexts || []); const [regionTags, setRegionTags] = useState((initialItem?.regionTags || []).join(', '));
  const image = garmentType === 'Shoes' || category === 'Shoes' ? 'shoes-white' : garmentType === 'Dhoti' ? 'dhoti-ivory' : garmentType === 'Kurta' ? 'kurta-indigo' : garmentType === 'Lehenga' ? 'lehenga-rose' : category === 'Bottoms' ? 'pants-sand' : category === 'Outerwear' ? 'jacket-charcoal' : 'knit-ivory';
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal"><div className="modal-head"><div><span className="eyebrow">{initialItem ? 'EDIT PIECE' : 'NEW PIECE'}</span><h2>{initialItem ? 'Edit your piece' : 'Add to your closet'}</h2></div><button onClick={onClose} aria-label="Close"><X size={19} /></button></div><label>Piece name<input autoFocus maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Linen shirt" /></label><div className="form-row"><label>Wardrobe category<select value={category} onChange={(event) => setCategory(event.target.value as Category)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Garment type<select value={garmentType} onChange={(event) => setGarmentType(event.target.value)}>{garmentTypes.map((item) => <option key={item}>{item}</option>)}</select></label></div><div className="form-row"><label>Material<select value={material} onChange={(event) => setMaterial(event.target.value)}>{materials.map((item) => <option key={item}>{item}</option>)}</select></label><label>Pattern<select value={pattern} onChange={(event) => setPattern(event.target.value)}>{patterns.map((item) => <option key={item}>{item}</option>)}</select></label></div><div className="form-row"><label>Colour name<input maxLength={40} value={color} onChange={(event) => setColor(event.target.value)} placeholder="e.g. Sage green" /></label><label>Swatch<input type="color" value={hex} onChange={(event) => setHex(event.target.value)} /></label></div><label>Style contexts <small className="field-help">Optional and user-controlled; these tags are suggestions, not cultural definitions.</small><div className="context-options">{stylePacks.map((pack) => <label key={pack.id}><input type="checkbox" checked={contexts.includes(pack.label)} onChange={() => setContexts((current) => current.includes(pack.label) ? current.filter((value) => value !== pack.label) : [...current, pack.label])} /> {pack.label}</label>)}</div></label><label>Community or region tags <input maxLength={100} value={regionTags} onChange={(event) => setRegionTags(event.target.value)} placeholder="Optional, e.g. South Asia" /></label><button className="primary-button modal-submit" disabled={!name.trim() || !color.trim()} onClick={() => onSave({ name: name.trim(), category, color: color.trim(), hex, style: initialItem?.style || garmentType, image, garmentType, material, pattern, styleContexts: contexts, regionTags: regionTags.split(',').map((value) => value.trim()).filter(Boolean) })}><Plus size={17} /> {initialItem ? 'Save changes' : 'Add piece'}</button></div></div>;
}

function AuthModal({ user, onClose, onSignedIn }: { user: User | null; onClose: () => void; onSignedIn: () => void }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in'); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit() { setBusy(true); setError(''); try { if (mode === 'sign-in') await signIn(email.trim(), password); else await signUp(email.trim(), password); onSignedIn(); } catch (error) { const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : ''; const message = code.includes('operation-not-allowed') ? 'Email/password sign-in is disabled. Enable it in Firebase Console â†’ Authentication â†’ Sign-in method.' : code.includes('email-already-in-use') ? 'That email already has an account. Switch to Sign in.' : code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found') ? 'The email or password is incorrect.' : code.includes('weak-password') ? 'Use a password with at least 6 characters.' : 'Could not authenticate. Check the Firebase project and your connection.'; setError(message); } finally { setBusy(false); } }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal auth-modal"><div className="modal-head"><div><span className="eyebrow">CLOUD SYNC</span><h2>{user ? 'Cloud sync active' : mode === 'sign-in' ? 'Sign in to MatchFit' : 'Create your account'}</h2></div><button onClick={onClose} aria-label="Close"><X size={19} /></button></div>{user ? <><p className="auth-copy">Your wardrobe is syncing through Firestore for <strong>{user.email}</strong>.</p><button className="secondary-button" onClick={() => signOutUser().then(onClose)}>Sign out</button></> : <><p className="auth-copy">Your local wardrobe stays safe. Sign in to merge it with your cloud wardrobe across devices.</p><label>Email<input type="email" autoFocus value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Password<input type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} /></label>{error && <div className="auth-error" role="alert">{error}</div>}<button className="primary-button modal-submit" disabled={busy || !email || password.length < 6} onClick={submit}>{busy ? 'Connectingâ€¦' : mode === 'sign-in' ? 'Sign in and sync' : 'Create account'}</button><button className="auth-switch" onClick={() => { setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in'); setError(''); }}>{mode === 'sign-in' ? 'Need an account? Create one' : 'Already have an account? Sign in'}</button></>}</div></div>;
}

