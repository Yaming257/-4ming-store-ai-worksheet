import { getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';

/**
 * Konfigurasi Firebase Web klien (bukan private key atau kredensial server).
 * Mendukung override opsional melalui variabel environment VITE_FIREBASE_*.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAJd2IpbTkIl6gmmEWPWbt0xcUfl-Pm9n4',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'ming-store-ai.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'ming-store-ai',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'ming-store-ai.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '482844571193',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:482844571193:web:34e3e043472acc73c7ffe8',
};

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const BOOTSTRAP_ADMIN_EMAIL = 'abanyak321@gmail.com';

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
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isPermissionDeniedError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes('permission-denied') ||
    msg.includes('Missing or insufficient permissions') ||
    msg.includes('PERMISSION_DENIED')
  );
}

/**
 * Validasi koneksi awal ke Cloud Firestore saat aplikasi dimuat.
 */
export async function testFirestoreConnection(): Promise<'ok' | 'permission-locked' | 'offline'> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return 'ok';
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firebase client is offline. Periksa koneksi atau konfigurasi Firebase.');
      return 'offline';
    }
    if (isPermissionDeniedError(error)) {
      // Wajar pada Production Mode karena dokumen /test/connection tertutup oleh default-deny rules
      return 'permission-locked';
    }
    return 'ok';
  }
}
