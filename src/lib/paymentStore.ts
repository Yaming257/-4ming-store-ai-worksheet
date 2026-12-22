import type { PlanId } from '../data/pricingPlans';

export type PaymentStatus = 'menunggu' | 'diterima' | 'ditolak';

export interface ManualPaymentRecord {
  id: string;
  orderId: string;
  userId?: string;
  customerName: string;
  planId: Exclude<PlanId, 'gratis'>;
  planName: string;
  amountDisplay: string;
  bankName: 'SeaBank';
  proofImageDataUrl: string;
  proofFileName: string;
  status: PaymentStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
  customerNotifiedSeen: boolean;
  isSample?: boolean;
}

export const SEABANK_PAYMENT_INFO = {
  bankName: 'SeaBank',
  accountHolder: '4MING STORE (Contoh Pemilik Rekening)',
  accountNumberDisplay: '9012 3456 7890',
  accountNumberRaw: '901234567890',
  note: 'Nomor dan nama pemilik rekening ini adalah data contoh untuk simulasi penyimpanan lokal. Sesuaikan dengan rekening resmi sebelum digunakan untuk transaksi nyata.',
} as const;

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string; description: string }
> = {
  menunggu: {
    label: 'Menunggu pemeriksaan',
    className: 'border border-yellow-300 bg-[#fefce8] text-[#a16207]',
    description: 'Bukti transfer telah diterima sistem lokal dan menunggu pemeriksaan manual oleh admin.',
  },
  diterima: {
    label: 'Diterima',
    className: 'border border-emerald-300 bg-emerald-50 text-emerald-800',
    description: 'Admin telah menyetujui bukti pembayaran pada pencatatan lokal perangkat ini.',
  },
  ditolak: {
    label: 'Ditolak',
    className: 'border border-rose-200 bg-rose-50 text-rose-800',
    description: 'Bukti transfer belum dapat diterima. Periksa catatan admin dan kirim ulang bukti yang jelas.',
  },
};

const STORAGE_KEY = '4ming_worksheet_manual_payments_v1';
const MAX_RECORDS = 40;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function buildSampleReceiptSvg(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="680" viewBox="0 0 520 680">
  <rect width="520" height="680" fill="#faf7ff"/>
  <rect x="32" y="32" width="456" height="616" rx="24" fill="#ffffff" stroke="#ddd6fe" stroke-width="2"/>
  <rect x="32" y="32" width="456" height="96" rx="24" fill="#fefce8"/>
  <rect x="32" y="104" width="456" height="24" fill="#fefce8"/>
  <text x="260" y="76" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#2b213a">CONTOH BUKTI TRANSFER</text>
  <text x="260" y="104" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#a16207">SeaBank · Data Simulasi Lokal</text>
  <line x1="64" y1="168" x2="456" y2="168" stroke="#e9d5ff" stroke-width="1.5"/>
  <text x="64" y="212" font-family="sans-serif" font-size="14" fill="#5f5074">Bank Tujuan</text>
  <text x="456" y="212" text-anchor="end" font-family="sans-serif" font-size="15" font-weight="700" fill="#2b213a">SeaBank</text>
  <text x="64" y="256" font-family="sans-serif" font-size="14" fill="#5f5074">Pemilik Rekening</text>
  <text x="456" y="256" text-anchor="end" font-family="sans-serif" font-size="15" font-weight="700" fill="#2b213a">4MING STORE (Contoh)</text>
  <text x="64" y="300" font-family="sans-serif" font-size="14" fill="#5f5074">ID Pesanan</text>
  <text x="456" y="300" text-anchor="end" font-family="sans-serif" font-size="15" font-weight="700" fill="#6d28d9">4MS-CONTOH-001</text>
  <text x="64" y="344" font-family="sans-serif" font-size="14" fill="#5f5074">Nama Pengirim</text>
  <text x="456" y="344" text-anchor="end" font-family="sans-serif" font-size="15" font-weight="700" fill="#2b213a">Bunda Rina (Contoh)</text>
  <line x1="64" y1="382" x2="456" y2="382" stroke="#e9d5ff" stroke-width="1.5"/>
  <text x="64" y="428" font-family="sans-serif" font-size="15" font-weight="600" fill="#5f5074">Nominal Referensi</text>
  <text x="456" y="432" text-anchor="end" font-family="sans-serif" font-size="26" font-weight="700" fill="#be185d">Rp29.000</text>
  <rect x="64" y="476" width="392" height="96" rx="16" fill="#f5f3ff"/>
  <text x="260" y="514" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#6d28d9">Dokumen Contoh Untuk Pemeriksaan Admin</text>
  <text x="260" y="540" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#5f5074">Bukan bukti transaksi perbankan nyata.</text>
  <text x="260" y="616" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#8b7aa3">4MING STORE AI WORKSHEET</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function getSamplePayments(): ManualPaymentRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'pay-sample-001',
      orderId: '4MS-CONTOH-001',
      customerName: 'Bunda Rina (Contoh)',
      planId: 'pro',
      planName: 'PRO',
      amountDisplay: 'Rp29.000',
      bankName: 'SeaBank',
      proofImageDataUrl: buildSampleReceiptSvg(),
      proofFileName: 'contoh-bukti-seabank.svg',
      status: 'menunggu',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
      customerNotifiedSeen: false,
      isSample: true,
    },
  ];
}

