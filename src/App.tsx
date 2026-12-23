import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CheckCircle2, Crown, LayoutGrid, User as UserIcon, Wand2, X, XCircle } from 'lucide-react';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { BrandLogo } from './components/BrandLogo';
import { CatalogPage } from './components/CatalogPage';
import { ConfigPanel } from './components/ConfigPanel';
import type { RegistrationNotice } from './components/EmailVerificationCard';
import { Header, type AppView } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { PlanConfirmationPage } from './components/PlanConfirmationPage';
import { PricingPage } from './components/PricingPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ProfilePage } from './components/ProfilePage';
import { WorksheetPreview } from './components/WorksheetPreview';
import {
  getProductById,
  loadCatalogProducts,
  resetCatalogProducts,
  saveCatalogProducts,
  type CatalogProduct,
} from './data/catalog';
import { getPlanById, type PlanId, type PricingPlan } from './data/pricingPlans';
import { getDefaultCoverTitle } from './lib/coverDesigns';
import { auth, isPermissionDeniedError, testFirestoreConnection } from './lib/firebase';
import {
  adminDeleteCloudOrder,
  adminDeleteCloudProduct,
  adminSaveCloudProduct,
  adminUpdateCloudOrderStatus,
  checkIsAdminUser,
  createCloudOrder,
  fetchAdminUsersList,
  fetchCloudProducts,
  fetchOrCreateCloudProfile,
  markCloudOrderNoticeSeen,
  resendVerification,
  signOutCustomer,
  subscribeAllOrdersForAdmin,
  subscribeMyOrders,
  updateCloudUserProfile,
  type CloudUserProfile,
} from './lib/firebaseService';
import {
  addPdfDownload,
  addWorksheetHistory,
  clearPdfDownloads,
  clearWorksheetHistory,
  loadPdfDownloads,
  loadRecordedUsers,
  loadUserProfile,
  loadWorksheetHistory,
  removePdfDownload,
  removeWorksheetHistory,
  saveUserProfile,
  type PdfDownloadItem,
  type RecordedUserEntry,
  type UserProfile,
  type WorksheetHistoryItem,
} from './lib/localProfileStore';
import {
  type ManualPaymentRecord,
  type PaymentStatus,
} from './lib/paymentStore';
import { exportWorksheetToPdf } from './lib/pdfExporter';
import {
  buildGuestDefaultQuotaState,
  consumePdfQuota,
  fetchMonthlyPdfQuota,
  formatPeriodLabel,
  type PdfQuotaState,
} from './lib/quotaService';
import { generateWorksheetPages } from './lib/worksheetGenerator';
import type { AIEnrichedPage, Theme, WorksheetConfig, WorksheetPageData } from './types/worksheet';

const INITIAL_CONFIG: WorksheetConfig = {
  category: 'Berhitung',
  ageGroup: '5-6',
  theme: 'Hewan',
  pageCount: 5,
  childName: '',
  useAI: false,
  includeCover: true,
  customCoverTitle: '',
};

