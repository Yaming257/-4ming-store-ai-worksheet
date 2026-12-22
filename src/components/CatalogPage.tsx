import { useState } from 'react';
import { ArrowRight, Eye } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { CatalogProduct } from '../data/catalog';
import { COVER_DESIGNS } from '../lib/coverDesigns';

interface CatalogPageProps {
  products: CatalogProduct[];
  onViewProduct: (product: CatalogProduct) => void;
  onCreateNow: (product: CatalogProduct) => void;
}

function ProductCardImage({ product }: { product: CatalogProduct }) {
  const [failed, setFailed] = useState(false);
  const design = COVER_DESIGNS[product.category];

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
      {!failed ? (
        <img
          src={design.imagePath}
          alt={design.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#fdf2f8] via-[#fefce8] to-[#f5f3ff] p-4 text-center">
          <span className="font-display text-lg font-bold text-[#2b213a]">{product.name}</span>
        </div>
      )}
    </div>
  );
}

export function CatalogPage({ products, onViewProduct, onCreateNow }: CatalogPageProps) {
  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <section className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <BrandLogo size={44} />
          <div className="min-w-0">
            <p className="font-display text-base font-bold text-[#2b213a] sm:text-lg">
              4MING STORE
            </p>
            <p className="text-xs font-semibold text-[#be185d] sm:text-sm">
              Belajar Lebih Mudah, Bermain Lebih Seru!
            </p>
          </div>
        </div>
        <h1 className="font-display mt-4 text-balance text-3xl font-bold leading-tight text-[#2b213a] sm:text-4xl">
          Katalog Produk Interaktif
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#5f5074] sm:text-base">
          Pilih paket lembar kerja TK dan PAUD berbahasa Indonesia sesuai kebutuhan belajar anak.
          Lihat detail manfaat dan contoh halamannya, atau tekan tombol Buat Sekarang untuk
          langsung membuat PDF dengan sampul otomatis 4MING STORE.
        </p>
      </section>

      {/* Product Cards Grid */}
      <section aria-label="Daftar Paket Produk Worksheet">
        {products.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-purple-200 bg-white p-8 text-center">
            <p className="font-display text-lg font-bold text-[#2b213a]">
              Belum ada produk di katalog
            </p>
            <p className="mt-1 text-sm text-[#5f5074]">
              Tambahkan paket baru melalui Panel Admin di bagian bawah halaman.
            </p>
          </div>
        ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className={`group flex flex-col overflow-hidden rounded-3xl border ${product.borderColor} bg-white shadow-xs transition hover:shadow-md`}
            >
              <button
                type="button"
                onClick={() => onViewProduct(product)}
                aria-label={`Lihat detail ${product.name}`}
                className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#6d28d9]"
              >
                <ProductCardImage product={product} />
              </button>

              <div className="flex flex-1 flex-col p-5">
                <p className={`text-xs font-bold ${product.accentText}`}>
                  {product.category} · Usia {product.ageRange}
                </p>

                <h2 className="font-display mt-1.5 text-xl font-bold text-[#2b213a]">
                  {product.name}
                </h2>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5f5074]">
                  {product.shortDescription}
                </p>

                <p className="mt-3 text-xs font-medium text-[#5f5074]">
                  5, 10, atau 20 halaman · Sampul otomatis A4
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onViewProduct(product)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-purple-200 bg-[#faf7ff] px-3 py-2 text-xs font-bold text-[#2b213a] transition hover:border-purple-300 hover:bg-[#f5f3ff] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
                  >
                    <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>LIHAT PRODUK</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onCreateNow(product)}
                    className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl ${product.buttonBg} ${product.buttonHover} px-3 py-2 text-xs font-bold text-white shadow-xs transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]`}
                  >
                    <span>BUAT SEKARANG</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        )}
      </section>
    </div>
  );
}
