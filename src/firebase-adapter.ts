import { initializeApp, getApps } from 'firebase/app';
import { createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { collection, doc, getDocs, getFirestore, setDoc } from 'firebase/firestore';
import { isWardrobeItem, type WardrobeItem } from './matchfit-core';

export type { User } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const configured = Object.values(firebaseConfig).every(Boolean);
const app = configured ? (getApps()[0] || initializeApp(firebaseConfig)) : null;
const firebaseAuth = app ? getAuth(app) : null;
const firestore = app ? getFirestore(app) : null;

function requireConfigured() {
  if (!firebaseAuth || !firestore) throw new Error('Firebase is not configured. Add VITE_FIREBASE_* values to enable cloud sync.');
  return { auth: firebaseAuth, db: firestore };
}

export function watchFirebaseUser(callback: (user: User | null) => void) {
  if (!firebaseAuth) { callback(null); return () => undefined; }
  return onAuthStateChanged(firebaseAuth, callback);
}

export function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(requireConfigured().auth, email, password);
}

export function signUp(email: string, password: string) {
  return createUserWithEmailAndPassword(requireConfigured().auth, email, password);
}

export function signOutUser() {
  return signOut(requireConfigured().auth);
}

function wardrobeCollection(userId: string) {
  return collection(requireConfigured().db, 'users', userId, 'wardrobe');
}

export async function loadCloudWardrobe(userId: string): Promise<WardrobeItem[]> {
  const snapshot = await getDocs(wardrobeCollection(userId));
  return snapshot.docs.map((entry) => entry.data()).filter(isWardrobeItem);
}

export async function saveCloudWardrobe(userId: string, items: WardrobeItem[]) {
  await Promise.all(items.map((item) => setDoc(doc(wardrobeCollection(userId), String(item.id)), { ...item, updatedAt: item.updatedAt || Date.now() })));
}