export default function App() {
  const [view, setView] = useState<AppView | 'admin'>('generator');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>('pro');

  // Dynamic catalog products (fallback local defaults until Firestore products are populated)
  const [products, setProducts] = useState<CatalogProduct[]>(() => loadCatalogProducts());

  // Firebase Auth & Firestore states
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [registrationNotice, setRegistrationNotice] = useState<RegistrationNotice | null>(null);
  const [cloudProfile, setCloudProfile] = useState<CloudUserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [adminSyncError, setAdminSyncError] = useState<string | null>(null);
  const [cloudUsersCount, setCloudUsersCount] = useState<number | null>(null);

  // Local profile, worksheet history & PDF download log (kept working for guests & fast local history)
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [recordedUsers, setRecordedUsers] = useState<RecordedUserEntry[]>(() =>
    loadRecordedUsers()
  );
  const [worksheetHistory, setWorksheetHistory] = useState<WorksheetHistoryItem[]>(() =>
    loadWorksheetHistory()
  );
  const [pdfDownloads, setPdfDownloads] = useState<PdfDownloadItem[]>(() => loadPdfDownloads());
  const [customerOrders, setCustomerOrders] = useState<ManualPaymentRecord[]>([]);
  const [adminOrders, setAdminOrders] = useState<ManualPaymentRecord[]>([]);

  const [config, setConfig] = useState<WorksheetConfig>(INITIAL_CONFIG);
  const [appliedConfig, setAppliedConfig] = useState<WorksheetConfig>(INITIAL_CONFIG);
  const [pages, setPages] = useState<WorksheetPageData[]>(() =>
    generateWorksheetPages(INITIAL_CONFIG, 4042026)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [usedAI, setUsedAI] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<{ current: number; total: number } | null>(
    null
  );
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);
  const [pdfQuota, setPdfQuota] = useState<PdfQuotaState>(() => buildGuestDefaultQuotaState());

  // Initial Firestore connection check & public catalog fetch
  useEffect(() => {
    void testFirestoreConnection();
    void fetchCloudProducts().then((cloudList) => {
      if (cloudList && cloudList.length > 0) {
        setProducts(cloudList);
        saveCatalogProducts(cloudList);
      }
    });
  }, []);

  // Firebase Authentication state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setCloudSyncError(null);
      setAdminSyncError(null);

      if (!user) {
        setIsEmailVerified(false);
        setRegistrationNotice(null);
        setCloudProfile(null);
        setIsAdmin(false);
        setIsCheckingAdmin(false);
        setCustomerOrders([]);
        setAdminOrders([]);
        setCloudUsersCount(null);
        setProfile(loadUserProfile());
        setAuthReady(true);
        return;
      }

      const verified = Boolean(user.emailVerified);
      setIsEmailVerified(verified);
      setAuthReady(true);

      // Jangan jalankan query Firestore profil, pesanan, atau admin sebelum email terverifikasi.
      if (!verified) {
        setCloudProfile(null);
        setIsAdmin(false);
        setIsCheckingAdmin(false);
        setCustomerOrders([]);
        setAdminOrders([]);
        setCloudUsersCount(null);
        setProfile((prev) => ({
          name: user.displayName || prev.name,
          email: user.email || '',
          avatarId: prev.avatarId,
          customAvatarDataUrl: prev.customAvatarDataUrl,
        }));
        return;
      }

      setIsCheckingAdmin(true);

      // Load or automatically create customer profile doc after email is verified
      try {
        const fetchedProfile = await fetchOrCreateCloudProfile(user);
        if (fetchedProfile) {
          setCloudProfile(fetchedProfile);
          setProfile((prev) => ({
            name: fetchedProfile.name,
            email: fetchedProfile.email,
            avatarId: fetchedProfile.avatarId,
            customAvatarDataUrl: prev.customAvatarDataUrl,
          }));
        }
      } catch (err) {
        setCloudSyncError(
          isPermissionDeniedError(err)
            ? 'Firestore menolak akses profil. Pastikan file firestore.rules sudah dipublikasikan di Firebase Console → Firestore Database → Rules.'
            : 'Gagal memuat profil dari Cloud Firestore. Periksa koneksi internet Anda.'
        );
      }

      // Check admin role (both paths require emailVerified === true)
      try {
        const adminStatus = await checkIsAdminUser(user);
        setIsAdmin(adminStatus);
      } catch {
        setIsAdmin(false);
      } finally {
        setIsCheckingAdmin(false);
      }
    });
    return unsubscribe;
  }, []);

  // Scoped live listener for verified customer's own SeaBank orders
  useEffect(() => {
    if (!authReady || !firebaseUser || !isEmailVerified) {
      setCustomerOrders([]);
      return;
    }
    const unsub = subscribeMyOrders(
      firebaseUser.uid,
      (list) => setCustomerOrders(list),
      (err) => {
        if (isPermissionDeniedError(err)) {
          setCloudSyncError(
            'Aturan keamanan Firestore (firestore.rules) belum mengizinkan baca pesanan Anda. Publikasikan firestore.rules di Firebase Console terlebih dahulu.'
          );
        }
      }
    );
    return unsub;
  }, [authReady, firebaseUser, isEmailVerified]);

  // Admin-only live listener for all SeaBank orders + users count (requires verified email + admin)
  useEffect(() => {
    if (!authReady || !firebaseUser || !isEmailVerified || !isAdmin) {
      setAdminOrders([]);
      setCloudUsersCount(null);
      return;
    }
    setAdminSyncError(null);
    const unsub = subscribeAllOrdersForAdmin(
      (list) => setAdminOrders(list),
      (err) => {
        if (isPermissionDeniedError(err)) {
          setAdminSyncError(
            'Akses daftar pesanan ditolak oleh Firestore Security Rules. Pastikan firestore.rules sudah dipublikasikan dan akun admin terdaftar di koleksi admins/{uid} atau email sudah terverifikasi.'
          );
        } else {
          setAdminSyncError('Gagal memuat daftar pesanan dari Cloud Firestore.');
        }
      }
    );
    void fetchAdminUsersList()
      .then((users) => setCloudUsersCount(users.length))
      .catch(() => setCloudUsersCount(null));
    return unsub;
  }, [authReady, firebaseUser, isEmailVerified, isAdmin]);

  // Sync authoritative monthly PDF quota for verified users (admin is unlimited)
  useEffect(() => {
    if (!authReady || !firebaseUser || !isEmailVerified) {
      setPdfQuota(buildGuestDefaultQuotaState());
      return;
    }
    if (isCheckingAdmin) return;
    let cancelled = false;
    void fetchMonthlyPdfQuota(firebaseUser, isAdmin, cloudProfile)
      .then((state) => {
        if (!cancelled) setPdfQuota(state);
      })
      .catch(() => {
        if (!cancelled) {
          setPdfQuota((prev) => ({ ...prev, loaded: false }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser, isEmailVerified, isAdmin, isCheckingAdmin, cloudProfile]);

  // Update cover childName & customCoverTitle live without needing to regenerate all exercises
  useEffect(() => {
    setPages((prev) => {
      const cover = prev[0];
      if (!cover || cover.kind !== 'cover' || !cover.config) return prev;
      const coverConfig = cover.config;
      const nextTitle =
        config.customCoverTitle.trim() ||
        getDefaultCoverTitle(coverConfig.category, coverConfig.theme);

      if (
        coverConfig.childName === config.childName &&
        coverConfig.customCoverTitle === config.customCoverTitle &&
        cover.title === nextTitle
      ) {
        return prev;
      }

      const updated = [...prev];
      updated[0] = {
        ...cover,
        title: nextTitle,
        config: {
          ...coverConfig,
          childName: config.childName,
          customCoverTitle: config.customCoverTitle,
        },
      };
      return updated;
    });
  }, [config.childName, config.customCoverTitle]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectView = useCallback(
    (nextView: 'generator' | 'catalog' | 'pricing' | 'profile') => {
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleSelectPlan = useCallback((plan: PricingPlan) => {
    setSelectedPlanId(plan.id);
    setView('plan-confirm');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToGuide = useCallback(() => {
    if (view !== 'generator') {
      setView('generator');
      setTimeout(() => scrollToSection('panduan'), 120);
    } else {
      scrollToSection('panduan');
    }
  }, [view, scrollToSection]);

  const recordHistory = useCallback(
    (targetConfig: WorksheetConfig, generatedPages: WorksheetPageData[], aiFlag: boolean) => {
      const coverTitle =
        generatedPages[0]?.kind === 'cover'
          ? generatedPages[0].title
          : getDefaultCoverTitle(targetConfig.category, targetConfig.theme);
      const nextHistory = addWorksheetHistory({
        id: `ws-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: coverTitle,
        config: { ...targetConfig },
        totalPages: generatedPages.length,
        usedAI: aiFlag,
        createdAt: new Date().toISOString(),
      });
      setWorksheetHistory(nextHistory);
    },
    []
  );

  const runLocalGenerate = useCallback(
    (
      targetConfig: WorksheetConfig,
      shouldScrollToPreview: boolean = true,
      shouldRecordHistory: boolean = true
    ) => {
      const seed = Date.now();
      const nextPages = generateWorksheetPages(targetConfig, seed);
      setPages(nextPages);
      setAppliedConfig(targetConfig);
      setCurrentIndex(0);
      setUsedAI(false);
      setGenerateError(null);
      setExportSuccessMessage(null);
      setExportErrorMessage(null);
      if (shouldRecordHistory) {
        recordHistory(targetConfig, nextPages, false);
      }
      if (shouldScrollToPreview && window.innerWidth < 1024) {
        setTimeout(() => scrollToSection('pratinjau'), 120);
      }
    },
    [recordHistory, scrollToSection]
  );

  const handleViewProduct = useCallback((product: CatalogProduct) => {
    setSelectedProductId(product.id);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCreateNowFromCatalog = useCallback(
    (product: CatalogProduct, chosenTheme?: Theme) => {
      const nextConfig: WorksheetConfig = {
        ...config,
        category: product.category,
        ageGroup: product.defaultAgeGroup,
        theme: chosenTheme ?? product.defaultTheme,
        includeCover: true,
        customCoverTitle: '',
        useAI: false,
      };
      setConfig(nextConfig);
      setView('generator');
      runLocalGenerate(nextConfig, false, true);
      setTimeout(() => {
        const el = document.getElementById('pengaturan');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 80);
    },
    [config, runLocalGenerate]
  );

  const handleGenerate = useCallback(async () => {
    setGenerateError(null);
    setExportSuccessMessage(null);
    setExportErrorMessage(null);

    if (!config.useAI) {
      runLocalGenerate(config, true, true);
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-worksheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: config.category,
          ageGroup: config.ageGroup,
          theme: config.theme,
          pageCount: config.pageCount,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        pages?: AIEnrichedPage[];
        error?: string;
      };

      if (!response.ok || !Array.isArray(payload.pages)) {
        throw new Error(
          payload.error || 'Gagal memuat variasi soal dari layanan AI. Silakan coba lagi.'
        );
      }

      const seed = Date.now();
      const nextPages = generateWorksheetPages(config, seed, payload.pages);
      setPages(nextPages);
      setAppliedConfig(config);
      setCurrentIndex(0);
      setUsedAI(true);
      recordHistory(config, nextPages, true);
      if (window.innerWidth < 1024) {
        setTimeout(() => scrollToSection('pratinjau'), 120);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Terjadi gangguan jaringan saat menghubungi layanan AI.';
      setGenerateError(msg);
    } finally {
      setIsGenerating(false);
    }
  }, [config, recordHistory, runLocalGenerate, scrollToSection]);

  const handleUseInstantMode = useCallback(() => {
    const instantConfig = { ...config, useAI: false };
    setConfig(instantConfig);
    runLocalGenerate(instantConfig, true, true);
  }, [config, runLocalGenerate]);

  const handleDownloadPdf = useCallback(async () => {
    if (pages.length === 0 || isExporting) return;
    if (firebaseUser && isEmailVerified && isCheckingAdmin) {
      setExportErrorMessage('Sedang memeriksa status akun Anda. Coba tekan Download PDF beberapa detik lagi.');
      return;
    }
    setIsExporting(true);
    setExportErrorMessage(null);
    setExportSuccessMessage(null);

    const quotaResult = await consumePdfQuota(firebaseUser, isEmailVerified, isAdmin);
    if (!quotaResult.ok) {
      if (quotaResult.quota) {
        setPdfQuota(quotaResult.quota);
      }
      setExportErrorMessage(quotaResult.message);
      setIsExporting(false);
      return;
    }
    setPdfQuota(quotaResult.quota);

    setExportProgress({ current: 1, total: pages.length });

    try {
      const filename = await exportWorksheetToPdf(pages, appliedConfig, (current, total) => {
        setExportProgress({ current, total });
      });
      const coverTitle =
        pages[0]?.kind === 'cover'
          ? pages[0].title
          : getDefaultCoverTitle(appliedConfig.category, appliedConfig.theme);
      setPdfDownloads(
        addPdfDownload({
          id: `pdf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          filename,
          title: coverTitle,
          config: { ...appliedConfig },
          totalPages: pages.length,
          downloadedAt: new Date().toISOString(),
        })
      );
      const quotaNote = quotaResult.quota.unlimited
        ? ' (Akses admin tanpa batas.)'
        : ` (Sisa kuota ${formatPeriodLabel(quotaResult.quota.periodKey)}: ${quotaResult.quota.remaining}/${quotaResult.quota.limit} PDF.)`;
      setExportSuccessMessage(
        `Berhasil! File "${filename}" siap dibuka di HP atau dicetak ukuran A4.${quotaNote}`
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Gagal membuat file PDF. Silakan coba lagi.';
      setExportErrorMessage(msg);
    } finally {
      setIsExporting(false);
      setExportProgress(null);
    }
  }, [pages, appliedConfig, isExporting, firebaseUser, isEmailVerified, isAdmin, isCheckingAdmin]);

  // Profile actions (sync to Firestore when verified user is logged in, localStorage for guests)
  const handleSaveProfile = useCallback(
    async (next: UserProfile): Promise<boolean> => {
      if (firebaseUser) {
        if (!isEmailVerified) {
          setCloudSyncError(
            'Selesaikan verifikasi email Anda terlebih dahulu sebelum menyimpan perubahan profil ke Cloud Firestore.'
          );
          return false;
        }
        try {
          await updateCloudUserProfile(firebaseUser.uid, {
            name: next.name,
            avatarId: next.avatarId,
          });
          setCloudProfile((prev) =>
            prev ? { ...prev, name: next.name, avatarId: next.avatarId } : prev
          );
          setProfile({ ...next, email: firebaseUser.email ?? next.email });
          saveUserProfile({ ...next, email: firebaseUser.email ?? next.email });
          setRecordedUsers(loadRecordedUsers());
          setCloudSyncError(null);
          return true;
        } catch (err) {
          setCloudSyncError(
            isPermissionDeniedError(err)
              ? 'Tidak dapat menyimpan profil karena aturan Firestore belum dipublikasikan atau sesi belum diizinkan.'
              : 'Gagal menyimpan perubahan profil ke Cloud Firestore.'
          );
          return false;
        }
      }

      const ok = saveUserProfile(next);
      if (ok) {
        setProfile(next);
        setRecordedUsers(loadRecordedUsers());
      }
      return ok;
    },
    [firebaseUser, isEmailVerified]
  );

  const handleLogout = useCallback(async () => {
    await signOutCustomer();
  }, []);

  const handleResendVerification = useCallback(async (): Promise<'sent' | 'already-verified'> => {
    const activeUser = auth.currentUser ?? firebaseUser;
    if (!activeUser) {
      const noUserErr = new Error('Tidak ada sesi akun aktif saat ini. Silakan masuk terlebih dahulu.');
      (noUserErr as Error & { code?: string }).code = 'auth/user-token-expired';
      throw noUserErr;
    }
    const outcome = await resendVerification(activeUser);
    if (outcome === 'already-verified') {
      const refreshedUser = auth.currentUser ?? activeUser;
      // Refresh ID token agar Firestore langsung menerima email_verified: true
      await refreshedUser.getIdToken(true);
      setIsEmailVerified(true);
      setCloudSyncError(null);
      setAdminSyncError(null);

      // Buat atau muat profil Firestore secara otomatis setelah email terverifikasi
      try {
        const fetchedProfile = await fetchOrCreateCloudProfile(refreshedUser);
        if (fetchedProfile) {
          setCloudProfile(fetchedProfile);
          setProfile((prev) => ({
            name: fetchedProfile.name,
            email: fetchedProfile.email,
            avatarId: fetchedProfile.avatarId,
            customAvatarDataUrl: prev.customAvatarDataUrl,
          }));
        }
      } catch (err) {
        setCloudSyncError(
          isPermissionDeniedError(err)
            ? 'Firestore menolak akses profil. Pastikan file firestore.rules sudah dipublikasikan di Firebase Console → Firestore Database → Rules.'
            : 'Gagal memuat profil dari Cloud Firestore. Periksa koneksi internet Anda.'
        );
      }

      // Segarkan status hak akses admin (kedua jalur wajib emailVerified === true)
      setIsCheckingAdmin(true);
      try {
        const adminStatus = await checkIsAdminUser(refreshedUser);
        setIsAdmin(adminStatus);
      } catch {
        setIsAdmin(false);
      } finally {
        setIsCheckingAdmin(false);
      }
    }
    return outcome;
  }, [firebaseUser]);

  // Admin catalog CRUD actions (sync to Cloud Firestore only when verified admin is logged in)
  const handleAddProduct = useCallback(
    (product: CatalogProduct) => {
      setProducts((prev) => {
        const next = [product, ...prev];
        saveCatalogProducts(next);
        return next;
      });
      if (isAdmin && isEmailVerified) {
        void adminSaveCloudProduct(product).catch((err) => {
          setAdminSyncError(
            isPermissionDeniedError(err)
              ? 'Gagal menyimpan produk ke Firestore: pastikan firestore.rules sudah dipublikasikan.'
              : 'Gagal menyinkronkan produk baru ke Firestore.'
          );
        });
      }
    },
    [isAdmin, isEmailVerified]
  );

  const handleUpdateProduct = useCallback(
    (product: CatalogProduct) => {
      setProducts((prev) => {
        const next = prev.map((item) => (item.id === product.id ? product : item));
        saveCatalogProducts(next);
        return next;
      });
      if (isAdmin && isEmailVerified) {
        void adminSaveCloudProduct(product).catch((err) => {
          setAdminSyncError(
            isPermissionDeniedError(err)
              ? 'Gagal memperbarui produk di Firestore: pastikan firestore.rules sudah dipublikasikan.'
              : 'Gagal menyinkronkan perubahan produk ke Firestore.'
          );
        });
      }
    },
    [isAdmin, isEmailVerified]
  );

  const handleDeleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveCatalogProducts(next);
        return next;
      });
      setSelectedProductId((prevId) => (prevId === id ? null : prevId));
      if (isAdmin && isEmailVerified) {
        void adminDeleteCloudProduct(id).catch(() => {
          setAdminSyncError('Gagal menghapus produk di Firestore.');
        });
      }
    },
    [isAdmin, isEmailVerified]
  );

  const handleResetProducts = useCallback(() => {
    const defaults = resetCatalogProducts();
    setProducts(defaults);
    setSelectedProductId(null);
    if (isAdmin && isEmailVerified) {
      defaults.forEach((p) => {
        void adminSaveCloudProduct(p).catch(() => {
          setAdminSyncError('Gagal menyinkronkan data contoh produk ke Firestore.');
        });
      });
    }
  }, [isAdmin, isEmailVerified]);

  // Manual SeaBank payment actions via Cloud Firestore (never auto-activates)
  const handleSubmitPayment = useCallback(
    async (input: {
      orderId: string;
      customerName: string;
      planId: 'pro' | 'premium';
      planName: string;
      amountDisplay: string;
      proofImageDataUrl: string;
      proofFileName: string;
    }) => {
      if (!firebaseUser) {
        return {
          ok: false,
          error: 'Silakan masuk atau daftar akun terlebih dahulu sebelum mengirim bukti pembayaran.',
        };
      }
      if (!isEmailVerified) {
        return {
          ok: false,
          error: 'Selesaikan verifikasi email Anda terlebih dahulu sebelum mengirim bukti pembayaran.',
        };
      }
      try {
        const record = await createCloudOrder(firebaseUser, input);
        return { ok: true, record };
      } catch (err) {
        return {
          ok: false,
          error: isPermissionDeniedError(err)
            ? 'Firestore menolak penyimpanan pesanan. Pastikan file firestore.rules sudah dipublikasikan di Firebase Console.'
            : err instanceof Error
              ? err.message
              : 'Gagal mengirim bukti pembayaran ke Cloud Firestore.',
        };
      }
    },
    [firebaseUser, isEmailVerified]
  );

  const handleUpdatePaymentStatus = useCallback(
    (id: string, status: PaymentStatus, adminNote: string) => {
      const target = adminOrders.find((p) => p.id === id);
      if (!target || !isAdmin || !isEmailVerified) return;
      void adminUpdateCloudOrderStatus(target, status, adminNote).catch((err) => {
        setAdminSyncError(
          isPermissionDeniedError(err)
            ? 'Tidak dapat mengubah status pembayaran. Periksa publikasi firestore.rules dan hak admin Anda.'
            : 'Gagal memperbarui status pembayaran di Cloud Firestore.'
        );
      });
    },
    [adminOrders, isAdmin, isEmailVerified]
  );

  const handleDeletePayment = useCallback(
    (id: string) => {
      if (!isAdmin || !isEmailVerified) return;
      void adminDeleteCloudOrder(id).catch(() => {
        setAdminSyncError('Gagal menghapus data pesanan dari Cloud Firestore.');
      });
    },
    [isAdmin, isEmailVerified]
  );

  const handleDismissPaymentNotice = useCallback((id: string) => {
    setCustomerOrders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, customerNotifiedSeen: true } : item))
    );
    void markCloudOrderNoticeSeen(id).catch(() => {
      // Non-blocking UI dismissal
    });
  }, []);

  const handleOpenHistoryWorksheet = useCallback(
    (item: WorksheetHistoryItem) => {
      const nextConfig: WorksheetConfig = {
        ...item.config,
        useAI: false,
      };
      setConfig(nextConfig);
      setView('generator');
      runLocalGenerate(nextConfig, false, false);
      setTimeout(() => {
        const el = document.getElementById('pratinjau');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 100);
    },
    [runLocalGenerate]
  );

  const handleRedownloadPdf = useCallback(
    async (item: PdfDownloadItem) => {
      if (isExporting) return;
      if (firebaseUser && isEmailVerified && isCheckingAdmin) {
        setExportErrorMessage('Sedang memeriksa status akun Anda. Coba lagi beberapa detik lagi.');
        return;
      }
      setIsExporting(true);
      setExportErrorMessage(null);
      setExportSuccessMessage(null);

      // Unduh ulang dari riwayat tetap memotong 1 kuota PDF (kecuali admin)
      const quotaResult = await consumePdfQuota(firebaseUser, isEmailVerified, isAdmin);
      if (!quotaResult.ok) {
        if (quotaResult.quota) {
          setPdfQuota(quotaResult.quota);
        }
        setExportErrorMessage(quotaResult.message);
        setIsExporting(false);
        return;
      }
      setPdfQuota(quotaResult.quota);

      const targetConfig: WorksheetConfig = { ...item.config, useAI: false };
      const regeneratedPages = generateWorksheetPages(targetConfig, Date.now());
      setExportProgress({ current: 1, total: regeneratedPages.length });

      try {
        const filename = await exportWorksheetToPdf(
          regeneratedPages,
          targetConfig,
          (current, total) => setExportProgress({ current, total })
        );
        setPdfDownloads(
          addPdfDownload({
            id: `pdf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            filename,
            title: item.title,
            config: targetConfig,
            totalPages: regeneratedPages.length,
            downloadedAt: new Date().toISOString(),
          })
        );
        const quotaNote = quotaResult.quota.unlimited
          ? ' (Akses admin tanpa batas.)'
          : ` (Sisa kuota ${formatPeriodLabel(quotaResult.quota.periodKey)}: ${quotaResult.quota.remaining}/${quotaResult.quota.limit} PDF.)`;
        setExportSuccessMessage(`Berhasil mengunduh ulang "${filename}".${quotaNote}`);
      } catch (err: unknown) {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Gagal mengunduh ulang file PDF.';
        setExportErrorMessage(msg);
      } finally {
        setIsExporting(false);
        setExportProgress(null);
      }
    },
    [isExporting, firebaseUser, isEmailVerified, isAdmin, isCheckingAdmin]
  );

  const selectedProduct = selectedProductId
    ? getProductById(selectedProductId, products)
    : undefined;
  const isCatalogView = view === 'catalog' || view === 'detail';
  const isPricingView = view === 'pricing' || view === 'plan-confirm';
  const selectedPlan = getPlanById(selectedPlanId);
  const unreadCustomerNotices = customerOrders.filter(
    (p) => !p.customerNotifiedSeen && (p.status === 'diterima' || p.status === 'ditolak')
  );

  if (view === 'admin') {
    return (
      <AdminDashboardPage
        firebaseUser={firebaseUser}
        isEmailVerified={isEmailVerified}
        isAdmin={isAdmin}
        isCheckingAdmin={isCheckingAdmin}
        adminSyncError={adminSyncError}
        cloudUsersCount={cloudUsersCount}
        products={products}
        worksheetHistory={worksheetHistory}
        pdfDownloads={pdfDownloads}
        recordedUsers={recordedUsers}
        payments={adminOrders}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetProducts={handleResetProducts}
        onUpdatePaymentStatus={handleUpdatePaymentStatus}
        onDeletePayment={handleDeletePayment}
        onLogout={handleLogout}
        onResendVerification={handleResendVerification}
        onExitAdmin={() => {
          setView('generator');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeView={view}
        onSelectView={handleSelectView}
        onDownloadPdf={handleDownloadPdf}
        isExporting={isExporting}
        hasPages={pages.length > 0}
        onJumpToGuide={handleJumpToGuide}
      />

      <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-6 px-4 py-5 sm:space-y-8 sm:px-6 sm:py-8">
        {/* Compact Mobile Thumb Switcher (keeps sticky header clean & within 15% cap) */}
        <div
          role="tablist"
          aria-label="Navigasi Utama"
          className="grid grid-cols-4 gap-1 rounded-2xl border border-purple-200/80 bg-white p-1.5 shadow-2xs md:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'generator'}
            onClick={() => handleSelectView('generator')}
            className={`inline-flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-bold transition ${
              view === 'generator'
                ? 'bg-[#6d28d9] text-white shadow-xs'
                : 'text-[#5f5074] hover:text-[#2b213a]'
            }`}
          >
            <Wand2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Generator</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isCatalogView}
            onClick={() => handleSelectView('catalog')}
            className={`inline-flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-bold transition ${
              isCatalogView
                ? 'bg-[#be185d] text-white shadow-xs'
                : 'text-[#5f5074] hover:text-[#2b213a]'
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Katalog</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isPricingView}
            onClick={() => handleSelectView('pricing')}
            className={`inline-flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-bold transition ${
              isPricingView
                ? 'bg-[#6d28d9] text-white shadow-xs'
                : 'text-[#5f5074] hover:text-[#2b213a]'
            }`}
          >
            <Crown className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Paket</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'profile'}
            onClick={() => handleSelectView('profile')}
            className={`inline-flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-bold transition ${
              view === 'profile'
                ? 'bg-[#a16207] text-white shadow-xs'
                : 'text-[#5f5074] hover:text-[#2b213a]'
            }`}
          >
            <UserIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Profil</span>
          </button>
        </div>

        {/* Customer Notification Banner after Admin approves/rejects manual SeaBank payment */}
        {unreadCustomerNotices.length > 0 && (
          <div className="space-y-2.5" aria-live="polite">
            {unreadCustomerNotices.map((notice) => {
              const isApproved = notice.status === 'diterima';
              return (
                <div
                  key={notice.id}
                  role="status"
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-4 shadow-2xs ${
                    isApproved
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      : 'border-rose-200 bg-rose-50 text-rose-950'
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    {isApproved ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 text-sm">
                      <p className="font-bold">
                        {isApproved
                          ? `Pembayaran Paket ${notice.planName} Disetujui Admin!`
                          : `Pembayaran Paket ${notice.planName} Ditolak`}
                      </p>
                      <p className="mt-0.5 leading-relaxed opacity-90">
                        {isApproved
                          ? `Bukti transfer SeaBank untuk pesanan ${notice.orderId} (${notice.customerName}) telah disetujui admin di Cloud Firestore.`
                          : `Bukti transfer SeaBank untuk pesanan ${notice.orderId} belum dapat diterima. Silakan periksa dan kirim ulang bukti yang jelas.`}
                        {notice.adminNote ? ` Catatan admin: ${notice.adminNote}` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDismissPaymentNotice(notice.id)}
                    aria-label={`Tutup pemberitahuan ${notice.orderId}`}
                    className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-xl hover:bg-black/5"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {view === 'catalog' && (
          <CatalogPage
            products={products}
            onViewProduct={handleViewProduct}
            onCreateNow={(product) => handleCreateNowFromCatalog(product)}
          />
        )}

        {view === 'detail' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            onBack={() => handleSelectView('catalog')}
            onCreateNow={handleCreateNowFromCatalog}
          />
        )}

        {view === 'detail' && !selectedProduct && (
          <CatalogPage
            products={products}
            onViewProduct={handleViewProduct}
            onCreateNow={(product) => handleCreateNowFromCatalog(product)}
          />
        )}

        {view === 'pricing' && (
          <PricingPage
            onSelectPlan={handleSelectPlan}
            onBackHome={() => handleSelectView('generator')}
          />
        )}

        {view === 'plan-confirm' && (
          <PlanConfirmationPage
            plan={selectedPlan}
            firebaseUser={firebaseUser}
            isEmailVerified={isEmailVerified}
            defaultCustomerName={profile.name}
            registrationNotice={registrationNotice}
            onRegistrationUpdate={setRegistrationNotice}
            onResendVerification={handleResendVerification}
            payments={customerOrders}
            onSubmitPayment={handleSubmitPayment}
            onChangePlan={() => handleSelectView('pricing')}
            onBackHome={() => handleSelectView('generator')}
            onGoCatalog={() => handleSelectView('catalog')}
          />
        )}

        {view === 'profile' && (
          <ProfilePage
            profile={profile}
            firebaseUser={firebaseUser}
            isEmailVerified={isEmailVerified}
            cloudProfile={cloudProfile}
            cloudSyncError={cloudSyncError}
            registrationNotice={registrationNotice}
            onRegistrationUpdate={setRegistrationNotice}
            worksheetHistory={worksheetHistory}
            pdfDownloads={pdfDownloads}
            payments={customerOrders}
            onSaveProfile={handleSaveProfile}
            onLogout={handleLogout}
            onResendVerification={handleResendVerification}
            onBackHome={() => handleSelectView('generator')}
            onOpenHistoryWorksheet={handleOpenHistoryWorksheet}
            onDeleteHistoryItem={(id) => setWorksheetHistory(removeWorksheetHistory(id))}
            onClearHistory={() => setWorksheetHistory(clearWorksheetHistory())}
            onRedownloadPdf={handleRedownloadPdf}
            onDeletePdfItem={(id) => setPdfDownloads(removePdfDownload(id))}
            onClearPdfs={() => setPdfDownloads(clearPdfDownloads())}
            onOpenPricing={() => handleSelectView('pricing')}
            isExporting={isExporting}
            pdfQuota={pdfQuota}
            exportErrorMessage={exportErrorMessage}
            exportSuccessMessage={exportSuccessMessage}
          />
        )}

        {view === 'generator' && (
          <>
            <HeroShowcase />

            {/* Responsive 2-column studio split on desktop, stacked thumb-friendly flow on mobile */}
            <div className="grid items-start gap-6 lg:grid-cols-12">
              <div className="lg:sticky lg:top-[80px] lg:col-span-5 xl:col-span-4">
                <ConfigPanel
                  config={config}
                  onChange={setConfig}
                  onGenerate={handleGenerate}
                  isGenerating={isGenerating}
                  errorMessage={generateError}
                  onUseInstantMode={handleUseInstantMode}
                />
              </div>

              <div className="min-w-0 lg:col-span-7 xl:col-span-8">
                <WorksheetPreview
                  pages={pages}
                  currentIndex={currentIndex}
                  onSelectIndex={setCurrentIndex}
                  onDownloadPdf={handleDownloadPdf}
                  isExporting={isExporting}
                  exportProgress={exportProgress}
                  exportSuccessMessage={exportSuccessMessage}
                  exportErrorMessage={exportErrorMessage}
                  usedAI={usedAI}
                  pdfQuota={pdfQuota}
                  isLoggedIn={Boolean(firebaseUser)}
                  isEmailVerified={isEmailVerified}
                  onOpenPricing={() => handleSelectView('pricing')}
                  onOpenProfile={() => handleSelectView('profile')}
                />
              </div>
            </div>

            {/* Concise Guide Section */}
            <section
              id="panduan"
              aria-label="Panduan Penggunaan"
              className="rounded-3xl border border-yellow-200 bg-[#fefce8] p-5 sm:p-8"
            >
              <h2 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">
                Cara Pakai Mudah di HP Android
              </h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-3">
                <div>
                  <p className="font-display text-base font-bold text-[#6d28d9]">
                    01. Pilih Materi &amp; Tema
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#5f5074]">
                    Tentukan kategori belajar, rentang usia anak, tema favorit, dan jumlah halaman
                    (5, 10, atau 20).
                  </p>
                </div>
                <div>
                  <p className="font-display text-base font-bold text-[#be185d]">
                    02. Lihat Setiap Halaman
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#5f5074]">
                    Tekan Buat Worksheet lalu geser antar halaman atau buka tampilan Semua Halaman
                    untuk mengecek isi dan sampul 4MING STORE.
                  </p>
                </div>
                <div>
                  <p className="font-display text-base font-bold text-[#a16207]">
                    03. Unduh &amp; Cetak A4
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#5f5074]">
                    Tekan Download PDF untuk menyimpan dokumen A4 valid ke folder unduhan HP Anda
                    dan cetak di kertas biasa.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="mt-6 border-t border-purple-200/70 bg-white/85 py-6">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="flex items-center gap-3">
            <BrandLogo size={36} />
            <div>
              <span className="font-display block text-sm font-bold text-[#2b213a]">
                4MING STORE AI WORKSHEET
              </span>
              <span className="block text-xs font-medium text-[#be185d]">
                Belajar Lebih Mudah, Bermain Lebih Seru!
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium text-[#5f5074] sm:justify-end">
            <button
              type="button"
              onClick={() => handleSelectView('catalog')}
              className="font-semibold text-[#be185d] hover:underline"
            >
              Katalog Produk
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleSelectView('pricing')}
              className="font-semibold text-[#6d28d9] hover:underline"
            >
              Paket Berlangganan
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleSelectView('profile')}
              className="font-semibold text-[#6d28d9] hover:underline"
            >
              Profil Pengguna
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-semibold text-[#a16207] hover:underline"
            >
              Panel Admin
            </button>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#2b213a]">Hak Cipta © 2026 4MING STORE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
