import { jsPDF } from 'jspdf';
import { COVER_ART_FRAME, COVER_DESIGNS } from './coverDesigns';
import type { WorksheetConfig, WorksheetPageData } from '../types/worksheet';
import { A4_HEIGHT, A4_WIDTH, renderPageSvg } from './svgPageRenderer';

const RENDER_SCALE = 1.6; // ~1270 x 1796 px (sharp printable A4, lightweight on Android phones)

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Gagal memuat gambar: ${src}`));
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  radius: number
) {
  ctx.save();
  drawRoundedRectPath(ctx, dx, dy, dw, dh, radius);
  ctx.clip();

  // Soft white fill behind illustration so transparent/edge margins stay clean
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(dx, dy, dw, dh);

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = dw / dh;
  let drawW = dw;
  let drawH = dh;
  let offsetX = dx;
  let offsetY = dy;

  if (imgRatio > boxRatio) {
    drawW = dh * imgRatio;
    offsetX = dx - (drawW - dw) / 2;
  } else {
    drawH = dw / imgRatio;
    offsetY = dy - (drawH - dh) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

async function renderCoverToJpegDataUrl(page: WorksheetPageData): Promise<string> {
  const category = page.config?.category ?? 'Berhitung';
  const coverSpec = COVER_DESIGNS[category];

  let coverImg: HTMLImageElement | null = null;
  try {
    coverImg = await loadImage(coverSpec.imagePath);
  } catch {
    coverImg = null;
  }

  // If raster cover artwork loaded, hide fallback vector collage inside SVG and composite cleanly on canvas
  const svgString = renderPageSvg(page, { hideFallbackArt: Boolean(coverImg) });
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const svgImg = await loadImage(svgUrl);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(A4_WIDTH * RENDER_SCALE);
    canvas.height = Math.round(A4_HEIGHT * RENDER_SCALE);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pembuatan kanvas PDF.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw SVG base layer first
    ctx.drawImage(svgImg, 0, 0, canvas.width, canvas.height);

    // Composite cheerful kids cover illustration inside the exact rounded cover artwork frame
    if (coverImg) {
      const s = RENDER_SCALE;
      drawImageCover(
        ctx,
        coverImg,
        COVER_ART_FRAME.x * s,
        COVER_ART_FRAME.y * s,
        COVER_ART_FRAME.w * s,
        COVER_ART_FRAME.h * s,
        COVER_ART_FRAME.rx * s
      );

      // Re-stroke inner hairline border & redraw crisp bottom ribbon overlay so it frames the image cleanly
      ctx.save();
      drawRoundedRectPath(
        ctx,
        COVER_ART_FRAME.x * s,
        COVER_ART_FRAME.y * s,
        COVER_ART_FRAME.w * s,
        COVER_ART_FRAME.h * s,
        COVER_ART_FRAME.rx * s
      );
      ctx.strokeStyle = coverSpec.artFrameBorder;
      ctx.lineWidth = 2.6 * s;
      ctx.stroke();
      ctx.restore();

      // Re-draw ribbon badge overlapping the bottom edge of the frame cleanly
      const ribW = 344 * s;
      const ribH = 44 * s;
      const ribX = (A4_WIDTH / 2 - 172) * s;
      const ribY = 758 * s;
      ctx.save();
      drawRoundedRectPath(ctx, ribX, ribY, ribW, ribH, 22 * s);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.strokeStyle = '#2B213A';
      ctx.lineWidth = 2.5 * s;
      ctx.stroke();
      ctx.fillStyle = '#2B213A';
      ctx.font = `700 ${Math.round(18 * s)}px "Trebuchet MS", "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(coverSpec.ribbonText, (A4_WIDTH / 2) * s, ribY + ribH / 2 + 1 * s);
      ctx.restore();
    }

    return canvas.toDataURL('image/jpeg', 0.91);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

function svgToJpegDataUrl(svgString: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(A4_WIDTH * RENDER_SCALE);
        canvas.height = Math.round(A4_HEIGHT * RENDER_SCALE);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Browser tidak mendukung pembuatan kanvas PDF.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gagal merender halaman worksheet ke gambar PDF.'));
    };

    img.src = url;
  });
}

function sanitizeFileSegment(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function exportWorksheetToPdf(
  pages: WorksheetPageData[],
  config: WorksheetConfig,
  onProgress?: (current: number, total: number) => void
): Promise<string> {
  if (pages.length === 0) {
    throw new Error('Belum ada halaman worksheet untuk diunduh.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pdf.setProperties({
    title: `4MING STORE - Worksheet ${config.category} ${config.theme}`,
    subject: `Lembar kerja anak usia ${config.ageGroup} tahun`,
    author: '4MING STORE AI WORKSHEET',
    creator: '4MING STORE AI WORKSHEET',
  });

  for (let i = 0; i < pages.length; i++) {
    onProgress?.(i + 1, pages.length);
    const page = pages[i];
    const dataUrl =
      page.kind === 'cover'
        ? await renderCoverToJpegDataUrl(page)
        : await svgToJpegDataUrl(renderPageSvg(page));

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }
    pdf.addImage(dataUrl, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  }

  const filename = `4ming-store-${sanitizeFileSegment(config.category)}-${sanitizeFileSegment(config.theme)}-${config.ageGroup}th-${config.pageCount}hal.pdf`;

  const blob = pdf.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Give Android download manager time to read the blob URL before revoking
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

  return filename;
}
