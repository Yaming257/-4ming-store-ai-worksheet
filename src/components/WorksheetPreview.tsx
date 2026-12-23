import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  Loader2,
  Maximize2,
  X,
} from 'lucide-react';
import { COVER_ART_FRAME, COVER_DESIGNS } from '../lib/coverDesigns';
import { formatPeriodLabel, type PdfQuotaState } from '../lib/quotaService';
import { A4_HEIGHT, A4_WIDTH, renderPageSvg } from '../lib/svgPageRenderer';
import type { WorksheetPageData } from '../types/worksheet';

interface WorksheetPreviewProps {
  pages: WorksheetPageData[];
  currentIndex: number;
  onSelectIndex: (idx: number) => void;
  onDownloadPdf: () => void;
  isExporting: boolean;
  exportProgress: { current: number; total: number } | null;
  exportSuccessMessage: string | null;
  exportErrorMessage: string | null;
  usedAI: boolean;
  pdfQuota: PdfQuotaState;
  isLoggedIn: boolean;
  isEmailVerified: boolean;
  onOpenPricing: () => void;
  onOpenProfile: () => void;
}

function toSvgDataUrl(svgString: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}

// Percentage coordinates derived directly from COVER_ART_FRAME in coverDesigns.ts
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

interface PageCanvasProps {
  page: WorksheetPageData;
  svgUrl: string;
  alt: string;
  className?: string;
  showRibbonText?: boolean;
}

