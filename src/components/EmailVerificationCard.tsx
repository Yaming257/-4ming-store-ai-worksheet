import { useState } from 'react';
import { CheckCircle2, Mail, RefreshCw, ShieldAlert } from 'lucide-react';
import { auth } from '../lib/firebase';
import { extractFirebaseErrorCode, mapFirebaseAuthError } from '../lib/firebaseService';

export interface RegistrationNotice {
  email: string;
  verificationStatus: 'sending' | 'sent' | 'failed';
  errorCode?: string;
  errorMessage?: string;
}

interface EmailVerificationCardProps {
  fallbackEmail: string;
  emailVerified: boolean;
  registrationNotice?: RegistrationNotice | null;
  onResendVerification: () => Promise<'sent' | 'already-verified'>;
  onDismissNotice?: () => void;
}

export function EmailVerificationCard({
  fallbackEmail,
  emailVerified,
  registrationNotice,
  onResendVerification,
  onDismissNotice,
}: EmailVerificationCardProps) {
  const [isSending, setIsSending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
    code?: string;
  } | null>(null);

  const activeEmail = auth.currentUser?.email || registrationNotice?.email || fallbackEmail || '-';

  const handleResendClick = async () => {
    setIsSending(true);
    setResendFeedback(null);
    try {
      const outcome = await onResendVerification();
      if (outcome === 'already-verified') {
        setResendFeedback({
          type: 'success',
          text: 'Status emailVerified sudah bernilai terverifikasi di Firebase. Tidak perlu mengirim ulang email verifikasi.',
        });
      } else {
        setResendFeedback({
          type: 'success',
          text: 'Permintaan pengiriman ulang verifikasi berhasil dikirim ke server Firebase. Email belum tentu langsung masuk—silakan periksa kotak masuk atau folder spam Anda beberapa saat lagi.',
        });
      }
    } catch (err: unknown) {
      const code = extractFirebaseErrorCode(err) || 'unknown-error';
      setResendFeedback({
        type: 'error',
        text: mapFirebaseAuthError(err),
        code,
      });
    } finally {
      setIsSending(false);
    }
  };

  if (emailVerified && !registrationNotice && !resendFeedback) {
    return null;
  }

  const showInitialSending = !resendFeedback && registrationNotice?.verificationStatus === 'sending';
  const showInitialSent = !resendFeedback && registrationNotice?.verificationStatus === 'sent';
  const showInitialFailed = !resendFeedback && registrationNotice?.verificationStatus === 'failed';

  return (
    <div
      role={showInitialFailed || resendFeedback?.type === 'error' ? 'alert' : 'status'}
      className={`space-y-3 rounded-2xl border p-4 ${
        showInitialFailed || resendFeedback?.type === 'error'
          ? 'border-rose-300 bg-rose-50/80'
          : emailVerified
            ? 'border-emerald-200 bg-emerald-50/80'
            : 'border-yellow-300 bg-[#fefce8]'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5 text-xs leading-relaxed text-[#2b213a] sm:text-sm">
          <div className="flex items-center gap-2 font-bold">
            {emailVerified ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : showInitialFailed || resendFeedback?.type === 'error' ? (
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
            ) : (
              <Mail className="h-4 w-4 shrink-0 text-[#a16207]" aria-hidden="true" />
            )}
            <span>
              {emailVerified
                ? 'Email akun sudah terverifikasi'
                : registrationNotice
                  ? 'Pendaftaran berhasil — Status verifikasi email'
                  : 'Email belum terverifikasi'}
            </span>
          </div>

          <p className="text-xs text-[#2b213a]">
            Email akun aktif:{' '}
            <span className="break-all font-mono font-bold text-[#6d28d9]">{activeEmail}</span>
          </p>

          {showInitialSending && (
            <p className="text-xs font-medium text-[#5f5074]">
              Sedang mengirim permintaan email verifikasi ke server Firebase...
            </p>
          )}

          {showInitialSent && (
            <p className="text-xs font-medium text-emerald-900">
              Permintaan pengiriman email verifikasi berhasil dikirim ke server Firebase. Ini belum
              memastikan email sudah diterima—silakan periksa kotak masuk, tab Promosi, atau folder
              spam pada email Anda.
            </p>
          )}

          {showInitialFailed && (
            <div className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-rose-900">
              <p className="font-semibold">
                Permintaan email verifikasi awal gagal dikirim: {registrationNotice?.errorMessage}
              </p>
              <p className="mt-1 font-mono text-[11px] font-bold">
                Kode error Firebase: {registrationNotice?.errorCode || 'unknown-error'}
              </p>
            </div>
          )}

          {!registrationNotice && !emailVerified && !resendFeedback && (
            <p className="text-xs text-[#5f5074]">
              Selesaikan verifikasi email agar akun Anda terlindungi. Sistem akan memeriksa status
              verifikasi terbaru sebelum mengirim ulang tautan.
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!emailVerified && (
            <button
              type="button"
              disabled={isSending || showInitialSending}
              onClick={handleResendClick}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-yellow-400 bg-white px-3.5 text-xs font-bold text-[#a16207] transition hover:bg-yellow-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSending ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isSending ? 'Memeriksa & mengirim...' : 'Kirim Ulang Verifikasi'}</span>
            </button>
          )}
          {onDismissNotice && emailVerified && (
            <button
              type="button"
              onClick={onDismissNotice}
              className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-emerald-300 bg-white px-3 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
            >
              Tutup
            </button>
          )}
        </div>
      </div>

      {resendFeedback && (
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
            resendFeedback.type === 'error'
              ? 'border border-rose-200 bg-white text-rose-900'
              : 'border border-emerald-200 bg-white text-emerald-900'
          }`}
        >
          <p className="font-semibold">{resendFeedback.text}</p>
          {resendFeedback.code && (
            <p className="mt-1 font-mono text-[11px] font-bold">
              Kode error Firebase: {resendFeedback.code}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
