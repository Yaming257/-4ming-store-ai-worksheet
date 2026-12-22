import type { IllustrationKey } from '../types/worksheet';

const INK = '#2B213A';

function fill(color: string, active: boolean): string {
  return active ? color : '#FFFFFF';
}

/**
 * Returns raw SVG inner markup designed on a 0 0 120 120 viewBox.
 * When colorMode is false, shapes use pure white fill with crisp ink outlines
 * so children can print and color them cleanly.
 */
export function getIllustrationMarkup(
  key: IllustrationKey,
  colorMode: boolean = true,
  strokeWidth: number = 3.2
): string {
  const sw = strokeWidth;
  const f = (c: string) => fill(c, colorMode);

  switch (key) {
    // ================= HEWAN =================
    case 'kucing':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M84 92 C104 92 108 72 98 62 C93 58 88 64 90 71" fill="none" stroke-width="${sw + 2.5}"/>
          <path d="M84 92 C104 92 108 72 98 62 C93 58 88 64 90 71" fill="none" stroke="${f('#F9A8D4')}" stroke-width="${sw - 0.8}"/>
          <ellipse cx="58" cy="85" rx="26" ry="20" fill="${f('#FDE68A')}"/>
          <ellipse cx="58" cy="88" rx="14" ry="12" fill="${f('#FFFFFF')}"/>
          <polygon points="34,46 28,18 52,32" fill="${f('#F9A8D4')}"/>
          <polygon points="82,46 88,18 64,32" fill="${f('#F9A8D4')}"/>
          <polygon points="37,40 34,26 47,34" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.7}"/>
          <polygon points="79,40 82,26 69,34" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.7}"/>
          <ellipse cx="58" cy="50" rx="28" ry="23" fill="${f('#FDE68A')}"/>
          <circle cx="47" cy="48" r="3.4" fill="${INK}" stroke="none"/>
          <circle cx="69" cy="48" r="3.4" fill="${INK}" stroke="none"/>
          <circle cx="48.2" cy="46.8" r="1.1" fill="#FFFFFF" stroke="none"/>
          <circle cx="70.2" cy="46.8" r="1.1" fill="#FFFFFF" stroke="none"/>
          <polygon points="58,53 54,58 62,58" fill="${f('#F472B6')}" stroke-width="${sw * 0.6}"/>
          <path d="M58 58 Q53 64 49 60 M58 58 Q63 64 67 60" fill="none" stroke-width="${sw * 0.75}"/>
          <line x1="25" y1="50" x2="39" y2="52" stroke-width="${sw * 0.65}"/>
          <line x1="24" y1="57" x2="38" y2="56" stroke-width="${sw * 0.65}"/>
          <line x1="91" y1="50" x2="77" y2="52" stroke-width="${sw * 0.65}"/>
          <line x1="92" y1="57" x2="78" y2="56" stroke-width="${sw * 0.65}"/>
          <ellipse cx="44" cy="102" rx="7" ry="4.5" fill="${f('#FDE68A')}"/>
          <ellipse cx="72" cy="102" rx="7" ry="4.5" fill="${f('#FDE68A')}"/>
        </g>`;

    case 'kelinci':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="88" cy="90" r="9" fill="${f('#FFFFFF')}"/>
          <ellipse cx="47" cy="28" rx="9" ry="22" transform="rotate(-10 47 28)" fill="${f('#FBCFE8')}"/>
          <ellipse cx="73" cy="28" rx="9" ry="22" transform="rotate(10 73 28)" fill="${f('#FBCFE8')}"/>
          <ellipse cx="47" cy="30" rx="4.5" ry="14" transform="rotate(-10 47 30)" fill="${f('#F9A8D4')}" stroke-width="${sw * 0.65}"/>
          <ellipse cx="73" cy="30" rx="4.5" ry="14" transform="rotate(10 73 30)" fill="${f('#F9A8D4')}" stroke-width="${sw * 0.65}"/>
          <ellipse cx="60" cy="86" rx="25" ry="20" fill="${f('#FFFFFF')}"/>
          <ellipse cx="60" cy="89" rx="14" ry="12" fill="${f('#F5F3FF')}"/>
          <ellipse cx="60" cy="56" rx="25" ry="21" fill="${f('#FFFFFF')}"/>
          <circle cx="50" cy="54" r="3.4" fill="${INK}" stroke="none"/>
          <circle cx="70" cy="54" r="3.4" fill="${INK}" stroke="none"/>
          <circle cx="43" cy="61" r="4" fill="${f('#FBCFE8')}" stroke="none"/>
          <circle cx="77" cy="61" r="4" fill="${f('#FBCFE8')}" stroke="none"/>
          <ellipse cx="60" cy="60" rx="4" ry="3" fill="${f('#F472B6')}" stroke-width="${sw * 0.6}"/>
          <path d="M60 63 Q55 68 52 65 M60 63 Q65 68 68 65" fill="none" stroke-width="${sw * 0.7}"/>
          <ellipse cx="47" cy="103" rx="8" ry="4.5" fill="${f('#F5F3FF')}"/>
          <ellipse cx="73" cy="103" rx="8" ry="4.5" fill="${f('#F5F3FF')}"/>
        </g>`;

    case 'ikan':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="84,60 110,38 110,82" fill="${f('#C4B5FD')}"/>
          <path d="M44 38 Q56 16 74 36" fill="${f('#FDE047')}"/>
          <path d="M48 82 Q58 98 72 80" fill="${f('#FDE047')}"/>
          <ellipse cx="52" cy="60" rx="38" ry="25" fill="${f('#F9A8D4')}"/>
          <path d="M62 37 Q54 60 62 83" fill="none" stroke-width="${sw * 0.85}"/>
          <path d="M72 41 Q66 60 72 79" fill="none" stroke-width="${sw * 0.85}"/>
          <path d="M36 46 Q46 60 36 74" fill="none" stroke-width="${sw * 0.75}"/>
          <circle cx="28" cy="54" r="4.2" fill="${f('#FFFFFF')}"/>
          <circle cx="27.2" cy="54" r="2.2" fill="${INK}" stroke="none"/>
          <path d="M16 64 Q22 69 27 65" fill="none" stroke-width="${sw * 0.75}"/>
          <circle cx="10" cy="36" r="4.5" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.65}"/>
          <circle cx="18" cy="24" r="3" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.6}"/>
        </g>`;

    case 'burung':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <line x1="50" y1="88" x2="46" y2="105"/>
          <line x1="40" y1="105" x2="52" y2="105"/>
          <line x1="68" y1="88" x2="72" y2="105"/>
          <line x1="66" y1="105" x2="78" y2="105"/>
          <polygon points="84,66 108,52 104,76" fill="${f('#C4B5FD')}"/>
          <path d="M24 58 C24 30 78 26 86 64 C84 86 30 92 24 58 Z" fill="${f('#FDE68A')}"/>
          <path d="M46 60 Q68 48 80 68 Q62 80 46 68 Z" fill="${f('#F9A8D4')}"/>
          <polygon points="24,52 9,58 24,64" fill="${f('#FB923C')}"/>
          <circle cx="38" cy="48" r="4" fill="${INK}" stroke="none"/>
          <circle cx="39" cy="46.8" r="1.3" fill="#FFFFFF" stroke="none"/>
          <path d="M52 34 Q46 18 58 24 Q64 16 64 33" fill="${f('#F9A8D4')}"/>
        </g>`;

    case 'gajah':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <ellipse cx="28" cy="54" rx="18" ry="24" fill="${f('#C4B5FD')}"/>
          <ellipse cx="92" cy="54" rx="18" ry="24" fill="${f('#C4B5FD')}"/>
          <ellipse cx="28" cy="54" rx="10" ry="15" fill="${f('#FBCFE8')}" stroke-width="${sw * 0.65}"/>
          <ellipse cx="92" cy="54" rx="10" ry="15" fill="${f('#FBCFE8')}" stroke-width="${sw * 0.65}"/>
          <rect x="38" y="80" width="16" height="24" rx="6" fill="${f('#DDD6FE')}"/>
          <rect x="66" y="80" width="16" height="24" rx="6" fill="${f('#DDD6FE')}"/>
          <ellipse cx="60" cy="56" rx="28" ry="26" fill="${f('#DDD6FE')}"/>
          <circle cx="48" cy="50" r="3.5" fill="${INK}" stroke="none"/>
          <circle cx="72" cy="50" r="3.5" fill="${INK}" stroke="none"/>
          <path d="M52 60 C52 78 52 90 66 90 C74 90 76 82 70 80 C65 78 65 82 65 78 C65 72 68 68 68 60" fill="${f('#DDD6FE')}"/>
          <path d="M40 76 Q60 88 80 76" fill="none" stroke-width="${sw * 0.7}"/>
        </g>`;

    case 'kupu':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M54 32 Q42 14 32 18" fill="none" stroke-width="${sw * 0.8}"/>
          <path d="M66 32 Q78 14 88 18" fill="none" stroke-width="${sw * 0.8}"/>
          <circle cx="32" cy="18" r="3.5" fill="${f('#FDE047')}"/>
          <circle cx="88" cy="18" r="3.5" fill="${f('#FDE047')}"/>
          <ellipse cx="34" cy="46" rx="24" ry="20" transform="rotate(-18 34 46)" fill="${f('#F9A8D4')}"/>
          <ellipse cx="86" cy="46" rx="24" ry="20" transform="rotate(18 86 46)" fill="${f('#F9A8D4')}"/>
          <ellipse cx="38" cy="78" rx="18" ry="15" transform="rotate(18 38 78)" fill="${f('#C4B5FD')}"/>
          <ellipse cx="82" cy="78" rx="18" ry="15" transform="rotate(-18 82 78)" fill="${f('#C4B5FD')}"/>
          <circle cx="32" cy="44" r="7" fill="${f('#FDE68A')}" stroke-width="${sw * 0.7}"/>
          <circle cx="88" cy="44" r="7" fill="${f('#FDE68A')}" stroke-width="${sw * 0.7}"/>
          <circle cx="38" cy="78" r="5" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.65}"/>
          <circle cx="82" cy="78" r="5" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.65}"/>
          <ellipse cx="60" cy="64" rx="8" ry="30" fill="${f('#FDE68A')}"/>
          <circle cx="60" cy="34" r="8" fill="${f('#FDE68A')}"/>
          <circle cx="57" cy="33" r="1.7" fill="${INK}" stroke="none"/>
          <circle cx="63" cy="33" r="1.7" fill="${INK}" stroke="none"/>
        </g>`;

    // ================= BUAH =================
    case 'apel':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M60 32 Q60 16 66 12" fill="none" stroke-width="${sw + 1}"/>
          <path d="M62 24 C74 10 92 14 88 28 C78 32 66 28 62 24 Z" fill="${f('#86EFAC')}"/>
          <path d="M60 36 C42 22 18 38 22 66 C26 92 46 106 60 98 C74 106 94 92 98 66 C102 38 78 22 60 36 Z" fill="${f('#F9A8D4')}"/>
          <path d="M36 52 Q33 62 36 72" fill="none" stroke="${f('#FFFFFF')}" stroke-width="${sw * 0.9}" opacity="${colorMode ? 0.9 : 1}"/>
          <circle cx="46" cy="66" r="3" fill="${INK}" stroke="none"/>
          <circle cx="74" cy="66" r="3" fill="${INK}" stroke="none"/>
          <path d="M52 76 Q60 83 68 76" fill="none" stroke-width="${sw * 0.8}"/>
        </g>`;

    case 'pisang':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M28 24 C24 58 40 94 88 94 C98 94 102 82 92 76 C62 72 48 48 46 20 Z" fill="${f('#FDE047')}"/>
          <path d="M28 24 L36 14 L46 20 Z" fill="${f('#D97706')}"/>
          <path d="M90 77 L98 84 L92 92" fill="${f('#D97706')}" stroke-width="${sw * 0.8}"/>
          <path d="M40 36 C40 60 52 80 80 84" fill="none" stroke-width="${sw * 0.65}"/>
          <circle cx="52" cy="64" r="2.8" fill="${INK}" stroke="none"/>
          <circle cx="66" cy="70" r="2.8" fill="${INK}" stroke="none"/>
        </g>`;

    case 'stroberi':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M60 32 C30 28 20 56 34 80 C44 96 54 104 60 104 C66 104 76 96 86 80 C100 56 90 28 60 32 Z" fill="${f('#F472B6')}"/>
          <path d="M60 28 L42 18 L48 34 L30 34 L46 42 L60 32 L74 42 L90 34 L72 34 L78 18 Z" fill="${f('#86EFAC')}"/>
          <line x1="60" y1="26" x2="60" y2="12" stroke-width="${sw + 0.5}"/>
          <circle cx="44" cy="54" r="2.4" fill="${f('#FEF08A')}" stroke-width="${sw * 0.45}"/>
          <circle cx="60" cy="52" r="2.4" fill="${f('#FEF08A')}" stroke-width="${sw * 0.45}"/>
          <circle cx="76" cy="54" r="2.4" fill="${f('#FEF08A')}" stroke-width="${sw * 0.45}"/>
          <circle cx="50" cy="69" r="2.4" fill="${f('#FEF08A')}" stroke-width="${sw * 0.45}"/>
          <circle cx="70" cy="69" r="2.4" fill="${f('#FEF08A')}" stroke-width="${sw * 0.45}"/>
          <circle cx="60" cy="84" r="2.4" fill="${f('#FEF08A')}" stroke-width="${sw * 0.45}"/>
          <circle cx="48" cy="91" r="2" fill="${f('#FEF08A')}" stroke-width="${sw * 0.4}"/>
          <circle cx="72" cy="91" r="2" fill="${f('#FEF08A')}" stroke-width="${sw * 0.4}"/>
        </g>`;

    case 'jeruk':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="60" cy="66" r="36" fill="${f('#FDBA74')}"/>
          <path d="M60 30 Q62 18 68 14" fill="none" stroke-width="${sw + 0.5}"/>
          <path d="M62 24 C76 12 92 18 86 30 C76 34 66 28 62 24 Z" fill="${f('#86EFAC')}"/>
          <circle cx="42" cy="54" r="1.8" fill="${INK}" stroke="none"/>
          <circle cx="78" cy="58" r="1.8" fill="${INK}" stroke="none"/>
          <circle cx="40" cy="74" r="1.8" fill="${INK}" stroke="none"/>
          <circle cx="76" cy="78" r="1.8" fill="${INK}" stroke="none"/>
          <circle cx="49" cy="64" r="3.2" fill="${INK}" stroke="none"/>
          <circle cx="71" cy="64" r="3.2" fill="${INK}" stroke="none"/>
          <path d="M53 74 Q60 81 67 74" fill="none" stroke-width="${sw * 0.8}"/>
        </g>`;

    case 'semangka':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 54 A46 46 0 0 0 106 54 Z" fill="${f('#86EFAC')}"/>
          <path d="M22 54 A38 38 0 0 0 98 54 Z" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.7}"/>
          <path d="M28 54 A32 32 0 0 0 92 54 Z" fill="${f('#F472B6')}" stroke-width="${sw * 0.75}"/>
          <ellipse cx="44" cy="66" rx="2.6" ry="4" fill="${INK}" stroke="none"/>
          <ellipse cx="60" cy="70" rx="2.6" ry="4" fill="${INK}" stroke="none"/>
          <ellipse cx="76" cy="66" rx="2.6" ry="4" fill="${INK}" stroke="none"/>
          <ellipse cx="52" cy="79" rx="2.4" ry="3.6" fill="${INK}" stroke="none"/>
          <ellipse cx="68" cy="79" rx="2.4" ry="3.6" fill="${INK}" stroke="none"/>
        </g>`;

    case 'anggur':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M60 28 Q58 14 68 12" fill="none" stroke-width="${sw + 0.5}"/>
          <path d="M60 22 C44 10 34 22 46 30 Z" fill="${f('#86EFAC')}"/>
          <circle cx="44" cy="44" r="12" fill="${f('#C4B5FD')}"/>
          <circle cx="60" cy="44" r="12" fill="${f('#C4B5FD')}"/>
          <circle cx="76" cy="44" r="12" fill="${f('#C4B5FD')}"/>
          <circle cx="52" cy="64" r="12" fill="${f('#DDD6FE')}"/>
          <circle cx="68" cy="64" r="12" fill="${f('#DDD6FE')}"/>
          <circle cx="60" cy="84" r="12" fill="${f('#C4B5FD')}"/>
          <circle cx="60" cy="100" r="9" fill="${f('#DDD6FE')}"/>
        </g>`;

    // ================= KENDARAAN =================
    case 'mobil':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 58 L34 32 L82 32 L96 58 Z" fill="${f('#F9A8D4')}"/>
          <polygon points="38,37 57,37 57,55 30,55" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.75}"/>
          <polygon points="63,37 79,37 88,55 63,55" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.75}"/>
          <rect x="12" y="56" width="96" height="28" rx="11" fill="${f('#FDE68A')}"/>
          <circle cx="34" cy="84" r="14" fill="${f('#C4B5FD')}"/>
          <circle cx="34" cy="84" r="6" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.7}"/>
          <circle cx="86" cy="84" r="14" fill="${f('#C4B5FD')}"/>
          <circle cx="86" cy="84" r="6" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.7}"/>
          <circle cx="101" cy="68" r="4" fill="${f('#FEF08A')}" stroke-width="${sw * 0.6}"/>
          <circle cx="19" cy="68" r="4" fill="${f('#F472B6')}" stroke-width="${sw * 0.6}"/>
        </g>`;

    case 'bus':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <rect x="12" y="30" width="96" height="54" rx="10" fill="${f('#FDE047')}"/>
          <rect x="20" y="38" width="18" height="20" rx="3" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.75}"/>
          <rect x="44" y="38" width="18" height="20" rx="3" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.75}"/>
          <rect x="68" y="38" width="18" height="20" rx="3" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.75}"/>
          <rect x="92" y="38" width="12" height="20" rx="3" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.75}"/>
          <line x1="12" y1="68" x2="108" y2="68" stroke-width="${sw * 0.8}"/>
          <circle cx="34" cy="85" r="12" fill="${f('#F9A8D4')}"/>
          <circle cx="34" cy="85" r="5" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.65}"/>
          <circle cx="86" cy="85" r="12" fill="${f('#F9A8D4')}"/>
          <circle cx="86" cy="85" r="5" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.65}"/>
          <rect x="52" y="18" width="16" height="12" rx="4" fill="${f('#C4B5FD')}" stroke-width="${sw * 0.7}"/>
        </g>`;

    case 'pesawat':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="48,54 28,22 46,22 72,54" fill="${f('#F9A8D4')}"/>
          <polygon points="16,58 10,38 26,38 36,58" fill="${f('#C4B5FD')}"/>
          <path d="M18 58 L84 52 C102 52 110 60 110 66 C110 74 98 78 82 78 L22 78 Q12 72 18 58 Z" fill="${f('#FDE68A')}"/>
          <polygon points="50,72 34,98 52,98 74,72" fill="${f('#F9A8D4')}"/>
          <circle cx="52" cy="64" r="4.5" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.65}"/>
          <circle cx="67" cy="64" r="4.5" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.65}"/>
          <circle cx="82" cy="64" r="4.5" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.65}"/>
        </g>`;

    case 'kapal':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <line x1="60" y1="68" x2="60" y2="18" stroke-width="${sw + 0.5}"/>
          <polygon points="60,22 60,60 94,60" fill="${f('#F9A8D4')}"/>
          <polygon points="56,30 56,60 28,60" fill="${f('#C4B5FD')}"/>
          <path d="M16 68 L104 68 L90 92 L30 92 Z" fill="${f('#FDE047')}"/>
          <path d="M8 96 Q24 88 40 96 T72 96 T112 96" fill="none" stroke="${f('#60A5FA')}" stroke-width="${sw}"/>
          <path d="M16 105 Q32 98 48 105 T80 105 T104 105" fill="none" stroke="${f('#93C5FD')}" stroke-width="${sw * 0.75}"/>
        </g>`;

    case 'kereta':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="82" cy="18" r="7" fill="${f('#E5E7EB')}" stroke-width="${sw * 0.6}"/>
          <circle cx="96" cy="14" r="5" fill="${f('#E5E7EB')}" stroke-width="${sw * 0.55}"/>
          <rect x="70" y="28" width="14" height="22" rx="3" fill="${f('#F9A8D4')}"/>
          <rect x="18" y="34" width="38" height="48" rx="5" fill="${f('#C4B5FD')}"/>
          <rect x="26" y="42" width="22" height="18" rx="3" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.75}"/>
          <rect x="56" y="48" width="44" height="34" rx="5" fill="${f('#FDE047')}"/>
          <polygon points="100,68 112,82 100,82" fill="${f('#F9A8D4')}"/>
          <circle cx="32" cy="88" r="11" fill="${f('#F9A8D4')}"/>
          <circle cx="58" cy="88" r="11" fill="${f('#F9A8D4')}"/>
          <circle cx="84" cy="88" r="11" fill="${f('#F9A8D4')}"/>
          <line x1="10" y1="101" x2="112" y2="101" stroke-width="${sw * 0.9}"/>
        </g>`;

    case 'roket':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="48,88 60,112 72,88" fill="${f('#FDE047')}"/>
          <polygon points="53,88 60,104 67,88" fill="${f('#FB923C')}" stroke-width="${sw * 0.6}"/>
          <polygon points="42,66 22,90 42,84" fill="${f('#F9A8D4')}"/>
          <polygon points="78,66 98,90 78,84" fill="${f('#F9A8D4')}"/>
          <path d="M60 12 C80 30 82 62 78 88 L42 88 C38 62 40 30 60 12 Z" fill="${f('#DDD6FE')}"/>
          <path d="M47 32 Q60 38 73 32" fill="none" stroke-width="${sw * 0.8}"/>
          <circle cx="60" cy="54" r="11" fill="${f('#E0F2FE')}"/>
          <circle cx="60" cy="54" r="5" fill="${f('#FFFFFF')}" stroke-width="${sw * 0.6}"/>
        </g>`;

    // ================= ANGKA / BENTUK HITUNG =================
    case 'bintang':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="60,12 74,42 106,46 82,69 88,101 60,85 32,101 38,69 14,46 46,42" fill="${f('#FDE047')}"/>
          <circle cx="51" cy="58" r="2.8" fill="${INK}" stroke="none"/>
          <circle cx="69" cy="58" r="2.8" fill="${INK}" stroke="none"/>
          <path d="M54 67 Q60 72 66 67" fill="none" stroke-width="${sw * 0.75}"/>
        </g>`;

    case 'hati':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M60 98 C24 74 14 52 18 36 C22 20 44 16 60 34 C76 16 98 20 102 36 C106 52 96 74 60 98 Z" fill="${f('#F9A8D4')}"/>
          <circle cx="48" cy="48" r="3" fill="${INK}" stroke="none"/>
          <circle cx="72" cy="48" r="3" fill="${INK}" stroke="none"/>
          <path d="M54 57 Q60 63 66 57" fill="none" stroke-width="${sw * 0.75}"/>
        </g>`;

    case 'balon':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M60 82 Q52 96 64 108" fill="none" stroke-width="${sw * 0.8}"/>
          <polygon points="56,78 64,78 60,85" fill="${f('#C4B5FD')}"/>
          <ellipse cx="60" cy="46" rx="28" ry="34" fill="${f('#C4B5FD')}"/>
          <path d="M44 30 Q39 40 42 52" fill="none" stroke="${f('#FFFFFF')}" stroke-width="${sw * 0.9}"/>
        </g>`;

    case 'bunga_kecil':
    case 'bunga':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <line x1="60" y1="68" x2="60" y2="108" stroke-width="${sw + 1}"/>
          <path d="M60 90 C44 82 36 86 38 96 C46 98 56 96 60 90 Z" fill="${f('#86EFAC')}"/>
          <path d="M60 86 C76 78 84 82 82 92 C74 94 64 92 60 86 Z" fill="${f('#86EFAC')}"/>
          <circle cx="60" cy="24" r="14" fill="${f('#F9A8D4')}"/>
          <circle cx="82" cy="40" r="14" fill="${f('#F9A8D4')}"/>
          <circle cx="74" cy="64" r="14" fill="${f('#F9A8D4')}"/>
          <circle cx="46" cy="64" r="14" fill="${f('#F9A8D4')}"/>
          <circle cx="38" cy="40" r="14" fill="${f('#F9A8D4')}"/>
          <circle cx="60" cy="46" r="14" fill="${f('#FDE047')}"/>
          <circle cx="55" cy="44" r="2.5" fill="${INK}" stroke="none"/>
          <circle cx="65" cy="44" r="2.5" fill="${INK}" stroke="none"/>
          <path d="M55 51 Q60 55 65 51" fill="none" stroke-width="${sw * 0.65}"/>
        </g>`;

    case 'apel_kecil':
      return getIllustrationMarkup('apel', colorMode, strokeWidth);

    case 'bola':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="60" cy="60" r="38" fill="${f('#FFFFFF')}"/>
          <polygon points="60,40 76,52 70,71 50,71 44,52" fill="${f('#C4B5FD')}"/>
          <line x1="60" y1="40" x2="60" y2="22" stroke-width="${sw * 0.8}"/>
          <line x1="76" y1="52" x2="94" y2="44" stroke-width="${sw * 0.8}"/>
          <line x1="70" y1="71" x2="84" y2="87" stroke-width="${sw * 0.8}"/>
          <line x1="50" y1="71" x2="36" y2="87" stroke-width="${sw * 0.8}"/>
          <line x1="44" y1="52" x2="26" y2="44" stroke-width="${sw * 0.8}"/>
        </g>`;

    // ================= HURUF MOTIFS =================
    case 'buku':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 30 Q38 22 60 32 L60 94 Q38 84 16 92 Z" fill="${f('#FBCFE8')}"/>
          <path d="M104 30 Q82 22 60 32 L60 94 Q82 84 104 92 Z" fill="${f('#DDD6FE')}"/>
          <line x1="26" y1="48" x2="49" y2="48" stroke-width="${sw * 0.65}"/>
          <line x1="26" y1="60" x2="49" y2="60" stroke-width="${sw * 0.65}"/>
          <line x1="26" y1="72" x2="44" y2="72" stroke-width="${sw * 0.65}"/>
          <line x1="71" y1="48" x2="94" y2="48" stroke-width="${sw * 0.65}"/>
          <line x1="71" y1="60" x2="94" y2="60" stroke-width="${sw * 0.65}"/>
          <line x1="71" y1="72" x2="89" y2="72" stroke-width="${sw * 0.65}"/>
        </g>`;

    case 'ceri':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M38 66 Q44 30 62 18 Q76 30 82 66" fill="none" stroke-width="${sw + 0.3}"/>
          <path d="M62 20 C76 10 92 16 86 28 C76 30 66 26 62 20 Z" fill="${f('#86EFAC')}"/>
          <circle cx="38" cy="78" r="20" fill="${f('#F472B6')}"/>
          <circle cx="82" cy="78" r="20" fill="${f('#F472B6')}"/>
          <circle cx="32" cy="71" r="4" fill="${f('#FFFFFF')}" stroke="none"/>
          <circle cx="76" cy="71" r="4" fill="${f('#FFFFFF')}" stroke="none"/>
        </g>`;

    case 'daun':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M24 96 C20 50 50 20 96 18 C96 64 66 96 24 96 Z" fill="${f('#86EFAC')}"/>
          <line x1="20" y1="100" x2="78" y2="38" stroke-width="${sw * 0.85}"/>
          <line x1="42" y1="76" x2="38" y2="54" stroke-width="${sw * 0.65}"/>
          <line x1="42" y1="76" x2="64" y2="74" stroke-width="${sw * 0.65}"/>
          <line x1="58" y1="59" x2="56" y2="40" stroke-width="${sw * 0.65}"/>
          <line x1="58" y1="59" x2="78" y2="58" stroke-width="${sw * 0.65}"/>
        </g>`;

    case 'es_krim':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="36,60 84,60 60,108" fill="${f('#FDE68A')}"/>
          <line x1="44" y1="76" x2="76" y2="76" stroke-width="${sw * 0.6}"/>
          <line x1="51" y1="90" x2="69" y2="90" stroke-width="${sw * 0.6}"/>
          <circle cx="60" cy="30" r="18" fill="${f('#C4B5FD')}"/>
          <circle cx="46" cy="50" r="17" fill="${f('#F9A8D4')}"/>
          <circle cx="74" cy="50" r="17" fill="${f('#FDE047')}"/>
          <circle cx="60" cy="12" r="5" fill="${f('#F472B6')}"/>
        </g>`;

    case 'topi':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M24 72 C24 38 96 38 96 72 Z" fill="${f('#C4B5FD')}"/>
          <ellipse cx="60" cy="74" rx="48" ry="12" fill="${f('#FDE047')}"/>
          <path d="M25 66 Q60 76 95 66" fill="none" stroke="${f('#F472B6')}" stroke-width="${sw + 1.5}"/>
          <circle cx="60" cy="36" r="6" fill="${f('#F9A8D4')}"/>
        </g>`;

    case 'payung':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M60 58 L60 94 C60 104 46 104 46 95" fill="none" stroke-width="${sw + 0.8}"/>
          <path d="M14 60 A46 42 0 0 1 106 60 Q92 52 80 60 Q68 52 60 60 Q48 52 40 60 Q26 52 14 60 Z" fill="${f('#F9A8D4')}"/>
          <line x1="60" y1="18" x2="60" y2="10" stroke-width="${sw + 0.5}"/>
          <path d="M60 18 Q44 38 40 60" fill="none" stroke-width="${sw * 0.7}"/>
          <path d="M60 18 Q76 38 80 60" fill="none" stroke-width="${sw * 0.7}"/>
        </g>`;

    // ================= ALAM =================
    case 'matahari':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <line x1="60" y1="10" x2="60" y2="23"/>
          <line x1="60" y1="97" x2="60" y2="110"/>
          <line x1="10" y1="60" x2="23" y2="60"/>
          <line x1="97" y1="60" x2="110" y2="60"/>
          <line x1="25" y1="25" x2="34" y2="34"/>
          <line x1="86" y1="86" x2="95" y2="95"/>
          <line x1="95" y1="25" x2="86" y2="34"/>
          <line x1="34" y1="86" x2="25" y2="95"/>
          <circle cx="60" cy="60" r="28" fill="${f('#FDE047')}"/>
          <circle cx="50" cy="56" r="3.4" fill="${INK}" stroke="none"/>
          <circle cx="70" cy="56" r="3.4" fill="${INK}" stroke="none"/>
          <circle cx="42" cy="65" r="4" fill="${f('#FBCFE8')}" stroke="none"/>
          <circle cx="78" cy="65" r="4" fill="${f('#FBCFE8')}" stroke="none"/>
          <path d="M51 67 Q60 76 69 67" fill="none" stroke-width="${sw * 0.85}"/>
        </g>`;

    case 'pohon':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <rect x="49" y="64" width="22" height="42" rx="4" fill="${f('#FDBA74')}"/>
          <circle cx="40" cy="56" r="22" fill="${f('#86EFAC')}"/>
          <circle cx="80" cy="56" r="22" fill="${f('#86EFAC')}"/>
          <circle cx="60" cy="36" r="26" fill="${f('#86EFAC')}"/>
          <circle cx="46" cy="48" r="5" fill="${f('#F472B6')}" stroke-width="${sw * 0.55}"/>
          <circle cx="72" cy="36" r="5" fill="${f('#FDE047')}" stroke-width="${sw * 0.55}"/>
          <circle cx="76" cy="58" r="5" fill="${f('#F472B6')}" stroke-width="${sw * 0.55}"/>
        </g>`;

    case 'pelangi':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 82 A46 46 0 0 1 106 82" fill="none" stroke="${f('#F9A8D4')}" stroke-width="${colorMode ? 12 : 9}"/>
          <path d="M14 82 A46 46 0 0 1 106 82" fill="none" stroke="${INK}" stroke-width="2.2" opacity="${colorMode ? 0.5 : 1}"/>
          <path d="M26 82 A34 34 0 0 1 94 82" fill="none" stroke="${f('#FDE047')}" stroke-width="${colorMode ? 12 : 9}"/>
          <path d="M26 82 A34 34 0 0 1 94 82" fill="none" stroke="${INK}" stroke-width="2.2" opacity="${colorMode ? 0.5 : 1}"/>
          <path d="M38 82 A22 22 0 0 1 82 82" fill="none" stroke="${f('#C4B5FD')}" stroke-width="${colorMode ? 12 : 9}"/>
          <path d="M38 82 A22 22 0 0 1 82 82" fill="none" stroke="${INK}" stroke-width="2.2" opacity="${colorMode ? 0.5 : 1}"/>
          <path d="M10 86 Q10 72 22 72 Q28 62 40 68 Q48 74 44 86 Z" fill="${f('#FFFFFF')}"/>
          <path d="M74 86 Q72 74 82 68 Q94 62 100 72 Q112 72 110 86 Z" fill="${f('#FFFFFF')}"/>
        </g>`;

    case 'gunung':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="90" cy="26" r="12" fill="${f('#FDE047')}"/>
          <polygon points="8,98 48,30 88,98" fill="${f('#C4B5FD')}"/>
          <polygon points="36,50 48,30 60,50 52,46 48,52 44,46" fill="${f('#FFFFFF')}"/>
          <polygon points="48,98 80,46 112,98" fill="${f('#86EFAC')}"/>
          <line x1="6" y1="98" x2="114" y2="98" stroke-width="${sw}"/>
        </g>`;

    case 'rumah':
      return `
        <g stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <rect x="26" y="54" width="68" height="48" rx="4" fill="${f('#FEF08A')}"/>
          <polygon points="14,58 60,18 106,58" fill="${f('#F9A8D4')}"/>
          <rect x="49" y="70" width="22" height="32" rx="4" fill="${f('#C4B5FD')}"/>
          <circle cx="66" cy="86" r="2.2" fill="${INK}" stroke="none"/>
          <rect x="33" y="64" width="12" height="12" rx="2" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.7}"/>
          <rect x="75" y="64" width="12" height="12" rx="2" fill="${f('#E0F2FE')}" stroke-width="${sw * 0.7}"/>
        </g>`;
  }
}

export function renderInlineSvgIcon(
  key: IllustrationKey,
  size: number,
  colorMode: boolean = true,
  strokeWidth: number = 3.2
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">${getIllustrationMarkup(key, colorMode, strokeWidth)}</svg>`;
}
