import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { buildProductStyleForCategory, type CatalogProduct } from '../data/catalog';
import type { PlanId } from '../data/pricingPlans';
import type { AgeGroup, Category, Theme } from '../types/worksheet';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isPermissionDeniedError,
} from './firebase';
import type { ManualPaymentRecord, PaymentStatus } from './paymentStore';

export type SubscriptionStatus = 'gratis' | 'menunggu' | 'aktif';

export interface CloudUserProfile {
  uid: string;
  name: string;
  email: string;
  avatarId: string;
  role: 'customer';
  subscriptionPlan: PlanId;
  subscriptionStatus: SubscriptionStatus;
  createdAt?: string;
  updatedAt?: string;
}

function timestampToIso(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const ts = value as Timestamp;
    try {
      return ts.toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export function extractFirebaseErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const raw = (error as { code: unknown }).code;
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
  }
  return '';
}

export function mapFirebaseAuthError(error: unknown): string {
  const code = extractFirebaseErrorCode(error);
  switch (code) {
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/user-disabled':
      return 'Akun ini telah dinonaktifkan.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email atau kata sandi belum sesuai.';
    case 'auth/email-already-in-use':
      return 'Email sudah terdaftar. Silakan masuk menggunakan email tersebut.';
    case 'auth/weak-password':
      return 'Kata sandi minimal 6 karakter.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak permintaan pengiriman email atau percobaan login dari perangkat ini. Tunggu beberapa menit lalu coba lagi.';
    case 'auth/network-request-failed':
      return 'Gangguan jaringan saat menghubungi server Firebase. Periksa koneksi internet Anda.';
    case 'auth/user-token-expired':
      return 'Sesi login telah berakhir. Silakan keluar lalu masuk kembali.';
    case 'auth/requires-recent-login':
      return 'Demi keamanan, silakan keluar lalu masuk kembali terlebih dahulu.';
    case 'auth/unauthorized-continue-uri':
      return 'Domain aplikasi belum terdaftar di Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/invalid-continue-uri':
    case 'auth/missing-continue-uri':
      return 'Alamat tautan verifikasi email tidak valid pada permintaan Firebase.';
    case 'auth/quota-exceeded':
      return 'Kuota pengiriman email verifikasi Firebase saat ini telah tercapai. Silakan coba kembali nanti.';
    case 'auth/operation-not-allowed':
      return 'Pengiriman email verifikasi belum diizinkan pada pengaturan proyek Firebase Authentication.';
    case 'auth/internal-error':
      return 'Server Firebase mengalami gangguan sementara saat memproses permintaan.';
    case 'auth/missing-email':
      return 'Alamat email pada akun ini tidak ditemukan.';
    default:
      return error instanceof Error && error.message
        ? error.message
        : 'Terjadi kendala saat memproses permintaan akun.';
  }
}

export type InitialVerificationResult =
  | { status: 'sent' }
  | { status: 'failed'; code: string; message: string };

export interface SignUpCustomerResult {
  user: User;
  activeEmail: string;
  verification: InitialVerificationResult;
}

export async function signUpCustomer(
  email: string,
  password: string,
  name: string,
  callbacks?: {
    onAccountCreated?: (activeEmail: string) => void;
    onVerificationResult?: (result: InitialVerificationResult, activeEmail: string) => void;
  }
): Promise<SignUpCustomerResult> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim().slice(0, 60) || 'Pelanggan 4MING STORE';
  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  const activeEmail = auth.currentUser?.email || cred.user.email || cleanEmail;
  callbacks?.onAccountCreated?.(activeEmail);

  await updateProfile(cred.user, { displayName: cleanName });

  let verification: InitialVerificationResult;
  try {
    await sendEmailVerification(cred.user);
    verification = { status: 'sent' };
  } catch (verifyErr) {
    const code = extractFirebaseErrorCode(verifyErr) || 'unknown-error';
    console.error('Initial sendEmailVerification failed:', code);
    verification = {
      status: 'failed',
      code,
      message: mapFirebaseAuthError(verifyErr),
    };
  }
  callbacks?.onVerificationResult?.(verification, activeEmail);

  // Jangan membuat dokumen /users/{uid} sebelum email terverifikasi.
  // Profil Firestore akan dibuat otomatis oleh fetchOrCreateCloudProfile setelah emailVerified === true.
  return {
    user: cred.user,
    activeEmail,
    verification,
  };
}

