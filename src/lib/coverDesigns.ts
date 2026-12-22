import type { Category, Theme } from '../types/worksheet';

export interface CoverDesignSpec {
  category: Category;
  imagePath: string;
  imageAlt: string;
  styleName: string;
  tagline: string;
  ribbonText: string;
  headerBg: string;
  accentCircleA: string;
  accentCircleB: string;
  accentCircleC: string;
  outerBorder: string;
  innerDash: string;
  badgeBg: string;
  badgeText: string;
  titleAccent: string;
  artFrameBg: string;
  artFrameBorder: string;
  identityBg: string;
  identityBorder: string;
  motif: 'numbers' | 'letters' | 'tracing' | 'palette' | 'shapes';
}

// Single-source-of-truth artwork slot inside the 794 x 1123 A4 portrait SVG canvas
export const COVER_ART_FRAME = {
  x: 112,
  y: 422,
  w: 570,
  h: 356,
  rx: 24,
} as const;

export const COVER_DESIGNS: Record<Category, CoverDesignSpec> = {
  Berhitung: {
    category: 'Berhitung',
    imagePath: '/src/assets/images/cover_berhitung_1797852029612.jpg',
    imageAlt: 'Anak-anak ceria sedang belajar berhitung balok angka dan bintang pastel',
    styleName: 'Edisi Angka & Logika',
    tagline: 'Belajar Menghitung, Pola & Angka dengan Ceria',
    ribbonText: 'Bermain Sambil Berhitung',
    headerBg: '#F5F3FF',
    accentCircleA: '#FBCFE8',
    accentCircleB: '#FEF08A',
    accentCircleC: '#DDD6FE',
    outerBorder: '#A78BFA',
    innerDash: '#F472B6',
    badgeBg: '#6D28D9',
    badgeText: '#FFFFFF',
    titleAccent: '#6D28D9',
    artFrameBg: '#F5F3FF',
    artFrameBorder: '#A78BFA',
    identityBg: '#FEFCE8',
    identityBorder: '#FACC15',
    motif: 'numbers',
  },
  Membaca: {
    category: 'Membaca',
    imagePath: '/src/assets/images/cover_membaca_1797852030391.jpg',
    imageAlt: 'Anak-anak ceria sedang membaca buku cerita bergambar bersama di atas bantal pastel',
    styleName: 'Edisi Cerita & Kata',
    tagline: 'Kenali Huruf, Suku Kata & Kalimat Pertama',
    ribbonText: 'Senangnya Bisa Membaca',
    headerBg: '#FDF2F8',
    accentCircleA: '#DDD6FE',
    accentCircleB: '#FEF08A',
    accentCircleC: '#FBCFE8',
    outerBorder: '#F472B6',
    innerDash: '#A78BFA',
    badgeBg: '#BE185D',
    badgeText: '#FFFFFF',
    titleAccent: '#BE185D',
    artFrameBg: '#FDF2F8',
    artFrameBorder: '#F472B6',
    identityBg: '#F5F3FF',
    identityBorder: '#A78BFA',
    motif: 'letters',
  },
  Menulis: {
    category: 'Menulis',
    imagePath: '/src/assets/images/cover_menulis_1797852030580.jpg',
    imageAlt: 'Anak ceria sedang berlatih menulis rapi dengan pensil warna pastel',
    styleName: 'Edisi Garis & Huruf',
    tagline: 'Latihan Motorik Halus, Menebalkan & Menulis Rapi',
    ribbonText: 'Tulisanku Makin Rapi',
    headerBg: '#FEFCE8',
    accentCircleA: '#FBCFE8',
    accentCircleB: '#DDD6FE',
    accentCircleC: '#FEF08A',
    outerBorder: '#EAB308',
    innerDash: '#A78BFA',
    badgeBg: '#A16207',
    badgeText: '#FFFFFF',
    titleAccent: '#6D28D9',
    artFrameBg: '#FEFCE8',
    artFrameBorder: '#FACC15',
    identityBg: '#FDF2F8',
    identityBorder: '#F472B6',
    motif: 'tracing',
  },
  Mewarnai: {
    category: 'Mewarnai',
    imagePath: '/src/assets/images/cover_mewarnai_1797852032136.jpg',
    imageAlt: 'Anak-anak ceria sedang mewarnai bunga, kupu-kupu, dan pelangi dengan krayon pastel',
    styleName: 'Edisi Krayon & Warna',
    tagline: 'Bebaskan Kreativitas dengan Warna Kesukaanmu',
    ribbonText: 'Dunia Penuh Warna Ceria',
    headerBg: '#FDF2F8',
    accentCircleA: '#FEF08A',
    accentCircleB: '#DDD6FE',
    accentCircleC: '#FBCFE8',
    outerBorder: '#F472B6',
    innerDash: '#FACC15',
    badgeBg: '#BE185D',
    badgeText: '#FFFFFF',
    titleAccent: '#BE185D',
    artFrameBg: '#FEFCE8',
    artFrameBorder: '#F472B6',
    identityBg: '#F5F3FF',
    identityBorder: '#A78BFA',
    motif: 'palette',
  },
  Menggambar: {
    category: 'Menggambar',
    imagePath: '/src/assets/images/cover_menggambar_1797852031356.jpg',
    imageAlt: 'Anak ceria sedang menggambar matahari, awan, dan kucing lucu di papan easel',
    styleName: 'Edisi Imajinasi & Sketsa',
    tagline: 'Langkah Mudah, Kanvas Bebas & Cerita Bergambar',
    ribbonText: 'Ayo Jadi Pelukis Cilik',
    headerBg: '#F5F3FF',
    accentCircleA: '#FEF08A',
    accentCircleB: '#FBCFE8',
    accentCircleC: '#DDD6FE',
    outerBorder: '#A78BFA',
    innerDash: '#FACC15',
    badgeBg: '#6D28D9',
    badgeText: '#FFFFFF',
    titleAccent: '#BE185D',
    artFrameBg: '#F5F3FF',
    artFrameBorder: '#F472B6',
    identityBg: '#FDF2F8',
    identityBorder: '#F472B6',
    motif: 'shapes',
  },
};

export function getDefaultCoverTitle(category: Category, theme: Theme): string {
  switch (category) {
    case 'Berhitung':
      return `Buku Aktivitas Berhitung Tema ${theme}`;
    case 'Membaca':
      return `Buku Aktivitas Membaca Tema ${theme}`;
    case 'Menulis':
      return `Buku Latihan Menulis Tema ${theme}`;
    case 'Mewarnai':
      return `Buku Kreasi Mewarnai Tema ${theme}`;
    case 'Menggambar':
      return `Buku Kreativitas Menggambar Tema ${theme}`;
  }
}
