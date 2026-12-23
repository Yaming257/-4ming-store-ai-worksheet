import type { User } from 'firebase/auth';
import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import {
  MONTHLY_PDF_LIMITS,
  getMonthlyPdfLimitForPlan,
  type PlanId,
} from '../data/pricingPlans';
import {
  OperationType,
  db,
  handleFirestoreError,
  isPermissionDeniedError,
} from './firebase';
import type { CloudUserProfile, SubscriptionStatus } from './firebaseService';

export interface PdfQuotaState {
  periodKey: string; // YYYY-MM (UTC, matched against Firestore request.time)
  used: number;
  limit: number;
  remaining: number;
  unlimited: boolean;
  plan: PlanId;
  status: SubscriptionStatus;
  loaded: boolean;
}

export type ConsumeQuotaResult =
  | { ok: true; quota: PdfQuotaState }
  | {
      ok: false;
      reason: 'unauthenticated' | 'unverified' | 'quota-exceeded' | 'permission-denied' | 'error';
      message: string;
      quota?: PdfQuotaState;
    };

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

/**
 * Mengembalikan kunci bulan UTC (YYYY-MM) agar selaras dengan request.time pada firestore.rules.
 * Pergantian bulan diverifikasi penuh oleh server Firestore, bukan jam perangkat pengguna.
 */
export function getCurrentPeriodKey(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function formatPeriodLabel(periodKey: string): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodKey);
  if (!match) return periodKey;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  return `${MONTH_NAMES_ID[monthIdx] ?? match[2]} ${year}`;
}

export function buildUnlimitedQuotaState(periodKey: string = getCurrentPeriodKey()): PdfQuotaState {
  return {
    periodKey,
    used: 0,
    limit: Number.POSITIVE_INFINITY,
    remaining: Number.POSITIVE_INFINITY,
    unlimited: true,
    plan: 'premium',
    status: 'aktif',
    loaded: true,
  };
}

function normalizePlan(raw: unknown): PlanId {
  if (raw === 'pro' || raw === 'premium') return raw;
  return 'gratis';
}

function normalizeStatus(raw: unknown): SubscriptionStatus {
  if (raw === 'aktif' || raw === 'menunggu') return raw;
  return 'gratis';
}

export function buildGuestDefaultQuotaState(): PdfQuotaState {
  const periodKey = getCurrentPeriodKey();
  return {
    periodKey,
    used: 0,
    limit: MONTHLY_PDF_LIMITS.gratis,
    remaining: MONTHLY_PDF_LIMITS.gratis,
    unlimited: false,
    plan: 'gratis',
    status: 'gratis',
    loaded: false,
  };
}

export async function fetchMonthlyPdfQuota(
  user: User,
  isAdmin: boolean,
  cloudProfile: CloudUserProfile | null
): Promise<PdfQuotaState> {
  const periodKey = getCurrentPeriodKey();
  if (isAdmin && user.emailVerified) {
    return buildUnlimitedQuotaState(periodKey);
  }

  const plan = normalizePlan(cloudProfile?.subscriptionPlan);
  const status = normalizeStatus(cloudProfile?.subscriptionStatus);
  const limit = getMonthlyPdfLimitForPlan(plan, status);
  const path = `users/${user.uid}/pdfUsage/${periodKey}`;

  try {
    const usageSnap = await getDoc(doc(db, 'users', user.uid, 'pdfUsage', periodKey));
    const rawCount = usageSnap.exists() ? Number(usageSnap.data().count ?? 0) : 0;
    const used = Number.isInteger(rawCount) && rawCount >= 0 ? rawCount : 0;
    return {
      periodKey,
      used,
      limit,
      remaining: Math.max(0, limit - used),
      unlimited: false,
      plan,
      status,
      loaded: true,
    };
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      throw err;
    }
    handleFirestoreError(err, OperationType.GET, path);
  }
}

/**
 * Memotong 1 kuota PDF secara atomik melalui transaksi Firestore sebelum file PDF dibuat.
 * Admin terverifikasi (termasuk abanyak321@gmail.com) bebas kuota tanpa menulis dokumen usage.
 */
export async function consumePdfQuota(
  user: User | null,
  isEmailVerified: boolean,
  isAdmin: boolean
): Promise<ConsumeQuotaResult> {
  if (!user) {
    return {
      ok: false,
      reason: 'unauthenticated',
      message: 'Silakan masuk atau daftar akun di tab Profil terlebih dahulu untuk mengunduh PDF.',
    };
  }
  if (!isEmailVerified) {
    return {
      ok: false,
      reason: 'unverified',
      message: 'Selesaikan verifikasi email Anda terlebih dahulu sebelum mengunduh PDF.',
    };
  }

  const periodKey = getCurrentPeriodKey();
  if (isAdmin) {
    return {
      ok: true,
      quota: buildUnlimitedQuotaState(periodKey),
    };
  }

  const userRef = doc(db, 'users', user.uid);
  const usageRef = doc(db, 'users', user.uid, 'pdfUsage', periodKey);

  try {
    const outcome = await runTransaction(db, async (tx) => {
      const userSnap = await tx.get(userRef);
      const userData = userSnap.exists() ? userSnap.data() : {};
      const plan = normalizePlan(userData.subscriptionPlan);
      const status = normalizeStatus(userData.subscriptionStatus);
      const limit = getMonthlyPdfLimitForPlan(plan, status);

      const usageSnap = await tx.get(usageRef);
      if (!usageSnap.exists()) {
        tx.set(usageRef, {
          periodKey,
          count: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return {
          allowed: true as const,
          quota: {
            periodKey,
            used: 1,
            limit,
            remaining: Math.max(0, limit - 1),
            unlimited: false,
            plan,
            status,
            loaded: true,
          },
        };
      }

      const rawCount = Number(usageSnap.data().count ?? 0);
      const currentCount = Number.isInteger(rawCount) && rawCount >= 0 ? rawCount : limit;
      if (currentCount >= limit) {
        return {
          allowed: false as const,
          quota: {
            periodKey,
            used: currentCount,
            limit,
            remaining: 0,
            unlimited: false,
            plan,
            status,
            loaded: true,
          },
        };
      }

      const nextCount = currentCount + 1;
      tx.update(usageRef, {
        count: nextCount,
        updatedAt: serverTimestamp(),
      });
      return {
        allowed: true as const,
        quota: {
          periodKey,
          used: nextCount,
          limit,
          remaining: Math.max(0, limit - nextCount),
          unlimited: false,
          plan,
          status,
          loaded: true,
        },
      };
    });

    if (!outcome.allowed) {
      const label = outcome.quota.status === 'aktif' ? outcome.quota.plan.toUpperCase() : 'GRATIS';
      return {
        ok: false,
        reason: 'quota-exceeded',
        quota: outcome.quota,
        message: `Kuota PDF bulan ${formatPeriodLabel(periodKey)} untuk paket ${label} sudah habis (${outcome.quota.used}/${outcome.quota.limit}). Upgrade paket di tab Paket untuk melanjutkan.`,
      };
    }

    return {
      ok: true,
      quota: outcome.quota,
    };
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      return {
        ok: false,
        reason: 'permission-denied',
        message:
          'Firestore menolak pencatatan kuota PDF. Pastikan firestore.rules terbaru sudah dipublikasikan dan jam perangkat sesuai waktu saat ini.',
      };
    }
    return {
      ok: false,
      reason: 'error',
      message:
        err instanceof Error && err.message
          ? `Gagal memeriksa kuota PDF: ${err.message}`
          : 'Gagal memeriksa kuota PDF di Cloud Firestore. Periksa koneksi internet Anda.',
    };
  }
}
