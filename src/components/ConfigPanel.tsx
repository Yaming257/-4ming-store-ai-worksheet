import {
  BookOpen,
  Calculator,
  Loader2,
  Palette,
  PenTool,
  Pencil,
  Wand2,
} from 'lucide-react';
import { COVER_DESIGNS, getDefaultCoverTitle } from '../lib/coverDesigns';
import type { AgeGroup, Category, PageCount, Theme, WorksheetConfig } from '../types/worksheet';

interface ConfigPanelProps {
  config: WorksheetConfig;
  onChange: (next: WorksheetConfig) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  errorMessage: string | null;
  onUseInstantMode: () => void;
}

const CATEGORIES: Array<{
  value: Category;
  label: string;
  desc: string;
  icon: typeof Calculator;
}> = [
  { value: 'Berhitung', label: 'Berhitung', desc: 'Angka & hitung', icon: Calculator },
  { value: 'Membaca', label: 'Membaca', desc: 'Huruf & suku kata', icon: BookOpen },
  { value: 'Menulis', label: 'Menulis', desc: 'Tebalkan & salin', icon: Pencil },
  { value: 'Mewarnai', label: 'Mewarnai', desc: 'Sketsa siap warnai', icon: Palette },
  { value: 'Menggambar', label: 'Menggambar', desc: 'Langkah & kanvas', icon: PenTool },
];

const AGE_GROUPS: Array<{ value: AgeGroup; label: string; sub: string }> = [
  { value: '3-4', label: '3–4 tahun', sub: 'PAUD awal' },
  { value: '5-6', label: '5–6 tahun', sub: 'TK A / B' },
  { value: '7-8', label: '7–8 tahun', sub: 'TK besar / SD 1' },
];

const THEMES: Theme[] = ['Hewan', 'Buah', 'Kendaraan', 'Angka', 'Huruf', 'Alam'];

const PAGE_COUNTS: PageCount[] = [5, 10, 20];

