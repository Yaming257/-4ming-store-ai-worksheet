import { Check, Info, Star } from 'lucide-react';
import { PRICING_PLANS, type PricingPlan } from '../data/pricingPlans';
import { BrandLogo } from './BrandLogo';

interface PricingPageProps {
  onSelectPlan: (plan: PricingPlan) => void;
  onBackHome: () => void;
}

export function PricingPage({ onSelectPlan, onBackHome }: PricingPageProps) {
  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Intro Hero Banner */}
      <section className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={32} />
              <span className="text-xs font-bold tracking-wide text-[#6d28d9]">
                4MING STORE AI WORKSHEET
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold text-balance text-[#2b213a] sm:text-4xl">
              Paket Berlangganan
            </h1>
            <p className="text-sm leading-relaxed text-[#5f5074] sm:text-base">
              Pilih paket yang paling sesuai dengan kebutuhan belajar anak di rumah, kelas TK/PAUD,
              maupun bimbingan belajar. Harga transparan setiap bulan dengan lembar kerja siap cetak
              ukuran A4.
            </p>
          </div>
          <div className="shrink-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-purple-200 bg-[#f5f3ff] px-5 py-2.5 text-sm font-semibold text-[#6d28d9] transition hover:bg-purple-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9] sm:w-auto"
            >
              Kembali ke Generator
            </button>
          </div>
        </div>

        {/* Honest Preview Notice */}
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-yellow-300/80 bg-[#fefce8] p-4 text-sm text-[#5f5074]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#a16207]" aria-hidden="true" />
          <p className="leading-relaxed">
            <span className="font-bold text-[#2b213a]">Informasi tahap awal:</span> Halaman ini
            saat ini hanya menampilkan pilihan paket dan alur konfirmasi. Pembayaran belum
            diaktifkan dan akses fitur berbayar hanya diberikan setelah pembayaran diverifikasi.
          </p>
        </div>
      </section>

      {/* 3 Pricing Cards */}
      <section aria-label="Pilihan Paket Berlangganan">
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3 lg:gap-6">
          {PRICING_PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`flex h-full flex-col overflow-hidden rounded-3xl border-2 transition-transform duration-150 ${
                plan.isPopular
                  ? `${plan.borderClass} ${plan.surfaceClass} shadow-md`
                  : `${plan.borderClass} ${plan.surfaceClass} shadow-xs`
              }`}
            >
              {/* Top ribbon strictly for the most popular plan (PRO) */}
              {plan.isPopular ? (
                <div className="flex items-center justify-center gap-1.5 bg-[#6d28d9] px-4 py-2 text-xs font-bold tracking-wide text-white">
                  <Star className="h-3.5 w-3.5 fill-[#fef08a] text-[#fef08a]" aria-hidden="true" />
                  <span>Paket Paling Populer</span>
                </div>
              ) : (
                <div className="h-2 w-full bg-transparent" aria-hidden="true" />
              )}

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                {/* Plan Title & Audience */}
                <div>
                  <p className={`text-xs font-bold ${plan.accentTextClass}`}>{plan.audience}</p>
                  <h2 className="font-display mt-1 text-2xl font-bold text-[#2b213a]">
                    {plan.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5f5074]">{plan.tagline}</p>
                </div>

                {/* Price Display */}
                <div className="mt-5 border-y border-purple-200/70 py-4">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="font-display text-3xl font-bold tabular-nums text-[#2b213a] sm:text-4xl">
                      {plan.priceDisplay}
                    </span>
                    <span className="text-sm font-medium text-[#5f5074]">{plan.periodLabel}</span>
                  </div>
                  <p className={`mt-1 text-xs font-semibold ${plan.accentTextClass}`}>
                    {plan.monthlyQuotaLabel}
                  </p>
                </div>

                {/* Feature Checklist */}
                <div className="mt-5 flex-1">
                  <p className="text-xs font-bold text-[#2b213a]">Termasuk dalam paket:</p>
                  <ul className="mt-3 space-y-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm text-[#2b213a]">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${plan.checkBgClass}`}
                        >
                          <Check className={`h-3.5 w-3.5 ${plan.checkIconClass}`} aria-hidden="true" />
                        </span>
                        <span className="leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Benefit Explanation */}
                  <p className="mt-5 text-xs leading-relaxed text-[#5f5074]">
                    {plan.benefitExplanation}
                  </p>
                </div>

                {/* Primary CTA */}
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan)}
                    className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-bold tracking-wide shadow-xs transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 ${plan.buttonClass}`}
                  >
                    PILIH PAKET
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Side-by-Side Comparison Table */}
      <section
        aria-label="Perbandingan Fitur Paket"
        className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-xs sm:p-8"
      >
        <h2 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">
          Perbandingan Manfaat Setiap Paket
        </h2>
        <p className="mt-1 text-sm text-[#5f5074]">
          Ringkasan perbedaan kuota, kategori, sampul, dan fitur dari ketiga paket 4MING STORE.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-purple-200/80 text-xs font-bold text-[#5f5074]">
                <th className="py-3 pr-4">Fitur</th>
                <th className="px-4 py-3 text-[#be185d]">GRATIS</th>
                <th className="bg-[#f5f3ff] px-4 py-3 text-[#6d28d9]">
                  PRO (Paling Populer)
                </th>
                <th className="px-4 py-3 text-[#a16207]">PREMIUM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-100 text-[#2b213a]">
              <tr>
                <td className="py-3 pr-4 font-semibold">Biaya bulanan</td>
                <td className="px-4 py-3 font-bold tabular-nums">Rp0</td>
                <td className="bg-[#f5f3ff]/70 px-4 py-3 font-bold tabular-nums">Rp29.000</td>
                <td className="px-4 py-3 font-bold tabular-nums">Rp59.000</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold">Kuota worksheet</td>
                <td className="px-4 py-3 tabular-nums">3 worksheet / bulan</td>
                <td className="bg-[#f5f3ff]/70 px-4 py-3 tabular-nums">30 worksheet / bulan</td>
                <td className="px-4 py-3">Lebih tinggi</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold">Pilihan kategori</td>
                <td className="px-4 py-3">Semua kategori dasar</td>
                <td className="bg-[#f5f3ff]/70 px-4 py-3">Semua kategori lengkap</td>
                <td className="px-4 py-3">Semua kategori lengkap</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold">Desain sampul</td>
                <td className="px-4 py-3">Standar</td>
                <td className="bg-[#f5f3ff]/70 px-4 py-3">Sampul otomatis</td>
                <td className="px-4 py-3">Sampul khusus</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold">Download PDF A4</td>
                <td className="px-4 py-3">Termasuk</td>
                <td className="bg-[#f5f3ff]/70 px-4 py-3">Termasuk</td>
                <td className="px-4 py-3">Termasuk</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold">Akses fitur premium</td>
                <td className="px-4 py-3 text-[#5f5074]">Belum termasuk</td>
                <td className="bg-[#f5f3ff]/70 px-4 py-3 text-[#5f5074]">Belum termasuk</td>
                <td className="px-4 py-3 font-semibold text-[#a16207]">Termasuk</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Short Clarification Notes */}
      <section
        aria-label="Catatan Penting Langganan"
        className="rounded-3xl border border-pink-200/80 bg-[#fdf2f8] p-5 sm:p-8"
      >
        <h2 className="font-display text-lg font-bold text-[#2b213a] sm:text-xl">
          Catatan Transparansi Paket
        </h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <div>
            <p className="font-display text-sm font-bold text-[#be185d]">
              01. Belum Ada Tagihan Otomatis
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#5f5074]">
              Menekan tombol Pilih Paket hanya membuka halaman konfirmasi pilihan Anda tanpa menarik
              biaya atau meminta data kartu.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-bold text-[#6d28d9]">
              02. Verifikasi Sebelum Aktif
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#5f5074]">
              Untuk paket PRO dan PREMIUM, akses fitur berbayar hanya akan diaktifkan setelah
              pembayaran benar-benar diverifikasi.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-bold text-[#a16207]">
              03. Fitur Lama Tetap Bisa Dipakai
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#5f5074]">
              Generator worksheet, katalog produk, detail produk, profil lokal, sampul otomatis, dan
              Download PDF tetap berjalan normal.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
