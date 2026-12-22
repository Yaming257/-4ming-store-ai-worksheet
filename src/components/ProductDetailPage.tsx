import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, X } from 'lucide-react';
import type { CatalogProduct } from '../data/catalog';
import { COVER_ART_FRAME, COVER_DESIGNS } from '../lib/coverDesigns';
import { A4_HEIGHT, A4_WIDTH, renderPageSvg } from '../lib/svgPageRenderer';
import { generateWorksheetPages } from '../lib/worksheetGenerator';
import type { Theme, WorksheetPageData } from '../types/worksheet';

interface ProductDetailPageProps {
  product: CatalogProduct;
  onBack: () => void;
  onCreateNow: (product: CatalogProduct, theme: Theme) => void;
}

function toSvgDataUrl(svgString: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}

const ART_STYLE = {
  left: `${(COVER_ART_FRAME.x / A4_WIDTH) * 100}%`,
  top: `${(COVER_ART_FRAME.y / A4_HEIGHT) * 100}%`,
  width: `${(COVER_ART_FRAME.w / A4_WIDTH) * 100}%`,
  height: `${(COVER_ART_FRAME.h / A4_HEIGHT) * 100}%`,
  borderRadius: `${(COVER_ART_FRAME.rx / COVER_ART_FRAME.w) * 100}% / ${(COVER_ART_FRAME.rx / COVER_ART_FRAME.h) * 100}%`,
};

const RIBBON_STYLE = {
  left: `${((A4_WIDTH / 2 - 172) / A4_WIDTH) * 100}%`,
  top: `${(758 / A4_HEIGHT) * 100}%`,
  width: `${(344 / A4_WIDTH) * 100}%`,
  height: `${(44 / A4_HEIGHT) * 100}%`,
};

