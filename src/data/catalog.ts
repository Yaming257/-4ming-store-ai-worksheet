import type { AgeGroup, Category, Theme } from '../types/worksheet';

export interface CatalogProduct {
  id: string;
  category: Category;
  name: string;
  shortDescription: string;
  fullDescription: string;
  ageRange: string;
  defaultAgeGroup: AgeGroup;
  defaultTheme: Theme;
  sampleThemes: Theme[];
  benefits: string[];
  activityHighlights: string[];
  cardTint: string;
  borderColor: string;
  accentText: string;
  buttonBg: string;
  buttonHover: string;
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'paket-pintar-berhitung',
    category: 'Berhitung',
    name: 'Paket Pintar Berhitung',
    shortDescription:
      'Latihan mengenal angka, menghitung gambar, penjumlahan, pengurangan, urutan, dan soal cerita visual.',
    fullDescription:
      'Paket lembar kerja berhitung bertahap yang dirancang khusus agar anak TK dan PAUD memahami konsep angka secara visual dan menyenangkan. Setiap paket sudah termasuk sampul otomatis 4MING STORE ukuran A4 portrait.',
    ageRange: '3–8 tahun',
    defaultAgeGroup: '5-6',
    defaultTheme: 'Hewan',
    sampleThemes: ['Hewan', 'Buah', 'Angka'],
    benefits: [
      'Mengenal angka dan jumlah benda secara konkret melalui ilustrasi ceria.',
      'Melatih logika penjumlahan, pengurangan sederhana, dan perbandingan jumlah.',
      'Membiasakan anak berpikir runtut lewat latihan urutan angka dan soal cerita.',
    ],
    activityHighlights: [
      'Hitung banyak gambar & tulis angkanya',
      'Penjumlahan dan pengurangan visual',
      'Lengkapi urutan angka yang kosong',
      'Bandingkan kelompok gambar & soal cerita mini',
    ],
    cardTint: 'bg-[#f5f3ff]',
    borderColor: 'border-purple-200',
    accentText: 'text-[#6d28d9]',
    buttonBg: 'bg-[#6d28d9]',
    buttonHover: 'hover:bg-[#5b21b6]',
  },
  {
    id: 'paket-pintar-membaca',
    category: 'Membaca',
    name: 'Paket Pintar Membaca',
    shortDescription:
      'Kenali huruf awal, pasangkan gambar dengan kata, eja suku kata, dan pahami kalimat pendek ceria.',
    fullDescription:
      'Dirancang untuk menumbuhkan rasa senang membaca sejak dini dengan kosakata Bahasa Indonesia yang akrab di keseharian anak. Dilengkapi sampul otomatis 4MING STORE siap cetak A4.',
    ageRange: '3–8 tahun',
    defaultAgeGroup: '5-6',
    defaultTheme: 'Buah',
    sampleThemes: ['Buah', 'Hewan', 'Huruf'],
    benefits: [
      'Mempercepat pengenalan huruf awal dan bunyi vokal maupun konsonan.',
      'Membantu kelancaran mengeja suku kata tanpa membuat anak cepat lelah.',
      'Melatih pemahaman bacaan sederhana dan menyusun kata acak menjadi kalimat.',
    ],
    activityHighlights: [
      'Temukan dan lingkari huruf awal gambar',
      'Tarik garis pasangan gambar dengan kata',
      'Eja suku kata & lengkapi huruf yang hilang',
      'Baca kalimat pendek dan jawab pertanyaan',
    ],
    cardTint: 'bg-[#fdf2f8]',
    borderColor: 'border-pink-200',
    accentText: 'text-[#be185d]',
    buttonBg: 'bg-[#be185d]',
    buttonHover: 'hover:bg-[#9d174d]',
  },
  {
    id: 'paket-pintar-menulis',
    category: 'Menulis',
    name: 'Paket Pintar Menulis',
    shortDescription:
      'Latihan menebalkan garis dasar, huruf besar & kecil, kata bertema, hingga menyalin kalimat rapi.',
    fullDescription:
      'Pendamping belajar menulis dengan garis bantu tiga tingkat dan titik-titik putus yang jelas agar mudah diikuti tangan kecil anak. Lengkap dengan sampul otomatis 4MING STORE siap cetak A4.',
    ageRange: '3–8 tahun',
    defaultAgeGroup: '3-4',
    defaultTheme: 'Huruf',
    sampleThemes: ['Huruf', 'Buah', 'Kendaraan'],
    benefits: [
      'Menguatkan otot jari dan koordinasi mata-tangan (motorik halus).',
      'Membiasakan arah tarikan garis dan proporsi huruf besar serta kecil.',
      'Meningkatkan kerapian spasi antar kata saat menyalin kalimat pendek.',
    ],
    activityHighlights: [
      'Tebalkan garis lurus, gelombang, zig-zag, dan lingkaran',
      'Tebalkan huruf kapital dan huruf kecil bergaris bantu',
      'Tebalkan serta salin kata sederhana bertema',
      'Latihan menyalin kalimat pendek dengan rapi',
    ],
    cardTint: 'bg-[#fefce8]',
    borderColor: 'border-yellow-300/80',
    accentText: 'text-[#a16207]',
    buttonBg: 'bg-[#a16207]',
    buttonHover: 'hover:bg-[#854d0e]',
  },
  {
    id: 'paket-pintar-mewarnai',
    category: 'Mewarnai',
    name: 'Paket Pintar Mewarnai',
    shortDescription:
      'Kumpulan ilustrasi garis tegas hitam-putih ukuran besar yang siap diwarnai dengan krayon atau pensil warna.',
    fullDescription:
      'Halaman mewarnai dengan garis tebal yang ramah untuk anak pemula sehingga tidak mudah keluar garis. Setiap lembar dilengkapi panduan saran warna pastel dan label kata sederhana.',
    ageRange: '3–8 tahun',
    defaultAgeGroup: '3-4',
    defaultTheme: 'Alam',
    sampleThemes: ['Alam', 'Hewan', 'Buah'],
    benefits: [
      'Melatih konsentrasi, kesabaran, dan kontrol tangan saat menggerakkan krayon.',
      'Mengenalkan kombinasi warna ceria dan merangsang ekspresi diri anak.',
      'Membantu anak mengenal nama benda lewat tulisan besar yang bisa ikut diwarnai.',
    ],
    activityHighlights: [
      'Ilustrasi tunggal berukuran besar siap warnai',
      'Lembar dua gambar berdampingan untuk perbandingan warna',
      'Adegan alam lengkap dengan ruang beri nama karya',
      'Saran kombinasi warna pastel di setiap halaman',
    ],
    cardTint: 'bg-[#fdf2f8]',
    borderColor: 'border-pink-200',
    accentText: 'text-[#be185d]',
    buttonBg: 'bg-[#be185d]',
    buttonHover: 'hover:bg-[#9d174d]',
  },
  {
    id: 'paket-pintar-menggambar',
    category: 'Menggambar',
    name: 'Paket Pintar Menggambar',
    shortDescription:
      'Panduan langkah mudah menggambar, melengkapi garis samar, simetri titik, dan kanvas cerita bebas.',
    fullDescription:
      'Membantu anak lebih percaya diri saat menggambar sendiri melalui contoh 4 langkah sederhana, latihan menebalkan sketsa samar, serta ruang imajinasi bebas untuk memberi judul karya.',
    ageRange: '3–8 tahun',
    defaultAgeGroup: '5-6',
    defaultTheme: 'Kendaraan',
    sampleThemes: ['Kendaraan', 'Hewan', 'Alam'],
    benefits: [
      'Menumbuhkan kreativitas dan keberanian menuangkan ide ke atas kertas.',
      'Melatih ketelitian visual lewat latihan menggambar simetri setengah jadi.',
      'Mengajak anak bercerita tentang karya yang dibuat dan memberi judul sendiri.',
    ],
    activityHighlights: [
      'Tutorial 4 tahap: sketsa, bentuk, detail, dan warna',
      'Lanjutkan garis gambar samar sesuai imajinasi',
      'Latihan melengkapi gambar simetri di atas titik bantuan',
      'Kanvas tantangan cerita dengan kolom judul karya',
    ],
    cardTint: 'bg-[#f5f3ff]',
    borderColor: 'border-purple-200',
    accentText: 'text-[#6d28d9]',
    buttonBg: 'bg-[#6d28d9]',
    buttonHover: 'hover:bg-[#5b21b6]',
  },
];

