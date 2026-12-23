export type PlanId = 'gratis' | 'pro' | 'premium';

export const MONTHLY_PDF_LIMITS: Record<PlanId, number> = {
  gratis: 3,
  pro: 30,
  premium: 100,
};

export interface PricingPlan {
  id: PlanId;
  name: string;
  tagline: string;
  priceDisplay: string;
  periodLabel: string;
  monthlyQuotaLabel: string;
  monthlyPdfLimit: number;
  isPopular?: boolean;
  isPaid: boolean;
  audience: string;
  benefitExplanation: string;
  features: string[];
  surfaceClass: string;
  borderClass: string;
  accentTextClass: string;
  buttonClass: string;
  checkBgClass: string;
  checkIconClass: string;
  comparison: {
    quota: string;
    categories: string;
    cover: string;
    pdf: string;
    premiumFeatures: string;
  };
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'gratis',
    name: 'GRATIS',
    tagline: 'Untuk mencoba lembar kerja anak bersama keluarga di rumah.',
    priceDisplay: 'Rp0',
    periodLabel: 'per bulan',
    monthlyQuotaLabel: '3 PDF per bulan',
    monthlyPdfLimit: MONTHLY_PDF_LIMITS.gratis,
    isPaid: false,
    audience: 'Orang tua yang baru mencoba',
    benefitExplanation:
      'Cocok untuk mengenal kualitas lembar kerja TK dan PAUD 4MING STORE dengan kebutuhan latihan ringan setiap bulan tanpa biaya.',
    features: [
      '3 PDF per bulan.',
      'Semua kategori dasar.',
      'Download PDF.',
    ],
    surfaceClass: 'bg-white',
    borderClass: 'border-pink-200',
    accentTextClass: 'text-[#be185d]',
    buttonClass:
      'bg-[#be185d] text-white hover:bg-[#9d174d] focus-visible:outline-[#be185d]',
    checkBgClass: 'bg-[#fdf2f8]',
    checkIconClass: 'text-[#be185d]',
    comparison: {
      quota: '3 PDF / bulan',
      categories: 'Semua kategori dasar',
      cover: 'Standar',
      pdf: 'Termasuk (A4 siap cetak)',
      premiumFeatures: 'Belum termasuk',
    },
  },
  {
    id: 'pro',
    name: 'PRO',
    tagline: 'Pilihan ideal untuk rutinitas belajar harian anak maupun kelas kecil.',
    priceDisplay: 'Rp29.000',
    periodLabel: 'per bulan',
    monthlyQuotaLabel: '30 PDF per bulan',
    monthlyPdfLimit: MONTHLY_PDF_LIMITS.pro,
    isPopular: true,
    isPaid: true,
    audience: 'Orang tua aktif & guru PAUD/TK',
    benefitExplanation:
      'Dirancang agar Anda bisa menyiapkan lembar kerja baru setiap hari dengan sampul otomatis 4MING STORE yang rapi dan siap cetak dalam format PDF.',
    features: [
      '30 PDF per bulan.',
      'Semua kategori.',
      'Sampul otomatis.',
      'Download PDF.',
    ],
    surfaceClass: 'bg-[#f5f3ff]',
    borderClass: 'border-[#6d28d9]',
    accentTextClass: 'text-[#6d28d9]',
    buttonClass:
      'bg-[#6d28d9] text-white hover:bg-[#5b21b6] focus-visible:outline-[#6d28d9]',
    checkBgClass: 'bg-white',
    checkIconClass: 'text-[#6d28d9]',
    comparison: {
      quota: '30 PDF / bulan',
      categories: 'Semua kategori lengkap',
      cover: 'Sampul otomatis',
      pdf: 'Termasuk (A4 siap cetak)',
      premiumFeatures: 'Belum termasuk',
    },
  },
  {
    id: 'premium',
    name: 'PREMIUM',
    tagline: 'Fleksibilitas lebih tinggi untuk guru, bimbel, dan koleksi belajar lengkap.',
    priceDisplay: 'Rp59.000',
    periodLabel: 'per bulan',
    monthlyQuotaLabel: '100 PDF per bulan',
    monthlyPdfLimit: MONTHLY_PDF_LIMITS.premium,
    isPaid: true,
    audience: 'Guru kelas, bimbel & lembaga PAUD',
    benefitExplanation:
      'Memberikan batas pembuatan hingga 100 PDF per bulan, desain sampul khusus sesuai kebutuhan, serta akses ke seluruh fitur premium setelah pembayaran diverifikasi.',
    features: [
      '100 PDF per bulan.',
      'Semua kategori.',
      'Sampul khusus.',
      'Download PDF.',
      'Akses fitur premium.',
    ],
    surfaceClass: 'bg-[#fefce8]',
    borderClass: 'border-yellow-300',
    accentTextClass: 'text-[#a16207]',
    buttonClass:
      'bg-[#a16207] text-white hover:bg-[#854d0e] focus-visible:outline-[#a16207]',
    checkBgClass: 'bg-white',
    checkIconClass: 'text-[#a16207]',
    comparison: {
      quota: '100 PDF / bulan',
      categories: 'Semua kategori lengkap',
      cover: 'Sampul khusus',
      pdf: 'Termasuk (A4 siap cetak)',
      premiumFeatures: 'Termasuk',
    },
  },
];

export function getPlanById(id: PlanId): PricingPlan {
  return PRICING_PLANS.find((plan) => plan.id === id) ?? PRICING_PLANS[0];
}

export function getMonthlyPdfLimitForPlan(
  planId: PlanId | undefined | null,
  status: 'gratis' | 'menunggu' | 'aktif' | undefined | null
): number {
  if (status === 'aktif' && planId === 'premium') return MONTHLY_PDF_LIMITS.premium;
  if (status === 'aktif' && planId === 'pro') return MONTHLY_PDF_LIMITS.pro;
  return MONTHLY_PDF_LIMITS.gratis;
}