function SamplePageFrame({
  page,
  svgUrl,
  onOpen,
}: {
  page: WorksheetPageData;
  svgUrl: string;
  onOpen?: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const spec = page.kind === 'cover' && page.config ? COVER_DESIGNS[page.config.category] : null;

  useEffect(() => {
    setImgFailed(false);
  }, [spec?.imagePath]);

  const content = (
    <div className="relative aspect-[794/1123] w-full overflow-hidden rounded-xl bg-white [container-type:inline-size]">
      <img
        src={svgUrl}
        alt={`Contoh ${page.pageNumber === 0 ? 'Sampul' : `Halaman ${page.pageNumber}`} - ${page.title}`}
        className="block h-full w-full object-contain"
      />
      {spec && !imgFailed && (
        <>
          <div
            style={{ ...ART_STYLE, borderColor: spec.artFrameBorder }}
            className="pointer-events-none absolute overflow-hidden border bg-white"
          >
            <img
              src={spec.imagePath}
              alt={spec.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          </div>
          <div
            style={RIBBON_STYLE}
            className="pointer-events-none absolute flex items-center justify-center rounded-full border-[2px] border-[#2b213a] bg-[#fef08a] px-2 text-center"
          >
            <span className="font-display truncate text-[clamp(6px,2.2cqi,15px)] font-bold leading-none text-[#2b213a]">
              {spec.ribbonText}
            </span>
          </div>
        </>
      )}
    </div>
  );

  if (!onOpen) return content;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="block w-full overflow-hidden rounded-2xl border border-purple-200 bg-[#faf7ff] p-2 text-left transition hover:border-[#6d28d9] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
    >
      {content}
      <span className="mt-2 block truncate px-1 text-xs font-bold text-[#2b213a]">
        {page.pageNumber === 0 ? 'Sampul Otomatis 4MING STORE' : `Contoh Hal ${page.pageNumber}`}
      </span>
      <span className="block truncate px-1 text-[11px] text-[#5f5074]">{page.title}</span>
    </button>
  );
}

export function ProductDetailPage({ product, onBack, onCreateNow }: ProductDetailPageProps) {
  const [selectedTheme, setSelectedTheme] = useState<Theme>(product.defaultTheme);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [zoomSampleIndex, setZoomSampleIndex] = useState<number | null>(null);

  useEffect(() => {
    setSelectedTheme(product.defaultTheme);
    setHeroImgFailed(false);
    setZoomSampleIndex(null);
  }, [product.id, product.defaultTheme]);

  const design = COVER_DESIGNS[product.category];

  // Real sample pages generated using the exact live worksheet engine (cover + first 2 activity pages)
  const samplePages = useMemo(() => {
    const generated = generateWorksheetPages(
      {
        category: product.category,
        ageGroup: product.defaultAgeGroup,
        theme: selectedTheme,
        pageCount: 5,
        childName: '',
        useAI: false,
        includeCover: true,
        customCoverTitle: '',
      },
      7072026
    );
    return generated.slice(0, 3);
  }, [product.category, product.defaultAgeGroup, selectedTheme]);

  const sampleUrls = useMemo(
    () =>
      samplePages.map((p) =>
        toSvgDataUrl(renderPageSvg(p, p.kind === 'cover' ? { hideFallbackArt: true } : undefined))
      ),
    [samplePages]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomSampleIndex(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm font-bold text-[#2b213a] transition hover:bg-[#f5f3ff] active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Katalog</span>
        </button>
      </div>

      {/* Product Hero Split */}
      <section className="overflow-hidden rounded-3xl border border-purple-200/80 bg-white shadow-sm">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className={`${product.cardTint} flex items-center justify-center p-4 sm:p-6 lg:col-span-5`}>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
              {!heroImgFailed ? (
                <img
                  src={design.imagePath}
                  alt={design.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#fdf2f8] via-[#fefce8] to-[#f5f3ff] p-6 text-center">
                  <span className="font-display text-xl font-bold text-[#2b213a]">
                    {product.name}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center p-5 sm:p-8 lg:col-span-7">
            <p className={`text-xs font-bold ${product.accentText}`}>
              4MING STORE · {product.category} · Usia {product.ageRange}
            </p>
            <h1 className="font-display mt-2 text-balance text-3xl font-bold text-[#2b213a] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5f5074] sm:text-base">
              {product.fullDescription}
            </p>

            {/* Activity Highlights */}
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {product.activityHighlights.map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm text-[#2b213a]">
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${product.accentText}`}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onCreateNow(product, selectedTheme)}
                className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl ${product.buttonBg} ${product.buttonHover} px-6 py-3 text-base font-bold text-white shadow-sm transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]`}
              >
                <span>BUAT SEKARANG</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-purple-200 bg-[#faf7ff] px-5 py-3 text-sm font-bold text-[#2b213a] transition hover:bg-[#f5f3ff]"
              >
                Lihat Paket Lain
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Benefits */}
      <section className="rounded-3xl border border-yellow-200 bg-[#fefce8] p-5 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">
          Manfaat Pembelajaran untuk Anak
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {product.benefits.map((benefit, idx) => (
            <div key={benefit} className="rounded-2xl border border-yellow-200/80 bg-white p-4">
              <p className={`font-display text-base font-bold ${product.accentText}`}>
                0{idx + 1}. Manfaat Utama
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5f5074]">{benefit}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Real Worksheet Samples */}
      <section className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">
              Contoh Halaman Worksheet
            </h2>
            <p className="mt-1 text-sm text-[#5f5074]">
              Ketuk halaman mana saja untuk memperbesar. Anda bisa mencoba tema lain di sebelah
              kanan.
            </p>
          </div>

          {/* Interactive Sample Theme Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#f5f3ff] p-1">
            {product.sampleThemes.map((t) => {
              const active = selectedTheme === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTheme(t)}
                  className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-white text-[#2b213a] shadow-xs'
                      : 'text-[#5f5074] hover:text-[#2b213a]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {samplePages.map((p, idx) => (
            <SamplePageFrame
              key={`${p.id}-${selectedTheme}`}
              page={p}
              svgUrl={sampleUrls[idx]}
              onOpen={() => setZoomSampleIndex(idx)}
            />
          ))}
        </div>
      </section>

      {/* Fullscreen Zoom for sample */}
      {zoomSampleIndex !== null && samplePages[zoomSampleIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Contoh Worksheet"
          className="fixed inset-0 z-50 flex flex-col bg-[#2b213a]/90 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setZoomSampleIndex(null)}
        >
          <div
            className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 pb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="truncate text-sm font-bold sm:text-base">
              {samplePages[zoomSampleIndex].pageNumber === 0
                ? 'Sampul Otomatis 4MING STORE'
                : `Contoh Halaman ${samplePages[zoomSampleIndex].pageNumber} · ${samplePages[zoomSampleIndex].title}`}
            </span>
            <button
              type="button"
              onClick={() => setZoomSampleIndex(null)}
              aria-label="Tutup contoh worksheet"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div
            className="mx-auto flex min-h-0 w-full max-w-lg flex-1 items-center justify-center overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <SamplePageFrame
              page={samplePages[zoomSampleIndex]}
              svgUrl={sampleUrls[zoomSampleIndex]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
