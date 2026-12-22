import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ImagePlus,
  LayoutGrid,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Wand2,
  XCircle,
} from 'lucide-react';
import type { PricingPlan } from '../data/pricingPlans';
import { auth } from '../lib/firebase';
import { formatIndonesianDateTime } from '../lib/localProfileStore';
import {
  PAYMENT_STATUS_META,
  SEABANK_PAYMENT_INFO,
  generateOrderId,
  processProofImageFile,
  type ManualPaymentRecord,
} from '../lib/paymentStore';
import { AuthPanel } from './AuthPanel';
import { BrandLogo } from './BrandLogo';
import { EmailVerificationCard, type RegistrationNotice } from './EmailVerificationCard';

interface PlanConfirmationPageProps {
  plan: PricingPlan;
  firebaseUser: User | null;
  isEmailVerified: boolean;
  defaultCustomerName: string;
  registrationNotice: RegistrationNotice | null;
  onRegistrationUpdate: (notice: RegistrationNotice | null) => void;
  onResendVerification: () => Promise<'sent' | 'already-verified'>;
  payments: ManualPaymentRecord[];
  onSubmitPayment: (input: {
    orderId: string;
    customerName: string;
    planId: 'pro' | 'premium';
    planName: string;
    amountDisplay: string;
    proofImageDataUrl: string;
    proofFileName: string;
  }) => Promise<{ ok: boolean; error?: string; record?: ManualPaymentRecord }>;
  onChangePlan: () => void;
  onBackHome: () => void;
  onGoCatalog: () => void;
}

