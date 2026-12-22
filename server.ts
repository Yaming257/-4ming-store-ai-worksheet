import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import type { AIEnrichedPage, AgeGroup, Category, Theme } from './src/types/worksheet.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

const ALLOWED_CATEGORIES = new Set<Category>([
  'Berhitung',
  'Membaca',
  'Menulis',
  'Mewarnai',
  'Menggambar',
]);
const ALLOWED_AGES = new Set<AgeGroup>(['3-4', '5-6', '7-8']);
const ALLOWED_THEMES = new Set<Theme>([
  'Hewan',
  'Buah',
  'Kendaraan',
  'Angka',
  'Huruf',
  'Alam',
]);

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/generate-worksheet', async (req, res) => {
  try {
    const { category, ageGroup, theme, pageCount } = req.body ?? {};

    if (!ALLOWED_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Kategori worksheet tidak valid.' });
      return;
    }
    if (!ALLOWED_AGES.has(ageGroup)) {
      res.status(400).json({ error: 'Pilihan usia tidak valid.' });
      return;
    }
    if (!ALLOWED_THEMES.has(theme)) {
      res.status(400).json({ error: 'Pilihan tema tidak valid.' });
      return;
    }
    const parsedCount = Number(pageCount);
    if (![5, 10, 20].includes(parsedCount)) {
      res.status(400).json({ error: 'Jumlah halaman harus 5, 10, atau 20.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Layanan AI belum aktif karena GEMINI_API_KEY belum tersedia. Kamu tetap bisa membuat worksheet langsung dengan mode Paket Instan.',
      });
      return;
    }

    const ageLabel =
      ageGroup === '3-4'
        ? '3-4 tahun (PAUD awal, kalimat sangat pendek dan mudah)'
        : ageGroup === '5-6'
          ? '5-6 tahun (TK A/B, kalimat pendek ceria)'
          : '7-8 tahun (TK besar / SD kelas 1, sedikit lebih menantang)';

    const prompt = `Buat ${parsedCount} variasi konten lembar kerja anak (worksheet) berbahasa Indonesia yang ceria, hangat, edukatif, dan sesuai kurikulum TK/PAUD.
Kategori: ${category}
Usia anak: ${ageLabel}
Tema: ${theme}

Aturan penting:
- Semua teks harus Bahasa Indonesia yang natural, positif, dan mudah dipahami anak serta orang tua.
- Setiap halaman harus unik (jangan mengulang judul yang sama).
- "title": maksimal 5 kata, ceria (tanpa nomor halaman).
- "instruction": 1 kalimat singkat instruksi jelas untuk anak.
- "tip": 1 kalimat pendek saran ramah untuk orang tua/guru.
- "word": 1 kata Indonesia sederhana terkait tema ${theme} (tanpa spasi, huruf kapital).
- "syllables": pemenggalan suku kata dari "word" memakai tanda hubung, contoh "KU-CING".
- "shortSentence": 1 kalimat sederhana (3-7 kata) bertema ${theme} dalam Bahasa Indonesia.
- "question": 1 pertanyaan pemahaman sederhana berdasarkan "shortSentence".
- "answerOptions": tepat 3 pilihan jawaban singkat (1-2 kata), jawaban benar wajib salah satunya.
- "storyPrompt": 1 kalimat imajinatif untuk tugas menggambar atau soal cerita singkat terkait tema ${theme}.
- "drawingTitle": judul pendek lucu untuk karya gambar anak (2-4 kata).
- "scrambledWords": array 3-5 kata acak dari "shortSentence".`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'Kamu adalah guru TK/PAUD Indonesia berpengalaman yang merancang lembar kerja anak dari 4MING STORE dengan bahasa ceria, ramah anak, bebas typo, dan selalu mengembalikan JSON sesuai skema.',
      generation_config: {
        thinking_level: 'minimal',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            pages: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  instruction: { type: 'string' },
                  tip: { type: 'string' },
                  word: { type: 'string' },
                  syllables: { type: 'string' },
                  shortSentence: { type: 'string' },
                  question: { type: 'string' },
                  answerOptions: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  storyPrompt: { type: 'string' },
                  drawingTitle: { type: 'string' },
                  scrambledWords: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
                required: ['title', 'instruction', 'tip'],
              },
            },
          },
          required: ['pages'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() ?? '';
    if (!rawText) {
      res.status(502).json({
        error: 'AI tidak mengembalikan konten worksheet. Silakan coba lagi.',
      });
      return;
    }

    const parsed = JSON.parse(rawText) as { pages?: AIEnrichedPage[] };
    const pages = Array.isArray(parsed.pages) ? parsed.pages : [];
    if (pages.length === 0) {
      res.status(502).json({
        error: 'Format hasil AI kosong. Silakan coba lagi atau gunakan mode Paket Instan.',
      });
      return;
    }

    res.json({ pages });
  } catch (err: unknown) {
    console.error('Error generating AI worksheet:', err);
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Terjadi gangguan saat menghubungi layanan AI.';
    res.status(500).json({
      error: `Gagal membuat variasi AI: ${message}`,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`4MING STORE AI WORKSHEET server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
