import { Download } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export type AppView = 'generator' | 'catalog' | 'detail' | 'pricing' | 'plan-confirm' | 'profile';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: 'generator' | 'catalog' | 'pricing' | 'profile') => void;
  onDownloadPdf: () => void;
  isExporting: boolean;
  hasPages: boolean;
  onJumpToGuide: () => void;
}

export function Header({
  activeView,
  onSelectView,
  onDownloadPdf,
  isExporting,
  hasPages,
  onJumpToGuide,
}: HeaderProps) {
  const isCatalogActive = activeView === 'catalog' || activeView === 'detail';
  const isPricingActive = activeView === 'pricing' || activeView === 'plan-confirm';

  return (
    <header className="sticky top-0 z-30 h-[60px] w-full border-b border-purple-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand Logo + single-line wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('generator');
          }}
          className="font-display inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-[#2b213a] sm:text-xl"
        >
          <BrandLogo size={34} />
          <span>4MING STORE</span>
        </a>

        {/* Zone 2: Clean single-line text nav links (desktop) */}
        <nav className="hidden items-center gap-6 text-sm font-semibold text-[#5f5074] md:flex">
          <button
            type="button"
            onClick={() => onSelectView('generator')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d28d9] ${
              activeView === 'generator'
                ? 'border-[#6d28d9] text-[#6d28d9]'
                : 'border-transparent hover:text-[#6d28d9]'
            }`}
          >
            Generator
          </button>
          <button
            type="button"
            onClick={() => onSelectView('catalog')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d28d9] ${
              isCatalogActive
                ? 'border-[#be185d] text-[#be185d]'
                : 'border-transparent hover:text-[#be185d]'
            }`}
          >
            Katalog Produk
          </button>
          <button
            type="button"
            onClick={() => onSelectView('pricing')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d28d9] ${
              isPricingActive
                ? 'border-[#6d28d9] text-[#6d28d9]'
                : 'border-transparent hover:text-[#6d28d9]'
            }`}
          >
            Paket
          </button>
          <button
            type="button"
            onClick={() => onSelectView('profile')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d28d9] ${
              activeView === 'profile'
                ? 'border-[#a16207] text-[#a16207]'
                : 'border-transparent hover:text-[#a16207]'
            }`}
          >
            Profil
          </button>
          <button
            type="button"
            onClick={onJumpToGuide}
            className="shrink-0 whitespace-nowrap border-b-2 border-transparent py-1 transition-colors hover:text-[#6d28d9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d28d9]"
          >
            Panduan
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={!hasPages || isExporting}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#be185d] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9d174d] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#be185d]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isExporting ? 'Menyimpan...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
