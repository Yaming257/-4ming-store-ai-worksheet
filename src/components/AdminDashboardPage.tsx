import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  History,
  LayoutGrid,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { buildProductStyleForCategory, type CatalogProduct } from '../data/catalog';
import { COVER_DESIGNS } from '../lib/coverDesigns';
import { extractFirebaseErrorCode, mapFirebaseAuthError } from '../lib/firebaseService';
import {
  formatIndonesianDateTime,
  type PdfDownloadItem,
  type RecordedUserEntry,
  type WorksheetHistoryItem,
} from '../lib/localProfileStore';
import {
  PAYMENT_STATUS_META,
  type ManualPaymentRecord,
  type PaymentStatus,
} from '../lib/paymentStore';
import type { AgeGroup, Category, Theme } from '../types/worksheet';
import { AuthPanel } from './AuthPanel';
import { BrandLogo } from './BrandLogo';

interface AdminDashboardPageProps {
  firebaseUser: User | null;
  isEmailVerified: boolean;
  isAdmin: boolean;
  isCheckingAdmin: boolean;
  adminSyncError: string | null;
  cloudUsersCount: number | null;
  products: CatalogProduct[];
  worksheetHistory: WorksheetHistoryItem[];
  pdfDownloads: PdfDownloadItem[];
  recordedUsers: RecordedUserEntry[];
  payments: ManualPaymentRecord[];
  onAddProduct: (product: CatalogProduct) => void;
  onUpdateProduct: (product: CatalogProduct) => void;
  onDeleteProduct: (id: string) => void;
  onResetProducts: () => void;
  onUpdatePaymentStatus: (id: string, status: PaymentStatus, adminNote: string) => void;
  onDeletePayment: (id: string) => void;
  onResetPayments?: () => void;
  onLogout: () => Promise<void>;
  onResendVerification: () => Promise<'sent' | 'already-verified'>;
  onExitAdmin: () => void;
}

const CATEGORIES: Category[] = ['Berhitung', 'Membaca', 'Menulis', 'Mewarnai', 'Menggambar'];
const AGE_GROUPS: AgeGroup[] = ['3-4', '5-6', '7-8'];
const THEMES: Theme[] = ['Hewan', 'Buah', 'Kendaraan', 'Angka', 'Huruf', 'Alam'];

interface ProductDraft {
  id: string | null;
  name: string;
  category: Category;
  ageRange: string;
  defaultAgeGroup: AgeGroup;
  defaultTheme: Theme;
  shortDescription: string;
  fullDescription: string;
  benefitsText: string;
  highlightsText: string;
}

function emptyDraft(): ProductDraft {
  return {
    id: null,
    name: '',
    category: 'Berhitung',
    ageRange: '3–8 tahun',
    defaultAgeGroup: '5-6',
    defaultTheme: 'Hewan',
    shortDescription: '',
    fullDescription: '',
    benefitsText:
      'Melatih logika dan rasa ingin tahu anak.\nMembuat belajar di rumah lebih menyenangkan.',
    highlightsText: 'Ilustrasi ceria bertema anak\nSampul otomatis 4MING STORE ukuran A4',
  };
}

function productToDraft(product: CatalogProduct): ProductDraft {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    ageRange: product.ageRange,
    defaultAgeGroup: product.defaultAgeGroup,
    defaultTheme: product.defaultTheme,
    shortDescription: product.shortDescription,
    fullDescription: product.fullDescription,
    benefitsText: product.benefits.join('\n'),
    highlightsText: product.activityHighlights.join('\n'),
  };
}