function PageCanvas({
  page,
  svgUrl,
  alt,
  className = '',
  showRibbonText = true,
}: PageCanvasProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const isCover = page.kind === 'cover' && page.config;
  const spec = isCover ? COVER_DESIGNS[page.config!.category] : null;

  useEffect(() => {
    setImgFailed(false);
  }, [spec?.imagePath]);

  return (
    <div className={`relative aspect-[794/1123] overflow-hidden bg-white ${className}`}>
      <img src={svgUrl} alt={alt} className="block h-full w-full object-contain" />
      {spec && !imgFailed && (
        <>
          <div
            style={{
              ...ART_STYLE,
              borderColor: spec.artFrameBorder,
            }}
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
          {showRibbonText && (
            <div
              style={RIBBON_STYLE}
              className="pointer-events-none absolute flex items-center justify-center rounded-full border-[2px] border-[#2b213a] bg-[#fef08a] px-2 text-center shadow-2xs"
            >
              <span className="font-display truncate text-[clamp(5px,2.1cqi,16px)] font-bold leading-none text-[#2b213a]">
                {spec.ribbonText}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function WorksheetPreview({
  pages,
  currentIndex,
  onSelectIndex,
  onDownloadPdf,
  isExporting,
  exportProgress,
  exportSuccessMessage,
  exportErrorMessage,
  usedAI,
  pdfQuota,
  isLoggedIn,
  isEmailVerified,
  onOpenPricing,
  onOpenProfile,
}: WorksheetPreviewProps) {
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Render SVG with hideFallbackArt only for cover so overlay artwork doesn't double-render behind it
  const pageUrls = useMemo(
    () =>
      pages.map((page) =>
        toSvgDataUrl(renderPageSvg(page, page.kind === 'cover' ? { hideFallbackArt: true } : undefined))
      ),
    [pages]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isZoomOpen) return;
      if (e.key === 'Escape') setIsZoomOpen(false);
      if (e.key === 'ArrowLeft' && currentIndex > 0) onSelectIndex(currentIndex - 1);
      if (e.key === 'ArrowRight' && currentIndex < pages.length - 1)
        onSelectIndex(currentIndex + 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isZoomOpen, currentIndex, onSelectIndex, pages.length]);

  const currentPage = pages[currentIndex];
  const currentUrl = pageUrls[currentIndex];

  if (pages.length === 0 || !currentPage) {
    return (
      <section
        id="pratinjau"
        className="flex min-h-[420px] items-center justify-center rounded-3xl border border-purple-200 bg-white p-8 text-center"
      >
        <p className="text-sm font-medium text-[#5f5074]">
          Belum ada worksheet. Silakan pilih kategori lalu tekan Buat Worksheet.
        </p>
      </section>
    );
  }

  const labelForPage = (p: WorksheetPageData) =>
    p.pageNumber === 0 ? 'Sampul' : `Hal ${p.pageNumber}`;

  const hasCoverPage = pages[0]?.kind === 'cover';
  const activityCount = hasCoverPage ? pages.length - 1 : pages.length;

  return (
    <section
      id="pratinjau"
      aria-label="Pratinjau Worksheet"
      className="flex flex-col rounded-3xl border border-purple-200/80 bg-white p-4 shadow-sm sm:p-6"
    >
      {/* Toolbar header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-display truncate text-xl font-bold text-[#2b213a] sm:text-2xl">
            {currentPage.pageNumber === 0
              ? 'Sampul Otomatis 4MING STORE'
              : `Halaman ${currentPage.pageNumber}: ${currentPage.title}`}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#5f5074] tabular-nums">
            Total {pages.length} halaman (
            {hasCoverPage ? `1 sampul + ${activityCount} lembar aktivitas` : `${activityCount} lembar aktivitas`}
            )
            {usedAI ? ' · Konten AI aktif' : ' · Siap cetak A4'}
          </p>
        </div>

        {/* View switcher & zoom */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#f5f3ff] p-1">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'single'
                  ? 'bg-white text-[#2b213a] shadow-xs'
                  : 'text-[#5f5074] hover:text-[#2b213a]'
              }`}
            >
              Satu Halaman
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'grid'
                  ? 'bg-white text-[#2b213a] shadow-xs'
                  : 'text-[#5f5074] hover:text-[#2b213a]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Semua ({pages.length})</span>
            </button>
          </div>

          {viewMode === 'single' && (
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              aria-label="Perbesar halaman"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-purple-200 bg-white text-[#2b213a] transition hover:bg-[#f5f3ff] focus-visible:outline-2 focus-visible:outline-[#6d28d9]"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Main Preview Canvas */}
      {viewMode === 'single' ? (
        <div>
          <div className="mx-auto max-w-[540px] rounded-2xl bg-[#faf7ff] p-2.5 sm:p-4">
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              aria-label="Ketuk untuk memperbesar pratinjau halaman"
              className="block w-full overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-purple-200/80 transition hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
            >
              <div className="[container-type:inline-size]">
                <PageCanvas
                  page={currentPage}
                  svgUrl={currentUrl}
                  alt={`Pratinjau ${labelForPage(currentPage)} - ${currentPage.title}`}
                />
              </div>
            </button>
          </div>

          {/* Prev / Next Navigation */}
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm font-bold text-[#2b213a] transition hover:bg-[#f5f3ff] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>

            <span className="whitespace-nowrap text-sm font-bold text-[#5f5074] tabular-nums">
              {currentIndex + 1} / {pages.length}
            </span>

            <button
              type="button"
              onClick={() => onSelectIndex(Math.min(pages.length - 1, currentIndex + 1))}
              disabled={currentIndex === pages.length - 1}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm font-bold text-[#2b213a] transition hover:bg-[#f5f3ff] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Horizontal Thumbnail Strip */}
          <div className="mt-4 flex gap-2.5 overflow-x-auto pb-2">
            {pages.map((p, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  className={`shrink-0 rounded-xl border-2 p-1 text-center transition focus-visible:outline-2 focus-visible:outline-[#6d28d9] ${
                    active
                      ? 'border-[#6d28d9] bg-[#f5f3ff]'
                      : 'border-purple-100 bg-white hover:border-purple-300'
                  }`}
                >
                  <div className="w-[60px]">
                    <PageCanvas
                      page={p}
                      svgUrl={pageUrls[idx]}
                      alt={labelForPage(p)}
                      className="rounded-md"
                      showRibbonText={false}
                    />
                  </div>
                  <span
                    className={`mt-1 block whitespace-nowrap text-[11px] font-bold tabular-nums ${
                      active ? 'text-[#6d28d9]' : 'text-[#5f5074]'
                    }`}
                  >
                    {labelForPage(p)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Grid overview showing all pages */
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#faf7ff] p-3 sm:grid-cols-3 lg:grid-cols-3">
          {pages.map((p, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectIndex(idx);
                  setViewMode('single');
                }}
                className={`group overflow-hidden rounded-2xl border-2 bg-white p-2 text-left transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#6d28d9] ${
                  active ? 'border-[#6d28d9]' : 'border-purple-100 hover:border-pink-300'
                }`}
              >
                <div className="[container-type:inline-size]">
                  <PageCanvas
                    page={p}
                    svgUrl={pageUrls[idx]}
                    alt={`${labelForPage(p)} - ${p.title}`}
                    className="rounded-lg"
                    showRibbonText={false}
                  />
                </div>
                <div className="mt-2 px-1">
                  <span className="block truncate text-xs font-bold text-[#2b213a]">
                    {labelForPage(p)}
                  </span>
                  <span className="block truncate text-[11px] text-[#5f5074]">{p.title}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Download PDF CTA & Live Progress */}
      <div className="mt-5 border-t border-purple-100 pt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          {pdfQuota.unlimited ? (
            <span className="font-semibold text-[#6d28d9]">
              Akses admin: unduh PDF tanpa batas kuota.
            </span>
          ) : !isLoggedIn ? (
            <>
              <span className="font-medium text-[#5f5074]">
                Masuk &amp; verifikasi email untuk unduh PDF (GRATIS 3 PDF/bulan).
              </span>
              <button
                type="button"
                onClick={onOpenProfile}
                className="font-bold text-[#6d28d9] underline-offset-2 hover:underline"
              >
                Masuk / Daftar
              </button>
            </>
          ) : !isEmailVerified ? (
            <>
              <span className="font-semibold text-[#a16207]">
                Verifikasi email terlebih dahulu untuk mengunduh PDF.
              </span>
              <button
                type="button"
                onClick={onOpenProfile}
                className="font-bold text-[#a16207] underline-offset-2 hover:underline"
              >
                Buka Profil
              </button>
            </>
          ) : (
            <>
              <span
                className={`font-semibold tabular-nums ${
                  pdfQuota.remaining === 0 ? 'text-rose-700' : 'text-[#5f5074]'
                }`}
              >
                Sisa kuota {formatPeriodLabel(pdfQuota.periodKey)}:{' '}
                <strong className={pdfQuota.remaining === 0 ? 'text-rose-700' : 'text-[#2b213a]'}>
                  {pdfQuota.loaded ? `${pdfQuota.remaining} / ${pdfQuota.limit} PDF` : `maks ${pdfQuota.limit} PDF`}
                </strong>
              </span>
              {pdfQuota.remaining === 0 && (
                <button
                  type="button"
                  onClick={onOpenPricing}
                  className="font-bold text-[#be185d] underline-offset-2 hover:underline"
                >
                  Upgrade Paket
                </button>
              )}
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isExporting}
          className="inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#be185d] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#9d174d] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#be185d]"
        >
          {isExporting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span className="tabular-nums">
                Menyiapkan PDF ({exportProgress?.current ?? 1}/{exportProgress?.total ?? pages.length})...
              </span>
            </>
          ) : (
            <>
              <Download className="h-5 w-5" aria-hidden="true" />
              <span>Download PDF ({pages.length} Halaman A4)</span>
            </>
          )}
        </button>

        {isExporting && exportProgress && (
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#fdf2f8]">
            <div
              className="h-full rounded-full bg-[#be185d] transition-all duration-150"
              style={{
                width: `${Math.round((exportProgress.current / exportProgress.total) * 100)}%`,
              }}
            />
          </div>
        )}

        {exportSuccessMessage && !isExporting && (
          <p className="mt-3 rounded-xl bg-[#f5f3ff] px-3.5 py-2.5 text-center text-xs font-semibold text-[#6d28d9]">
            {exportSuccessMessage}
          </p>
        )}

        {exportErrorMessage && !isExporting && (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-center text-xs font-semibold text-rose-800"
          >
            {exportErrorMessage}
          </p>
        )}
      </div>

      {/* Fullscreen Zoom Modal */}
      {isZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Penuh Halaman"
          className="fixed inset-0 z-50 flex flex-col bg-[#2b213a]/90 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 pb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="truncate text-sm font-bold sm:text-base">
              {labelForPage(currentPage)} · {currentPage.title}
            </span>
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              aria-label="Tutup pratinjau"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div
            className="mx-auto flex min-h-0 w-full max-w-xl flex-1 items-center justify-center overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full [container-type:inline-size]">
              <PageCanvas
                page={currentPage}
                svgUrl={currentUrl}
                alt={currentPage.title}
                className="rounded-xl shadow-2xl"
              />
            </div>
          </div>
          <div
            className="mx-auto mt-3 flex w-full max-w-sm items-center justify-between gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onSelectIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-white px-4 text-sm font-bold text-[#2b213a] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>
            <span className="text-sm font-bold text-white tabular-nums">
              {currentIndex + 1} / {pages.length}
            </span>
            <button
              type="button"
              onClick={() => onSelectIndex(Math.min(pages.length - 1, currentIndex + 1))}
              disabled={currentIndex === pages.length - 1}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-white px-4 text-sm font-bold text-[#2b213a] disabled:opacity-40"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
