import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  onSnapshot,
  setDoc,
  deleteDoc,
  getDocs,
  writeBatch,
  query,
  orderBy,
  where,
  limit
} from 'firebase/firestore';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
// Safe fallback loader for Firebase configuration
const localConfigs: Record<string, any> = import.meta.glob('../../firebase-applet-config.json', { eager: true });
const loadedConfig = localConfigs['../../firebase-applet-config.json']?.default || localConfigs['../../firebase-applet-config.json'];

export const isFirebaseConfigured = Boolean(
  loadedConfig?.projectId &&
  loadedConfig.projectId !== 'YOUR_FIREBASE_PROJECT_ID' &&
  loadedConfig?.apiKey &&
  !loadedConfig.apiKey.includes('YOUR_')
);

const config = isFirebaseConfigured
  ? loadedConfig
  : {
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'itlabs-starter-demo',
      appId: import.meta.env.VITE_FIREBASE_WEB_APP_ID || '',
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyStarterDummyKeyForOpenSourceTemplateOnly',
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'itlabs-starter-demo.firebaseapp.com',
      firestoreDatabaseId: '(default)',
      storageBucket: '',
      messagingSenderId: '',
    };
import { Ticket, AppNotification } from '../types/itsm';
import { INITIAL_TICKETS, INITIAL_NOTIFICATIONS } from '../data/mockData';

// Initialize Firebase App
export const app = !getApps().length ? initializeApp(config) : getApp();

// Initialize Firestore with specific database ID if configured
export const db =
  config.firestoreDatabaseId && config.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, config.firestoreDatabaseId)
    : getFirestore(app);

// Firebase Authentication (Google). Aturan Firestore hanya mengizinkan akun organisasi yang sudah login,
// jadi seluruh pembacaan dan penulisan data baru berjalan setelah signInWithGoogle berhasil.
export const auth = getAuth(app);

export interface GoogleAccount {
  email: string;
  emailVerified: boolean;
  displayName: string | null;
}

export async function signInWithGoogle(): Promise<GoogleAccount> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(auth, provider);
  return {
    email: (credential.user.email || '').trim().toLowerCase(),
    emailVerified: credential.user.emailVerified,
    displayName: credential.user.displayName,
  };
}

export async function signOutGoogle(): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    await signOut(auth);
  } catch (err) {
    console.warn('[Auth] Sign-out failed:', err);
  }
}

// Memanggil onChange dengan email akun Google yang sedang login (huruf kecil), atau null.
export function watchAuth(onChange: (email: string | null) => void): () => void {
  if (!isFirebaseConfigured) {
    onChange(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user: User | null) => {
    onChange(user?.email ? user.email.trim().toLowerCase() : null);
  });
}

// Helper to recursively remove undefined values so Firestore setDoc never throws
export function sanitizeForFirestore<T>(data: T): T {
  if (data === undefined) {
    return null as any;
  }
  if (data === null || typeof data !== 'object') {
    return data;
  }
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeForFirestore(item)) as any;
  }
  const clean: Record<string, any> = {};
  for (const [key, val] of Object.entries(data)) {
    if (val !== undefined) {
      clean[key] = sanitizeForFirestore(val);
    }
  }
  return clean as T;
}

// Connection verification test on boot as required by Firestore integration
export async function testFirestoreConnection(): Promise<boolean> {
  if (!isFirebaseConfigured) {
    console.info('[Firestore] Berjalan dalam mode Standalone / Local Demo (kredensial Firebase belum dikonfigurasi).');
    return false;
  }
  try {
    await getDocFromServer(doc(db, 'system_health', 'connection_test'));
    console.log('[Firestore] Connected successfully to Cloud Firestore.');
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('[Firestore] Offline fallback or connection check pending.');
      return false;
    }
    // Document not existing is still a valid successful connection response
    return true;
  }
}

// Collection references
export const TICKETS_COLLECTION = 'tickets';
export const NOTIFICATIONS_COLLECTION = 'notifications';

export async function seedInitialFirestoreData(): Promise<void> {
  console.log('[Firestore] Clean database ready.');
}

// Real-time subscriber for tickets
export function subscribeToTickets(
  onUpdate: (tickets: Ticket[]) => void,
  onError?: (err: Error) => void
) {
  if (!isFirebaseConfigured) {
    return () => {};
  }
  const q = collection(db, TICKETS_COLLECTION);
  return onSnapshot(
    q,
    (snapshot) => {
      const loaded: Ticket[] = [];
      snapshot.forEach((d) => {
        loaded.push(d.data() as Ticket);
      });
      // Sort: newest tickets on top based on id timestamp
      loaded.sort((a, b) => {
        const timeA = a.id ? parseInt(a.id.replace(/\D/g, ''), 10) || 0 : 0;
        const timeB = b.id ? parseInt(b.id.replace(/\D/g, ''), 10) || 0 : 0;
        return timeB - timeA;
      });
      onUpdate(loaded);
    },
    (err) => {
      console.error('[Firestore] Tickets sync error:', err);
      if (onError) onError(err);
    }
  );
}

