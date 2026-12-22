import { getBrandLogoMarkup } from './brandLogo';
import { getIllustrationMarkup } from './illustrations';
import { COVER_ART_FRAME, COVER_DESIGNS, type CoverDesignSpec } from './coverDesigns';
import type { IllustrationKey, WorksheetPageData } from '../types/worksheet';

export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;

const FONT_DISPLAY = "'Trebuchet MS', 'Arial Rounded MT Bold', 'Segoe UI', Arial, sans-serif";
const FONT_BODY = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

const INK = '#2B213A';
const MUTED = '#64547A';
const PINK_BG = '#FDF2F8';
const PINK_BORDER = '#F472B6';
const PINK_SOFT = '#FBCFE8';
const PINK_DARK = '#BE185D';

const YELLOW_BG = '#FEFCE8';
const YELLOW_BORDER = '#FACC15';
const YELLOW_SOFT = '#FEF08A';
const YELLOW_DARK = '#A16207';

const PURPLE_BG = '#F5F3FF';
const PURPLE_BORDER = '#A78BFA';
const PURPLE_SOFT = '#DDD6FE';
const PURPLE_DARK = '#6D28D9';

function escapeXml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxCharsPerLine: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function placeIcon(
  key: IllustrationKey,
  x: number,
  y: number,
  size: number,
  colorMode: boolean = true,
  strokeWidth: number = 3.2,
  opacity: number = 1
): string {
  const scale = size / 120;
  return `<g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})" opacity="${opacity}">${getIllustrationMarkup(key, colorMode, strokeWidth)}</g>`;
}

