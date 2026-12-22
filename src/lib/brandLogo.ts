/**
 * Returns raw vector SVG markup (viewBox 0 0 64 64) for the official 4MING STORE logo
 * combining an open book, a pencil, and a star in a modern pastel illustration style.
 */
export function getBrandLogoMarkup(): string {
  return `
    <g>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#F5F3FF" stroke="#2B213A" stroke-width="2.4"/>
      <!-- Soft pastel glow dot behind star -->
      <circle cx="48" cy="16" r="6" fill="#FDF2F8"/>
      <!-- Modern 5-point star -->
      <polygon
        points="20,9 22.8,14.8 29,15.6 24.4,19.9 25.6,26 20,23 14.4,26 15.6,19.9 11,15.6 17.2,14.8"
        fill="#FDE047"
        stroke="#2B213A"
        stroke-width="2"
        stroke-linejoin="round"
      />
      <!-- Small accent dot -->
      <circle cx="48" cy="14" r="2.8" fill="#F472B6" stroke="#2B213A" stroke-width="1.4"/>
      <!-- Angled modern pencil rising from center of book -->
      <g transform="translate(39, 25) rotate(28)">
        <rect x="-4.5" y="-12" width="9" height="4.5" rx="1.6" fill="#F472B6" stroke="#2B213A" stroke-width="1.8"/>
        <rect x="-4.5" y="-7.5" width="9" height="19" fill="#FDE047" stroke="#2B213A" stroke-width="1.8"/>
        <line x1="0" y1="-7.5" x2="0" y2="11.5" stroke="#2B213A" stroke-width="1" opacity="0.35"/>
        <polygon points="-4.5,11.5 4.5,11.5 0,19.5" fill="#FDE68A" stroke="#2B213A" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="-1.5,16.8 1.5,16.8 0,19.5" fill="#2B213A"/>
      </g>
      <!-- Open Book -->
      <path
        d="M10 35 Q21 31 32 36 L32 54 Q21 49 10 53 Z"
        fill="#FBCFE8"
        stroke="#2B213A"
        stroke-width="2.2"
        stroke-linejoin="round"
      />
      <path
        d="M54 35 Q43 31 32 36 L32 54 Q43 49 54 53 Z"
        fill="#FFFFFF"
        stroke="#2B213A"
        stroke-width="2.2"
        stroke-linejoin="round"
      />
      <!-- Book page lines -->
      <line x1="15" y1="41" x2="27" y2="41.8" stroke="#BE185D" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
      <line x1="15" y1="46" x2="25" y2="46.5" stroke="#BE185D" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
      <line x1="37" y1="41.8" x2="49" y2="41" stroke="#6D28D9" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
      <line x1="39" y1="46.5" x2="49" y2="46" stroke="#6D28D9" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
      <!-- Book center spine dot -->
      <circle cx="32" cy="54" r="3" fill="#6D28D9" stroke="#2B213A" stroke-width="1.6"/>
    </g>
  `;
}

export function getBrandLogoSvgDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${getBrandLogoMarkup()}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
