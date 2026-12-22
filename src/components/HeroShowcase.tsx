import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const HERO_ART_PATH = '/src/assets/images/worksheet_hero_art_1797851464100.jpg';

export function HeroShowcase() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="top"
      className="overflow-hidden rounded-3xl border border-pink-200/80 bg-white shadow-sm"
    >
      <div className="grid items-stretch md:grid-cols-12">
        <div className="flex flex-col justify-center p-5 sm:p-8 md:col-span-7">
          <div className="flex items-center gap-3.5">
            <BrandLogo size={54} />
            <div className="min-w-0">
              <p className="font-display text-xl font-bold leading-tight tracking-tight text-[#2b213a] sm:text-2xl">
                4MING STORE
              </p>
              <p className="text-sm font-semibold text-[#be185d] sm:text-base">
                Belajar Lebih Mudah, Bermain Lebih Seru!
              </p>
            </div>
          </div>

          <h1 className="font-display mt-5 text-balance text-3xl font-bold leading-tight text-[#2b213a] sm:text-4xl">
            4MING STORE AI WORKSHEET
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#5f5074] sm:text-base">
            Generator lembar kerja anak TK dan PAUD berbahasa Indonesia untuk usia 3–8 tahun,
            lengkap dengan desain sampul otomatis dan ekspor PDF ukuran A4 siap cetak langsung dari
            HP Android.
          </p>
          <p className="mt-4 text-xs font-semibold text-[#6d28d9]">
            Berhitung · Membaca · Menulis · Mewarnai · Menggambar
          </p>
        </div>

        <div className="relative min-h-[210px] bg-[#fdf2f8] md:col-span-5 md:min-h-[240px]">
          {!imageError ? (
            <img
              src={HERO_ART_PATH}
              alt="Ilustrasi lembar kerja anak TK dan PAUD dengan pensil warna pastel pink, kuning, dan ungu"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover md:h-full"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#fdf2f8] via-[#fefce8] to-[#f5f3ff] p-6 text-center">
              <BookOpen className="h-12 w-12 text-[#6d28d9]" aria-hidden="true" />
              <span className="font-display mt-2 text-base font-bold text-[#2b213a]">
                Siap Cetak A4
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
