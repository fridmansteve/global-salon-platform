import { initializeApp, getApps } from 'firebase/app';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as FirebaseAuth from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const SESSION_STORAGE_KEY = 'kora_customer_auth_session_v1';

export interface CustomerAuthSession {
  provider: 'phone' | 'email' | 'google' | 'twitter';
  uid?: string;
  email?: string;
  phone?: string;
  displayName?: string;
  sessionToken?: string;
  expiresAt: string;
}

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

function createPersistentAuth() {
  if (Platform.OS === 'web') {
    return FirebaseAuth.getAuth(app);
  }
  const getRNPersistence = (
    FirebaseAuth as unknown as {
      getReactNativePersistence?: (storage: typeof AsyncStorage) => FirebaseAuth.Persistence;
    }
  ).getReactNativePersistence;
  if (typeof getRNPersistence === 'function') {
    try {
      return FirebaseAuth.initializeAuth(app, {
        persistence: getRNPersistence(AsyncStorage),
      });
    } catch {
      return FirebaseAuth.getAuth(app);
    }
  }
  return FirebaseAuth.getAuth(app);
}

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = createPersistentAuth();

export async function loadCustomerAuthSession(): Promise<CustomerAuthSession | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CustomerAuthSession;
    if (!parsed?.expiresAt || Date.parse(parsed.expiresAt) <= Date.now()) {
      await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function saveCustomerAuthSession(session: CustomerAuthSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export async function clearCustomerAuthSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_STORAGE_KEY).catch(() => {});
  await FirebaseAuth.signOut(auth).catch(() => {});
}

export async function signInCustomerWithGoogle(): Promise<CustomerAuthSession> {
  const provider = new FirebaseAuth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  if (Platform.OS !== 'web') {
    throw new Error('Use mobile OTP on native APK builds or configure native Google Sign-In keys.');
  }
  const cred = await FirebaseAuth.signInWithPopup(auth, provider);
  const session: CustomerAuthSession = {
    provider: 'google',
    uid: cred.user.uid,
    email: cred.user.email || undefined,
    phone: cred.user.phoneNumber || undefined,
    displayName: cred.user.displayName || undefined,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };
  await saveCustomerAuthSession(session);
  return session;
}

export async function signInCustomerWithTwitter(): Promise<CustomerAuthSession> {
  const provider = new FirebaseAuth.TwitterAuthProvider();
  if (Platform.OS !== 'web') {
    throw new Error('Use mobile OTP on native APK builds or configure native Twitter OAuth keys.');
  }
  const cred = await FirebaseAuth.signInWithPopup(auth, provider);
  const session: CustomerAuthSession = {
    provider: 'twitter',
    uid: cred.user.uid,
    email: cred.user.email || undefined,
    phone: cred.user.phoneNumber || undefined,
    displayName: cred.user.displayName || undefined,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };
  await saveCustomerAuthSession(session);
  return session;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const info: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
    },
  };
  console.error('Firestore Error:', JSON.stringify(info));
  throw new Error(JSON.stringify(info));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch {
    return false;
  }
}