export function ConfigPanel({
  config,
  onChange,
  onGenerate,
  isGenerating,
  errorMessage,
  onUseInstantMode,
}: ConfigPanelProps) {
  return (
    <section
      id="pengaturan"
      aria-label="Pengaturan Worksheet"
      className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5">
        <h2 className="font-display text-xl font-bold text-[#2b213a] sm:text-2xl">
          Atur Lembar Kerja
        </h2>
        <p className="mt-1 text-sm text-[#5f5074]">
          Pilih materi belajar anak lalu tekan tombol Buat Worksheet.
        </p>
      </div>

      <div className="space-y-6">
        {/* 1. Kategori */}
        <fieldset>
          <legend className="mb-2.5 text-sm font-bold text-[#2b213a]">1. Pilih Kategori</legend>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
            {CATEGORIES.map((item) => {
              const Icon = item.icon;
              const active = config.category === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChange({ ...config, category: item.value })}
                  aria-pressed={active}
                  className={`flex min-h-[56px] items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9] ${
                    active
                      ? 'border-[#6d28d9] bg-[#f5f3ff] text-[#2b213a] shadow-xs'
                      : 'border-purple-100 bg-white text-[#5f5074] hover:border-purple-300 hover:bg-[#fdf2f8]/50'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      active ? 'bg-[#6d28d9] text-white' : 'bg-[#f5f3ff] text-[#6d28d9]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-[#2b213a]">
                      {item.label}
                    </span>
                    <span className="block truncate text-xs text-[#5f5074]">{item.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 2. Usia */}
        <fieldset>
          <legend className="mb-2.5 text-sm font-bold text-[#2b213a]">2. Pilih Usia Anak</legend>
          <div className="grid grid-cols-3 gap-2">
            {AGE_GROUPS.map((age) => {
              const active = config.ageGroup === age.value;
              return (
                <button
                  key={age.value}
                  type="button"
                  onClick={() => onChange({ ...config, ageGroup: age.value })}
                  aria-pressed={active}
                  className={`flex min-h-[56px] flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#be185d] ${
                    active
                      ? 'border-[#be185d] bg-[#fdf2f8] text-[#be185d]'
                      : 'border-purple-100 bg-white text-[#2b213a] hover:border-pink-300 hover:bg-[#fdf2f8]/40'
                  }`}
                >
                  <span className="whitespace-nowrap text-sm font-bold tabular-nums">
                    {age.label}
                  </span>
                  <span className="whitespace-nowrap text-[11px] font-medium text-[#5f5074]">
                    {age.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 3. Tema */}
        <fieldset>
          <legend className="mb-2.5 text-sm font-bold text-[#2b213a]">3. Pilih Tema</legend>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((theme) => {
              const active = config.theme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  onClick={() => onChange({ ...config, theme })}
                  aria-pressed={active}
                  className={`min-h-[46px] rounded-2xl border px-3 py-2 text-center text-sm font-bold whitespace-nowrap transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9] ${
                    active
                      ? 'border-[#a16207] bg-[#fef08a] text-[#2b213a]'
                      : 'border-purple-100 bg-white text-[#5f5074] hover:border-yellow-400 hover:bg-[#fefce8]'
                  }`}
                >
                  {theme}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 4. Jumlah Halaman */}
        <fieldset>
          <legend className="mb-2.5 text-sm font-bold text-[#2b213a]">
            4. Jumlah Halaman Aktivitas
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {PAGE_COUNTS.map((count) => {
              const active = config.pageCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => onChange({ ...config, pageCount: count })}
                  aria-pressed={active}
                  className={`flex min-h-[50px] flex-col items-center justify-center rounded-2xl border px-2 py-2 transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9] ${
                    active
                      ? 'border-[#6d28d9] bg-[#6d28d9] text-white'
                      : 'border-purple-100 bg-white text-[#2b213a] hover:border-purple-300 hover:bg-[#f5f3ff]'
                  }`}
                >
                  <span className="whitespace-nowrap text-sm font-bold tabular-nums">
                    {count} halaman
                  </span>
                  <span
                    className={`whitespace-nowrap text-[11px] font-medium ${
                      active ? 'text-purple-100' : 'text-[#5f5074]'
                    }`}
                  >
                    {config.includeCover ? '+ 1 sampul' : 'tanpa sampul'}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Automatic Cover Design Section */}
        <div className="space-y-3 rounded-2xl border border-yellow-300/80 bg-[#fefce8] p-3.5">
          <div className="flex items-center gap-3">
            <img
              src={COVER_DESIGNS[config.category].imagePath}
              alt={COVER_DESIGNS[config.category].imageAlt}
              referrerPolicy="no-referrer"
              className="h-14 w-[74px] shrink-0 rounded-xl border border-purple-200 bg-white object-cover"
            />
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-[#2b213a]">
                Desain Sampul Otomatis
              </span>
              <span className="block truncate text-xs font-medium text-[#5f5074]">
                {COVER_DESIGNS[config.category].styleName} · {config.category}
              </span>
            </div>
            <label className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center">
              <input
                type="checkbox"
                aria-label="Sertakan sampul otomatis 4MING STORE"
                checked={config.includeCover}
                onChange={(e) => onChange({ ...config, includeCover: e.target.checked })}
                className="h-5 w-5 accent-[#6d28d9]"
              />
            </label>
          </div>

          {config.includeCover && (
            <div>
              <label
                htmlFor="customCoverTitleInput"
                className="mb-1 block text-xs font-bold text-[#2b213a]"
              >
                Judul Sampul <span className="font-normal text-[#5f5074]">(otomatis jika kosong)</span>
              </label>
              <input
                id="customCoverTitleInput"
                type="text"
                maxLength={48}
                value={config.customCoverTitle}
                onChange={(e) => onChange({ ...config, customCoverTitle: e.target.value })}
                placeholder={getDefaultCoverTitle(config.category, config.theme)}
                className="min-h-[42px] w-full rounded-xl border border-yellow-300 bg-white px-3 text-sm font-medium text-[#2b213a] placeholder:text-[#8b7aa3] focus:border-[#6d28d9] focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
              />
            </div>
          )}
        </div>

        {/* Optional Child Name on Cover */}
        <div>
          <label htmlFor="childNameInput" className="mb-1.5 block text-sm font-bold text-[#2b213a]">
            Nama Anak di Sampul <span className="font-normal text-[#5f5074]">(opsional)</span>
          </label>
          <input
            id="childNameInput"
            type="text"
            maxLength={32}
            value={config.childName}
            onChange={(e) => onChange({ ...config, childName: e.target.value })}
            placeholder="Contoh: Aisyah Putri"
            className="min-h-[46px] w-full rounded-2xl border border-purple-200 bg-[#faf7ff] px-4 text-sm font-medium text-[#2b213a] placeholder:text-[#8b7aa3] focus:border-[#6d28d9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ddd6fe]"
          />
        </div>

        {/* AI Variation Toggle */}
        <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-2xl border border-pink-200/80 bg-[#fdf2f8] px-4 py-3">
          <div className="min-w-0">
            <span className="block text-sm font-bold text-[#2b213a]">
              Variasi Soal &amp; Instruksi AI
            </span>
            <span className="block text-xs text-[#5f5074]">
              Buat judul, kalimat, dan ide cerita baru otomatis.
            </span>
          </div>
          <input
            type="checkbox"
            checked={config.useAI}
            onChange={(e) => onChange({ ...config, useAI: e.target.checked })}
            className="h-5 w-5 shrink-0 accent-[#be185d]"
          />
        </label>

        {/* Real error message from AI route if any */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-300 bg-rose-50 p-3.5 text-sm text-rose-900"
          >
            <p className="font-semibold">Belum bisa terhubung ke AI</p>
            <p className="mt-1 text-xs leading-relaxed text-rose-800">{errorMessage}</p>
            <button
              type="button"
              onClick={onUseInstantMode}
              className="mt-2.5 min-h-[38px] rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#be185d] ring-1 ring-rose-300 transition hover:bg-rose-100"
            >
              Gunakan Paket Instan Tanpa AI
            </button>
          </div>
        )}

        {/* Primary Generate Button */}
        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#6d28d9] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#5b21b6] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Membuat Worksheet...</span>
            </>
          ) : (
            <>
              <Wand2 className="h-5 w-5" aria-hidden="true" />
              <span>Buat Worksheet</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
