import type {
  AIEnrichedPage,
  AgeGroup,
  IllustrationKey,
  MathProblem,
  ReadingPair,
  Theme,
  WorksheetConfig,
  WorksheetPageData,
} from '../types/worksheet';
import { getDefaultCoverTitle } from './coverDesigns';

export interface ThemeVocabulary {
  key: IllustrationKey;
  word: string;
  syllables: string;
  firstLetter: string;
  sentence: string;
  question: string;
  options: [string, string, string];
  drawingPrompt: string;
  drawingTitle: string;
  colorGuide: Array<{ name: string; hex: string }>;
}

export const THEME_DATA: Record<Theme, ThemeVocabulary[]> = {
  Hewan: [
    {
      key: 'kucing',
      word: 'KUCING',
      syllables: 'KU-CING',
      firstLetter: 'K',
      sentence: 'Kucing lucu suka bermain bola.',
      question: 'Kucing suka bermain apa?',
      options: ['Bola', 'Sepatu', 'Sendok'],
      drawingPrompt: 'Gambar kucing lucu sedang bermain di taman bunga!',
      drawingTitle: 'Kucing di Taman',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Ungu', hex: '#C4B5FD' },
      ],
    },
    {
      key: 'kelinci',
      word: 'KELINCI',
      syllables: 'KE-LIN-CI',
      firstLetter: 'K',
      sentence: 'Kelinci putih melompat di rumput.',
      question: 'Di mana kelinci melompat?',
      options: ['Rumput', 'Awan', 'Lemari'],
      drawingPrompt: 'Gambar kelinci bertelinga panjang dekat wortel segar.',
      drawingTitle: 'Kelinci dan Wortel',
      colorGuide: [
        { name: 'Putih', hex: '#FFFFFF' },
        { name: 'Pink', hex: '#FBCFE8' },
        { name: 'Hijau', hex: '#86EFAC' },
      ],
    },
    {
      key: 'ikan',
      word: 'IKAN',
      syllables: 'I-KAN',
      firstLetter: 'I',
      sentence: 'Ikan kecil berenang di kolam.',
      question: 'Apa yang dilakukan ikan?',
      options: ['Berenang', 'Terbang', 'Tidur'],
      drawingPrompt: 'Gambar ikan warna-warni dengan gelembung air di laut.',
      drawingTitle: 'Ikan di Kolam',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'burung',
      word: 'BURUNG',
      syllables: 'BU-RUNG',
      firstLetter: 'B',
      sentence: 'Burung ceria bernyanyi di dahan.',
      question: 'Di mana burung bernyanyi?',
      options: ['Dahan', 'Meja', 'Kasur'],
      drawingPrompt: 'Gambar burung kecil terbang di bawah matahari pagi.',
      drawingTitle: 'Burung Pagi Hari',
      colorGuide: [
        { name: 'Kuning', hex: '#FDE68A' },
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Ungu', hex: '#C4B5FD' },
      ],
    },
    {
      key: 'gajah',
      word: 'GAJAH',
      syllables: 'GA-JAH',
      firstLetter: 'G',
      sentence: 'Gajah besar punya belalai panjang.',
      question: 'Apa yang panjang pada gajah?',
      options: ['Belalai', 'Baju', 'Topi'],
      drawingPrompt: 'Gambar gajah ramah sedang menyemprot air dengan belalai.',
      drawingTitle: 'Gajah Bermain Air',
      colorGuide: [
        { name: 'Ungu', hex: '#DDD6FE' },
        { name: 'Pink', hex: '#FBCFE8' },
        { name: 'Hijau', hex: '#86EFAC' },
      ],
    },
    {
      key: 'kupu',
      word: 'KUPU',
      syllables: 'KU-PU',
      firstLetter: 'K',
      sentence: 'Kupu-kupu indah hinggap di bunga.',
      question: 'Kupu-kupu hinggap di mana?',
      options: ['Bunga', 'Batu', 'Jalan'],
      drawingPrompt: 'Gambar kupu-kupu bersayap simetris penuh pola hati dan bintang.',
      drawingTitle: 'Sayap Kupu-Kupu',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
  ],
  Buah: [
    {
      key: 'apel',
      word: 'APEL',
      syllables: 'A-PEL',
      firstLetter: 'A',
      sentence: 'Apel manis enak dimakan pagi.',
      question: 'Bagaimana rasa buah apel?',
      options: ['Manis', 'Asin', 'Pahit'],
      drawingPrompt: 'Gambar pohon apel dengan lima buah apel besar di dahan.',
      drawingTitle: 'Pohon Apel Manis',
      colorGuide: [
        { name: 'Merah Muda', hex: '#F9A8D4' },
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'pisang',
      word: 'PISANG',
      syllables: 'PI-SANG',
      firstLetter: 'P',
      sentence: 'Pisang kuning sangat lembut sekali.',
      question: 'Apa warna buah pisang ini?',
      options: ['Kuning', 'Biru', 'Hitam'],
      drawingPrompt: 'Gambar satu sisir pisang kuning di atas piring lucu.',
      drawingTitle: 'Pisang di Piring',
      colorGuide: [
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Cokelat', hex: '#D97706' },
      ],
    },
    {
      key: 'stroberi',
      word: 'STROBERI',
      syllables: 'STRO-BE-RI',
      firstLetter: 'S',
      sentence: 'Stroberi segar punya bintik kuning.',
      question: 'Apa warna bintik pada stroberi?',
      options: ['Kuning', 'Ungu', 'Abu'],
      drawingPrompt: 'Gambar keranjang berisi stroberi segar dan daun hijau.',
      drawingTitle: 'Keranjang Stroberi',
      colorGuide: [
        { name: 'Pink', hex: '#F472B6' },
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Kuning', hex: '#FEF08A' },
      ],
    },
    {
      key: 'jeruk',
      word: 'JERUK',
      syllables: 'JE-RUK',
      firstLetter: 'J',
      sentence: 'Jeruk bulat kaya vitamin sehat.',
      question: 'Bagaimana bentuk buah jeruk?',
      options: ['Bulat', 'Kotak', 'Segitiga'],
      drawingPrompt: 'Gambar segelas jus jeruk segar dengan sedotan warna-warni.',
      drawingTitle: 'Jus Jeruk Segar',
      colorGuide: [
        { name: 'Oranye', hex: '#FDBA74' },
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'semangka',
      word: 'SEMANGKA',
      syllables: 'SE-MANG-KA',
      firstLetter: 'S',
      sentence: 'Semangka merah segar di siang.',
      question: 'Kapan semangka segar dinikmati?',
      options: ['Siang', 'Hujan', 'Gelap'],
      drawingPrompt: 'Gambar potongan semangka tersenyum di tepi pantai.',
      drawingTitle: 'Semangka Ceria',
      colorGuide: [
        { name: 'Pink', hex: '#F472B6' },
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Hitam', hex: '#2B213A' },
      ],
    },
    {
      key: 'anggur',
      word: 'ANGGUR',
      syllables: 'ANG-GUR',
      firstLetter: 'A',
      sentence: 'Anggur ungu tumbuh bergerombol rapi.',
      question: 'Apa warna buah anggur ini?',
      options: ['Ungu', 'Kuning', 'Putih'],
      drawingPrompt: 'Gambar setangkai anggur ungu bergantung di dahan daun.',
      drawingTitle: 'Anggur Ungu Manis',
      colorGuide: [
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Lavender', hex: '#DDD6FE' },
        { name: 'Hijau', hex: '#86EFAC' },
      ],
    },
  ],
  Kendaraan: [
    {
      key: 'mobil',
      word: 'MOBIL',
      syllables: 'MO-BIL',
      firstLetter: 'M',
      sentence: 'Mobil keluarga berjalan di jalan.',
      question: 'Di mana mobil berjalan?',
      options: ['Jalan', 'Langit', 'Kolam'],
      drawingPrompt: 'Gambar mobil impianmu melaju melewati taman kota.',
      drawingTitle: 'Mobil Impianku',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE68A' },
        { name: 'Ungu', hex: '#C4B5FD' },
      ],
    },
    {
      key: 'bus',
      word: 'BUS',
      syllables: 'BUS',
      firstLetter: 'B',
      sentence: 'Bus sekolah menjemput anak-anak.',
      question: 'Siapa yang dijemput bus sekolah?',
      options: ['Anak-anak', 'Ikan', 'Burung'],
      drawingPrompt: 'Gambar bus sekolah kuning dengan jendela penuh senyum.',
      drawingTitle: 'Bus Sekolah Ceria',
      colorGuide: [
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Biru Muda', hex: '#E0F2FE' },
      ],
    },
    {
      key: 'pesawat',
      word: 'PESAWAT',
      syllables: 'PE-SA-WAT',
      firstLetter: 'P',
      sentence: 'Pesawat terbang tinggi di awan.',
      question: 'Di mana pesawat terbang?',
      options: ['Awan', 'Laut', 'Hutan'],
      drawingPrompt: 'Gambar pesawat terbang di antara awan lembut dan pelangi.',
      drawingTitle: 'Pesawat di Awan',
      colorGuide: [
        { name: 'Kuning', hex: '#FDE68A' },
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Ungu', hex: '#C4B5FD' },
      ],
    },
    {
      key: 'kapal',
      word: 'KAPAL',
      syllables: 'KA-PAL',
      firstLetter: 'K',
      sentence: 'Kapal layar berlayar di laut.',
      question: 'Di mana kapal berlayar?',
      options: ['Laut', 'Jalan', 'Rumah'],
      drawingPrompt: 'Gambar kapal layar berombak dengan matahari terbenam.',
      drawingTitle: 'Kapal di Lautan',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Biru', hex: '#93C5FD' },
      ],
    },
    {
      key: 'kereta',
      word: 'KERETA',
      syllables: 'KE-RE-TA',
      firstLetter: 'K',
      sentence: 'Kereta api panjang lewat rel.',
      question: 'Kereta api berjalan di mana?',
      options: ['Rel', 'Langit', 'Taman'],
      drawingPrompt: 'Gambar kereta api dengan dua gerbong melewati gunung.',
      drawingTitle: 'Kereta Api Panjang',
      colorGuide: [
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Pink', hex: '#F9A8D4' },
      ],
    },
    {
      key: 'roket',
      word: 'ROKET',
      syllables: 'RO-KET',
      firstLetter: 'R',
      sentence: 'Roket cepat meluncur ke bintang.',
      question: 'Ke mana roket meluncur?',
      options: ['Bintang', 'Kolam', 'Pasar'],
      drawingPrompt: 'Gambar roket meluncur ke luar angkasa penuh bintang kuning.',
      drawingTitle: 'Roket ke Bintang',
      colorGuide: [
        { name: 'Ungu', hex: '#DDD6FE' },
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
  ],
  Angka: [
    {
      key: 'bintang',
      word: 'SATU',
      syllables: 'SA-TU',
      firstLetter: 'S',
      sentence: 'Satu bintang bersinar di malam.',
      question: 'Ada berapa bintang di kalimat?',
      options: ['Satu', 'Lima', 'Tujuh'],
      drawingPrompt: 'Gambar langit malam dengan tiga bintang kuning besar.',
      drawingTitle: 'Bintang Malam',
      colorGuide: [
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Pink', hex: '#F9A8D4' },
      ],
    },
    {
      key: 'hati',
      word: 'DUA',
      syllables: 'DU-A',
      firstLetter: 'D',
      sentence: 'Dua hati pink tanda sayang.',
      question: 'Apa warna hati di kalimat?',
      options: ['Pink', 'Hijau', 'Cokelat'],
      drawingPrompt: 'Gambar dua balon bentuk hati yang terbang bersama.',
      drawingTitle: 'Dua Hati Sayang',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'balon',
      word: 'TIGA',
      syllables: 'TI-GA',
      firstLetter: 'T',
      sentence: 'Tiga balon ungu terbang tinggi.',
      question: 'Ada berapa balon yang terbang?',
      options: ['Tiga', 'Satu', 'Sepuluh'],
      drawingPrompt: 'Gambar pesta ulang tahun dengan tiga balon warna-warni.',
      drawingTitle: 'Tiga Balon Pesta',
      colorGuide: [
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'bunga_kecil',
      word: 'EMPAT',
      syllables: 'EM-PAT',
      firstLetter: 'E',
      sentence: 'Empat bunga mekar di pot.',
      question: 'Di mana empat bunga mekar?',
      options: ['Pot', 'Buku', 'Mobil'],
      drawingPrompt: 'Gambar empat bunga mekar berjejer di halaman rumah.',
      drawingTitle: 'Empat Bunga Mekar',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Hijau', hex: '#86EFAC' },
      ],
    },
    {
      key: 'apel_kecil',
      word: 'LIMA',
      syllables: 'LI-MA',
      firstLetter: 'L',
      sentence: 'Lima apel segar dalam keranjang.',
      question: 'Buah apa yang ada lima?',
      options: ['Apel', 'Jeruk', 'Pisang'],
      drawingPrompt: 'Gambar lima buah apel bulat dengan tangkai dan daun.',
      drawingTitle: 'Lima Apel Segar',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'bola',
      word: 'ENAM',
      syllables: 'E-NAM',
      firstLetter: 'E',
      sentence: 'Enam bola rapi di kotak.',
      question: 'Di mana bola disimpan rapi?',
      options: ['Kotak', 'Awan', 'Pohon'],
      drawingPrompt: 'Gambar enam bola bermotif lucu di lapangan rumput.',
      drawingTitle: 'Enam Bola Mainan',
      colorGuide: [
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Putih', hex: '#FFFFFF' },
      ],
    },
  ],
  Huruf: [
    {
      key: 'buku',
      word: 'BUKU',
      syllables: 'BU-KU',
      firstLetter: 'B',
      sentence: 'Budi rajin membaca buku cerita.',
      question: 'Apa yang dibaca Budi?',
      options: ['Buku', 'Batu', 'Bola'],
      drawingPrompt: 'Gambar buku cerita terbuka dengan bintang keluar darinya.',
      drawingTitle: 'Buku Ceritaku',
      colorGuide: [
        { name: 'Pink', hex: '#FBCFE8' },
        { name: 'Ungu', hex: '#DDD6FE' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'ceri',
      word: 'CERI',
      syllables: 'CE-RI',
      firstLetter: 'C',
      sentence: 'Ceri manis tumbuh dua buah.',
      question: 'Berapa buah ceri yang tumbuh?',
      options: ['Dua', 'Lima', 'Enam'],
      drawingPrompt: 'Gambar huruf C besar dikelilingi buah ceri lucu.',
      drawingTitle: 'Huruf C dan Ceri',
      colorGuide: [
        { name: 'Pink', hex: '#F472B6' },
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'daun',
      word: 'DAUN',
      syllables: 'DA-UN',
      firstLetter: 'D',
      sentence: 'Daun hijau jatuh di tanah.',
      question: 'Apa warna daun di kalimat?',
      options: ['Hijau', 'Ungu', 'Merah'],
      drawingPrompt: 'Gambar ranting dengan tiga daun hijau berbentuk hati.',
      drawingTitle: 'Daun Hijau Segar',
      colorGuide: [
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Pink', hex: '#F9A8D4' },
      ],
    },
    {
      key: 'es_krim',
      word: 'ESKRIM',
      syllables: 'ES-KRIM',
      firstLetter: 'E',
      sentence: 'Es krim dingin rasanya manis.',
      question: 'Bagaimana rasa es krim?',
      options: ['Manis', 'Pedas', 'Asin'],
      drawingPrompt: 'Gambar es krim tiga tumpuk dengan hiasan bintang di atas.',
      drawingTitle: 'Es Krim Pelangi',
      colorGuide: [
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'topi',
      word: 'TOPI',
      syllables: 'TO-PI',
      firstLetter: 'T',
      sentence: 'Topi bundar melindungi dari panas.',
      question: 'Apa bentuk topi ini?',
      options: ['Bundar', 'Segitiga', 'Panjang'],
      drawingPrompt: 'Gambar topi pantai cantik dihiasi pita pink dan bunga.',
      drawingTitle: 'Topi Cantikku',
      colorGuide: [
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Pink', hex: '#F472B6' },
      ],
    },
    {
      key: 'payung',
      word: 'PAYUNG',
      syllables: 'PA-YUNG',
      firstLetter: 'P',
      sentence: 'Payung pink dipakai saat hujan.',
      question: 'Kapan kita memakai payung?',
      options: ['Hujan', 'Tidur', 'Makan'],
      drawingPrompt: 'Gambar payung lucu di tengah rintik hujan kecil.',
      drawingTitle: 'Payung Saat Hujan',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
  ],
  Alam: [
    {
      key: 'matahari',
      word: 'MATAHARI',
      syllables: 'MA-TA-HA-RI',
      firstLetter: 'M',
      sentence: 'Matahari pagi bersinar sangat hangat.',
      question: 'Kapan matahari bersinar hangat?',
      options: ['Pagi', 'Malam', 'Gelap'],
      drawingPrompt: 'Gambar matahari tersenyum di atas bukit hijau yang cerah.',
      drawingTitle: 'Matahari Tersenyum',
      colorGuide: [
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Pink', hex: '#FBCFE8' },
        { name: 'Ungu', hex: '#C4B5FD' },
      ],
    },
    {
      key: 'pohon',
      word: 'POHON',
      syllables: 'PO-HON',
      firstLetter: 'P',
      sentence: 'Pohon rindang memberi udara sejuk.',
      question: 'Apa yang diberikan pohon rindang?',
      options: ['Udara sejuk', 'Suara keras', 'Air panas'],
      drawingPrompt: 'Gambar pohon besar rindang dengan ayunan tali di bawahnya.',
      drawingTitle: 'Pohon Rindang',
      colorGuide: [
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Oranye', hex: '#FDBA74' },
        { name: 'Pink', hex: '#F472B6' },
      ],
    },
    {
      key: 'bunga',
      word: 'BUNGA',
      syllables: 'BU-NGA',
      firstLetter: 'B',
      sentence: 'Bunga harum mekar di taman.',
      question: 'Di mana bunga harum mekar?',
      options: ['Taman', 'Lemari', 'Dapur'],
      drawingPrompt: 'Gambar taman bunga ceria dengan kupu-kupu beterbangan.',
      drawingTitle: 'Taman Bunga Ceria',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Hijau', hex: '#86EFAC' },
      ],
    },
    {
      key: 'pelangi',
      word: 'PELANGI',
      syllables: 'PE-LA-NGI',
      firstLetter: 'P',
      sentence: 'Pelangi muncul indah setelah hujan.',
      question: 'Kapan pelangi indah muncul?',
      options: ['Setelah hujan', 'Malam hari', 'Di kamar'],
      drawingPrompt: 'Gambar pelangi melengkung di antara dua awan putih lembut.',
      drawingTitle: 'Pelangi Setelah Hujan',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FDE047' },
        { name: 'Ungu', hex: '#C4B5FD' },
      ],
    },
    {
      key: 'gunung',
      word: 'GUNUNG',
      syllables: 'GU-NUNG',
      firstLetter: 'G',
      sentence: 'Gunung tinggi tampak sangat megah.',
      question: 'Bagaimana pemandangan gunung tinggi?',
      options: ['Megah', 'Kecil', 'Sempit'],
      drawingPrompt: 'Gambar dua gunung tinggi dengan sawah dan matahari pagi.',
      drawingTitle: 'Pemandangan Gunung',
      colorGuide: [
        { name: 'Ungu', hex: '#C4B5FD' },
        { name: 'Hijau', hex: '#86EFAC' },
        { name: 'Kuning', hex: '#FDE047' },
      ],
    },
    {
      key: 'rumah',
      word: 'RUMAH',
      syllables: 'RU-MAH',
      firstLetter: 'R',
      sentence: 'Rumah rapi tempat keluarga berkumpul.',
      question: 'Siapa yang berkumpul di rumah?',
      options: ['Keluarga', 'Ikan', 'Awan'],
      drawingPrompt: 'Gambar rumah mungil dengan taman bunga dan pohon rindang.',
      drawingTitle: 'Rumahku yang Rapi',
      colorGuide: [
        { name: 'Pink', hex: '#F9A8D4' },
        { name: 'Kuning', hex: '#FEF08A' },
        { name: 'Ungu', hex: '#C4B5FD' },
      ],
    },
  ],
};

function seedRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeMissingWord(word: string): string {
  const chars = word.split('');
  if (chars.length <= 2) {
    chars[chars.length - 1] = '_';
    return chars.join(' ');
  }
  const hiddenIndices = new Set<number>([1]);
  if (chars.length >= 5) {
    hiddenIndices.add(3);
  }
  return chars.map((ch, idx) => (hiddenIndices.has(idx) ? '_' : ch)).join(' ');
}

function shuffleWords(sentence: string, rand: () => number): string[] {
  const cleaned = sentence.replace(/[.!?]/g, '').trim().split(/\s+/);
  const copy = [...cleaned];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (copy.join(' ') === cleaned.join(' ') && copy.length > 1) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

function pickLetterChoices(target: string, rand: () => number): string[] {
  const alphabet = 'ABCDEFGHIJKLMNOPRSTU'.split('').filter((c) => c !== target);
  const picked = new Set<string>([target]);
  while (picked.size < 4) {
    picked.add(alphabet[Math.floor(rand() * alphabet.length)]);
  }
  return Array.from(picked).sort(() => rand() - 0.5);
}

function ageMaxNumber(age: AgeGroup): number {
  if (age === '3-4') return 5;
  if (age === '5-6') return 10;
  return 18;
}

export function generateWorksheetPages(
  config: WorksheetConfig,
  seed: number = Date.now(),
  aiPages?: AIEnrichedPage[]
): WorksheetPageData[] {
  const rand = seedRand(seed);
  const vocab = THEME_DATA[config.theme];
  const pages: WorksheetPageData[] = [];

  // Page 0: Automatic Cover Page (4MING STORE)
  if (config.includeCover !== false) {
    const resolvedTitle =
      config.customCoverTitle?.trim() || getDefaultCoverTitle(config.category, config.theme);
    pages.push({
      id: `cover-${seed}`,
      pageNumber: 0,
      totalActivityPages: config.pageCount,
      kind: 'cover',
      title: resolvedTitle,
      instruction: `Kategori ${config.category} · Tema ${config.theme} · Usia ${config.ageGroup} Tahun`,
      tip: 'Cetak ukuran A4 portrait agar hasil latihan anak maksimal dan rapi.',
      sectionLabel: 'Sampul Otomatis',
      illustration: vocab[0].key,
      secondaryIllustrations: [vocab[1].key, vocab[2].key, vocab[3].key],
      config,
    });
  }

  const maxNum = ageMaxNumber(config.ageGroup);

  for (let i = 0; i < config.pageCount; i++) {
    const pageNum = i + 1;
    const item = vocab[i % vocab.length];
    const nextItem = vocab[(i + 1) % vocab.length];
    const altItem = vocab[(i + 2) % vocab.length];
    const ai = aiPages?.[i];
    const isAI = Boolean(ai);

    if (config.category === 'Berhitung') {
      const cycle = i % (config.ageGroup === '3-4' ? 3 : 5);

      if (cycle === 0) {
        const problems: MathProblem[] = [0, 1, 2, 3].map((pIdx) => {
          const v = vocab[(i + pIdx) % vocab.length];
          const count =
            config.ageGroup === '3-4'
              ? 1 + Math.floor(rand() * 5)
              : config.ageGroup === '5-6'
                ? 2 + Math.floor(rand() * 7)
                : 4 + Math.floor(rand() * 7);
          return {
            mode: 'count',
            left: count,
            illustration: v.key,
          };
        });

        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'math_count',
          title: ai?.title || `Hitung ${config.theme} Ceria`,
          instruction:
            ai?.instruction ||
            'Hitung banyak gambar di setiap kotak, lalu tulis angkanya di lingkaran.',
          tip: ai?.tip || 'Ajak anak menunjuk satu per satu gambar saat berhitung.',
          sectionLabel: `Berhitung · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          mathProblems: problems,
          isAIGenerated: isAI,
        });
      } else if (cycle === 1) {
        const problems: MathProblem[] = [0, 1, 2].map((pIdx) => {
          const v = vocab[(i + pIdx) % vocab.length];
          const isSub = config.ageGroup !== '3-4' && pIdx === 2;
          if (isSub) {
            const left = 4 + Math.floor(rand() * (config.ageGroup === '7-8' ? 6 : 4));
            const right = 1 + Math.floor(rand() * Math.min(4, left - 1));
            return { mode: 'sub', left, right, operator: '-', illustration: v.key };
          }
          const left = 1 + Math.floor(rand() * (config.ageGroup === '3-4' ? 3 : 5));
          const right = 1 + Math.floor(rand() * (config.ageGroup === '3-4' ? 3 : 5));
          return { mode: 'add', left, right, operator: '+', illustration: v.key };
        });

        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'math_ops',
          title:
            ai?.title ||
            (config.ageGroup === '3-4' ? 'Tambah Gambar Mudah' : 'Penjumlahan & Pengurangan'),
          instruction:
            ai?.instruction || 'Hitung kedua kelompok gambar, lalu tulis hasilnya di dalam kotak.',
          tip: ai?.tip || 'Gunakan jari tangan atau benda kecil di rumah sebagai alat bantu.',
          sectionLabel: `Berhitung · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          mathProblems: problems,
          isAIGenerated: isAI,
        });
      } else if (cycle === 2) {
        const step = config.ageGroup === '7-8' ? (i % 2 === 0 ? 2 : 1) : 1;
        const rows: MathProblem[] = [0, 1, 2].map((rIdx) => {
          const start =
            config.ageGroup === '3-4'
              ? 1
              : 1 + rIdx * (config.ageGroup === '7-8' ? 3 : 2) + Math.floor(rand() * 2);
          const seq: Array<number | null> = [];
          for (let k = 0; k < 5; k++) {
            const val = start + k * step;
            const hide = k === 1 || k === 3 || (config.ageGroup === '7-8' && k === 4);
            seq.push(hide ? null : Math.min(val, maxNum + 6));
          }
          return {
            mode: 'sequence',
            sequence: seq,
            illustration: vocab[(i + rIdx) % vocab.length].key,
          };
        });

        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'math_sequence',
          title: ai?.title || 'Lengkapi Urutan Angka',
          instruction:
            ai?.instruction ||
            'Isi kotak yang kosong agar urutan angka menjadi lengkap dan benar.',
          tip: ai?.tip || 'Baca urutan angkanya bersama-sama setelah selesai diisi.',
          sectionLabel: `Berhitung · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          mathProblems: rows,
          isAIGenerated: isAI,
        });
      } else if (cycle === 3) {
        const problems: MathProblem[] = [0, 1, 2].map((pIdx) => {
          const v1 = vocab[(i + pIdx) % vocab.length];
          const v2 = vocab[(i + pIdx + 1) % vocab.length];
          const left = 2 + Math.floor(rand() * 5);
          let right = 2 + Math.floor(rand() * 5);
          if (right === left) right += 1;
          return {
            mode: 'compare',
            left,
            right,
            illustration: v1.key,
            secondIllustration: v2.key,
          };
        });

        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'math_compare',
          title: ai?.title || 'Mana Lebih Banyak?',
          instruction:
            ai?.instruction ||
            'Hitung gambar di kiri dan kanan, lalu lingkari kelompok yang lebih banyak.',
          tip: ai?.tip || 'Tanyakan juga mana yang lebih sedikit untuk melatih perbandingan.',
          sectionLabel: `Berhitung · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          mathProblems: problems,
          isAIGenerated: isAI,
        });
      } else {
        const left = 2 + Math.floor(rand() * (config.ageGroup === '7-8' ? 7 : 4));
        const right = 1 + Math.floor(rand() * (config.ageGroup === '7-8' ? 6 : 4));
        const problems: MathProblem[] = [
          {
            mode: 'story',
            left,
            right,
            operator: '+',
            illustration: item.key,
            storyText:
              ai?.storyPrompt ||
              `Ada ${left} ${item.word.toLowerCase()} di taman. Datang lagi ${right} ${item.word.toLowerCase()}. Berapa jumlah semuanya?`,
          },
          {
            mode: 'missing',
            left: 3 + Math.floor(rand() * 4),
            missingTarget: config.ageGroup === '7-8' ? 10 : 7,
            illustration: nextItem.key,
          },
        ];

        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'math_story',
          title: ai?.title || 'Soal Cerita Mini',
          instruction:
            ai?.instruction ||
            'Baca soal cerita bersama ayah atau ibu, lalu gambar atau tulis jawabannya.',
          tip: ai?.tip || 'Bantu anak memvisualisasikan cerita di kotak gambar yang tersedia.',
          sectionLabel: `Berhitung · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          mathProblems: problems,
          isAIGenerated: isAI,
        });
      }
    } else if (config.category === 'Membaca') {
      const cycle = i % (config.ageGroup === '3-4' ? 2 : 3);

      if (config.ageGroup === '3-4' && cycle === 0) {
        const word = (ai?.word || item.word).toUpperCase().replace(/[^A-Z]/g, '') || item.word;
        const targetLetter = word[0] || item.firstLetter;
        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'reading_letter',
          title: ai?.title || `Kenali Huruf ${targetLetter}`,
          instruction:
            ai?.instruction || `Sebutkan nama gambar, lalu lingkari huruf awal "${targetLetter}".`,
          tip: ai?.tip || 'Ucapkan bunyi hurufnya secara perlahan dan ceria.',
          sectionLabel: `Membaca · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          targetLetter,
          traceWord: word,
          syllables: ai?.syllables || item.syllables,
          letterChoices: pickLetterChoices(targetLetter, rand),
          isAIGenerated: isAI,
        });
      } else if (cycle === 0 || (config.ageGroup === '3-4' && cycle === 1)) {
        const pairs: ReadingPair[] = [0, 1, 2, 3].map((pIdx) => {
          const v = vocab[(i + pIdx) % vocab.length];
          return {
            word: v.word,
            syllables: v.syllables,
            illustration: v.key,
            firstLetter: v.firstLetter,
            missingWord: makeMissingWord(v.word),
          };
        });
        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'reading_match',
          title: ai?.title || 'Pasangkan Gambar & Kata',
          instruction:
            ai?.instruction || 'Tarik garis lurus dari gambar di kiri ke kata yang tepat di kanan.',
          tip: ai?.tip || 'Bacakan setiap pilihan kata bersama anak sebelum menarik garis.',
          sectionLabel: `Membaca · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          readingPairs: pairs,
          isAIGenerated: isAI,
        });
      } else if (cycle === 1) {
        const pairs: ReadingPair[] = [0, 1, 2].map((pIdx) => {
          const v = vocab[(i + pIdx) % vocab.length];
          return {
            word: v.word,
            syllables: v.syllables,
            illustration: v.key,
            firstLetter: v.firstLetter,
            missingWord: makeMissingWord(v.word),
          };
        });
        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'reading_syllable',
          title: ai?.title || 'Eja Suku Kata Yuk!',
          instruction:
            ai?.instruction || 'Baca suku kata dengan lantang, lalu lengkapi huruf yang hilang.',
          tip: ai?.tip || 'Tepuk tangan satu kali untuk setiap suku kata yang diucapkan.',
          sectionLabel: `Membaca · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          readingPairs: pairs,
          isAIGenerated: isAI,
        });
      } else {
        const sentence = ai?.shortSentence || item.sentence;
        const question = ai?.question || item.question;
        const answerOptions =
          ai?.answerOptions && ai.answerOptions.length === 3 ? ai.answerOptions : item.options;
        const scrambledWords =
          ai?.scrambledWords && ai.scrambledWords.length >= 3
            ? ai.scrambledWords
            : shuffleWords(sentence, rand);

        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'reading_sentence',
          title: ai?.title || 'Baca & Jawab Ceria',
          instruction:
            ai?.instruction || 'Baca kalimat di bawah ini, lalu lingkari jawaban yang benar.',
          tip: ai?.tip || 'Beri tanda bintang di sudut kanan atas jika anak selesai membaca!',
          sectionLabel: `Membaca · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          sentence,
          question,
          answerOptions,
          scrambledWords,
          isAIGenerated: isAI,
        });
      }
    } else if (config.category === 'Menulis') {
      if (config.ageGroup === '3-4') {
        const isLinePage = i % 2 === 0;
        if (isLinePage) {
          pages.push({
            id: `p-${pageNum}-${seed}`,
            pageNumber: pageNum,
            totalActivityPages: config.pageCount,
            kind: 'writing_lines',
            title: ai?.title || 'Tebalkan Garis Ceria',
            instruction:
              ai?.instruction ||
              'Ikuti garis putus-putus dari kiri ke kanan dengan pensil warna kesukaanmu.',
            tip: ai?.tip || 'Pegang pensil dengan nyaman untuk melatih motorik halus anak.',
            sectionLabel: `Menulis · Halaman ${pageNum}`,
            illustration: item.key,
            secondaryIllustrations: [nextItem.key],
            isAIGenerated: isAI,
          });
        } else {
          const word = (ai?.word || item.word).toUpperCase().replace(/[^A-Z]/g, '') || item.word;
          const letter = word[0] || item.firstLetter;
          pages.push({
            id: `p-${pageNum}-${seed}`,
            pageNumber: pageNum,
            totalActivityPages: config.pageCount,
            kind: 'writing_trace',
            title: ai?.title || `Tebalkan Huruf ${letter}`,
            instruction:
              ai?.instruction || `Tebalkan huruf besar "${letter}" pada setiap baris di bawah ini.`,
            tip: ai?.tip || 'Mulai menarik garis dari atas ke bawah dengan perlahan.',
            sectionLabel: `Menulis · Halaman ${pageNum}`,
            illustration: item.key,
            secondaryIllustrations: [nextItem.key],
            targetLetter: letter,
            traceWord: word,
            syllables: ai?.syllables || item.syllables,
            isAIGenerated: isAI,
          });
        }
      } else if (config.ageGroup === '5-6') {
        if (i % 2 === 0) {
          const word = (ai?.word || item.word).toUpperCase().replace(/[^A-Z]/g, '') || item.word;
          pages.push({
            id: `p-${pageNum}-${seed}`,
            pageNumber: pageNum,
            totalActivityPages: config.pageCount,
            kind: 'writing_word',
            title: ai?.title || `Tulis Kata ${item.word}`,
            instruction:
              ai?.instruction || 'Tebalkan kata putus-putus lalu salin kembali di baris kosong.',
            tip: ai?.tip || 'Sebutkan tiap huruf saat menulis agar mudah diingat.',
            sectionLabel: `Menulis · Halaman ${pageNum}`,
            illustration: item.key,
            secondaryIllustrations: [nextItem.key],
            traceWord: word,
            syllables: ai?.syllables || item.syllables,
            traceLines: [word, word],
            isAIGenerated: isAI,
          });
        } else {
          const letter = item.firstLetter;
          pages.push({
            id: `p-${pageNum}-${seed}`,
            pageNumber: pageNum,
            totalActivityPages: config.pageCount,
            kind: 'writing_trace',
            title: ai?.title || `Huruf ${letter} Besar & Kecil`,
            instruction:
              ai?.instruction || `Tebalkan huruf ${letter} dan ${letter.toLowerCase()} dengan rapi.`,
            tip: ai?.tip || 'Pastikan ukuran huruf pas di antara garis panduan.',
            sectionLabel: `Menulis · Halaman ${pageNum}`,
            illustration: item.key,
            secondaryIllustrations: [nextItem.key],
            targetLetter: `${letter}${letter.toLowerCase()}`,
            traceWord: item.word,
            syllables: item.syllables,
            isAIGenerated: isAI,
          });
        }
      } else {
        const sentence = ai?.shortSentence || item.sentence;
        if (i % 2 === 0) {
          pages.push({
            id: `p-${pageNum}-${seed}`,
            pageNumber: pageNum,
            totalActivityPages: config.pageCount,
            kind: 'writing_sentence',
            title: ai?.title || 'Salin Kalimat Rapi',
            instruction:
              ai?.instruction || 'Tebalkan kalimat di baris pertama, lalu salin ulang dengan rapi.',
            tip: ai?.tip || 'Perhatikan spasi antar kata dan tanda titik di akhir kalimat.',
            sectionLabel: `Menulis · Halaman ${pageNum}`,
            illustration: item.key,
            secondaryIllustrations: [nextItem.key],
            sentence,
            traceWord: item.word,
            isAIGenerated: isAI,
          });
        } else {
          const word = (ai?.word || item.word).toUpperCase().replace(/[^A-Z]/g, '') || item.word;
          pages.push({
            id: `p-${pageNum}-${seed}`,
            pageNumber: pageNum,
            totalActivityPages: config.pageCount,
            kind: 'writing_word',
            title: ai?.title || `Latihan Menulis ${item.word}`,
            instruction:
              ai?.instruction || 'Tebalkan kata, salin rapi, lalu buat satu kalimat pendek sendiri.',
            tip: ai?.tip || 'Puji kerapian tulisan tangan anak walaupun belum sempurna.',
            sectionLabel: `Menulis · Halaman ${pageNum}`,
            illustration: item.key,
            secondaryIllustrations: [nextItem.key],
            traceWord: word,
            syllables: ai?.syllables || item.syllables,
            traceLines: [word, word],
            isAIGenerated: isAI,
          });
        }
      }
    } else if (config.category === 'Mewarnai') {
      const layoutCycle = i % 3;
      const kind =
        layoutCycle === 0
          ? 'coloring_hero'
          : layoutCycle === 1
            ? 'coloring_pair'
            : 'coloring_scene';

      pages.push({
        id: `p-${pageNum}-${seed}`,
        pageNumber: pageNum,
        totalActivityPages: config.pageCount,
        kind,
        title: ai?.title || `Warnai ${item.word.charAt(0) + item.word.slice(1).toLowerCase()}`,
        instruction:
          ai?.instruction ||
          'Warnai gambar di bawah ini dengan pensil warna atau krayon favoritmu!',
        tip: ai?.tip || 'Anak bebas berkreasi dengan warna pilihan sendiri, tidak harus persis contoh.',
        sectionLabel: `Mewarnai · Halaman ${pageNum}`,
        illustration: item.key,
        secondaryIllustrations: [nextItem.key, altItem.key],
        traceWord: item.word,
        syllables: item.syllables,
        colorGuide: item.colorGuide,
        isAIGenerated: isAI,
      });
    } else {
      // Menggambar
      const cycle = i % (config.ageGroup === '3-4' ? 2 : 3);
      if (cycle === 0) {
        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'drawing_step',
          title: ai?.drawingTitle || ai?.title || `Ayo Gambar ${item.word.charAt(0) + item.word.slice(1).toLowerCase()}`,
          instruction:
            ai?.instruction || 'Lihat contoh bentuk sederhana, lalu gambar versimu di kanvas besar!',
          tip: ai?.tip || 'Mulai dari garis ringan dengan pensil agar mudah diperbaiki.',
          sectionLabel: `Menggambar · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          drawingPrompt: ai?.storyPrompt || item.drawingPrompt,
          drawingStepsLabel: ['1. Sketsa', '2. Bentuk', '3. Detail', '4. Warna'],
          isAIGenerated: isAI,
        });
      } else if (cycle === 1 && config.ageGroup !== '7-8') {
        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'drawing_complete',
          title: ai?.drawingTitle || ai?.title || 'Lanjutkan Gambarnya!',
          instruction:
            ai?.instruction || 'Tebalkan gambar putus-putus, lalu tambahkan hiasan sesuai imajinasimu.',
          tip: ai?.tip || 'Tanyakan cerita di balik hiasan tambahan yang digambar anak.',
          sectionLabel: `Menggambar · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          drawingPrompt: ai?.storyPrompt || item.drawingPrompt,
          isAIGenerated: isAI,
        });
      } else if (config.ageGroup === '7-8' && cycle === 1) {
        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'drawing_symmetry',
          title: ai?.drawingTitle || ai?.title || 'Lengkapi Simetri Gambar',
          instruction:
            ai?.instruction ||
            'Gunakan titik bantuan untuk meniru sisi kiri gambar di bagian kanan.',
          tip: ai?.tip || 'Latihan simetri mengasah fokus, ketelitian, dan logika visual.',
          sectionLabel: `Menggambar · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key],
          drawingPrompt: ai?.storyPrompt || item.drawingPrompt,
          isAIGenerated: isAI,
        });
      } else {
        pages.push({
          id: `p-${pageNum}-${seed}`,
          pageNumber: pageNum,
          totalActivityPages: config.pageCount,
          kind: 'drawing_scene',
          title: ai?.drawingTitle || ai?.title || item.drawingTitle,
          instruction:
            ai?.instruction || 'Baca ide cerita di bawah ini, lalu buat gambarmu di bingkai besar.',
          tip: ai?.tip || 'Beri judul pada hasil karya anak di baris paling bawah.',
          sectionLabel: `Menggambar · Halaman ${pageNum}`,
          illustration: item.key,
          secondaryIllustrations: [nextItem.key, altItem.key],
          drawingPrompt: ai?.storyPrompt || item.drawingPrompt,
          isAIGenerated: isAI,
        });
      }
    }
  }

  return pages;
}