export function isSafeReceiptImageUrl(url: string): boolean {
  if (typeof url !== 'string') return false;
  return (
    url.startsWith('data:image/jpeg;base64,') ||
    url.startsWith('data:image/png;base64,') ||
    url.startsWith('data:image/webp;base64,') ||
    url.startsWith('data:image/svg+xml;charset=utf-8,')
  );
}

export function generateOrderId(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `4MS-${y}${m}${day}-${suffix}`;
}

export function loadPayments(): ManualPaymentRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const sample = getSamplePayments();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
      return sample;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return getSamplePayments();
    return parsed.filter(
      (item): item is ManualPaymentRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ManualPaymentRecord).id === 'string' &&
        typeof (item as ManualPaymentRecord).orderId === 'string' &&
        typeof (item as ManualPaymentRecord).customerName === 'string' &&
        isSafeReceiptImageUrl((item as ManualPaymentRecord).proofImageDataUrl)
    );
  } catch {
    return getSamplePayments();
  }
}

export function savePayments(list: ManualPaymentRecord[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_RECORDS)));
    return true;
  } catch {
    return false;
  }
}

export function createPaymentSubmission(
  input: Omit<
    ManualPaymentRecord,
    'id' | 'status' | 'adminNote' | 'createdAt' | 'updatedAt' | 'customerNotifiedSeen' | 'bankName'
  >
): { ok: boolean; record?: ManualPaymentRecord; list: ManualPaymentRecord[]; error?: string } {
  const current = loadPayments();
  const now = new Date().toISOString();
  const record: ManualPaymentRecord = {
    ...input,
    id: `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    bankName: 'SeaBank',
    // Strictly never auto-activate on upload; always requires manual admin review
    status: 'menunggu',
    adminNote: '',
    createdAt: now,
    updatedAt: now,
    customerNotifiedSeen: false,
  };
  const next = [record, ...current].slice(0, MAX_RECORDS);
  const ok = savePayments(next);
  if (!ok) {
    return {
      ok: false,
      list: current,
      error:
        'Penyimpanan lokal browser penuh. Hapus beberapa riwayat bukti lama di Panel Admin atau gunakan gambar berukuran lebih kecil.',
    };
  }
  return { ok: true, record, list: next };
}

export function updatePaymentStatusRecord(
  id: string,
  status: PaymentStatus,
  adminNote: string = ''
): ManualPaymentRecord[] {
  const current = loadPayments();
  const now = new Date().toISOString();
  const next = current.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      status,
      adminNote: adminNote.trim(),
      updatedAt: now,
      // Reset seen flag whenever admin updates status to Diterima or Ditolak so customer gets notified
      customerNotifiedSeen: status === 'menunggu',
    };
  });
  savePayments(next);
  return next;
}

export function markPaymentNoticeAsSeen(id: string): ManualPaymentRecord[] {
  const current = loadPayments();
  const next = current.map((item) =>
    item.id === id ? { ...item, customerNotifiedSeen: true } : item
  );
  savePayments(next);
  return next;
}

export function removePaymentRecord(id: string): ManualPaymentRecord[] {
  const current = loadPayments();
  const next = current.filter((item) => item.id !== id);
  savePayments(next);
  return next;
}

export function resetSamplePaymentRecords(): ManualPaymentRecord[] {
  const sample = getSamplePayments();
  savePayments(sample);
  return sample;
}

/**
 * Validate and compress user-uploaded payment proof image into a clean JPEG data URL.
 * Rejects non-image files and files larger than 5 MB.
 */
export function processProofImageFile(file: File): Promise<{ dataUrl: string; fileName: string }> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      reject(new Error('Format file harus berupa gambar JPG, PNG, atau WebP.'));
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      reject(new Error('Ukuran file terlalu besar (maksimal 5 MB).'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
        const targetH = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung pengolahan gambar.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Adaptively compress so data URL stays comfortably within Firestore 1 MB doc limit
        let dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        if (dataUrl.length > 340000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.45);
        }
        if (dataUrl.length > 345000) {
          reject(
            new Error(
              'Ukuran gambar setelah dikompresi masih terlalu besar untuk disimpan. Gunakan foto tangkapan layar yang lebih sederhana.'
            )
          );
          return;
        }

        const safeName = file.name.replace(/[^\w.\- ]+/g, '').slice(0, 60) || 'bukti-transfer.jpg';
        resolve({
          dataUrl,
          fileName: safeName,
        });
      };
      img.onerror = () => reject(new Error('Gambar tidak dapat dibaca atau rusak.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}