function renderStar(cx: number, cy: number, r: number, fill: string, stroke: string, sw = 2): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.44;
    pts.push(`${(cx + Math.cos(angle) * rad).toFixed(1)},${(cy + Math.sin(angle) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

function renderIconGrid(
  key: IllustrationKey,
  count: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  colorMode = true
): string {
  const cols = count <= 2 ? count : count <= 4 ? 2 : count <= 6 ? 3 : count <= 8 ? 4 : 5;
  const rows = Math.ceil(count / cols);
  const cellW = boxW / cols;
  const cellH = boxH / rows;
  const iconSize = Math.min(cellW * 0.84, cellH * 0.84, 72);
  let out = '';

  for (let idx = 0; idx < count; idx++) {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const itemsInRow = r === rows - 1 ? count - r * cols : cols;
    const rowWidth = itemsInRow * cellW;
    const startX = boxX + (boxW - rowWidth) / 2;
    const cx = startX + c * cellW + (cellW - iconSize) / 2;
    const cy = boxY + r * cellH + (cellH - iconSize) / 2;
    out += placeIcon(key, cx, cy, iconSize, colorMode, 3.0);
  }
  return out;
}

function renderCrossedIconGrid(
  key: IllustrationKey,
  total: number,
  crossCount: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
): string {
  const cols = total <= 3 ? total : total <= 6 ? 3 : 4;
  const rows = Math.ceil(total / cols);
  const cellW = boxW / cols;
  const cellH = boxH / rows;
  const iconSize = Math.min(cellW * 0.82, cellH * 0.82, 58);
  let out = '';

  for (let idx = 0; idx < total; idx++) {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const cx = boxX + c * cellW + (cellW - iconSize) / 2;
    const cy = boxY + r * cellH + (cellH - iconSize) / 2;
    out += placeIcon(key, cx, cy, iconSize, true, 2.8);
    if (idx >= total - crossCount) {
      out += `<line x1="${cx + 4}" y1="${cy + 4}" x2="${cx + iconSize - 4}" y2="${cy + iconSize - 4}" stroke="${PINK_DARK}" stroke-width="4.5" stroke-linecap="round"/>`;
      out += `<line x1="${cx + iconSize - 4}" y1="${cy + 4}" x2="${cx + 4}" y2="${cy + iconSize - 4}" stroke="${PINK_DARK}" stroke-width="4.5" stroke-linecap="round"/>`;
    }
  }
  return out;
}

function renderHandwritingLines(
  x: number,
  y: number,
  width: number,
  height: number,
  traceText?: string,
  repeatCount: number = 1
): string {
  const topY = y;
  const midY = y + height / 2;
  const botY = y + height;

  let out = `
    <line x1="${x}" y1="${topY}" x2="${x + width}" y2="${topY}" stroke="#C4B5FD" stroke-width="1.6"/>
    <line x1="${x}" y1="${midY}" x2="${x + width}" y2="${midY}" stroke="#F472B6" stroke-width="1.4" stroke-dasharray="6,6"/>
    <line x1="${x}" y1="${botY}" x2="${x + width}" y2="${botY}" stroke="#A78BFA" stroke-width="1.8"/>
  `;

  if (traceText) {
    const fontSize = Math.min(height * 0.88, 62);
    const slotW = width / repeatCount;
    for (let i = 0; i < repeatCount; i++) {
      const tx = x + slotW * i + slotW / 2;
      out += `<text x="${tx.toFixed(1)}" y="${(botY - height * 0.14).toFixed(1)}" font-family="${FONT_DISPLAY}" font-size="${fontSize.toFixed(1)}" font-weight="700" text-anchor="middle" fill="${i === 0 ? '#DDD6FE' : 'none'}" stroke="${i === 0 ? '#6D28D9' : '#9483B5'}" stroke-width="${i === 0 ? 1.8 : 1.5}" stroke-dasharray="${i === 0 ? 'none' : '4,4'}" letter-spacing="3">${escapeXml(traceText)}</text>`;
    }
  }
  return out;
}

function renderCoverMotifs(spec: CoverDesignSpec): string {
  switch (spec.motif) {
    case 'numbers':
      return `
        <circle cx="96" cy="112" r="24" fill="${YELLOW_SOFT}" stroke="${INK}" stroke-width="2.2"/>
        <text x="96" y="121" font-family="${FONT_DISPLAY}" font-size="24" font-weight="700" fill="${INK}" text-anchor="middle">1</text>
        <circle cx="698" cy="108" r="24" fill="${PINK_SOFT}" stroke="${INK}" stroke-width="2.2"/>
        <text x="698" y="117" font-family="${FONT_DISPLAY}" font-size="24" font-weight="700" fill="${INK}" text-anchor="middle">2</text>
        <circle cx="668" cy="168" r="19" fill="${PURPLE_SOFT}" stroke="${INK}" stroke-width="2"/>
        <text x="668" y="175" font-family="${FONT_DISPLAY}" font-size="19" font-weight="700" fill="${INK}" text-anchor="middle">3</text>
        ${renderStar(118, 920, 15, YELLOW_BORDER, INK, 2)}
        ${renderStar(686, 914, 16, PINK_SOFT, INK, 2)}
      `;
    case 'letters':
      return `
        <rect x="74" y="88" width="44" height="44" rx="12" transform="rotate(-10 96 110)" fill="${PURPLE_SOFT}" stroke="${INK}" stroke-width="2.2"/>
        <text x="96" y="119" font-family="${FONT_DISPLAY}" font-size="24" font-weight="700" fill="${INK}" text-anchor="middle">A</text>
        <rect x="676" y="84" width="44" height="44" rx="12" transform="rotate(10 698 106)" fill="${YELLOW_SOFT}" stroke="${INK}" stroke-width="2.2"/>
        <text x="698" y="115" font-family="${FONT_DISPLAY}" font-size="24" font-weight="700" fill="${INK}" text-anchor="middle">B</text>
        <rect x="646" y="150" width="36" height="36" rx="10" transform="rotate(-8 664 168)" fill="${PINK_SOFT}" stroke="${INK}" stroke-width="2"/>
        <text x="664" y="176" font-family="${FONT_DISPLAY}" font-size="20" font-weight="700" fill="${INK}" text-anchor="middle">C</text>
        ${renderStar(108, 922, 14, YELLOW_BORDER, INK, 2)}
        ${renderStar(688, 916, 15, PURPLE_SOFT, INK, 2)}
      `;
    case 'tracing':
      return `
        <path d="M72 126 Q98 86 124 126 T176 126" fill="none" stroke="${PINK_BORDER}" stroke-width="3.2" stroke-dasharray="7,6" stroke-linecap="round"/>
        <path d="M622 118 Q648 80 674 118 T724 118" fill="none" stroke="${PURPLE_BORDER}" stroke-width="3.2" stroke-dasharray="7,6" stroke-linecap="round"/>
        ${renderStar(96, 94, 15, PINK_SOFT, INK, 2)}
        ${renderStar(702, 152, 14, YELLOW_BORDER, INK, 2)}
        <path d="M84 934 L126 934" fill="none" stroke="${YELLOW_BORDER}" stroke-width="3.5" stroke-dasharray="6,6" stroke-linecap="round"/>
        ${renderStar(688, 918, 15, PURPLE_SOFT, INK, 2)}
      `;
    case 'palette':
      return `
        <circle cx="90" cy="96" r="14" fill="#F9A8D4" stroke="${INK}" stroke-width="2"/>
        <circle cx="124" cy="122" r="12" fill="#FDE047" stroke="${INK}" stroke-width="2"/>
        <circle cx="90" cy="144" r="10" fill="#C4B5FD" stroke="${INK}" stroke-width="2"/>
        <circle cx="702" cy="98" r="14" fill="#FDE047" stroke="${INK}" stroke-width="2"/>
        <circle cx="670" cy="128" r="12" fill="#C4B5FD" stroke="${INK}" stroke-width="2"/>
        <circle cx="704" cy="152" r="10" fill="#F9A8D4" stroke="${INK}" stroke-width="2"/>
        ${renderStar(112, 920, 14, YELLOW_BORDER, INK, 2)}
        ${renderStar(688, 916, 15, PINK_SOFT, INK, 2)}
      `;
    case 'shapes':
      return `
        <polygon points="96,86 118,128 74,128" fill="${YELLOW_SOFT}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="676" y="88" width="42" height="42" rx="10" transform="rotate(14 697 109)" fill="${PINK_SOFT}" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="662" cy="166" r="14" fill="${PURPLE_SOFT}" stroke="${INK}" stroke-width="2"/>
        ${renderStar(108, 158, 13, YELLOW_BORDER, INK, 2)}
        ${renderStar(114, 924, 15, PURPLE_SOFT, INK, 2)}
        ${renderStar(688, 916, 16, YELLOW_BORDER, INK, 2)}
      `;
  }
}

function renderCoverPage(
  page: WorksheetPageData,
  options?: { hideFallbackArt?: boolean }
): string {
  const cfg = page.config!;
  const spec = COVER_DESIGNS[cfg.category];
  const accentIcons = [page.illustration, ...page.secondaryIllustrations];
  const childName = cfg.childName?.trim() || '';

  const titleLines = wrapText(page.title, 26).slice(0, 2);
  const titleFontSize = titleLines.length === 1 && page.title.length <= 20 ? 44 : 36;
  const titleStartY = titleLines.length === 1 ? 306 : 292;

  return `
    <rect x="0" y="0" width="${A4_WIDTH}" height="${A4_HEIGHT}" fill="#FFFFFF"/>

    <!-- Category-specific pastel backdrop composition -->
    <rect x="0" y="0" width="${A4_WIDTH}" height="248" fill="${spec.headerBg}"/>
    <circle cx="88" cy="86" r="118" fill="${spec.accentCircleA}" opacity="0.45"/>
    <circle cx="720" cy="104" r="134" fill="${spec.accentCircleB}" opacity="0.58"/>
    <circle cx="116" cy="1032" r="126" fill="${spec.accentCircleB}" opacity="0.44"/>
    <circle cx="696" cy="996" r="118" fill="${spec.accentCircleA}" opacity="0.38"/>
    <ellipse cx="397" cy="248" rx="440" ry="38" fill="${spec.headerBg}"/>

    <!-- Crisp A4 portrait cover frame -->
    <rect x="26" y="26" width="${A4_WIDTH - 52}" height="${A4_HEIGHT - 52}" rx="34" fill="none" stroke="${spec.outerBorder}" stroke-width="4.2"/>
    <rect x="38" y="38" width="${A4_WIDTH - 76}" height="${A4_HEIGHT - 76}" rx="26" fill="none" stroke="${spec.innerDash}" stroke-width="2.2" stroke-dasharray="10,8"/>

    <!-- Category decorative motifs -->
    ${renderCoverMotifs(spec)}

    <!-- 4MING STORE Brand Crest with Book, Pencil & Star Logo -->
    <rect x="197" y="60" width="400" height="90" rx="45" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
    <g transform="translate(216, 73) scale(1)">${getBrandLogoMarkup()}</g>
    <text x="424" y="96" font-family="${FONT_DISPLAY}" font-size="27" font-weight="700" fill="${INK}" text-anchor="middle" letter-spacing="1.2">4MING STORE</text>
    <text x="424" y="116" font-family="${FONT_BODY}" font-size="11.5" font-weight="700" fill="${PINK_DARK}" text-anchor="middle" letter-spacing="2.2">AI WORKSHEET</text>
    <text x="424" y="135" font-family="${FONT_BODY}" font-size="10.5" font-weight="600" fill="${MUTED}" text-anchor="middle">Belajar Lebih Mudah, Bermain Lebih Seru!</text>

    <!-- Category & Age Badge -->
    <rect x="207" y="170" width="380" height="40" rx="20" fill="${spec.badgeBg}"/>
    <text x="397" y="196" font-family="${FONT_DISPLAY}" font-size="18" font-weight="700" fill="${spec.badgeText}" text-anchor="middle">${escapeXml(cfg.category.toUpperCase())}  ·  USIA ${escapeXml(cfg.ageGroup)} TAHUN</text>

    <!-- Main Cover Title (auto-wrapped cleanly) -->
    ${titleLines
      .map(
        (line, idx) =>
          `<text x="397" y="${titleStartY + idx * 46}" font-family="${FONT_DISPLAY}" font-size="${titleFontSize}" font-weight="700" fill="${idx === 0 ? INK : spec.titleAccent}" text-anchor="middle">${escapeXml(line)}</text>`
      )
      .join('')}

    <!-- Tagline & Metadata -->
    <text x="397" y="${titleLines.length === 1 ? 352 : 374}" font-family="${FONT_BODY}" font-size="16.5" font-weight="600" fill="${MUTED}" text-anchor="middle">${escapeXml(spec.tagline)}</text>
    <text x="397" y="${titleLines.length === 1 ? 384 : 402}" font-family="${FONT_BODY}" font-size="15.5" font-weight="700" fill="${spec.titleAccent}" text-anchor="middle">Tema ${escapeXml(cfg.theme)}  ·  ${cfg.pageCount} Lembar Aktivitas  ·  A4 Portrait</text>

    <!-- Central Cover Artwork Card -->
    <rect x="${COVER_ART_FRAME.x - 14}" y="${COVER_ART_FRAME.y - 10}" width="${COVER_ART_FRAME.w + 28}" height="${COVER_ART_FRAME.h + 20}" rx="${COVER_ART_FRAME.rx + 8}" fill="${spec.artFrameBg}" stroke="${spec.artFrameBorder}" stroke-width="3.2"/>
    <rect x="${COVER_ART_FRAME.x}" y="${COVER_ART_FRAME.y}" width="${COVER_ART_FRAME.w}" height="${COVER_ART_FRAME.h}" rx="${COVER_ART_FRAME.rx}" fill="#FFFFFF" stroke="${spec.artFrameBorder}" stroke-width="2"/>

    ${
      options?.hideFallbackArt
        ? ''
        : `
      <!-- Fallback vector collage when raster artwork is unavailable -->
      <circle cx="268" cy="598" r="92" fill="${PINK_BG}"/>
      <circle cx="526" cy="598" r="92" fill="${YELLOW_BG}"/>
      ${placeIcon(accentIcons[0], 172, 488, 174, true, 3.3)}
      ${placeIcon(accentIcons[1], 448, 488, 164, true, 3.3)}
      ${placeIcon(accentIcons[2], 325, 586, 144, true, 3.1)}
      ${placeIcon(accentIcons[3], 132, 650, 84, true, 2.8)}
      ${placeIcon(accentIcons[3], 576, 650, 84, true, 2.8)}
    `
    }

    <!-- Ribbon badge overlapping bottom edge of artwork frame -->
    <rect x="225" y="758" width="344" height="44" rx="22" fill="${YELLOW_SOFT}" stroke="${INK}" stroke-width="2.5"/>
    <text x="397" y="786" font-family="${FONT_DISPLAY}" font-size="18" font-weight="700" fill="${INK}" text-anchor="middle">${escapeXml(spec.ribbonText)}</text>

    <!-- Personalization Box -->
    <rect x="112" y="836" width="570" height="172" rx="24" fill="${spec.identityBg}" stroke="${spec.identityBorder}" stroke-width="2.8"/>
    <text x="148" y="876" font-family="${FONT_DISPLAY}" font-size="18" font-weight="700" fill="${INK}">Identitas Pemilik Buku</text>
    <text x="646" y="876" font-family="${FONT_BODY}" font-size="13" font-weight="700" fill="${spec.titleAccent}" text-anchor="end">${escapeXml(spec.styleName)}</text>

    <text x="148" y="919" font-family="${FONT_BODY}" font-size="18" font-weight="700" fill="${INK}">Nama</text>
    <text x="232" y="919" font-family="${FONT_BODY}" font-size="18" font-weight="700" fill="${INK}">:</text>
    ${
      childName
        ? `<text x="256" y="917" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${PINK_DARK}">${escapeXml(childName)}</text>`
        : ''
    }
    <line x1="250" y1="924" x2="646" y2="924" stroke="${MUTED}" stroke-width="2" stroke-dasharray="5,5"/>

    <text x="148" y="974" font-family="${FONT_BODY}" font-size="18" font-weight="700" fill="${INK}">Kelas</text>
    <text x="232" y="974" font-family="${FONT_BODY}" font-size="18" font-weight="700" fill="${INK}">:</text>
    <line x1="250" y1="979" x2="432" y2="979" stroke="${MUTED}" stroke-width="2" stroke-dasharray="5,5"/>

    <text x="456" y="974" font-family="${FONT_BODY}" font-size="18" font-weight="700" fill="${INK}">Tanggal :</text>
    <line x1="540" y1="979" x2="646" y2="979" stroke="${MUTED}" stroke-width="2" stroke-dasharray="5,5"/>

    <!-- Publisher Identity & Copyright Footer -->
    <text x="397" y="1044" font-family="${FONT_BODY}" font-size="13" font-weight="700" fill="${spec.titleAccent}" text-anchor="middle">Diterbitkan oleh 4MING STORE  ·  4MING STORE AI WORKSHEET</text>
    <text x="397" y="1066" font-family="${FONT_BODY}" font-size="12.5" font-weight="600" fill="${MUTED}" text-anchor="middle">Hak Cipta © 2026 4MING STORE  ·  Edisi Anak TK &amp; PAUD  ·  Ukuran A4 Portrait</text>
  `;
}

function renderActivityChrome(page: WorksheetPageData, bodyContent: string): string {
  const instrLines = wrapText(page.instruction, 66);
  const tipLines = wrapText(page.tip, 74);

  return `
    <rect x="0" y="0" width="${A4_WIDTH}" height="${A4_HEIGHT}" fill="#FFFFFF"/>

    <!-- Soft outer printable border -->
    <rect x="24" y="24" width="${A4_WIDTH - 48}" height="${A4_HEIGHT - 48}" rx="26" fill="none" stroke="${PURPLE_SOFT}" stroke-width="3.5"/>

    <!-- Header bar -->
    <rect x="44" y="42" width="${A4_WIDTH - 88}" height="52" rx="16" fill="${PURPLE_BG}" stroke="${PURPLE_BORDER}" stroke-width="1.8"/>
    <g transform="translate(56, 51) scale(0.53125)">${getBrandLogoMarkup()}</g>
    <text x="98" y="73" font-family="${FONT_DISPLAY}" font-size="15" font-weight="700" fill="${INK}">4MING STORE</text>

    <text x="415" y="73" font-family="${FONT_BODY}" font-size="14" font-weight="700" fill="${PURPLE_DARK}" text-anchor="middle">${escapeXml(page.sectionLabel)}</text>

    <text x="646" y="73" font-family="${FONT_BODY}" font-size="13" font-weight="600" fill="${MUTED}" text-anchor="end">Nama:</text>
    <line x1="652" y1="76" x2="734" y2="76" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="3,3"/>

    <!-- Title & Instruction -->
    <text x="52" y="138" font-family="${FONT_DISPLAY}" font-size="30" font-weight="700" fill="${INK}">${escapeXml(page.title)}</text>

    <!-- Reward stars top-right -->
    <g>
      <text x="688" y="118" font-family="${FONT_BODY}" font-size="11" font-weight="700" fill="${MUTED}" text-anchor="middle">BINTANGKU</text>
      ${renderStar(658, 134, 11, '#FFFFFF', YELLOW_BORDER, 2.2)}
      ${renderStar(688, 134, 11, '#FFFFFF', YELLOW_BORDER, 2.2)}
      ${renderStar(718, 134, 11, '#FFFFFF', YELLOW_BORDER, 2.2)}
    </g>

    ${instrLines
      .slice(0, 2)
      .map(
        (line, idx) =>
          `<text x="52" y="${168 + idx * 24}" font-family="${FONT_BODY}" font-size="17" font-weight="500" fill="${MUTED}">${escapeXml(line)}</text>`
      )
      .join('')}

    <line x1="48" y1="${instrLines.length > 1 ? 204 : 186}" x2="${A4_WIDTH - 48}" y2="${instrLines.length > 1 ? 204 : 186}" stroke="${PINK_SOFT}" stroke-width="2.5" stroke-dasharray="8,6"/>

    <!-- Main activity body -->
    ${bodyContent}

    <!-- Parent/teacher tip box -->
    <rect x="48" y="1008" width="${A4_WIDTH - 96}" height="52" rx="14" fill="${YELLOW_BG}" stroke="${YELLOW_BORDER}" stroke-width="1.8"/>
    <text x="66" y="1032" font-family="${FONT_DISPLAY}" font-size="13" font-weight="700" fill="${YELLOW_DARK}">Tips Pendamping:</text>
    <text x="190" y="1032" font-family="${FONT_BODY}" font-size="13" font-weight="500" fill="${INK}">${escapeXml(tipLines[0] || '')}</text>
    ${
      tipLines[1]
        ? `<text x="66" y="1049" font-family="${FONT_BODY}" font-size="13" font-weight="500" fill="${INK}">${escapeXml(tipLines[1])}</text>`
        : ''
    }

    <!-- Footer -->
    <text x="397" y="1084" font-family="${FONT_BODY}" font-size="12" font-weight="600" fill="${MUTED}" text-anchor="middle">4MING STORE AI WORKSHEET  ·  Halaman ${page.pageNumber} dari ${page.totalActivityPages}</text>
  `;
}

function renderActivityBody(page: WorksheetPageData): string {
  switch (page.kind) {
    // ============ BERHITUNG ============
    case 'math_count': {
      const problems = page.mathProblems ?? [];
      return problems
        .map((p, idx) => {
          const y = 232 + idx * 184;
          const tint = idx % 2 === 0 ? PINK_BG : PURPLE_BG;
          const stroke = idx % 2 === 0 ? PINK_BORDER : PURPLE_BORDER;
          return `
            <rect x="52" y="${y}" width="690" height="162" rx="22" fill="${tint}" stroke="${stroke}" stroke-width="2.2"/>
            <rect x="70" y="${y + 18}" width="516" height="126" rx="16" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="1.8"/>
            ${renderIconGrid(p.illustration, p.left || 3, 84, y + 26, 488, 110, true)}
            <circle cx="662" cy="${y + 81}" r="48" fill="#FFFFFF" stroke="${stroke}" stroke-width="3.2" stroke-dasharray="7,5"/>
            <text x="662" y="${y + 146}" font-family="${FONT_BODY}" font-size="12" font-weight="700" fill="${MUTED}" text-anchor="middle">Jumlah</text>
          `;
        })
        .join('');
    }

    case 'math_ops': {
      const problems = page.mathProblems ?? [];
      return problems
        .map((p, idx) => {
          const y = 238 + idx * 244;
          const isSub = p.operator === '-';
          const left = p.left ?? 2;
          const right = p.right ?? 2;
          return `
            <rect x="52" y="${y}" width="690" height="214" rx="24" fill="${isSub ? YELLOW_BG : PURPLE_BG}" stroke="${isSub ? YELLOW_BORDER : PURPLE_BORDER}" stroke-width="2.2"/>
            <text x="76" y="${y + 34}" font-family="${FONT_DISPLAY}" font-size="18" font-weight="700" fill="${isSub ? YELLOW_DARK : PURPLE_DARK}">${idx + 1}. ${isSub ? 'Hitung sisa setelah dicoret:' : 'Gabungkan dan hitung semua:'}</text>
            ${
              isSub
                ? `
              <rect x="74" y="${y + 50}" width="440" height="142" rx="18" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="2"/>
              ${renderCrossedIconGrid(p.illustration, left, right, 90, y + 58, 408, 126)}
              <text x="546" y="${y + 132}" font-family="${FONT_DISPLAY}" font-size="42" font-weight="700" fill="${INK}" text-anchor="middle">=</text>
              <rect x="582" y="${y + 68}" width="132" height="106" rx="20" fill="#FFFFFF" stroke="${YELLOW_BORDER}" stroke-width="3.2" stroke-dasharray="7,5"/>
              <text x="648" y="${y + 194}" font-family="${FONT_BODY}" font-size="13" font-weight="700" fill="${MUTED}" text-anchor="middle">${left} - ${right} = ...</text>
            `
                : `
              <rect x="74" y="${y + 50}" width="204" height="132" rx="18" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="2"/>
              ${renderIconGrid(p.illustration, left, 84, y + 58, 184, 116, true)}
              <text x="304" y="${y + 128}" font-family="${FONT_DISPLAY}" font-size="44" font-weight="700" fill="${PINK_DARK}" text-anchor="middle">+</text>
              <rect x="330" y="${y + 50}" width="204" height="132" rx="18" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="2"/>
              ${renderIconGrid(p.illustration, right, 340, y + 58, 184, 116, true)}
              <text x="560" y="${y + 128}" font-family="${FONT_DISPLAY}" font-size="42" font-weight="700" fill="${INK}" text-anchor="middle">=</text>
              <rect x="586" y="${y + 64}" width="128" height="104" rx="20" fill="#FFFFFF" stroke="${PURPLE_BORDER}" stroke-width="3.2" stroke-dasharray="7,5"/>
              <text x="650" y="${y + 194}" font-family="${FONT_BODY}" font-size="13" font-weight="700" fill="${MUTED}" text-anchor="middle">${left} + ${right} = ...</text>
            `
            }
          `;
        })
        .join('');
    }

    case 'math_sequence': {
      const rows = page.mathProblems ?? [];
      return rows
        .map((r, idx) => {
          const y = 248 + idx * 238;
          const seq = r.sequence ?? [1, null, 3, null, 5];
          const tint = idx === 0 ? PINK_BG : idx === 1 ? YELLOW_BG : PURPLE_BG;
          const stroke = idx === 0 ? PINK_BORDER : idx === 1 ? YELLOW_BORDER : PURPLE_BORDER;
          return `
            <rect x="52" y="${y}" width="690" height="202" rx="24" fill="${tint}" stroke="${stroke}" stroke-width="2.2"/>
            ${placeIcon(r.illustration, 72, y + 56, 86, true, 3)}
            ${seq
              .map((num, sIdx) => {
                const bx = 180 + sIdx * 110;
                const isBlank = num === null;
                return `
                  <rect x="${bx}" y="${y + 54}" width="92" height="92" rx="22" fill="#FFFFFF" stroke="${isBlank ? stroke : INK}" stroke-width="${isBlank ? 3.2 : 2.2}" stroke-dasharray="${isBlank ? '7,5' : 'none'}"/>
                  ${
                    isBlank
                      ? `<text x="${bx + 46}" y="${y + 114}" font-family="${FONT_DISPLAY}" font-size="34" font-weight="700" fill="#DDD6FE" text-anchor="middle">?</text>`
                      : `<text x="${bx + 46}" y="${y + 116}" font-family="${FONT_DISPLAY}" font-size="42" font-weight="700" fill="${INK}" text-anchor="middle">${num}</text>`
                  }
                  ${
                    sIdx < seq.length - 1
                      ? `<text x="${bx + 101}" y="${y + 108}" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${MUTED}" text-anchor="middle">›</text>`
                      : ''
                  }
                `;
              })
              .join('')}
          `;
        })
        .join('');
    }

    case 'math_compare': {
      const problems = page.mathProblems ?? [];
      return problems
        .map((p, idx) => {
          const y = 240 + idx * 240;
          return `
            <rect x="52" y="${y}" width="690" height="208" rx="24" fill="${idx % 2 === 0 ? PINK_BG : YELLOW_BG}" stroke="${idx % 2 === 0 ? PINK_BORDER : YELLOW_BORDER}" stroke-width="2.2"/>
            <rect x="76" y="${y + 28}" width="278" height="152" rx="20" fill="#FFFFFF" stroke="${PURPLE_BORDER}" stroke-width="2.6" stroke-dasharray="8,5"/>
            ${renderIconGrid(p.illustration, p.left || 3, 92, y + 40, 246, 128, true)}
            <circle cx="397" cy="${y + 104}" r="28" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
            <text x="397" y="${y + 112}" font-family="${FONT_DISPLAY}" font-size="16" font-weight="700" fill="${MUTED}" text-anchor="middle">VS</text>
            <rect x="440" y="${y + 28}" width="278" height="152" rx="20" fill="#FFFFFF" stroke="${PINK_BORDER}" stroke-width="2.6" stroke-dasharray="8,5"/>
            ${renderIconGrid(p.secondIllustration || p.illustration, p.right || 4, 456, y + 40, 246, 128, true)}
          `;
        })
        .join('');
    }

    case 'math_story': {
      const story = page.mathProblems?.[0];
      const missing = page.mathProblems?.[1];
      const storyLines = wrapText(story?.storyText || '', 44);
      const target = missing?.missingTarget ?? 8;
      const start = missing?.left ?? 4;

      return `
        <rect x="52" y="238" width="690" height="440" rx="26" fill="${PURPLE_BG}" stroke="${PURPLE_BORDER}" stroke-width="2.5"/>
        <text x="80" y="280" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${PURPLE_DARK}">1. Cerita Berhitung</text>
        ${placeIcon(story?.illustration || page.illustration, 594, 258, 118, true, 3)}
        ${storyLines
          .slice(0, 3)
          .map(
            (l, i) =>
              `<text x="80" y="${324 + i * 30}" font-family="${FONT_BODY}" font-size="21" font-weight="600" fill="${INK}">${escapeXml(l)}</text>`
          )
          .join('')}

        <rect x="80" y="424" width="634" height="162" rx="20" fill="#FFFFFF" stroke="${PINK_BORDER}" stroke-width="2.2" stroke-dasharray="8,6"/>
        <text x="100" y="454" font-family="${FONT_BODY}" font-size="14" font-weight="600" fill="${MUTED}">Gambar benda di sini untuk membantu berhitung:</text>

        <text x="80" y="638" font-family="${FONT_DISPLAY}" font-size="24" font-weight="700" fill="${INK}">Kalimat Matematika:</text>
        <rect x="330" y="604" width="76" height="54" rx="14" fill="#FFFFFF" stroke="${PURPLE_BORDER}" stroke-width="2.5"/>
        <text x="430" y="640" font-family="${FONT_DISPLAY}" font-size="30" font-weight="700" fill="${PINK_DARK}" text-anchor="middle">+</text>
        <rect x="456" y="604" width="76" height="54" rx="14" fill="#FFFFFF" stroke="${PURPLE_BORDER}" stroke-width="2.5"/>
        <text x="560" y="640" font-family="${FONT_DISPLAY}" font-size="30" font-weight="700" fill="${INK}" text-anchor="middle">=</text>
        <rect x="588" y="600" width="126" height="62" rx="16" fill="${YELLOW_SOFT}" stroke="${INK}" stroke-width="2.5"/>

        <rect x="52" y="716" width="690" height="248" rx="26" fill="${PINK_BG}" stroke="${PINK_BORDER}" stroke-width="2.5"/>
        <text x="80" y="762" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${PINK_DARK}">2. Lengkapi Angka yang Hilang!</text>
        <rect x="88" y="800" width="110" height="110" rx="22" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/>
        <text x="143" y="870" font-family="${FONT_DISPLAY}" font-size="50" font-weight="700" fill="${INK}" text-anchor="middle">${start}</text>
        <text x="234" y="868" font-family="${FONT_DISPLAY}" font-size="48" font-weight="700" fill="${PINK_DARK}" text-anchor="middle">+</text>
        <rect x="270" y="800" width="110" height="110" rx="22" fill="#FFFFFF" stroke="${PINK_BORDER}" stroke-width="3.5" stroke-dasharray="8,6"/>
        <text x="416" y="868" font-family="${FONT_DISPLAY}" font-size="48" font-weight="700" fill="${INK}" text-anchor="middle">=</text>
        <rect x="452" y="800" width="110" height="110" rx="22" fill="${YELLOW_SOFT}" stroke="${INK}" stroke-width="2.5"/>
        <text x="507" y="870" font-family="${FONT_DISPLAY}" font-size="50" font-weight="700" fill="${INK}" text-anchor="middle">${target}</text>
        ${placeIcon(missing?.illustration || page.illustration, 594, 796, 122, true, 3)}
      `;
    }

    // ============ MEMBACA ============
    case 'reading_letter': {
      const choices = page.letterChoices ?? ['A', 'B', 'C', 'D'];
      return `
        <rect x="52" y="236" width="690" height="390" rx="28" fill="${PINK_BG}" stroke="${PINK_BORDER}" stroke-width="2.5"/>
        <rect x="92" y="274" width="290" height="310" rx="26" fill="#FFFFFF" stroke="${PURPLE_SOFT}" stroke-width="2.5"/>
        ${placeIcon(page.illustration, 117, 294, 240, true, 3.6)}
        <text x="560" y="346" font-family="${FONT_BODY}" font-size="18" font-weight="700" fill="${MUTED}" text-anchor="middle">Huruf Awal</text>
        <text x="560" y="486" font-family="${FONT_DISPLAY}" font-size="152" font-weight="700" fill="${PURPLE_SOFT}" stroke="${PURPLE_DARK}" stroke-width="3" text-anchor="middle">${escapeXml(page.targetLetter || 'A')}</text>
        <text x="560" y="544" font-family="${FONT_DISPLAY}" font-size="30" font-weight="700" fill="${INK}" text-anchor="middle" letter-spacing="4">${escapeXml(page.syllables || page.traceWord || '')}</text>

        <rect x="52" y="666" width="690" height="292" rx="28" fill="${YELLOW_BG}" stroke="${YELLOW_BORDER}" stroke-width="2.5"/>
        <text x="397" y="720" font-family="${FONT_DISPLAY}" font-size="24" font-weight="700" fill="${YELLOW_DARK}" text-anchor="middle">Lingkari huruf "${escapeXml(page.targetLetter || 'A')}" yang benar!</text>
        ${choices
          .map((ch, idx) => {
            const cx = 152 + idx * 164;
            return `
              <circle cx="${cx}" cy="842" r="62" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
              <text x="${cx}" y="864" font-family="${FONT_DISPLAY}" font-size="62" font-weight="700" fill="${INK}" text-anchor="middle">${escapeXml(ch)}</text>
            `;
          })
          .join('')}
      `;
    }

    case 'reading_match': {
      const pairs = page.readingPairs ?? [];
      const shuffledOrder = [2, 0, 3, 1].filter((i) => i < pairs.length);
      return pairs
        .map((pair, idx) => {
          const y = 244 + idx * 184;
          const rightPair = pairs[shuffledOrder[idx] ?? idx];
          return `
            <rect x="64" y="${y}" width="194" height="148" rx="22" fill="${idx % 2 === 0 ? PINK_BG : PURPLE_BG}" stroke="${idx % 2 === 0 ? PINK_BORDER : PURPLE_BORDER}" stroke-width="2.4"/>
            ${placeIcon(pair.illustration, 98, y + 12, 126, true, 3.2)}
            <circle cx="282" cy="${y + 74}" r="11" fill="${PURPLE_DARK}"/>

            <circle cx="486" cy="${y + 74}" r="11" fill="${PINK_DARK}"/>
            <rect x="510" y="${y + 22}" width="222" height="104" rx="22" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"/>
            <text x="621" y="${y + 84}" font-family="${FONT_DISPLAY}" font-size="28" font-weight="700" fill="${INK}" text-anchor="middle" letter-spacing="1.5">${escapeXml(rightPair.word)}</text>
          `;
        })
        .join('');
    }

    case 'reading_syllable': {
      const pairs = page.readingPairs ?? [];
      return pairs
        .slice(0, 3)
        .map((p, idx) => {
          const y = 242 + idx * 244;
          return `
            <rect x="52" y="${y}" width="690" height="212" rx="26" fill="${idx === 1 ? YELLOW_BG : PURPLE_BG}" stroke="${idx === 1 ? YELLOW_BORDER : PURPLE_BORDER}" stroke-width="2.4"/>
            <rect x="76" y="${y + 28}" width="156" height="156" rx="22" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="2"/>
            ${placeIcon(p.illustration, 89, y + 40, 130, true, 3.2)}

            <text x="272" y="${y + 72}" font-family="${FONT_BODY}" font-size="16" font-weight="700" fill="${MUTED}">Baca suku katanya:</text>
            <rect x="272" y="${y + 84}" width="430" height="52" rx="14" fill="#FFFFFF" stroke="${PINK_BORDER}" stroke-width="2"/>
            <text x="487" y="${y + 120}" font-family="${FONT_DISPLAY}" font-size="28" font-weight="700" fill="${PINK_DARK}" text-anchor="middle" letter-spacing="4">${escapeXml(p.syllables)}</text>

            <text x="272" y="${y + 178}" font-family="${FONT_BODY}" font-size="17" font-weight="700" fill="${INK}">Lengkapi:</text>
            <text x="380" y="${y + 182}" font-family="${FONT_DISPLAY}" font-size="32" font-weight="700" fill="${PURPLE_DARK}" letter-spacing="6">${escapeXml(p.missingWord)}</text>
          `;
        })
        .join('');
    }

    case 'reading_sentence': {
      const sentenceLines = wrapText(page.sentence || '', 34);
      const qLines = wrapText(page.question || '', 42);
      const opts = page.answerOptions ?? ['Ya', 'Tidak', 'Mungkin'];
      const scrambled = page.scrambledWords ?? [];

      return `
        <rect x="52" y="236" width="690" height="276" rx="28" fill="${PINK_BG}" stroke="${PINK_BORDER}" stroke-width="2.5"/>
        <rect x="78" y="264" width="186" height="220" rx="22" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="2"/>
        ${placeIcon(page.illustration, 93, 294, 156, true, 3.2)}
        <text x="294" y="308" font-family="${FONT_BODY}" font-size="15" font-weight="700" fill="${PINK_DARK}">BACALAH DENGAN LANTANG</text>
        ${sentenceLines
          .slice(0, 3)
          .map(
            (l, i) =>
              `<text x="294" y="${360 + i * 44}" font-family="${FONT_DISPLAY}" font-size="30" font-weight="700" fill="${INK}">${escapeXml(l)}</text>`
          )
          .join('')}

        <rect x="52" y="544" width="690" height="202" rx="26" fill="${YELLOW_BG}" stroke="${YELLOW_BORDER}" stroke-width="2.4"/>
        <text x="80" y="592" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${YELLOW_DARK}">1. Jawab Pertanyaan</text>
        ${qLines
          .slice(0, 2)
          .map(
            (l, i) =>
              `<text x="80" y="${630 + i * 28}" font-family="${FONT_BODY}" font-size="21" font-weight="600" fill="${INK}">${escapeXml(l)}</text>`
          )
          .join('')}
        ${opts
          .map((opt, idx) => {
            const ox = 80 + idx * 218;
            return `
              <rect x="${ox}" y="676" width="196" height="50" rx="25" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
              <text x="${ox + 98}" y="708" font-family="${FONT_DISPLAY}" font-size="19" font-weight="700" fill="${INK}" text-anchor="middle">${escapeXml(opt)}</text>
            `;
          })
          .join('')}

        <rect x="52" y="778" width="690" height="196" rx="26" fill="${PURPLE_BG}" stroke="${PURPLE_BORDER}" stroke-width="2.4"/>
        <text x="80" y="822" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${PURPLE_DARK}">2. Susun Kata Menjadi Kalimat</text>
        <text x="80" y="862" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${INK}">${escapeXml(scrambled.join('   /   '))}</text>
        <line x1="80" y1="932" x2="710" y2="932" stroke="${MUTED}" stroke-width="2.2" stroke-dasharray="6,6"/>
      `;
    }

    // ============ MENULIS ============
    case 'writing_lines': {
      return `
        <rect x="52" y="238" width="690" height="726" rx="26" fill="#FFFFFF" stroke="${PURPLE_SOFT}" stroke-width="2.5"/>
        <!-- Row 1: Straight lines -->
        ${placeIcon(page.illustration, 74, 274, 70, true, 3)}
        <path d="M170 310 L700 310" fill="none" stroke="${PINK_DARK}" stroke-width="4.5" stroke-dasharray="14,12" stroke-linecap="round"/>
        <circle cx="170" cy="310" r="10" fill="${PINK_BORDER}"/>
        ${renderStar(708, 310, 12, YELLOW_BORDER, INK, 1.8)}

        <!-- Row 2: Wave lines -->
        ${placeIcon(page.secondaryIllustrations[0] || page.illustration, 74, 412, 70, true, 3)}
        <path d="M170 448 Q210 398 250 448 T330 448 T410 448 T490 448 T570 448 T650 448 L700 448" fill="none" stroke="${PURPLE_DARK}" stroke-width="4.5" stroke-dasharray="12,11" stroke-linecap="round"/>
        <circle cx="170" cy="448" r="10" fill="${PURPLE_BORDER}"/>
        ${renderStar(708, 448, 12, YELLOW_BORDER, INK, 1.8)}

        <!-- Row 3: Zigzag -->
        ${placeIcon(page.illustration, 74, 550, 70, true, 3)}
        <path d="M170 606 L225 554 L280 606 L335 554 L390 606 L445 554 L500 606 L555 554 L610 606 L665 554 L702 586" fill="none" stroke="${YELLOW_DARK}" stroke-width="4.5" stroke-dasharray="12,10" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="170" cy="606" r="10" fill="${YELLOW_BORDER}"/>
        ${renderStar(708, 586, 12, PINK_SOFT, INK, 1.8)}

        <!-- Row 4: Loops -->
        ${placeIcon(page.secondaryIllustrations[0] || page.illustration, 74, 690, 70, true, 3)}
        <path d="M170 738 C195 668 255 668 255 738 C255 768 215 768 225 738 C235 668 320 668 335 738 C350 768 300 768 320 738 C340 668 425 668 440 738 C455 768 405 768 425 738 C445 668 530 668 545 738 C560 768 510 768 530 738 C550 668 640 668 665 738 L700 738" fill="none" stroke="${PINK_DARK}" stroke-width="4.2" stroke-dasharray="11,10" stroke-linecap="round"/>
        <circle cx="170" cy="738" r="10" fill="${PINK_BORDER}"/>
        ${renderStar(708, 738, 12, YELLOW_BORDER, INK, 1.8)}

        <!-- Row 5: Circles -->
        ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${210 + i * 116}" cy="884" r="40" fill="none" stroke="${PURPLE_DARK}" stroke-width="4" stroke-dasharray="10,9"/>`).join('')}
        ${placeIcon(page.illustration, 74, 848, 70, true, 3)}
      `;
    }

    case 'writing_trace': {
      const letter = page.targetLetter || 'A';
      return `
        <rect x="52" y="232" width="690" height="220" rx="28" fill="${PINK_BG}" stroke="${PINK_BORDER}" stroke-width="2.5"/>
        <text x="195" y="392" font-family="${FONT_DISPLAY}" font-size="148" font-weight="700" fill="#FFFFFF" stroke="${PINK_DARK}" stroke-width="4.5" text-anchor="middle">${escapeXml(letter)}</text>
        <rect x="330" y="264" width="166" height="156" rx="22" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="2"/>
        ${placeIcon(page.illustration, 349, 278, 128, true, 3.2)}
        <text x="615" y="338" font-family="${FONT_DISPLAY}" font-size="30" font-weight="700" fill="${INK}" text-anchor="middle">${escapeXml(page.traceWord || '')}</text>
        <text x="615" y="376" font-family="${FONT_BODY}" font-size="20" font-weight="600" fill="${PURPLE_DARK}" text-anchor="middle">${escapeXml(page.syllables || '')}</text>

        <rect x="52" y="484" width="690" height="484" rx="26" fill="#FFFFFF" stroke="${PURPLE_SOFT}" stroke-width="2.5"/>
        ${[0, 1, 2, 3]
          .map((row) =>
            renderHandwritingLines(80, 526 + row * 108, 634, 72, row < 3 ? letter : undefined, 4)
          )
          .join('')}
      `;
    }

    case 'writing_word': {
      const word = page.traceWord || 'APEL';
      return `
        <rect x="52" y="232" width="690" height="196" rx="26" fill="${YELLOW_BG}" stroke="${YELLOW_BORDER}" stroke-width="2.5"/>
        <rect x="78" y="254" width="154" height="152" rx="22" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="2"/>
        ${placeIcon(page.illustration, 91, 266, 128, true, 3.2)}
        <text x="478" y="346" font-family="${FONT_DISPLAY}" font-size="68" font-weight="700" fill="${INK}" text-anchor="middle" letter-spacing="8">${escapeXml(word)}</text>
        <text x="478" y="394" font-family="${FONT_BODY}" font-size="20" font-weight="700" fill="${PURPLE_DARK}" text-anchor="middle" letter-spacing="4">${escapeXml(page.syllables || '')}</text>

        <rect x="52" y="458" width="690" height="508" rx="26" fill="#FFFFFF" stroke="${PURPLE_SOFT}" stroke-width="2.5"/>
        ${renderHandwritingLines(78, 502, 638, 74, word, 2)}
        ${renderHandwritingLines(78, 616, 638, 74, word, 2)}
        ${renderHandwritingLines(78, 730, 638, 74, undefined, 1)}
        ${renderHandwritingLines(78, 844, 638, 74, undefined, 1)}
      `;
    }

    case 'writing_sentence': {
      const sentence = page.sentence || 'Aku suka belajar setiap hari.';
      return `
        <rect x="52" y="234" width="690" height="184" rx="26" fill="${PURPLE_BG}" stroke="${PURPLE_BORDER}" stroke-width="2.5"/>
        ${placeIcon(page.illustration, 74, 262, 128, true, 3.2)}
        <text x="228" y="294" font-family="${FONT_BODY}" font-size="14" font-weight="700" fill="${PURPLE_DARK}">KALIMAT CONTOH</text>
        ${wrapText(sentence, 28)
          .slice(0, 2)
          .map(
            (l, i) =>
              `<text x="228" y="${336 + i * 38}" font-family="${FONT_DISPLAY}" font-size="28" font-weight="700" fill="${INK}">${escapeXml(l)}</text>`
          )
          .join('')}

        <rect x="52" y="446" width="690" height="518" rx="26" fill="#FFFFFF" stroke="${PINK_SOFT}" stroke-width="2.5"/>
        <text x="78" y="486" font-family="${FONT_BODY}" font-size="14" font-weight="700" fill="${PINK_DARK}">1. Tebalkan kalimat ini:</text>
        <line x1="78" y1="564" x2="714" y2="564" stroke="${PURPLE_BORDER}" stroke-width="1.8"/>
        <line x1="78" y1="534" x2="714" y2="534" stroke="${PINK_SOFT}" stroke-width="1.4" stroke-dasharray="6,6"/>
        <text x="78" y="556" font-family="${FONT_DISPLAY}" font-size="28" font-weight="700" fill="none" stroke="#9483B5" stroke-width="1.4" stroke-dasharray="3,3">${escapeXml(sentence)}</text>

        <text x="78" y="618" font-family="${FONT_BODY}" font-size="14" font-weight="700" fill="${PURPLE_DARK}">2. Salin ulang di garis berikut:</text>
        ${[0, 1, 2].map((r) => renderHandwritingLines(78, 650 + r * 98, 636, 62, undefined, 1)).join('')}
      `;
    }

    // ============ MEWARNAI ============
    case 'coloring_hero': {
      const guide = page.colorGuide ?? [];
      return `
        <rect x="52" y="232" width="690" height="624" rx="30" fill="#FFFFFF" stroke="${INK}" stroke-width="3.2"/>
        <rect x="64" y="244" width="666" height="600" rx="22" fill="none" stroke="${PURPLE_SOFT}" stroke-width="2" stroke-dasharray="10,8"/>
        ${placeIcon(page.illustration, 147, 290, 500, false, 3.0)}

        <!-- Word label & Color Guide -->
        <rect x="52" y="882" width="410" height="92" rx="22" fill="${PINK_BG}" stroke="${PINK_BORDER}" stroke-width="2.2"/>
        <text x="257" y="924" font-family="${FONT_DISPLAY}" font-size="34" font-weight="700" fill="#FFFFFF" stroke="${INK}" stroke-width="2" text-anchor="middle" letter-spacing="5">${escapeXml(page.traceWord || '')}</text>
        <text x="257" y="954" font-family="${FONT_BODY}" font-size="14" font-weight="700" fill="${PINK_DARK}" text-anchor="middle">Tebalkan atau warnai tulisannya juga!</text>

        <rect x="482" y="882" width="260" height="92" rx="22" fill="${YELLOW_BG}" stroke="${YELLOW_BORDER}" stroke-width="2.2"/>
        <text x="612" y="908" font-family="${FONT_BODY}" font-size="13" font-weight="700" fill="${YELLOW_DARK}" text-anchor="middle">Saran Warna</text>
        ${guide
          .slice(0, 3)
          .map((g, i) => {
            const cx = 532 + i * 80;
            return `
              <circle cx="${cx}" cy="938" r="18" fill="${g.hex}" stroke="${INK}" stroke-width="2"/>
              <text x="${cx}" y="968" font-family="${FONT_BODY}" font-size="10" font-weight="600" fill="${MUTED}" text-anchor="middle">${escapeXml(g.name)}</text>
            `;
          })
          .join('')}
      `;
    }

    case 'coloring_pair': {
      return `
        <rect x="52" y="238" width="690" height="632" rx="30" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
        <line x1="397" y1="262" x2="397" y2="846" stroke="${PINK_SOFT}" stroke-width="2.5" stroke-dasharray="10,8"/>
        ${placeIcon(page.illustration, 74, 344, 300, false, 3.0)}
        ${placeIcon(page.secondaryIllustrations[0] || page.illustration, 420, 344, 300, false, 3.0)}

        <rect x="116" y="700" width="216" height="48" rx="24" fill="${PURPLE_BG}" stroke="${PURPLE_BORDER}" stroke-width="2"/>
        <text x="224" y="732" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${INK}" text-anchor="middle">Gambar 1</text>

        <rect x="462" y="700" width="216" height="48" rx="24" fill="${PINK_BG}" stroke="${PINK_BORDER}" stroke-width="2"/>
        <text x="570" y="732" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${INK}" text-anchor="middle">Gambar 2</text>

        <text x="397" y="928" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${PURPLE_DARK}" text-anchor="middle">Beri warna berbeda untuk setiap gambar agar terlihat meriah!</text>
      `;
    }

    case 'coloring_scene': {
      const s1 = page.secondaryIllustrations[0] || page.illustration;
      const s2 = page.secondaryIllustrations[1] || page.illustration;
      return `
        <rect x="52" y="236" width="690" height="656" rx="30" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
        <path d="M52 758 Q220 714 397 754 T742 746 L742 862 Q742 892 712 892 L82 892 Q52 892 52 862 Z" fill="none" stroke="${INK}" stroke-width="2.5"/>
        <!-- Outline sun & clouds in scene -->
        <circle cx="640" cy="322" r="40" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/>
        <path d="M110 350 Q110 318 142 318 Q156 296 184 308 Q208 296 226 320 Q254 322 250 350 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>
        ${placeIcon(page.illustration, 212, 360, 360, false, 3.0)}
        ${placeIcon(s1, 78, 560, 174, false, 2.8)}
        ${placeIcon(s2, 542, 560, 174, false, 2.8)}

        <rect x="52" y="914" width="690" height="64" rx="18" fill="${PURPLE_BG}" stroke="${PURPLE_BORDER}" stroke-width="2"/>
        <text x="397" y="953" font-family="${FONT_DISPLAY}" font-size="22" font-weight="700" fill="${INK}" text-anchor="middle">Nama karyaku: ___________________________________</text>
      `;
    }

    // ============ MENGGAMBAR ============
    case 'drawing_step': {
      const steps = page.drawingStepsLabel ?? ['1. Sketsa', '2. Bentuk', '3. Detail', '4. Warna'];
      const promptLines = wrapText(page.drawingPrompt || '', 62);
      return `
        <rect x="52" y="232" width="690" height="162" rx="22" fill="${PURPLE_BG}" stroke="${PURPLE_BORDER}" stroke-width="2.2"/>
        ${steps
          .map((label, idx) => {
            const sx = 72 + idx * 166;
            const opacity = idx === 0 ? 0.28 : idx === 1 ? 0.55 : 1;
            const useColor = idx === 3;
            return `
              <rect x="${sx}" y="248" width="150" height="128" rx="16" fill="#FFFFFF" stroke="#ECE6F7" stroke-width="1.8"/>
              ${placeIcon(page.illustration, sx + 30, 256, 90, useColor, idx === 0 ? 2 : 3, opacity)}
              <text x="${sx + 75}" y="366" font-family="${FONT_BODY}" font-size="13" font-weight="700" fill="${PURPLE_DARK}" text-anchor="middle">${escapeXml(label)}</text>
            `;
          })
          .join('')}

        <rect x="52" y="418" width="690" height="482" rx="26" fill="#FFFFFF" stroke="${INK}" stroke-width="2.8" stroke-dasharray="10,7"/>
        <text x="80" y="454" font-family="${FONT_BODY}" font-size="15" font-weight="700" fill="${PINK_DARK}">Kanvas Gambarmu:</text>
        ${promptLines
          .slice(0, 2)
          .map(
            (l, i) =>
              `<text x="80" y="${480 + i * 22}" font-family="${FONT_BODY}" font-size="15" font-weight="500" fill="${MUTED}">${escapeXml(l)}</text>`
          )
          .join('')}

        <rect x="52" y="922" width="690" height="58" rx="16" fill="${PINK_BG}" stroke="${PINK_BORDER}" stroke-width="2"/>
        <text x="80" y="958" font-family="${FONT_DISPLAY}" font-size="19" font-weight="700" fill="${INK}">Judul Gambarku: ____________________________________</text>
      `;
    }

    case 'drawing_complete': {
      return `
        <rect x="52" y="236" width="690" height="642" rx="28" fill="#FFFFFF" stroke="${PURPLE_BORDER}" stroke-width="3"/>
        <text x="397" y="280" font-family="${FONT_BODY}" font-size="17" font-weight="600" fill="${MUTED}" text-anchor="middle">Tebalkan garis samar di bawah, lalu tambahkan hiasan lucumu!</text>
        ${placeIcon(page.illustration, 177, 326, 440, false, 3.2, 0.25)}

        <rect x="52" y="902" width="690" height="72" rx="20" fill="${YELLOW_BG}" stroke="${YELLOW_BORDER}" stroke-width="2.2"/>
        <text x="397" y="946" font-family="${FONT_DISPLAY}" font-size="20" font-weight="700" fill="${YELLOW_DARK}" text-anchor="middle">Ide: ${escapeXml((page.drawingPrompt || '').slice(0, 56))}</text>
      `;
    }

    case 'drawing_symmetry': {
      let dots = '';
      for (let gx = 408; gx <= 708; gx += 30) {
        for (let gy = 300; gy <= 820; gy += 30) {
          dots += `<circle cx="${gx}" cy="${gy}" r="2.2" fill="#C4B5FD"/>`;
        }
      }
      return `
        <rect x="52" y="236" width="690" height="648" rx="28" fill="#FFFFFF" stroke="${INK}" stroke-width="2.8"/>
        <defs>
          <clipPath id="leftHalfClip">
            <rect x="52" y="236" width="345" height="648"/>
          </clipPath>
        </defs>
        ${dots}
        <g clip-path="url(#leftHalfClip)">
          ${placeIcon(page.illustration, 167, 332, 460, false, 3.5)}
        </g>
        <line x1="397" y1="252" x2="397" y2="868" stroke="${PINK_DARK}" stroke-width="3" stroke-dasharray="10,8"/>
        <text x="224" y="276" font-family="${FONT_DISPLAY}" font-size="16" font-weight="700" fill="${PURPLE_DARK}" text-anchor="middle">Sisi Contoh</text>
        <text x="570" y="276" font-family="${FONT_DISPLAY}" font-size="16" font-weight="700" fill="${PINK_DARK}" text-anchor="middle">Gambar Sisi Kanan</text>

        <rect x="52" y="908" width="690" height="64" rx="18" fill="${PURPLE_BG}" stroke="${PURPLE_BORDER}" stroke-width="2"/>
        <text x="397" y="947" font-family="${FONT_DISPLAY}" font-size="19" font-weight="700" fill="${INK}" text-anchor="middle">Setelah selesai, warnai kedua sisinya dengan serasi!</text>
      `;
    }

    case 'drawing_scene': {
      const promptLines = wrapText(page.drawingPrompt || '', 58);
      return `
        <rect x="52" y="232" width="690" height="114" rx="22" fill="${YELLOW_BG}" stroke="${YELLOW_BORDER}" stroke-width="2.2"/>
        ${placeIcon(page.illustration, 72, 248, 82, true, 3)}
        <text x="172" y="272" font-family="${FONT_DISPLAY}" font-size="18" font-weight="700" fill="${YELLOW_DARK}">Tantangan Menggambar:</text>
        ${promptLines
          .slice(0, 2)
          .map(
            (l, i) =>
              `<text x="172" y="${300 + i * 24}" font-family="${FONT_BODY}" font-size="18" font-weight="600" fill="${INK}">${escapeXml(l)}</text>`
          )
          .join('')}

        <rect x="52" y="370" width="690" height="532" rx="28" fill="#FFFFFF" stroke="${INK}" stroke-width="2.8"/>
        <rect x="66" y="384" width="662" height="504" rx="20" fill="none" stroke="${PINK_SOFT}" stroke-width="2" stroke-dasharray="10,8"/>

        <rect x="52" y="924" width="690" height="56" rx="16" fill="${PINK_BG}" stroke="${PINK_BORDER}" stroke-width="2"/>
        <text x="80" y="959" font-family="${FONT_DISPLAY}" font-size="19" font-weight="700" fill="${INK}">Judul Gambarku: ____________________________________</text>
      `;
    }

    default:
      return '';
  }
}

export function renderPageSvg(
  page: WorksheetPageData,
  options?: { hideFallbackArt?: boolean }
): string {
  const inner =
    page.kind === 'cover'
      ? renderCoverPage(page, options)
      : renderActivityChrome(page, renderActivityBody(page));

  return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${A4_WIDTH} ${A4_HEIGHT}" width="${A4_WIDTH}" height="${A4_HEIGHT}">${inner}</svg>`;
}