export async function signInCustomer(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  return cred.user;
}

export async function signOutCustomer(): Promise<void> {
  await signOut(auth);
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function resendVerification(user: User): Promise<'sent' | 'already-verified'> {
  const activeUser = auth.currentUser ?? user;
  await activeUser.reload();
  if (activeUser.emailVerified) {
    // Segarkan ID token agar request.auth.token.email_verified di Firestore Rules ikut bernilai true
    await activeUser.getIdToken(true);
    return 'already-verified';
  }
  try {
    await sendEmailVerification(activeUser);
    return 'sent';
  } catch (err) {
    console.error('sendEmailVerification error:', extractFirebaseErrorCode(err) || 'unknown-error');
    throw err;
  }
}

/**
 * Memastikan apakah pengguna yang sedang login merupakan admin resmi.
 * Kedua jalur admin (email pemilik proyek maupun dokumen /admins/{uid})
 * sama-sama WAJIB sudah login dan memiliki emailVerified === true.
 */
export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      return false;
    }
    return false;
  }
}

export async function fetchOrCreateCloudProfile(user: User): Promise<CloudUserProfile | null> {
  if (!user.emailVerified) return null;
  const path = `users/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid ?? user.uid),
        name: String(data.name ?? user.displayName ?? 'Pelanggan 4MING STORE'),
        email: String(data.email ?? user.email ?? ''),
        avatarId: String(data.avatarId ?? 'avatar-bunda'),
        role: 'customer',
        subscriptionPlan:
          data.subscriptionPlan === 'pro' || data.subscriptionPlan === 'premium'
            ? data.subscriptionPlan
            : 'gratis',
        subscriptionStatus:
          data.subscriptionStatus === 'aktif' || data.subscriptionStatus === 'menunggu'
            ? data.subscriptionStatus
            : 'gratis',
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    }

    const fallbackName = (user.displayName || user.email?.split('@')[0] || 'Pelanggan 4MING STORE').slice(0, 60);
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      name: fallbackName,
      email: user.email || '',
      avatarId: 'avatar-bunda',
      role: 'customer',
      subscriptionPlan: 'gratis',
      subscriptionStatus: 'gratis',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      uid: user.uid,
      name: fallbackName,
      email: user.email || '',
      avatarId: 'avatar-bunda',
      role: 'customer',
      subscriptionPlan: 'gratis',
      subscriptionStatus: 'gratis',
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function updateCloudUserProfile(
  uid: string,
  payload: { name: string; avatarId: string }
): Promise<void> {
  const path = `users/${uid}`;
  const cleanName = payload.name.trim().slice(0, 60);
  const cleanAvatar = payload.avatarId.trim().slice(0, 40) || 'avatar-bunda';
  try {
    await updateDoc(doc(db, 'users', uid), {
      name: cleanName,
      avatarId: cleanAvatar,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function createCloudOrder(
  user: User,
  input: {
    orderId: string;
    customerName: string;
    planId: 'pro' | 'premium';
    planName: string;
    amountDisplay: string;
    proofImageDataUrl: string;
    proofFileName: string;
  }
): Promise<ManualPaymentRecord> {
  const safeOrderId = input.orderId.trim().replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 40);
  if (!safeOrderId || safeOrderId.length < 4) {
    throw new Error('ID pesanan hanya boleh berisi huruf, angka, tanda hubung, atau garis bawah.');
  }
  if (input.proofImageDataUrl.length > 350000) {
    throw new Error('Ukuran gambar bukti transfer melebihi batas dokumen Firestore. Gunakan foto lain.');
  }

  const normalizedPlanName: 'PRO' | 'PREMIUM' = input.planId === 'premium' ? 'PREMIUM' : 'PRO';
  const docPath = `orders/${safeOrderId}`;
  const payload = {
    orderId: safeOrderId,
    userId: user.uid,
    customerName: input.customerName.trim().slice(0, 60),
    planId: input.planId,
    planName: normalizedPlanName,
    amountDisplay: input.amountDisplay.slice(0, 24),
    bankName: 'SeaBank' as const,
    proofImageDataUrl: input.proofImageDataUrl,
    proofFileName: input.proofFileName.slice(0, 80) || 'bukti-transfer.jpg',
    // Wajib selalu dimulai dari 'menunggu' — tidak pernah aktif otomatis
    status: 'menunggu' as const,
    adminNote: '',
    customerNotifiedSeen: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', safeOrderId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }

  const nowIso = new Date().toISOString();
  return {
    id: safeOrderId,
    orderId: safeOrderId,
    userId: user.uid,
    customerName: payload.customerName,
    planId: payload.planId,
    planName: payload.planName,
    amountDisplay: payload.amountDisplay,
    bankName: 'SeaBank',
    proofImageDataUrl: payload.proofImageDataUrl,
    proofFileName: payload.proofFileName,
    status: 'menunggu',
    adminNote: '',
    customerNotifiedSeen: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

function mapDocToOrder(id: string, data: Record<string, unknown>): ManualPaymentRecord {
  const rawStatus = data.status;
  const status: PaymentStatus =
    rawStatus === 'diterima' || rawStatus === 'ditolak' ? rawStatus : 'menunggu';
  return {
    id,
    orderId: String(data.orderId ?? id),
    userId: typeof data.userId === 'string' ? data.userId : undefined,
    customerName: String(data.customerName ?? 'Pelanggan'),
    planId: data.planId === 'premium' ? 'premium' : 'pro',
    planName: String(data.planName ?? (data.planId === 'premium' ? 'PREMIUM' : 'PRO')),
    amountDisplay: String(data.amountDisplay ?? ''),
    bankName: 'SeaBank',
    proofImageDataUrl: String(data.proofImageDataUrl ?? ''),
    proofFileName: String(data.proofFileName ?? 'bukti-transfer.jpg'),
    status,
    adminNote: String(data.adminNote ?? ''),
    customerNotifiedSeen: Boolean(data.customerNotifiedSeen),
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function subscribeMyOrders(
  uid: string,
  onData: (orders: ManualPaymentRecord[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'orders'), where('userId', '==', uid), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      onData(list);
    },
    (err) => {
      onError(err);
    }
  );
}

export function subscribeAllOrdersForAdmin(
  onData: (orders: ManualPaymentRecord[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'orders'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      onData(list);
    },
    (err) => {
      onError(err);
    }
  );
}

export async function markCloudOrderNoticeSeen(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      customerNotifiedSeen: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

/**
 * Mengubah status pembayaran oleh Admin secara atomik.
 * Jika status menjadi 'diterima', status langganan pelanggan di /users/{uid} ikut diperbarui menjadi aktif.
 * Jika 'ditolak' atau 'menunggu', langganan tidak diaktifkan.
 */
export async function adminUpdateCloudOrderStatus(
  order: ManualPaymentRecord,
  nextStatus: PaymentStatus,
  adminNote: string
): Promise<void> {
  const orderPath = `orders/${order.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', order.id), {
      status: nextStatus,
      adminNote: adminNote.trim().slice(0, 200),
      customerNotifiedSeen: nextStatus === 'menunggu',
      updatedAt: serverTimestamp(),
    });

    if (nextStatus === 'diterima' && order.userId) {
      const userSnap = await getDoc(doc(db, 'users', order.userId));
      if (userSnap.exists()) {
        batch.update(doc(db, 'users', order.userId), {
          subscriptionPlan: order.planId,
          subscriptionStatus: 'aktif',
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, orderPath);
  }
}

export async function adminDeleteCloudOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchAdminUsersList(): Promise<CloudUserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        name: String(data.name ?? 'Pelanggan'),
        email: String(data.email ?? ''),
        avatarId: String(data.avatarId ?? 'avatar-bunda'),
        role: 'customer',
        subscriptionPlan:
          data.subscriptionPlan === 'pro' || data.subscriptionPlan === 'premium'
            ? data.subscriptionPlan
            : 'gratis',
        subscriptionStatus:
          data.subscriptionStatus === 'aktif' || data.subscriptionStatus === 'menunggu'
            ? data.subscriptionStatus
            : 'gratis',
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

const VALID_CATEGORIES = new Set<Category>([
  'Berhitung',
  'Membaca',
  'Menulis',
  'Mewarnai',
  'Menggambar',
]);
const VALID_AGE_GROUPS = new Set<AgeGroup>(['3-4', '5-6', '7-8']);
const VALID_THEMES = new Set<Theme>(['Hewan', 'Buah', 'Kendaraan', 'Angka', 'Huruf', 'Alam']);

export async function fetchCloudProducts(): Promise<CatalogProduct[] | null> {
  try {
    const snap = await getDocs(query(collection(db, 'products'), limit(50)));
    if (snap.empty) return null;
    return snap.docs.map((d) => {
      const data = d.data();
      const category = VALID_CATEGORIES.has(data.category as Category)
        ? (data.category as Category)
        : 'Berhitung';
      const defaultAgeGroup = VALID_AGE_GROUPS.has(data.defaultAgeGroup as AgeGroup)
        ? (data.defaultAgeGroup as AgeGroup)
        : '5-6';
      const defaultTheme = VALID_THEMES.has(data.defaultTheme as Theme)
        ? (data.defaultTheme as Theme)
        : 'Hewan';
      const style = buildProductStyleForCategory(category);
      return {
        id: String(data.id ?? d.id),
        category,
        name: String(data.name ?? 'Paket Worksheet'),
        shortDescription: String(data.shortDescription ?? ''),
        fullDescription: String(data.fullDescription ?? data.shortDescription ?? ''),
        ageRange: String(data.ageRange ?? '3–8 tahun'),
        defaultAgeGroup,
        defaultTheme,
        sampleThemes: Array.isArray(data.sampleThemes)
          ? (data.sampleThemes as Theme[]).slice(0, 3)
          : [defaultTheme],
        benefits: Array.isArray(data.benefits)
          ? (data.benefits as string[]).slice(0, 10)
          : [],
        activityHighlights: Array.isArray(data.activityHighlights)
          ? (data.activityHighlights as string[]).slice(0, 10)
          : [],
        ...style,
      };
    });
  } catch (err) {
    if (isPermissionDeniedError(err)) return null;
    return null;
  }
}

export async function adminSaveCloudProduct(product: CatalogProduct): Promise<void> {
  const safeId = product.id.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 80) || `produk-${Date.now()}`;
  const path = `products/${safeId}`;
  try {
    await setDoc(doc(db, 'products', safeId), {
      id: safeId,
      name: product.name.trim().slice(0, 60),
      category: product.category,
      shortDescription: product.shortDescription.trim().slice(0, 200),
      fullDescription: product.fullDescription.trim().slice(0, 450),
      ageRange: product.ageRange.trim().slice(0, 24),
      defaultAgeGroup: product.defaultAgeGroup,
      defaultTheme: product.defaultTheme,
      benefits: product.benefits.slice(0, 10),
      activityHighlights: product.activityHighlights.slice(0, 10),
      sampleThemes: product.sampleThemes.slice(0, 6),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteCloudProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