export function buildProductStyleForCategory(category: Category): Pick<
  CatalogProduct,
  'cardTint' | 'borderColor' | 'accentText' | 'buttonBg' | 'buttonHover'
> {
  switch (category) {
    case 'Berhitung':
    case 'Menggambar':
      return {
        cardTint: 'bg-[#f5f3ff]',
        borderColor: 'border-purple-200',
        accentText: 'text-[#6d28d9]',
        buttonBg: 'bg-[#6d28d9]',
        buttonHover: 'hover:bg-[#5b21b6]',
      };
    case 'Menulis':
      return {
        cardTint: 'bg-[#fefce8]',
        borderColor: 'border-yellow-300/80',
        accentText: 'text-[#a16207]',
        buttonBg: 'bg-[#a16207]',
        buttonHover: 'hover:bg-[#854d0e]',
      };
    case 'Membaca':
    case 'Mewarnai':
      return {
        cardTint: 'bg-[#fdf2f8]',
        borderColor: 'border-pink-200',
        accentText: 'text-[#be185d]',
        buttonBg: 'bg-[#be185d]',
        buttonHover: 'hover:bg-[#9d174d]',
      };
  }
}

const CATALOG_STORAGE_KEY = '4ming_worksheet_catalog_v1';

export function loadCatalogProducts(): CatalogProduct[] {
  try {
    const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return [...CATALOG_PRODUCTS];
    const parsed = JSON.parse(raw) as CatalogProduct[];
    if (!Array.isArray(parsed)) return [...CATALOG_PRODUCTS];
    return parsed.map((item) => ({
      ...item,
      ...buildProductStyleForCategory(item.category),
    }));
  } catch {
    return [...CATALOG_PRODUCTS];
  }
}

export function saveCatalogProducts(products: CatalogProduct[]): boolean {
  try {
    window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(products));
    return true;
  } catch {
    return false;
  }
}

export function resetCatalogProducts(): CatalogProduct[] {
  const defaults = [...CATALOG_PRODUCTS];
  saveCatalogProducts(defaults);
  return defaults;
}

export function getProductById(id: string, list: CatalogProduct[] = CATALOG_PRODUCTS): CatalogProduct | undefined {
  return list.find((p) => p.id === id);
}
