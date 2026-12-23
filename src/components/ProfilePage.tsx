import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  CreditCard,
  Crown,
  Download,
  FileText,
  History,
  LogOut,
  Mail,
  Pencil,
  ShieldAlert,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { AVATAR_OPTIONS, getAvatarUrl } from '../lib/avatars';
import { auth } from '../lib/firebase';
import type { CloudUserProfile } from '../lib/firebaseService';
import {
  formatIndonesianDateTime,
  type PdfDownloadItem,
  type UserProfile,
  type WorksheetHistoryItem,
} from '../lib/localProfileStore';
import { PAYMENT_STATUS_META, type ManualPaymentRecord } from '../lib/paymentStore';
import { formatPeriodLabel, type PdfQuotaState } from '../lib/quotaService';
import { AuthPanel } from './AuthPanel';
import { EmailVerificationCard, type RegistrationNotice } from './EmailVerificationCard';

interface ProfilePageProps {
  profile: UserProfile;
  firebaseUser: User | null;
  isEmailVerified: boolean;
  cloudProfile: CloudUserProfile | null;
  cloudSyncError: string | null;
  registrationNotice: RegistrationNotice | null;
  onRegistrationUpdate: (notice: RegistrationNotice | null) => void;
  worksheetHistory: WorksheetHistoryItem[];
  pdfDownloads: PdfDownloadItem[];
  payments: ManualPaymentRecord[];
  onSaveProfile: (next: UserProfile) => Promise<boolean> | boolean;
  onLogout: () => Promise<void>;
  onResendVerification: () => Promise<'sent' | 'already-verified'>;
  onBackHome: () => void;
  onOpenHistoryWorksheet: (item: WorksheetHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  onRedownloadPdf: (item: PdfDownloadItem) => void;
  onDeletePdfItem: (id: string) => void;
  onClearPdfs: () => void;
  onOpenPricing: () => void;
  isExporting: boolean;
  pdfQuota: PdfQuotaState;
  exportErrorMessage: string | null;
  exportSuccessMessage: string | null;
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung pengolahan foto.'));
          return;
        }
        const ratio = Math.max(size / img.naturalWidth, size / img.naturalHeight);
        const w = img.naturalWidth * ratio;
        const h = img.naturalHeight * ratio;
        const x = (size - w) / 2;
        const y = (size - h) / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, x, y, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('File gambar tidak dapat dibaca.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file foto.'));
    reader.readAsDataURL(file);
  });
}

