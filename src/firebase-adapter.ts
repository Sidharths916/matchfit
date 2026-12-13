import { initializeApp } from 'firebase/app';
import { createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { collection, doc, getDocs, getFirestore, setDoc } from 'firebase/firestore';
import { isWardrobeItem, type WardrobeItem } from './matchfit-core';

export type { User } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyCAAFNtQVLeZyUXHmRxcQh5TsVaLx6KuQM',
  authDomain: 'matchfit9i6.firebaseapp.com',
  projectId: 'matchfit9i6',
  storageBucket: 'matchfit9i6.firebasestorage.app',
  messagingSenderId: '1000836554651',
  appId: '1:1000836554651:web:431225ac4bbae9c6680b3e',
};

const app = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(app);
const firestore = getFirestore(app);

export function watchFirebaseUser(callback: (user: User | null) => void) {
  return onAuthStateChanged(firebaseAuth, callback);
}

export function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(firebaseAuth, email, password);
}

export function signUp(email: string, password: string) {
  return createUserWithEmailAndPassword(firebaseAuth, email, password);
}

export function signOutUser() {
  return signOut(firebaseAuth);
}

function wardrobeCollection(userId: string) {
  return collection(firestore, 'users', userId, 'wardrobe');
}

export async function loadCloudWardrobe(userId: string): Promise<WardrobeItem[]> {
  const snapshot = await getDocs(wardrobeCollection(userId));
  return snapshot.docs.map((entry) => entry.data()).filter(isWardrobeItem);
}

export async function saveCloudWardrobe(userId: string, items: WardrobeItem[]) {
  await Promise.all(items.map((item) => setDoc(doc(wardrobeCollection(userId), String(item.id)), { ...item, updatedAt: item.updatedAt || Date.now() })));
}

export function firebaseConfigStatus() {
  return { configured: true, projectId: firebaseConfig.projectId, sync: 'email/password + Firestore wardrobe collection' } as const;
}
