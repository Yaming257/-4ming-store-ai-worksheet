export type Category = 'Berhitung' | 'Membaca' | 'Menulis' | 'Mewarnai' | 'Menggambar';

export type AgeGroup = '3-4' | '5-6' | '7-8';

export type Theme = 'Hewan' | 'Buah' | 'Kendaraan' | 'Angka' | 'Huruf' | 'Alam';

export type PageCount = 5 | 10 | 20;

export type IllustrationKey =
  // Hewan
  | 'kucing'
  | 'kelinci'
  | 'ikan'
  | 'burung'
  | 'gajah'
  | 'kupu'
  // Buah
  | 'apel'
  | 'pisang'
  | 'stroberi'
  | 'jeruk'
  | 'semangka'
  | 'anggur'
  // Kendaraan
  | 'mobil'
  | 'bus'
  | 'pesawat'
  | 'kapal'
  | 'kereta'
  | 'roket'
  // Angka
  | 'bintang'
  | 'hati'
  | 'balon'
  | 'bunga_kecil'
  | 'apel_kecil'
  | 'bola'
  // Huruf (paired visual motifs)
  | 'buku'
  | 'ceri'
  | 'daun'
  | 'es_krim'
  | 'topi'
  | 'payung'
  // Alam
  | 'matahari'
  | 'pohon'
  | 'bunga'
  | 'pelangi'
  | 'gunung'
  | 'rumah';

export interface WorksheetConfig {
  category: Category;
  ageGroup: AgeGroup;
  theme: Theme;
  pageCount: PageCount;
  childName: string;
  useAI: boolean;
  includeCover: boolean;
  customCoverTitle: string;
}

export interface AIEnrichedPage {
  title: string;
  instruction: string;
  tip: string;
  word?: string;
  syllables?: string;
  shortSentence?: string;
  question?: string;
  answerOptions?: string[];
  storyPrompt?: string;
  drawingTitle?: string;
  scrambledWords?: string[];
}

export interface MathProblem {
  mode: 'count' | 'add' | 'sub' | 'compare' | 'sequence' | 'story' | 'missing';
  left?: number;
  right?: number;
  operator?: '+' | '-';
  illustration: IllustrationKey;
  secondIllustration?: IllustrationKey;
  sequence?: Array<number | null>;
  storyText?: string;
  missingTarget?: number;
}

export interface ReadingPair {
  word: string;
  syllables: string;
  illustration: IllustrationKey;
  firstLetter: string;
  missingWord: string;
}

export interface WorksheetPageData {
  id: string;
  pageNumber: number; // 0 for cover, 1..N for activity pages
  totalActivityPages: number;
  kind:
    | 'cover'
    | 'math_count'
    | 'math_ops'
    | 'math_sequence'
    | 'math_compare'
    | 'math_story'
    | 'reading_letter'
    | 'reading_match'
    | 'reading_syllable'
    | 'reading_sentence'
    | 'writing_lines'
    | 'writing_trace'
    | 'writing_word'
    | 'writing_sentence'
    | 'coloring_hero'
    | 'coloring_pair'
    | 'coloring_scene'
    | 'drawing_step'
    | 'drawing_complete'
    | 'drawing_scene'
    | 'drawing_symmetry';
  title: string;
  instruction: string;
  tip: string;
  sectionLabel: string;
  illustration: IllustrationKey;
  secondaryIllustrations: IllustrationKey[];
  // Payload fields depending on kind
  mathProblems?: MathProblem[];
  readingPairs?: ReadingPair[];
  targetLetter?: string;
  targetNumber?: number;
  letterChoices?: string[];
  sentence?: string;
  question?: string;
  answerOptions?: string[];
  scrambledWords?: string[];
  traceLines?: string[];
  traceWord?: string;
  syllables?: string;
  colorGuide?: Array<{ name: string; hex: string }>;
  drawingPrompt?: string;
  drawingStepsLabel?: string[];
  isAIGenerated?: boolean;
  // Cover specific
  config?: WorksheetConfig;
}