export function AdminDashboardPage({
  firebaseUser,
  isEmailVerified,
  isAdmin,
  isCheckingAdmin,
  adminSyncError,
  cloudUsersCount,
  products,
  worksheetHistory,
  pdfDownloads,
  recordedUsers,
  payments,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetProducts,
  onUpdatePaymentStatus,
  onDeletePayment,
  onResetPayments,
  onLogout,
  onResendVerification,
  onExitAdmin,
}: AdminDashboardPageProps) {
  const [adminTab, setAdminTab] = useState<'overview' | 'products' | 'payments' | 'activity'>(
    'overview'
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CatalogProduct | null>(null);
  const [inspectingPaymentId, setInspectingPaymentId] = useState<string | null>(null);
  const [adminNoteDraft, setAdminNoteDraft] = useState('');
  const [pendingDeletePayment, setPendingDeletePayment] = useState<ManualPaymentRecord | null>(
    null
  );
  const [copiedUid, setCopiedUid] = useState(false);
  const [isSendingVerify, setIsSendingVerify] = useState(false);
  const [adminVerifyStatus, setAdminVerifyStatus] = useState<{
    type: 'success' | 'error';
    text: string;
    code?: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const inspectingPayment = inspectingPaymentId
    ? payments.find((p) => p.id === inspectingPaymentId) ?? null
    : null;
  const pendingPaymentCount = payments.filter((p) => p.status === 'menunggu').length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFormOpen(false);
        setPendingDelete(null);
        setInspectingPaymentId(null);
        setPendingDeletePayment(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const openInspectPayment = (payment: ManualPaymentRecord) => {
    setInspectingPaymentId(payment.id);
    setAdminNoteDraft(payment.adminNote || '');
  };

  const handleSetPaymentStatus = (
    payment: ManualPaymentRecord,
    nextStatus: PaymentStatus,
    noteText: string = payment.adminNote
  ) => {
    onUpdatePaymentStatus(payment.id, nextStatus, noteText);
    const label = PAYMENT_STATUS_META[nextStatus].label;
    setToast(
      `Status pembayaran ${payment.orderId} diubah menjadi "${label}".${
        nextStatus === 'diterima' ? ' Pemberitahuan dikirim ke pelanggan.' : ''
      }`
    );
    if (inspectingPaymentId === payment.id) {
      setInspectingPaymentId(null);
    }
  };

  const confirmDeletePayment = () => {
    if (!pendingDeletePayment) return;
    const order = pendingDeletePayment.orderId;
    onDeletePayment(pendingDeletePayment.id);
    setPendingDeletePayment(null);
    if (inspectingPaymentId === pendingDeletePayment.id) {
      setInspectingPaymentId(null);
    }
    setToast(`Catatan pembayaran "${order}" telah dihapus.`);
  };

  const openAddModal = () => {
    setDraft(emptyDraft());
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditModal = (product: CatalogProduct) => {
    setDraft(productToDraft(product));
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleSubmitForm = () => {
    const cleanName = draft.name.trim();
    const cleanShort = draft.shortDescription.trim();
    const cleanAge = draft.ageRange.trim() || '3–8 tahun';

    if (!cleanName) {
      setFormError('Nama produk tidak boleh kosong.');
      return;
    }
    if (!cleanShort) {
      setFormError('Deskripsi singkat tidak boleh kosong.');
      return;
    }

    const benefits = draft.benefitsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = draft.highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const style = buildProductStyleForCategory(draft.category);
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const nextProduct: CatalogProduct = {
      id: draft.id ?? `${slug || 'produk'}-${Date.now()}`,
      category: draft.category,
      name: cleanName,
      shortDescription: cleanShort,
      fullDescription: draft.fullDescription.trim() || cleanShort,
      ageRange: cleanAge,
      defaultAgeGroup: draft.defaultAgeGroup,
      defaultTheme: draft.defaultTheme,
      sampleThemes: Array.from(new Set<Theme>([draft.defaultTheme, 'Hewan', 'Buah'])).slice(0, 3),
      benefits:
        benefits.length > 0
          ? benefits
          : ['Membantu anak belajar dengan cara visual dan menyenangkan.'],
      activityHighlights:
        highlights.length > 0
          ? highlights
          : ['Lembar kerja siap cetak A4', 'Sampul otomatis 4MING STORE'],
      ...style,
    };

    if (draft.id) {
      onUpdateProduct(nextProduct);
      setToast(`Produk "${cleanName}" berhasil diperbarui.`);
    } else {
      onAddProduct(nextProduct);
      setToast(`Produk "${cleanName}" berhasil ditambahkan ke katalog.`);
    }
    setIsFormOpen(false);
    setFormError(null);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const deletedName = pendingDelete.name;
    onDeleteProduct(pendingDelete.id);
    setPendingDelete(null);
    setToast(`Produk "${deletedName}" telah dihapus.`);
  };

  // Strict Role Separation Gate: block unverified or unauthorized users from seeing admin data
  if (!firebaseUser || !isEmailVerified || isCheckingAdmin || !isAdmin) {
    const handleCopyUid = async () => {
      if (!firebaseUser) return;
      try {
        await navigator.clipboard.writeText(firebaseUser.uid);
        setCopiedUid(true);
        setTimeout(() => setCopiedUid(false), 2000);
      } catch {
        setCopiedUid(false);
      }
    };

    return (
      <div className="flex min-h-screen flex-col bg-[#faf7ff]">
        <header className="sticky top-0 z-30 h-[62px] border-b border-purple-200 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={34} />
              <span className="font-display text-base font-bold text-[#2b213a] sm:text-lg">
                Admin 4MING STORE
              </span>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-purple-200 bg-[#f5f3ff] px-3.5 py-2 text-xs font-bold text-[#6d28d9] hover:bg-[#ddd6fe] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali</span>
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-8 sm:px-6">
          {!firebaseUser ? (
            <AuthPanel
              allowRegister={false}
              title="Masuk Khusus Pengelola (Admin)"
              subtitle="Panel Admin dilindungi oleh Firebase Authentication dan Firestore Security Rules. Hanya akun pengelola resmi yang dapat mengelola produk dan memeriksa bukti pembayaran SeaBank."
            />
          ) : isCheckingAdmin ? (
            <div className="rounded-3xl border border-purple-200 bg-white p-8 text-center shadow-xs">
              <p className="font-display text-lg font-bold text-[#2b213a]">
                Memeriksa hak akses admin...
              </p>
              <p className="mt-1 text-sm text-[#5f5074]">Mohon tunggu sebentar.</p>
            </div>
          ) : (
            <div className="space-y-4 rounded-3xl border border-rose-200 bg-white p-6 shadow-xs">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" aria-hidden="true" />
                <div>
                  <h1 className="font-display text-xl font-bold text-[#2b213a]">
                    Akses Khusus Admin
                  </h1>
                  <p className="mt-1 text-sm leading-relaxed text-[#5f5074]">
                    Akun <span className="font-semibold text-[#2b213a]">{firebaseUser.email}</span>{' '}
                    belum terdaftar sebagai pengelola di Firestore Security Rules.
                  </p>
                </div>
              </div>

              {!isEmailVerified && (
                  <div className="rounded-2xl border border-yellow-300 bg-[#fefce8] p-4 text-xs leading-relaxed text-[#2b213a]">
                    <p className="font-bold text-[#a16207]">Email Belum Terverifikasi</p>
                    <p className="mt-1">
                      Hak akses admin mewajibkan email terverifikasi. Klik tautan verifikasi di{' '}
                      <span className="font-semibold">{firebaseUser.email}</span>, lalu tekan tombol
                      di bawah untuk memeriksa status terbaru atau mengirim ulang tautan.
                    </p>
                    <button
                      type="button"
                      disabled={isSendingVerify}
                      onClick={async () => {
                        setIsSendingVerify(true);
                        setAdminVerifyStatus(null);
                        try {
                          const outcome = await onResendVerification();
                          if (outcome === 'already-verified') {
                            setAdminVerifyStatus({
                              type: 'success',
                              text: 'Status emailVerified sudah bernilai terverifikasi di Firebase! Silakan tekan Ganti Akun lalu masuk kembali jika akses admin belum aktif.',
                            });
                          } else {
                            setAdminVerifyStatus({
                              type: 'success',
                              text: 'Permintaan kirim ulang verifikasi berhasil dikirim ke server Firebase. Email belum tentu langsung masuk—periksa kotak masuk atau folder spam Anda.',
                            });
                          }
                        } catch (err: unknown) {
                          const code = extractFirebaseErrorCode(err) || 'unknown-error';
                          setAdminVerifyStatus({
                            type: 'error',
                            text: mapFirebaseAuthError(err),
                            code,
                          });
                        } finally {
                          setIsSendingVerify(false);
                        }
                      }}
                      className="mt-2.5 inline-flex min-h-[38px] items-center rounded-xl border border-yellow-400 bg-white px-3 text-xs font-bold text-[#a16207] hover:bg-yellow-50 disabled:opacity-60"
                    >
                      {isSendingVerify ? 'Mengirim...' : 'Kirim Ulang Verifikasi Email'}
                    </button>

                    {adminVerifyStatus && (
                      <div
                        role={adminVerifyStatus.type === 'error' ? 'alert' : 'status'}
                        className={`mt-2.5 rounded-xl px-3 py-2 text-xs leading-relaxed ${
                          adminVerifyStatus.type === 'error'
                            ? 'border border-rose-200 bg-rose-50 text-rose-900'
                            : 'border border-emerald-200 bg-emerald-50 text-emerald-900'
                        }`}
                      >
                        <p className="font-semibold">{adminVerifyStatus.text}</p>
                        {adminVerifyStatus.code && (
                          <p className="mt-0.5 font-mono text-[11px] opacity-90">
                            Kode error Firebase: {adminVerifyStatus.code}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

              <div className="rounded-2xl border border-purple-200 bg-[#faf7ff] p-4 text-xs text-[#5f5074]">
                <p className="font-bold text-[#2b213a]">UID Akun Anda (untuk Firebase Console):</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-lg border border-purple-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#6d28d9]">
                    {firebaseUser.uid}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyUid}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-purple-200 bg-white px-2.5 font-bold text-[#6d28d9] hover:bg-[#f5f3ff]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copiedUid ? 'Disalin' : 'Salin'}</span>
                  </button>
                </div>
                <p className="mt-2 leading-relaxed">
                  Untuk memberi akses admin secara manual, buat dokumen pada koleksi{' '}
                  <code className="font-mono font-semibold text-[#2b213a]">admins/{'{uid}'}</code>{' '}
                  di Firebase Console → Firestore Database.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    void onLogout();
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-rose-700 hover:bg-rose-100"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Ganti Akun</span>
                </button>
                <button
                  type="button"
                  onClick={onExitAdmin}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#6d28d9] px-4 text-sm font-bold text-white hover:bg-[#5b21b6]"
                >
                  Kembali ke Aplikasi
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#faf7ff]">
      {/* Dedicated Admin Top Bar (separated from user navigation) */}
      <header className="sticky top-0 z-30 h-[62px] border-b border-purple-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandLogo size={34} />
            <div className="min-w-0">
              <span className="font-display block truncate text-base font-bold leading-tight text-[#2b213a] sm:text-lg">
                Admin 4MING STORE
              </span>
              <span className="hidden text-[11px] font-semibold text-[#6d28d9] sm:block">
                Panel Pengelola Katalog &amp; Aktivitas Lokal
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-5 text-sm font-semibold text-[#5f5074] md:flex">
            <button
              type="button"
              onClick={() => setAdminTab('overview')}
              className={`border-b-2 py-1 whitespace-nowrap transition ${
                adminTab === 'overview'
                  ? 'border-[#6d28d9] text-[#6d28d9]'
                  : 'border-transparent hover:text-[#6d28d9]'
              }`}
            >
              Ringkasan
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('products')}
              className={`border-b-2 py-1 whitespace-nowrap transition ${
                adminTab === 'products'
                  ? 'border-[#be185d] text-[#be185d]'
                  : 'border-transparent hover:text-[#be185d]'
              }`}
            >
              Kelola Produk
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('payments')}
              className={`border-b-2 py-1 whitespace-nowrap transition tabular-nums ${
                adminTab === 'payments'
                  ? 'border-[#be185d] text-[#be185d]'
                  : 'border-transparent hover:text-[#be185d]'
              }`}
            >
              Pembayaran ({pendingPaymentCount})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('activity')}
              className={`border-b-2 py-1 whitespace-nowrap transition ${
                adminTab === 'activity'
                  ? 'border-[#a16207] text-[#a16207]'
                  : 'border-transparent hover:text-[#a16207]'
              }`}
            >
              Aktivitas
            </button>
          </nav>

          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-purple-200 bg-[#f5f3ff] px-3.5 py-2 text-xs font-bold text-[#6d28d9] transition hover:bg-[#ddd6fe] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Aplikasi</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-6 px-4 py-5 sm:px-6 sm:py-8">
        {/* Mobile Admin Sub-nav */}
        <div
          role="tablist"
          aria-label="Navigasi Admin"
          className="grid grid-cols-4 gap-1 rounded-2xl border border-purple-200/80 bg-white p-1.5 shadow-2xs md:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={adminTab === 'overview'}
            onClick={() => setAdminTab('overview')}
            className={`min-h-[44px] rounded-xl px-1.5 text-[11px] font-bold transition ${
              adminTab === 'overview' ? 'bg-[#6d28d9] text-white' : 'text-[#5f5074]'
            }`}
          >
            Ringkasan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={adminTab === 'products'}
            onClick={() => setAdminTab('products')}
            className={`min-h-[44px] rounded-xl px-1.5 text-[11px] font-bold transition ${
              adminTab === 'products' ? 'bg-[#be185d] text-white' : 'text-[#5f5074]'
            }`}
          >
            Produk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={adminTab === 'payments'}
            onClick={() => setAdminTab('payments')}
            className={`min-h-[44px] rounded-xl px-1.5 text-[11px] font-bold transition tabular-nums ${
              adminTab === 'payments' ? 'bg-[#be185d] text-white' : 'text-[#5f5074]'
            }`}
          >
            Bayar ({pendingPaymentCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={adminTab === 'activity'}
            onClick={() => setAdminTab('activity')}
            className={`min-h-[44px] rounded-xl px-1.5 text-[11px] font-bold transition ${
              adminTab === 'activity' ? 'bg-[#a16207] text-white' : 'text-[#5f5074]'
            }`}
          >
            Aktivitas
          </button>
        </div>

        {/* Sync notice */}
        {adminSyncError ? (
          <div
            role="alert"
            className="rounded-2xl border border-yellow-300/90 bg-[#fefce8] px-4 py-3 text-xs leading-relaxed text-[#2b213a] sm:text-sm"
          >
            <span className="font-bold text-[#a16207]">Perhatian Koneksi Firestore:</span>{' '}
            {adminSyncError}
          </div>
        ) : (
          <div className="rounded-2xl border border-purple-200/80 bg-[#f5f3ff] px-4 py-3 text-xs leading-relaxed text-[#2b213a] sm:text-sm">
            <span className="font-bold text-[#6d28d9]">Terhubung sebagai Admin:</span>{' '}
            {firebaseUser.email} — Pemeriksaan bukti pembayaran SeaBank mengubah status di Cloud
            Firestore (bukan verifikasi bank otomatis).
          </div>
        )}

        {toast && (
          <div
            role="status"
            className="rounded-2xl border border-purple-200 bg-[#f5f3ff] px-4 py-3 text-sm font-semibold text-[#6d28d9]"
          >
            {toast}
          </div>
        )}

        {/* KPI Summary Cards */}
        <section
          aria-label="Ringkasan Dashboard"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="rounded-3xl border border-purple-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#5f5074]">Jumlah Produk</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f5f3ff] text-[#6d28d9]">
                <Package className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-bold text-[#2b213a] tabular-nums">
              {products.length}
            </p>
            <p className="mt-1 text-xs text-[#5f5074]">Tampil aktif di katalog aplikasi</p>
          </div>

          <div className="rounded-3xl border border-pink-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#5f5074]">Worksheet Dibuat</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fdf2f8] text-[#be185d]">
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-bold text-[#2b213a] tabular-nums">
              {worksheetHistory.length}
            </p>
            <p className="mt-1 text-xs text-[#5f5074] tabular-nums">
              {pdfDownloads.length} PDF diunduh pada perangkat ini
            </p>
          </div>

          <div className="rounded-3xl border border-yellow-300/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#5f5074]">Pengguna Tercatat</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fefce8] text-[#a16207]">
                <Users className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-bold text-[#2b213a] tabular-nums">
              {cloudUsersCount ?? recordedUsers.length}
            </p>
            <p className="mt-1 text-xs text-[#5f5074]">
              {cloudUsersCount !== null
                ? 'Akun pelanggan di Cloud Firestore'
                : 'Profil lokal pada perangkat ini'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAdminTab('payments')}
            className="rounded-3xl border border-pink-200 bg-white p-5 text-left shadow-xs transition hover:border-[#be185d]"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#5f5074]">Bukti SeaBank</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fdf2f8] text-[#be185d]">
                <CreditCard className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-bold text-[#2b213a] tabular-nums">
              {pendingPaymentCount}
            </p>
            <p className="mt-1 text-xs text-[#5f5074] tabular-nums">
              Menunggu dari {payments.length} bukti tercatat
            </p>
          </button>
        </section>

        {/* Manual SeaBank Payments Verification Section */}
        {(adminTab === 'overview' || adminTab === 'payments') && (
          <section
            aria-label="Pemeriksaan Bukti Pembayaran SeaBank"
            className="rounded-3xl border border-pink-200/90 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">
                  Pemeriksaan Bukti Pembayaran SeaBank
                </h2>
                <p className="mt-0.5 text-sm text-[#5f5074]">
                  Periksa gambar bukti transfer secara manual dan ubah status menjadi Diterima atau
                  Ditolak. Paket pelanggan hanya aktif setelah admin menyetujui pembayaran.
                </p>
              </div>
              {onResetPayments && (
                <button
                  type="button"
                  onClick={() => {
                    onResetPayments();
                    setToast('Daftar bukti pembayaran dikembalikan ke data contoh awal.');
                  }}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 py-2 text-xs font-bold text-[#5f5074] transition hover:bg-[#f5f3ff] hover:text-[#2b213a]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Contoh</span>
                </button>
              )}
            </div>

            {payments.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-pink-200 bg-[#fdf2f8]/60 p-8 text-center">
                <p className="font-display text-base font-bold text-[#2b213a]">
                  Belum ada bukti pembayaran masuk
                </p>
                <p className="mt-1 text-sm text-[#5f5074]">
                  Bukti transfer SeaBank dari halaman konfirmasi paket PRO dan Premium akan tampil
                  di sini.
                </p>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-purple-100">
                {payments.map((payment) => {
                  const meta = PAYMENT_STATUS_META[payment.status];
                  return (
                    <li
                      key={payment.id}
                      className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => openInspectPayment(payment)}
                          className="shrink-0 overflow-hidden rounded-xl border border-purple-200 bg-[#faf7ff]"
                          aria-label={`Periksa bukti ${payment.orderId}`}
                        >
                          <img
                            src={payment.proofImageDataUrl}
                            alt={`Bukti transfer ${payment.orderId}`}
                            className="h-16 w-16 object-cover"
                          />
                        </button>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-display text-base font-bold text-[#2b213a]">
                              {payment.customerName}
                            </p>
                            <span
                              className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-bold ${meta.className}`}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-semibold text-[#6d28d9] tabular-nums">
                            {payment.orderId} · Paket {payment.planName} · {payment.amountDisplay} ·{' '}
                            {payment.bankName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5f5074] tabular-nums">
                            Dikirim {formatIndonesianDateTime(payment.createdAt)}
                            {payment.isSample ? ' · Data contoh' : ''}
                          </p>
                          {payment.adminNote && (
                            <p className="mt-0.5 text-xs font-medium text-[#2b213a]">
                              Catatan: {payment.adminNote}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openInspectPayment(payment)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-purple-200 bg-[#f5f3ff] px-3 text-xs font-bold text-[#6d28d9] transition hover:bg-[#ddd6fe]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Periksa Bukti</span>
                        </button>
                        {payment.status !== 'diterima' && (
                          <button
                            type="button"
                            onClick={() => handleSetPaymentStatus(payment, 'diterima')}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white transition hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Terima</span>
                          </button>
                        )}
                        {payment.status !== 'ditolak' && (
                          <button
                            type="button"
                            onClick={() => handleSetPaymentStatus(payment, 'ditolak')}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tolak</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setPendingDeletePayment(payment)}
                          aria-label={`Hapus bukti ${payment.orderId}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#8b7aa3] transition hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {/* Product Management Section */}
        {(adminTab === 'overview' || adminTab === 'products') && (
          <section
            aria-label="Kelola Daftar Produk Worksheet"
            className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">
                  Daftar Produk Worksheet
                </h1>
                <p className="mt-0.5 text-sm text-[#5f5074]">
                  Perubahan produk langsung tersinkron dengan halaman Katalog Produk.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProducts();
                    setToast('Daftar produk dikembalikan ke 5 paket contoh awal.');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 py-2 text-xs font-bold text-[#5f5074] transition hover:bg-[#f5f3ff] hover:text-[#2b213a]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Contoh</span>
                </button>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#6d28d9] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#5b21b6] active:scale-[0.98] sm:text-sm"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Produk</span>
                </button>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-purple-200 bg-[#faf7ff] p-8 text-center">
                <p className="font-display text-base font-bold text-[#2b213a]">
                  Daftar produk kosong
                </p>
                <p className="mt-1 text-sm text-[#5f5074]">
                  Tekan Tambah Produk atau Reset Contoh untuk mengisi katalog kembali.
                </p>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-purple-100">
                {products.map((product) => {
                  const thumb = COVER_DESIGNS[product.category].imagePath;
                  return (
                    <li
                      key={product.id}
                      className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <img
                          src={thumb}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="h-14 w-[74px] shrink-0 rounded-xl border border-purple-200 bg-white object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-display truncate text-base font-bold text-[#2b213a]">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-[#6d28d9]">
                            {product.category} · Usia {product.ageRange} · Tema {product.defaultTheme}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#5f5074]">
                            {product.shortDescription}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-purple-200 bg-[#f5f3ff] px-3.5 text-xs font-bold text-[#6d28d9] transition hover:bg-[#ddd6fe]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(product)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {/* Worksheet Creation Activity Log */}
        {(adminTab === 'overview' || adminTab === 'activity') && (
          <section
            aria-label="Daftar Aktivitas Pembuatan Worksheet"
            className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#be185d]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">
                Aktivitas Pembuatan Worksheet
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#5f5074]">
              Menampilkan riwayat worksheet yang dibuat pada browser perangkat ini.
            </p>

            {worksheetHistory.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-pink-200 bg-[#fdf2f8]/60 p-8 text-center">
                <p className="font-display text-base font-bold text-[#2b213a]">
                  Belum ada aktivitas tercatat
                </p>
                <p className="mt-1 text-sm text-[#5f5074]">
                  Kembali ke aplikasi lalu buat worksheet agar aktivitasnya tampil di sini.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-purple-100">
                {worksheetHistory.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-1 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#2b213a]">{item.title}</p>
                      <p className="text-xs text-[#5f5074]">
                        {item.config.category} · Tema {item.config.theme} · Usia{' '}
                        {item.config.ageGroup} tahun · {item.totalPages} halaman
                        {item.usedAI ? ' · Variasi AI' : ' · Paket Instan'}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-[#8b7aa3] tabular-nums">
                      {formatIndonesianDateTime(item.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>

      <footer className="mt-6 border-t border-purple-200/70 bg-white/85 py-5">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 text-center text-xs font-medium text-[#5f5074] sm:flex-row sm:px-6 sm:text-left">
          <span className="font-display text-sm font-bold text-[#2b213a]">
            Panel Admin 4MING STORE
          </span>
          <span className="font-semibold text-[#2b213a]">Hak Cipta © 2026 4MING STORE</span>
        </div>
      </footer>

      {/* Add / Edit Product Modal */}
      {isFormOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={draft.id ? 'Edit Produk Worksheet' : 'Tambah Produk Worksheet'}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2b213a]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setIsFormOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-purple-100 pb-3">
              <h2 className="font-display text-xl font-bold text-[#2b213a]">
                {draft.id ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="Tutup form"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5f5074] hover:bg-[#f5f3ff]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
                >
                  {formError}
                </p>
              )}

              <div>
                <label htmlFor="adminProdName" className="mb-1 block text-xs font-bold text-[#2b213a]">
                  Nama Produk
                </label>
                <input
                  id="adminProdName"
                  type="text"
                  maxLength={50}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="Contoh: Paket Pintar Angka Ceria"
                  className="min-h-[44px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adminProdCat" className="mb-1 block text-xs font-bold text-[#2b213a]">
                    Kategori
                  </label>
                  <select
                    id="adminProdCat"
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}
                    className="min-h-[44px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="adminProdTheme" className="mb-1 block text-xs font-bold text-[#2b213a]">
                    Tema Bawaan
                  </label>
                  <select
                    id="adminProdTheme"
                    value={draft.defaultTheme}
                    onChange={(e) => setDraft({ ...draft, defaultTheme: e.target.value as Theme })}
                    className="min-h-[44px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                  >
                    {THEMES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adminProdAgeText" className="mb-1 block text-xs font-bold text-[#2b213a]">
                    Label Rentang Usia
                  </label>
                  <input
                    id="adminProdAgeText"
                    type="text"
                    maxLength={20}
                    value={draft.ageRange}
                    onChange={(e) => setDraft({ ...draft, ageRange: e.target.value })}
                    placeholder="3–8 tahun"
                    className="min-h-[44px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adminProdAgeDef" className="mb-1 block text-xs font-bold text-[#2b213a]">
                    Usia Bawaan Generator
                  </label>
                  <select
                    id="adminProdAgeDef"
                    value={draft.defaultAgeGroup}
                    onChange={(e) =>
                      setDraft({ ...draft, defaultAgeGroup: e.target.value as AgeGroup })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                  >
                    {AGE_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g} tahun
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="adminProdShort" className="mb-1 block text-xs font-bold text-[#2b213a]">
                  Deskripsi Singkat
                </label>
                <textarea
                  id="adminProdShort"
                  rows={2}
                  maxLength={180}
                  value={draft.shortDescription}
                  onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                  placeholder="Ringkasan singkat isi paket worksheet..."
                  className="w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 py-2.5 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="adminProdFull" className="mb-1 block text-xs font-bold text-[#2b213a]">
                  Deskripsi Lengkap <span className="font-normal text-[#5f5074]">(opsional)</span>
                </label>
                <textarea
                  id="adminProdFull"
                  rows={3}
                  maxLength={360}
                  value={draft.fullDescription}
                  onChange={(e) => setDraft({ ...draft, fullDescription: e.target.value })}
                  placeholder="Penjelasan lengkap di halaman detail produk..."
                  className="w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 py-2.5 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="adminProdBenefits" className="mb-1 block text-xs font-bold text-[#2b213a]">
                  Manfaat Pembelajaran <span className="font-normal text-[#5f5074]">(1 baris per poin)</span>
                </label>
                <textarea
                  id="adminProdBenefits"
                  rows={2}
                  value={draft.benefitsText}
                  onChange={(e) => setDraft({ ...draft, benefitsText: e.target.value })}
                  className="w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 py-2.5 text-xs font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleSubmitForm}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#6d28d9] px-5 text-sm font-bold text-white transition hover:bg-[#5b21b6]"
                >
                  {draft.id ? 'Simpan Perubahan' : 'Tambahkan Produk'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-purple-200 bg-white px-5 text-sm font-bold text-[#2b213a] transition hover:bg-[#f5f3ff]"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Product Confirmation Modal (no window.confirm) */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Hapus Produk"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b213a]/60 p-4 backdrop-blur-xs"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-xl font-bold text-[#2b213a]">Hapus Produk?</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5f5074]">
              Apakah Anda yakin ingin menghapus{' '}
              <span className="font-bold text-[#2b213a]">"{pendingDelete.name}"</span> dari daftar
              produk katalog?
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-purple-200 bg-white px-5 text-sm font-bold text-[#2b213a] hover:bg-[#f5f3ff]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-rose-600 px-5 text-sm font-bold text-white hover:bg-rose-700"
              >
                Ya, Hapus Produk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Payment Proof Modal */}
      {inspectingPayment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Pemeriksaan Bukti ${inspectingPayment.orderId}`}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2b213a]/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setInspectingPaymentId(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-purple-100 pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#2b213a]">
                  Periksa Bukti Pembayaran
                </h2>
                <p className="text-xs font-semibold text-[#6d28d9] tabular-nums">
                  {inspectingPayment.orderId} · {inspectingPayment.bankName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingPaymentId(null)}
                aria-label="Tutup pratinjau bukti"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5f5074] hover:bg-[#f5f3ff]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="overflow-hidden rounded-2xl border border-purple-200 bg-[#faf7ff] p-2">
                <img
                  src={inspectingPayment.proofImageDataUrl}
                  alt={`Bukti transfer ${inspectingPayment.orderId}`}
                  className="mx-auto max-h-[380px] w-auto rounded-xl object-contain"
                />
              </div>

              <dl className="divide-y divide-purple-100 text-sm">
                <div className="flex items-center justify-between gap-4 py-2">
                  <dt className="text-[#5f5074]">Nama pelanggan</dt>
                  <dd className="font-bold text-[#2b213a]">{inspectingPayment.customerName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2">
                  <dt className="text-[#5f5074]">Paket &amp; nominal</dt>
                  <dd className="font-bold text-[#be185d] tabular-nums">
                    {inspectingPayment.planName} · {inspectingPayment.amountDisplay}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2">
                  <dt className="text-[#5f5074]">Status saat ini</dt>
                  <dd>
                    <span
                      className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                        PAYMENT_STATUS_META[inspectingPayment.status].className
                      }`}
                    >
                      {PAYMENT_STATUS_META[inspectingPayment.status].label}
                    </span>
                  </dd>
                </div>
              </dl>

              <div>
                <label
                  htmlFor="adminPaymentNote"
                  className="mb-1 block text-xs font-bold text-[#2b213a]"
                >
                  Catatan Admin untuk Pelanggan <span className="font-normal text-[#5f5074]">(opsional)</span>
                </label>
                <textarea
                  id="adminPaymentNote"
                  rows={2}
                  maxLength={200}
                  value={adminNoteDraft}
                  onChange={(e) => setAdminNoteDraft(e.target.value)}
                  placeholder="Contoh: Dana sudah masuk dan terverifikasi / Foto bukti kurang jelas..."
                  className="w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 py-2.5 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() =>
                    handleSetPaymentStatus(inspectingPayment, 'diterima', adminNoteDraft)
                  }
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Terima Pembayaran</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSetPaymentStatus(inspectingPayment, 'ditolak', adminNoteDraft)
                  }
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 text-sm font-bold text-white hover:bg-rose-700"
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Tolak Pembayaran</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSetPaymentStatus(inspectingPayment, 'menunggu', adminNoteDraft)
                  }
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-yellow-300 bg-[#fefce8] px-4 text-xs font-bold text-[#a16207] hover:bg-yellow-100"
                >
                  Set Menunggu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Payment Confirmation Modal */}
      {pendingDeletePayment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Hapus Bukti Pembayaran"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b213a]/60 p-4 backdrop-blur-xs"
          onClick={() => setPendingDeletePayment(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-xl font-bold text-[#2b213a]">
              Hapus Catatan Pembayaran?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5f5074]">
              Apakah Anda yakin ingin menghapus bukti pembayaran{' '}
              <span className="font-bold text-[#2b213a]">"{pendingDeletePayment.orderId}"</span>?
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingDeletePayment(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-purple-200 bg-white px-5 text-sm font-bold text-[#2b213a] hover:bg-[#f5f3ff]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeletePayment}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-rose-600 px-5 text-sm font-bold text-white hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