export function PlanConfirmationPage({
  plan,
  firebaseUser,
  isEmailVerified,
  defaultCustomerName,
  registrationNotice,
  onRegistrationUpdate,
  onResendVerification,
  payments,
  onSubmitPayment,
  onChangePlan,
  onBackHome,
  onGoCatalog,
}: PlanConfirmationPageProps) {
  const [customerName, setCustomerName] = useState(defaultCustomerName);
  const [orderId, setOrderId] = useState(() => generateOrderId());
  const [proofDataUrl, setProofDataUrl] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string>('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [useSeaBank, setUseSeaBank] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (defaultCustomerName && !customerName.trim()) {
      setCustomerName(defaultCustomerName);
    }
  }, [defaultCustomerName, customerName]);

  const planPayments = plan.isPaid
    ? payments.filter((p) => p.planId === plan.id && !p.isSample)
    : [];
  const latestPayment = planPayments[0] ?? null;

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(SEABANK_PAYMENT_INFO.accountNumberRaw);
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2500);
    } catch {
      setCopiedAccount(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFormError(null);
    setSubmitSuccess(null);
    setIsProcessingImage(true);
    try {
      const processed = await processProofImageFile(file);
      setProofDataUrl(processed.dataUrl);
      setProofFileName(processed.fileName);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal memproses gambar bukti transfer.'
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!plan.isPaid || (plan.id !== 'pro' && plan.id !== 'premium')) return;
    if (!firebaseUser) {
      setFormError('Silakan masuk atau daftar akun terlebih dahulu sebelum mengirim bukti transfer.');
      return;
    }
    if (!isEmailVerified) {
      setFormError('Selesaikan verifikasi email Anda terlebih dahulu sebelum mengirim bukti pembayaran.');
      return;
    }

    const cleanName = customerName.trim();
    const cleanOrderId = orderId.trim();

    setFormError(null);
    setSubmitSuccess(null);

    if (!cleanName) {
      setFormError('Nama pelanggan wajib diisi.');
      return;
    }
    if (!cleanOrderId) {
      setFormError('ID pesanan wajib diisi.');
      return;
    }
    if (!proofDataUrl) {
      setFormError('Silakan unggah gambar bukti transfer SeaBank terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmitPayment({
        orderId: cleanOrderId,
        customerName: cleanName,
        planId: plan.id,
        planName: plan.name,
        amountDisplay: plan.priceDisplay,
        proofImageDataUrl: proofDataUrl,
        proofFileName,
      });

      if (!result.ok) {
        setFormError(result.error || 'Gagal menyimpan bukti pembayaran.');
        return;
      }

      setProofDataUrl(null);
      setProofFileName('');
      setOrderId(generateOrderId());
      setSubmitSuccess(
        `Bukti pembayaran untuk ID pesanan ${cleanOrderId} berhasil dikirim dengan status "Menunggu pemeriksaan". Paket belum aktif sebelum admin menyetujui pembayaran.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Top Back Navigation */}
      <div>
        <button
          type="button"
          onClick={onChangePlan}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm font-semibold text-[#5f5074] transition hover:bg-[#f5f3ff] hover:text-[#6d28d9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Kembali ke Paket Berlangganan</span>
        </button>
      </div>

      {/* Confirmation Summary Card */}
      <section className="overflow-hidden rounded-3xl border-2 border-purple-200/90 bg-white shadow-xs">
        <div className={`border-b border-purple-200/70 p-5 sm:p-8 ${plan.surfaceClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={32} />
              <span className="text-xs font-bold tracking-wide text-[#5f5074]">
                Konfirmasi Pilihan Paket
              </span>
            </div>
            <span className="text-xs font-semibold text-[#5f5074]">
              {plan.isPopular ? 'Paket Paling Populer' : plan.audience}
            </span>
          </div>

          <h1 className="font-display mt-4 text-2xl font-bold text-[#2b213a] sm:text-3xl">
            Anda Memilih Paket {plan.name}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5f5074]">{plan.tagline}</p>

          <div className="mt-5 flex flex-wrap items-baseline gap-2">
            <span className="font-display text-3xl font-bold tabular-nums text-[#2b213a] sm:text-4xl">
              {plan.priceDisplay}
            </span>
            <span className="text-sm font-medium text-[#5f5074]">{plan.periodLabel}</span>
            <span aria-hidden="true" className="text-[#5f5074]">
              ·
            </span>
            <span className={`text-sm font-semibold ${plan.accentTextClass}`}>
              {plan.monthlyQuotaLabel}
            </span>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-8">
          {/* Status Notice */}
          {plan.isPaid ? (
            latestPayment ? (
              <div
                role="status"
                className={`flex items-start gap-3 rounded-2xl p-4 sm:p-5 ${
                  PAYMENT_STATUS_META[latestPayment.status].className
                }`}
              >
                {latestPayment.status === 'diterima' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                ) : latestPayment.status === 'ditolak' ? (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-[#2b213a]">
                    Status Pembayaran Terakhir ({latestPayment.orderId}):{' '}
                    {PAYMENT_STATUS_META[latestPayment.status].label}
                  </p>
                  <p className="leading-relaxed text-[#5f5074]">
                    {PAYMENT_STATUS_META[latestPayment.status].description}
                  </p>
                  {latestPayment.adminNote && (
                    <p className="pt-1 text-xs font-semibold text-[#2b213a]">
                      Catatan admin: {latestPayment.adminNote}
                    </p>
                  )}
                  <p className="pt-1 text-[11px] font-medium text-[#5f5074] tabular-nums">
                    Diperbarui {formatIndonesianDateTime(latestPayment.updatedAt)}
                  </p>
                </div>
              </div>
            ) : (
              <div
                role="status"
                className="flex items-start gap-3 rounded-2xl border border-yellow-300 bg-[#fefce8] p-4 sm:p-5"
              >
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#a16207]" aria-hidden="true" />
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-[#2b213a]">
                    Status: Menunggu Pembayaran Manual &amp; Verifikasi Admin
                  </p>
                  <p className="leading-relaxed text-[#5f5074]">
                    Paket {plan.name} tidak aktif otomatis saat gambar bukti transfer diunggah.
                    Pengaktifan hanya dilakukan setelah admin memeriksa dan mengubah status menjadi{' '}
                    <span className="font-semibold text-[#2b213a]">Diterima</span>.
                  </p>
                </div>
              </div>
            )
          ) : (
            <div
              role="status"
              className="flex items-start gap-3 rounded-2xl border border-pink-200 bg-[#fdf2f8] p-4 sm:p-5"
            >
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#be185d]" aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-[#2b213a]">
                  Status: Pilihan Paket GRATIS Tercatat di Layar Ini
                </p>
                <p className="leading-relaxed text-[#5f5074]">
                  Paket GRATIS tidak memerlukan pembayaran atau pendaftaran akun. Saat ini halaman
                  ini hanya berupa tampilan navigasi pilihan paket, dan Anda dapat langsung kembali
                  menggunakan generator worksheet yang tersedia.
                </p>
              </div>
            </div>
          )}

          {/* SeaBank Manual Payment Section (PRO & PREMIUM only) */}
          {plan.isPaid && (
            <section
              aria-label="Pembayaran Manual SeaBank"
              className="space-y-5 border-t border-purple-100 pt-6"
            >
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-[#2b213a]">
                  Metode Pembayaran Manual
                </h2>
                <p className="text-sm text-[#5f5074]">
                  Pilih metode transfer manual untuk mengirimkan bukti pembayaran paket {plan.name}.
                </p>

                {/* Method selector button */}
                <button
                  type="button"
                  onClick={() => setUseSeaBank(true)}
                  aria-pressed={useSeaBank}
                  className={`mt-2 flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition ${
                    useSeaBank
                      ? 'border-[#6d28d9] bg-[#f5f3ff]'
                      : 'border-purple-200 bg-white hover:bg-[#faf7ff]'
                  }`}
                >
                  <div>
                    <p className="font-display text-base font-bold text-[#2b213a]">
                      Transfer Bank — SeaBank
                    </p>
                    <p className="text-xs font-medium text-[#5f5074]">
                      Verifikasi manual oleh admin (bukan verifikasi otomatis)
                    </p>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                      useSeaBank
                        ? 'border-[#6d28d9] bg-[#6d28d9] text-white'
                        : 'border-purple-300 bg-white'
                    }`}
                  >
                    {useSeaBank && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                </button>
              </div>

              {useSeaBank && (
                <>
                  {/* Bank Account Details */}
                  <div className="rounded-2xl border border-purple-200 bg-[#faf7ff] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[#2b213a]">
                        Informasi Rekening SeaBank
                      </h3>
                      <span className="text-xs font-semibold text-[#a16207]">Data Contoh</span>
                    </div>

                    <dl className="mt-3 divide-y divide-purple-200/70 text-sm">
                      <div className="flex items-center justify-between gap-4 py-2.5">
                        <dt className="text-[#5f5074]">Nama bank</dt>
                        <dd className="font-bold text-[#2b213a]">
                          {SEABANK_PAYMENT_INFO.bankName}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-2.5">
                        <dt className="text-[#5f5074]">Nama pemilik rekening</dt>
                        <dd className="text-right font-bold text-[#2b213a]">
                          {SEABANK_PAYMENT_INFO.accountHolder}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <dt className="text-[#5f5074]">Nomor rekening</dt>
                        <dd className="flex items-center gap-2.5">
                          <span className="font-display text-lg font-bold tracking-wider text-[#6d28d9] tabular-nums">
                            {SEABANK_PAYMENT_INFO.accountNumberDisplay}
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3 text-xs font-bold text-[#6d28d9] transition hover:bg-[#ddd6fe]"
                          >
                            {copiedAccount ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-2.5">
                        <dt className="text-[#5f5074]">Nominal transfer</dt>
                        <dd className="font-display text-lg font-bold text-[#be185d] tabular-nums">
                          {plan.priceDisplay}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-3 text-xs leading-relaxed text-[#5f5074]">
                      {SEABANK_PAYMENT_INFO.note}
                    </p>
                  </div>

                  {/* Require login before submitting cloud order */}
                  {!firebaseUser ? (
                    <AuthPanel
                      title="Masuk Akun untuk Mengirim Bukti Transfer"
                      subtitle="Agar pesanan paket dan status verifikasi pembayaran tersimpan aman pada akun Anda di Cloud Firestore, silakan masuk atau daftar terlebih dahulu."
                      onRegistrationUpdate={onRegistrationUpdate}
                    />
                  ) : (
                    /* Upload Proof Form */
                    <div className="space-y-4">
                      <EmailVerificationCard
                        fallbackEmail={auth.currentUser?.email || firebaseUser.email || ''}
                        emailVerified={isEmailVerified}
                        registrationNotice={registrationNotice}
                        onResendVerification={onResendVerification}
                        onDismissNotice={() => onRegistrationUpdate(null)}
                      />

                      <form onSubmit={handleSubmit} className="space-y-4">
                    <h3 className="font-display text-base font-bold text-[#2b213a]">
                      Formulir Konfirmasi Bukti Transfer
                    </h3>

                    {submitSuccess && (
                      <div
                        role="status"
                        className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium leading-relaxed text-emerald-900"
                      >
                        {submitSuccess}
                      </div>
                    )}

                    {formError && (
                      <div
                        role="alert"
                        className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
                      >
                        {formError}
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="paymentCustomerName"
                          className="mb-1.5 block text-xs font-bold text-[#2b213a]"
                        >
                          Nama Pelanggan
                        </label>
                        <input
                          id="paymentCustomerName"
                          type="text"
                          maxLength={60}
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Contoh: Bunda Sinta"
                          className="min-h-[46px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="paymentOrderId"
                          className="mb-1.5 block text-xs font-bold text-[#2b213a]"
                        >
                          ID Pesanan
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="paymentOrderId"
                            type="text"
                            maxLength={40}
                            value={orderId}
                            onChange={(e) => setOrderId(e.target.value)}
                            placeholder="4MS-20261221-0001"
                            className="min-h-[46px] min-w-0 flex-1 rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 font-mono text-sm font-semibold text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
                          />
                          <button
                            type="button"
                            onClick={() => setOrderId(generateOrderId())}
                            aria-label="Buat ID pesanan baru"
                            title="Buat ID pesanan baru"
                            className="inline-flex min-h-[46px] min-w-[46px] shrink-0 items-center justify-center rounded-xl border border-purple-200 bg-white text-[#6d28d9] transition hover:bg-[#f5f3ff]"
                          >
                            <RefreshCw className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Image Upload Drop/Button */}
                    <div>
                      <label
                        htmlFor="paymentProofInput"
                        className="mb-1.5 block text-xs font-bold text-[#2b213a]"
                      >
                        Unggah Bukti Transfer (Gambar JPG, PNG, atau WebP — Maks. 5 MB)
                      </label>
                      <input
                        ref={fileInputRef}
                        id="paymentProofInput"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />

                      {proofDataUrl ? (
                        <div className="flex flex-col gap-3 rounded-2xl border border-purple-200 bg-[#faf7ff] p-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={proofDataUrl}
                              alt="Pratinjau bukti transfer SeaBank"
                              className="h-20 w-20 shrink-0 rounded-xl border border-purple-200 bg-white object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[#2b213a]">
                                {proofFileName || 'bukti-transfer.jpg'}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5f5074]">
                                Gambar siap dikirim untuk diperiksa admin.
                              </p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-purple-200 bg-white px-3.5 text-xs font-bold text-[#6d28d9] hover:bg-[#f5f3ff]"
                            >
                              Ganti Gambar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setProofDataUrl(null);
                                setProofFileName('');
                              }}
                              aria-label="Hapus gambar bukti transfer"
                              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isProcessingImage}
                          className="flex min-h-[112px] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-purple-300 bg-[#faf7ff] px-4 py-5 text-center transition hover:border-[#6d28d9] hover:bg-[#f5f3ff] disabled:opacity-60"
                        >
                          <ImagePlus className="h-6 w-6 text-[#6d28d9]" aria-hidden="true" />
                          <span className="text-sm font-bold text-[#2b213a]">
                            {isProcessingImage
                              ? 'Memproses gambar...'
                              : 'Pilih Gambar Bukti Transfer dari HP / Perangkat'}
                          </span>
                          <span className="text-xs text-[#5f5074]">
                            Format JPG, PNG, atau WebP (maksimal 5 MB)
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Calm security disclaimer */}
                    <p className="text-xs leading-relaxed text-[#5f5074]">
                      <span className="font-bold text-[#2b213a]">Keamanan:</span> Demi keamanan
                      rekening Anda, jangan pernah mengirimkan atau menuliskan PIN, OTP, maupun
                      password bank di aplikasi ini.
                    </p>

                    <button
                      type="submit"
                      disabled={isProcessingImage || isSubmitting}
                      className="inline-flex min-h-[50px] w-full items-center justify-center rounded-xl bg-[#be185d] px-6 py-3 text-sm font-bold tracking-wide text-white shadow-sm transition hover:bg-[#9d174d] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#be185d]"
                    >
                      {isSubmitting ? 'MENGIRIM BUKTI...' : 'KIRIM BUKTI PEMBAYARAN'}
                    </button>
                  </form>
                    </div>
                  )}

                  {/* Submitted Payment History for this plan */}
                  {planPayments.length > 0 && (
                    <div className="border-t border-purple-100 pt-5">
                      <h3 className="text-xs font-bold tracking-wide text-[#5f5074]">
                        Riwayat Pengiriman Bukti ({plan.name})
                      </h3>
                      <ul className="mt-3 divide-y divide-purple-100">
                        {planPayments.map((item) => {
                          const meta = PAYMENT_STATUS_META[item.status];
                          return (
                            <li
                              key={item.id}
                              className="flex flex-col gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-[#2b213a]">
                                  {item.orderId} · {item.customerName}
                                </p>
                                <p className="text-xs text-[#5f5074] tabular-nums">
                                  {item.amountDisplay} · {item.bankName} ·{' '}
                                  {formatIndonesianDateTime(item.createdAt)}
                                </p>
                                {item.adminNote && (
                                  <p className="mt-0.5 text-xs font-semibold text-[#2b213a]">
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
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {/* Selected Plan Benefits */}
          <div className="border-t border-purple-100 pt-5">
            <h2 className="font-display text-lg font-bold text-[#2b213a]">
              Ringkasan Manfaat Paket {plan.name}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5f5074]">
              {plan.benefitExplanation}
            </p>
            <ul className="mt-4 space-y-2.5">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm text-[#2b213a]">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${plan.checkBgClass}`}
                  >
                    <Check className={`h-3.5 w-3.5 ${plan.checkIconClass}`} aria-hidden="true" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Transparent Details Summary */}
          <div className="border-t border-purple-100 pt-5">
            <h3 className="text-xs font-bold tracking-wide text-[#5f5074]">
              Rincian Ringkas Pilihan
            </h3>
            <dl className="mt-3 divide-y divide-purple-100 text-sm">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#5f5074]">Nama paket</dt>
                <dd className="font-bold text-[#2b213a]">{plan.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#5f5074]">Harga referensi</dt>
                <dd className="font-bold tabular-nums text-[#2b213a]">
                  {plan.priceDisplay} / bulan
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#5f5074]">Status pembayaran</dt>
                <dd className="font-semibold text-[#5f5074]">
                  {plan.isPaid
                    ? latestPayment
                      ? PAYMENT_STATUS_META[latestPayment.status].label
                      : 'Belum dikirim'
                    : 'Tidak diperlukan (Rp0)'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#5f5074]">Aktivasi paket</dt>
                <dd className="font-semibold text-[#5f5074]">
                  {plan.isPaid
                    ? latestPayment?.status === 'diterima'
                      ? 'Disetujui admin (pencatatan lokal)'
                      : 'Menunggu persetujuan manual admin'
                    : 'Tidak berlaku'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Navigation Actions */}
          <div className="flex flex-col gap-3 border-t border-purple-100 pt-5 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#6d28d9] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#5b21b6] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
            >
              <Wand2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kembali ke Generator</span>
            </button>
            <button
              type="button"
              onClick={onChangePlan}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-purple-200 bg-[#f5f3ff] px-5 py-3 text-sm font-bold text-[#6d28d9] transition hover:bg-purple-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
            >
              <span>Ubah Pilihan Paket</span>
            </button>
            <button
              type="button"
              onClick={onGoCatalog}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-pink-200 bg-[#fdf2f8] px-5 py-3 text-sm font-semibold text-[#be185d] transition hover:bg-pink-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#be185d] sm:w-auto"
            >
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Lihat Katalog</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