// Direct one-time fetch for tickets from Cloud Firestore
export async function fetchTicketsFromFirestore(): Promise<Ticket[]> {
  if (!isFirebaseConfigured) {
    return [];
  }
  try {
    const snap = await getDocs(collection(db, TICKETS_COLLECTION));
    const loaded: Ticket[] = [];
    snap.forEach((d) => {
      loaded.push(d.data() as Ticket);
    });
    loaded.sort((a, b) => {
      const timeA = a.id ? parseInt(a.id.replace(/\D/g, ''), 10) || 0 : 0;
      const timeB = b.id ? parseInt(b.id.replace(/\D/g, ''), 10) || 0 : 0;
      return timeB - timeA;
    });
    return loaded;
  } catch (err) {
    console.error('[Firestore] Direct fetch error:', err);
    return [];
  }
}

// Real-time subscriber for notifications
export function subscribeToNotifications(
  onUpdate: (notifs: AppNotification[]) => void,
  onError?: (err: Error) => void
) {
  if (!isFirebaseConfigured) {
    return () => {};
  }
  const q = collection(db, NOTIFICATIONS_COLLECTION);
  return onSnapshot(
    q,
    (snapshot) => {
      const loaded: AppNotification[] = [];
      snapshot.forEach((d) => {
        loaded.push(d.data() as AppNotification);
      });
      onUpdate(loaded);
    },
    (err) => {
      console.error('[Firestore] Notifications sync error:', err);
      if (onError) onError(err);
    }
  );
}

// Save or update a single ticket to Cloud Firestore
export async function saveTicketToFirestore(ticket: Ticket): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const cleaned = sanitizeForFirestore(ticket);
    await setDoc(doc(db, TICKETS_COLLECTION, cleaned.id), cleaned, { merge: true });
    console.log(`[Firestore] Successfully saved ticket ${cleaned.id} (${cleaned.referenceCode})`);
  } catch (err) {
    console.error(`[Firestore] Failed to update ticket ${ticket.id}:`, err);
    throw err;
  }
}

// Delete a single ticket from Cloud Firestore
export async function deleteTicketFromFirestore(ticketId: string): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    await deleteDoc(doc(db, TICKETS_COLLECTION, ticketId));
    console.log(`[Firestore] Successfully deleted ticket ${ticketId}`);
  } catch (err) {
    console.error(`[Firestore] Failed to delete ticket ${ticketId}:`, err);
  }
}

// Clear all tickets from Cloud Firestore
export async function clearAllTicketsInFirestore(): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const snap = await getDocs(collection(db, TICKETS_COLLECTION));
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    console.log('[Firestore] All tickets cleared from Firestore.');
  } catch (err) {
    console.error('[Firestore] Failed to clear all tickets:', err);
  }
}

// Save a single notification to Cloud Firestore
export async function saveNotificationToFirestore(notif: AppNotification): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const cleaned = sanitizeForFirestore(notif);
    await setDoc(doc(db, NOTIFICATIONS_COLLECTION, cleaned.id), cleaned, { merge: true });
  } catch (err) {
    console.error(`[Firestore] Failed to save notification ${notif.id}:`, err);
    throw err;
  }
}

// Collection reference for employees
export const EMPLOYEES_COLLECTION = 'employees';

// Real-time subscriber for employees across all devices
export function subscribeToEmployees(
  onUpdate: (employees: any[]) => void,
  onError?: (err: Error) => void
) {
  if (!isFirebaseConfigured) {
    return () => {};
  }
  const q = collection(db, EMPLOYEES_COLLECTION);
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) return;
      const loaded: any[] = [];
      snapshot.forEach((d) => {
        loaded.push(d.data());
      });
      if (loaded.length > 0) {
        onUpdate(loaded);
      }
    },
    (err) => {
      console.warn('[Firestore] Employees sync fallback:', err.message);
      if (onError) onError(err);
    }
  );
}

// Cari data karyawan untuk akun Google yang baru login. Hanya berjalan setelah login (aturan Firestore).
export async function fetchEmployeeByEmail(email: string): Promise<any | null> {
  if (!isFirebaseConfigured) return null;
  const target = email.trim().toLowerCase();
  const exact = await getDocs(query(collection(db, EMPLOYEES_COLLECTION), where('email', '==', target), limit(1)));
  if (!exact.empty) return exact.docs[0].data();
  // Email di direktori bisa tersimpan dengan huruf besar; cocokkan tanpa membedakan huruf.
  const all = await getDocs(collection(db, EMPLOYEES_COLLECTION));
  const found = all.docs
    .map((d) => d.data())
    .find((e) => String(e.email || '').trim().toLowerCase() === target);
  return found || null;
}

// Save a single employee to Cloud Firestore
export async function saveEmployeeToFirestore(employee: any): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const docId = String(employee.nik || employee.email).replace(/[^a-zA-Z0-9_-]/g, '_');
    const cleaned = sanitizeForFirestore(employee);
    await setDoc(doc(db, EMPLOYEES_COLLECTION, docId), cleaned, { merge: true });
  } catch (err) {
    console.warn(`[Firestore] Failed to sync employee ${employee.nik}:`, err);
  }
}
