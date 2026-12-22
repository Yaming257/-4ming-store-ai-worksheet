import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, LogIn, Mail, UserPlus } from 'lucide-react';
import { auth } from '../lib/firebase';
import {
  extractFirebaseErrorCode,
  mapFirebaseAuthError,
  sendPasswordReset,
  signInCustomer,
  signUpCustomer,
} from '../lib/firebaseService';
import type { RegistrationNotice } from './EmailVerificationCard';

interface AuthPanelProps {
  title?: string;
  subtitle?: string;
  initialMode?: 'login' | 'register';
  allowRegister?: boolean;
  onSuccess?: () => void;
  onRegistrationUpdate?: (notice: RegistrationNotice | null) => void;
}

export function AuthPanel({
  title = 'Masuk Akun 4MING STORE',
  subtitle = 'Gunakan email dan kata sandi untuk menyimpan profil, pesanan, dan status langganan Anda di Cloud Firestore.',
  initialMode = 'login',
  allowRegister = true,
  onSuccess,
  onRegistrationUpdate,
}: AuthPanelProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const switchMode = (next: 'login' | 'register' | 'reset') => {
    setMode(next);
    setErrorMsg(null);
    setErrorCode(null);
    setInfoMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setErrorCode(null);
    setInfoMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Silakan masukkan alamat email yang valid.');
      return;
    }

    if (mode === 'reset') {
      setIsLoading(true);
      try {
        await sendPasswordReset(cleanEmail);
        setInfoMsg(
          'Permintaan tautan atur ulang kata sandi telah dikirim ke server Firebase. Silakan periksa kotak masuk atau folder spam email Anda.'
        );
      } catch (err) {
        setErrorMsg(mapFirebaseAuthError(err));
        setErrorCode(extractFirebaseErrorCode(err) || null);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setErrorMsg('Nama lengkap wajib diisi.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi kata sandi belum sama.');
        return;
      }
    }

    setIsLoading(true);
    try {
      if (mode === 'register') {
        const result = await signUpCustomer(cleanEmail, password, name, {
          onAccountCreated: (activeEmail) => {
            onRegistrationUpdate?.({
              email: activeEmail,
              verificationStatus: 'sending',
            });
          },
          onVerificationResult: (verification, activeEmail) => {
            if (verification.status === 'sent') {
              onRegistrationUpdate?.({
                email: activeEmail,
                verificationStatus: 'sent',
              });
            } else {
              onRegistrationUpdate?.({
                email: activeEmail,
                verificationStatus: 'failed',
                errorCode: verification.code,
                errorMessage: verification.message,
              });
            }
          },
        });
        const liveEmail = auth.currentUser?.email || result.activeEmail;
        if (result.verification.status === 'sent') {
          setInfoMsg(
            `Pendaftaran berhasil untuk ${liveEmail}. Permintaan pengiriman email verifikasi berhasil dikirim ke server Firebase (periksa kotak masuk atau folder spam).`
          );
        } else {
          setErrorMsg(
            `Akun ${liveEmail} berhasil dibuat, namun permintaan email verifikasi gagal dikirim: ${result.verification.message}`
          );
          setErrorCode(result.verification.code);
        }
      } else {
        onRegistrationUpdate?.(null);
        await signInCustomer(cleanEmail, password);
      }
      onSuccess?.();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
      setErrorCode(extractFirebaseErrorCode(err) || null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">{title}</h2>
        <p className="text-sm leading-relaxed text-[#5f5074]">{subtitle}</p>
      </div>

      {allowRegister && mode !== 'reset' && (
        <div className="mt-4 inline-flex w-full rounded-xl bg-[#f5f3ff] p-1 sm:w-auto">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition sm:flex-none ${
              mode === 'login'
                ? 'bg-white text-[#6d28d9] shadow-xs'
                : 'text-[#5f5074] hover:text-[#2b213a]'
            }`}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Masuk</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition sm:flex-none ${
              mode === 'register'
                ? 'bg-white text-[#be185d] shadow-xs'
                : 'text-[#5f5074] hover:text-[#2b213a]'
            }`}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Daftar</span>
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
          >
            <p>{errorMsg}</p>
            {errorCode && (
              <p className="mt-1 font-mono text-xs font-bold opacity-90">
                Kode error Firebase: {errorCode}
              </p>
            )}
          </div>
        )}
        {infoMsg && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
          >
            {infoMsg}
          </div>
        )}

        {mode === 'register' && (
          <div>
            <label htmlFor="authNameInput" className="mb-1.5 block text-xs font-bold text-[#2b213a]">
              Nama Lengkap
            </label>
            <input
              id="authNameInput"
              type="text"
              maxLength={60}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Bunda Sinta"
              className="min-h-[46px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
            />
          </div>
        )}

        <div>
          <label htmlFor="authEmailInput" className="mb-1.5 block text-xs font-bold text-[#2b213a]">
            Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8b7aa3]"
              aria-hidden="true"
            />
            <input
              id="authEmailInput"
              type="email"
              maxLength={120}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="min-h-[46px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] pr-3.5 pl-10 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
            />
          </div>
        </div>

        {mode !== 'reset' && (
          <div>
            <label
              htmlFor="authPasswordInput"
              className="mb-1.5 block text-xs font-bold text-[#2b213a]"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8b7aa3]"
                aria-hidden="true"
              />
              <input
                id="authPasswordInput"
                type={showPassword ? 'text' : 'password'}
                minLength={6}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="min-h-[46px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] pr-11 pl-10 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="absolute top-1/2 right-1 inline-flex min-h-[38px] min-w-[38px] -translate-y-1/2 items-center justify-center rounded-lg text-[#5f5074] hover:bg-purple-100"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        )}

        {mode === 'register' && (
          <div>
            <label
              htmlFor="authConfirmPasswordInput"
              className="mb-1.5 block text-xs font-bold text-[#2b213a]"
            >
              Konfirmasi Kata Sandi
            </label>
            <input
              id="authConfirmPasswordInput"
              type={showPassword ? 'text' : 'password'}
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi"
              className="min-h-[46px] w-full rounded-xl border border-purple-200 bg-[#faf7ff] px-3.5 text-sm font-medium text-[#2b213a] focus:border-[#6d28d9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
            />
          </div>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#6d28d9] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#5b21b6] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading
              ? 'Memproses...'
              : mode === 'register'
                ? 'Buat Akun'
                : mode === 'reset'
                  ? 'Kirim Tautan Reset'
                  : 'Masuk'}
          </button>

          {mode === 'login' && (
            <button
              type="button"
              onClick={() => switchMode('reset')}
              className="text-left text-xs font-bold text-[#be185d] hover:underline sm:text-right"
            >
              Lupa kata sandi?
            </button>
          )}
          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="text-left text-xs font-bold text-[#6d28d9] hover:underline sm:text-right"
            >
              Kembali ke Masuk
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