export function ProfilePage({
  profile,
  firebaseUser,
  isEmailVerified,
  cloudProfile,
  cloudSyncError,
  registrationNotice,
  onRegistrationUpdate,
  worksheetHistory,
  pdfDownloads,
  payments,
  onSaveProfile,
  onLogout,
  onResendVerification,
  onBackHome,
  onOpenHistoryWorksheet,
  onDeleteHistoryItem,
  onClearHistory,
  onRedownloadPdf,
  onDeletePdfItem,
  onClearPdfs,
  onOpenPricing,
  isExporting,
  pdfQuota,
  exportErrorMessage,
  exportSuccessMessage,
}: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftAvatarId, setDraftAvatarId] = useState(profile.avatarId);
  const [draftCustomAvatar, setDraftCustomAvatar] = useState<string | null>(
    profile.customAvatarDataUrl
  );
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<'history' | 'pdfs' | 'payments'>('history');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraftName(profile.name);
      setDraftEmail(profile.email);
      setDraftAvatarId(profile.avatarId);
      setDraftCustomAvatar(profile.customAvatarDataUrl);
    }
  }, [profile, isEditing]);

  const handleStartEdit = () => {
    setDraftName(profile.name);
    setDraftEmail(profile.email);
    setDraftAvatarId(profile.avatarId);
    setDraftCustomAvatar(profile.customAvatarDataUrl);
    setFeedback(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setFeedback(null);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', text: 'Silakan pilih file gambar (JPG, PNG, atau WebP).' });
      return;
    }
    try {
      const resized = await resizeImageToDataUrl(file);
      setDraftCustomAvatar(resized);
      setFeedback(null);
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memproses foto profil.',
      });
    }
  };

  const handleSave = async () => {
    const cleanName = draftName.trim();
    const cleanEmail = firebaseUser?.email ?? draftEmail.trim();

    if (!cleanName) {
      setFeedback({ type: 'error', text: 'Nama pengguna tidak boleh kosong.' });
      return;
    }
    if (!firebaseUser && cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFeedback({
        type: 'error',
        text: 'Format email belum sesuai (contoh: nama@email.com).',
      });
      return;
    }

    if (firebaseUser && !isEmailVerified) {
      setFeedback({
        type: 'error',
        text: 'Selesaikan verifikasi email Anda terlebih dahulu sebelum menyimpan perubahan profil ke Cloud Firestore.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const ok = await onSaveProfile({
        name: cleanName,
        email: cleanEmail,
        avatarId: draftAvatarId,
        customAvatarDataUrl: draftCustomAvatar,
      });

      if (!ok) {
        setFeedback({
          type: 'error',
          text: 'Gagal menyimpan profil. Periksa koneksi internet atau aturan Firestore Anda.',
        });
        return;
      }

      setIsEditing(false);
      setFeedback({
        type: 'success',
        text: firebaseUser
          ? 'Profil berhasil disimpan ke akun Cloud Firestore Anda.'
          : 'Profil lokal berhasil disimpan di perangkat ini.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const activeEmail = firebaseUser ? auth.currentUser?.email || firebaseUser.email || profile.email : profile.email;

  const activePlanLabel = (() => {
    if (!cloudProfile) return 'GRATIS';
    if (cloudProfile.subscriptionStatus === 'aktif' && cloudProfile.subscriptionPlan !== 'gratis') {
      return `${cloudProfile.subscriptionPlan.toUpperCase()} — Aktif`;
    }
    return 'GRATIS';
  })();

  const activeAvatarUrl = getAvatarUrl(profile.avatarId, profile.customAvatarDataUrl);
  const draftAvatarUrl = getAvatarUrl(draftAvatarId, draftCustomAvatar);

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm font-bold text-[#2b213a] transition hover:bg-[#f5f3ff] active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Halaman Utama</span>
        </button>
      </div>

      {/* Auth Panel for Guest Users */}
      {!firebaseUser && (
        <AuthPanel
          title="Masuk atau Daftar Akun Pelanggan"
          subtitle="Masuk dengan Email & Password Firebase untuk menyinkronkan profil, pesanan pembayaran manual SeaBank, dan status langganan Anda di Cloud Firestore."
          onRegistrationUpdate={onRegistrationUpdate}
        />
      )}

      {cloudSyncError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-yellow-300 bg-[#fefce8] px-4 py-3 text-xs leading-relaxed text-[#2b213a] sm:text-sm"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#a16207]" aria-hidden="true" />
          <span>{cloudSyncError}</span>
        </div>
      )}

      {/* Email Verification Notice (persists right after signup & whenever emailVerified is false) */}
      {firebaseUser && (
        <EmailVerificationCard
          fallbackEmail={activeEmail}
          emailVerified={isEmailVerified}
          registrationNotice={registrationNotice}
          onResendVerification={onResendVerification}
          onDismissNotice={() => onRegistrationUpdate(null)}
        />
      )}

      {/* Profile Header Card */}
      <section className="overflow-hidden rounded-3xl border border-purple-200/80 bg-white shadow-sm">
        <div className="h-24 bg-gradient-to-r from-[#f5f3ff] via-[#fdf2f8] to-[#fefce8] sm:h-28" />

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <img
                src={isEditing ? draftAvatarUrl : activeAvatarUrl}
                alt={`Foto profil ${profile.name}`}
                className="h-24 w-24 shrink-0 rounded-full border-4 border-white bg-[#f5f3ff] object-cover shadow-md sm:h-28 sm:w-28"
              />
              {!isEditing && (
                <div className="min-w-0 pb-1">
                  <h1 className="font-display truncate text-2xl font-bold text-[#2b213a] sm:text-3xl">
                    {profile.name}
                  </h1>
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm font-medium text-[#5f5074]">
                    <Mail className="h-4 w-4 shrink-0 text-[#be185d]" aria-hidden="true" />
                    <span className="truncate">{activeEmail || 'Belum masuk akun'}</span>
                  </p>
                </div>
              )}
            </div>

            {!isEditing && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#6d28d9] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#5b21b6] active:scale-[0.98]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit Profil</span>
                </button>
                {firebaseUser && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Keluar</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Feedback banner */}
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mt-4 rounded-2xl px-4 py-3 text-sm font-semibold ${
                feedback.type === 'error'
                  ? 'border border-rose-200 bg-rose-50 text-rose-800'
                  : 'border border-purple-200 bg-[#f5f3ff] text-[#6d28d9]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Clean Inline Edit Form */}
          {isEditing && (
            <div className="mt-6 space-y-5 rounded-2xl border border-purple-200/80 bg-[#faf7ff] p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#2b213a]">Edit Profil</h2>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  aria-label="Batal edit profil"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5f5074] hover:bg-purple-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profileNameInput"
                    className="mb-1.5 block text-sm font-bold text-[#2b213a]"
                  >
                    Nama Pengguna
                  </label>
                  <input
                    id="profileNameInput"
                    type="text"
                    maxLength={40}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Contoh: Bunda Sinta"
                    className="min-h-[46px] w-full rounded-xl border border-purple-200 bg-white px-4 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profileEmailInput"
                    className="mb-1.5 block text-sm font-bold text-[#2b213a]"
                  >
                    Email Pengguna
                  </label>
                  <input
                    id="profileEmailInput"
                    type="email"
                    maxLength={64}
                    readOnly={Boolean(firebaseUser)}
                    value={firebaseUser?.email ?? draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className={`min-h-[46px] w-full rounded-xl border border-purple-200 px-4 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:outline-none focus:ring-2 focus:ring-[#ddd6fe] ${
                      firebaseUser ? 'cursor-not-allowed bg-purple-50/70 opacity-80' : 'bg-white'
                    }`}
                  />
                </div>
              </div>

              {/* Avatar Picker & Photo Upload */}
              <div>
                <p className="mb-2.5 text-sm font-bold text-[#2b213a]">Pilih Avatar atau Foto Profil</p>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {AVATAR_OPTIONS.map((av) => {
                    const selected = !draftCustomAvatar && draftAvatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          setDraftCustomAvatar(null);
                          setDraftAvatarId(av.id);
                        }}
                        className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-white p-2 transition ${
                          selected
                            ? 'border-[#6d28d9] bg-[#f5f3ff]'
                            : 'border-purple-100 hover:border-pink-300'
                        }`}
                      >
                        <img src={av.svgDataUrl} alt={av.label} className="h-11 w-11 rounded-full" />
                        <span className="max-w-full truncate text-[10px] font-bold text-[#5f5074]">
                          {av.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2 text-xs font-bold text-[#2b213a] transition hover:bg-[#f5f3ff]"
                  >
                    <Upload className="h-4 w-4 text-[#be185d]" aria-hidden="true" />
                    <span>Unggah Foto dari Perangkat</span>
                  </button>
                  {draftCustomAvatar && (
                    <button
                      type="button"
                      onClick={() => setDraftCustomAvatar(null)}
                      className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
                    >
                      Hapus Foto
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSave}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#6d28d9] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#5b21b6] active:scale-[0.98] disabled:opacity-60"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-purple-200 bg-white px-6 py-2.5 text-sm font-bold text-[#2b213a] transition hover:bg-[#f5f3ff]"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          {/* Summary Numbers Row (clean unboxed metrics) */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-purple-100 pt-5 sm:grid-cols-4">
            <div>
              <p className="text-xs font-semibold text-[#5f5074]">Status Paket</p>
              <p className="font-display mt-0.5 flex items-center gap-1.5 text-lg font-bold text-[#a16207]">
                <Crown className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{activePlanLabel}</span>
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#5f5074]">
                Sisa Kuota PDF
              </p>
              <p
                className={`font-display mt-0.5 text-lg font-bold tabular-nums ${
                  pdfQuota.unlimited
                    ? 'text-[#6d28d9]'
                    : firebaseUser && isEmailVerified && pdfQuota.remaining === 0
                      ? 'text-rose-700'
                      : 'text-[#2b213a]'
                }`}
              >
                {pdfQuota.unlimited
                  ? 'Tanpa batas'
                  : !firebaseUser
                    ? 'Perlu masuk'
                    : !isEmailVerified
                      ? 'Verifikasi'
                      : pdfQuota.loaded
                        ? `${pdfQuota.remaining} / ${pdfQuota.limit}`
                        : `Maks ${pdfQuota.limit}`}
              </p>
              {firebaseUser && isEmailVerified && !pdfQuota.unlimited && (
                <p className="mt-0.5 text-[11px] text-[#8b7aa3]">
                  {formatPeriodLabel(pdfQuota.periodKey)} · reset otomatis
                </p>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#5f5074]">Riwayat Worksheet</p>
              <p className="font-display mt-0.5 text-2xl font-bold text-[#6d28d9] tabular-nums">
                {worksheetHistory.length}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#5f5074]">PDF Diunduh</p>
              <p className="font-display mt-0.5 text-2xl font-bold text-[#be185d] tabular-nums">
                {pdfDownloads.length}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#5f5074]">
            {firebaseUser
              ? 'Profil akun, pesanan pembayaran manual SeaBank, dan status paket disinkronkan melalui Cloud Firestore. Riwayat worksheet dan PDF tetap tersimpan ringan di browser perangkat ini.'
              : 'Saat belum login, profil dan riwayat disimpan sementara di browser perangkat ini. Masuk atau daftar akun di atas untuk terhubung ke Cloud Firestore.'}
          </p>
        </div>
      </section>

      {/* History & PDF Downloads Tabs */}
      <section className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex flex-wrap rounded-xl bg-[#f5f3ff] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'history'
                  ? 'bg-white text-[#2b213a] shadow-xs'
                  : 'text-[#5f5074] hover:text-[#2b213a]'
              }`}
            >
              <History className="h-4 w-4 text-[#6d28d9]" aria-hidden="true" />
              <span className="tabular-nums">Riwayat ({worksheetHistory.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pdfs')}
              className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'pdfs'
                  ? 'bg-white text-[#2b213a] shadow-xs'
                  : 'text-[#5f5074] hover:text-[#2b213a]'
              }`}
            >
              <FileText className="h-4 w-4 text-[#be185d]" aria-hidden="true" />
              <span className="tabular-nums">PDF ({pdfDownloads.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('payments')}
              className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'payments'
                  ? 'bg-white text-[#2b213a] shadow-xs'
                  : 'text-[#5f5074] hover:text-[#2b213a]'
              }`}
            >
              <CreditCard className="h-4 w-4 text-[#a16207]" aria-hidden="true" />
              <span className="tabular-nums">Pembayaran ({payments.length})</span>
            </button>
          </div>

          {activeTab === 'history' && worksheetHistory.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
            >
              Bersihkan Riwayat
            </button>
          )}
          {activeTab === 'pdfs' && pdfDownloads.length > 0 && (
            <button
              type="button"
              onClick={onClearPdfs}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
            >
              Bersihkan Daftar PDF
            </button>
          )}
        </div>

        {/* Tab 1: Worksheet History */}
        {activeTab === 'history' && (
          <div className="mt-5">
            {worksheetHistory.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-purple-200 bg-[#faf7ff] p-8 text-center">
                <p className="font-display text-base font-bold text-[#2b213a]">
                  Belum ada riwayat worksheet
                </p>
                <p className="mt-1 text-sm text-[#5f5074]">
                  Setiap worksheet yang Anda buat akan otomatis tercatat di sini.
                </p>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#6d28d9] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#5b21b6]"
                >
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                  <span>Buat Worksheet Pertama</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-purple-100">
                {worksheetHistory.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-display truncate text-base font-bold text-[#2b213a]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#5f5074]">
                        {item.config.category} · Tema {item.config.theme} · Usia{' '}
                        {item.config.ageGroup} tahun · {item.totalPages} hal
                        {item.usedAI ? ' · AI' : ''}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8b7aa3] tabular-nums">
                        {formatIndonesianDateTime(item.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenHistoryWorksheet(item)}
                        className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-purple-200 bg-[#f5f3ff] px-4 text-xs font-bold text-[#6d28d9] transition hover:bg-[#ddd6fe]"
                      >
                        Buka Lagi
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteHistoryItem(item.id)}
                        aria-label={`Hapus riwayat ${item.title}`}
                        className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[#8b7aa3] transition hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab 2: Downloaded PDFs */}
        {activeTab === 'pdfs' && (
          <div className="mt-5 space-y-3">
            <p className="text-xs text-[#5f5074]">
              Setiap unduh ulang PDF tetap memotong 1 kuota bulanan (akun admin bebas kuota).
            </p>
            {exportSuccessMessage && !isExporting && (
              <p className="rounded-xl bg-[#f5f3ff] px-3.5 py-2.5 text-xs font-semibold text-[#6d28d9]">
                {exportSuccessMessage}
              </p>
            )}
            {exportErrorMessage && !isExporting && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
              >
                <span>{exportErrorMessage}</span>
                {pdfQuota.remaining === 0 && !pdfQuota.unlimited && (
                  <button
                    type="button"
                    onClick={onOpenPricing}
                    className="font-bold text-[#be185d] underline"
                  >
                    Upgrade Paket
                  </button>
                )}
              </div>
            )}
            {pdfDownloads.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-pink-200 bg-[#fdf2f8]/60 p-8 text-center">
                <p className="font-display text-base font-bold text-[#2b213a]">
                  Belum ada file PDF yang diunduh
                </p>
                <p className="mt-1 text-sm text-[#5f5074]">
                  Klik tombol Download PDF pada generator agar daftar unduhan tersimpan di sini.
                </p>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#be185d] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#9d174d]"
                >
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                  <span>Buka Generator Worksheet</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-purple-100">
                {pdfDownloads.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#2b213a]">{item.filename}</p>
                      <p className="mt-0.5 text-xs font-medium text-[#5f5074]">
                        {item.config.category} · Tema {item.config.theme} · Usia{' '}
                        {item.config.ageGroup} tahun · {item.totalPages} halaman A4
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8b7aa3] tabular-nums">
                        Diunduh {formatIndonesianDateTime(item.downloadedAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRedownloadPdf(item)}
                        disabled={isExporting}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#be185d] px-4 text-xs font-bold text-white transition hover:bg-[#9d174d] disabled:opacity-55"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isExporting ? 'Memproses...' : 'Unduh Ulang'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePdfItem(item.id)}
                        aria-label={`Hapus catatan PDF ${item.filename}`}
                        className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[#8b7aa3] transition hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {/* Tab 3: Manual SeaBank Payments */}
        {activeTab === 'payments' && (
          <div className="mt-5">
            {payments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-yellow-300 bg-[#fefce8]/70 p-8 text-center">
                <p className="font-display text-base font-bold text-[#2b213a]">
                  Belum ada pengiriman bukti pembayaran
                </p>
                <p className="mt-1 text-sm text-[#5f5074]">
                  Pilih paket PRO atau Premium lalu unggah bukti transfer SeaBank untuk melihat
                  status pemeriksaan di sini.
                </p>
                <button
                  type="button"
                  onClick={onOpenPricing}
                  className="mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#a16207] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#854d0e]"
                >
                  <span>Lihat Paket Berlangganan</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-purple-100">
                {payments.map((item) => {
                  const meta = PAYMENT_STATUS_META[item.status];
                  return (
                    <li
                      key={item.id}
                      className="flex flex-col gap-2 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-base font-bold text-[#2b213a]">
                          Paket {item.planName} · {item.amountDisplay}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-[#5f5074] tabular-nums">
                          {item.orderId} · {item.customerName} · {item.bankName}
                          {item.isSample ? ' · Data contoh' : ''}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8b7aa3] tabular-nums">
                          Diperbarui {formatIndonesianDateTime(item.updatedAt)}
                        </p>
                        {item.adminNote && (
                          <p className="mt-1 text-xs font-semibold text-[#2b213a]">
                            Catatan admin: {item.adminNote}
                          </p>
                        )}
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center self-start rounded-lg px-2.5 py-1 text-xs font-bold sm:self-center ${meta.className}`}
                      >
                        {meta.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
