export interface AvatarOption {
  id: string;
  label: string;
  bg: string;
  svgDataUrl: string;
}

function makeAvatarUrl(svgInner: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect width="80" height="80" rx="40" fill="${bg}"/>${svgInner}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'avatar-bunda',
    label: 'Bunda Ceria',
    bg: '#FBCFE8',
    svgDataUrl: makeAvatarUrl(
      `<circle cx="40" cy="40" r="26" fill="#2B213A"/>
       <circle cx="40" cy="43" r="19" fill="#FDE2C4"/>
       <path d="M20 38 Q40 16 60 38 Q56 26 40 24 Q24 26 20 38 Z" fill="#2B213A"/>
       <circle cx="33" cy="43" r="2.4" fill="#2B213A"/>
       <circle cx="47" cy="43" r="2.4" fill="#2B213A"/>
       <circle cx="28" cy="48" r="3" fill="#F9A8D4" opacity="0.8"/>
       <circle cx="52" cy="48" r="3" fill="#F9A8D4" opacity="0.8"/>
       <path d="M34 50 Q40 55 46 50" fill="none" stroke="#2B213A" stroke-width="2.2" stroke-linecap="round"/>
       <path d="M18 76 Q40 60 62 76" fill="#BE185D"/>`,
      '#FDF2F8'
    ),
  },
  {
    id: 'avatar-ayah',
    label: 'Ayah Ramah',
    bg: '#DDD6FE',
    svgDataUrl: makeAvatarUrl(
      `<circle cx="40" cy="36" r="21" fill="#2B213A"/>
       <circle cx="40" cy="42" r="19" fill="#FBD3B1"/>
       <path d="M21 36 Q38 18 59 35 Q55 21 40 21 Q25 21 21 36 Z" fill="#2B213A"/>
       <circle cx="33" cy="42" r="2.4" fill="#2B213A"/>
       <circle cx="47" cy="42" r="2.4" fill="#2B213A"/>
       <path d="M34 50 Q40 55 46 50" fill="none" stroke="#2B213A" stroke-width="2.2" stroke-linecap="round"/>
       <path d="M18 76 Q40 58 62 76" fill="#6D28D9"/>`,
      '#F5F3FF'
    ),
  },
  {
    id: 'avatar-guru',
    label: 'Ibu Guru',
    bg: '#FEF08A',
    svgDataUrl: makeAvatarUrl(
      `<path d="M16 76 Q18 22 40 22 Q62 22 64 76 Z" fill="#C4B5FD" stroke="#2B213A" stroke-width="2"/>
       <circle cx="40" cy="42" r="17" fill="#FDE2C4"/>
       <circle cx="34" cy="41" r="2.2" fill="#2B213A"/>
       <circle cx="46" cy="41" r="2.2" fill="#2B213A"/>
       <circle cx="34" cy="41" r="5" fill="none" stroke="#6D28D9" stroke-width="1.6"/>
       <circle cx="46" cy="41" r="5" fill="none" stroke="#6D28D9" stroke-width="1.6"/>
       <line x1="39" y1="41" x2="41" y2="41" stroke="#6D28D9" stroke-width="1.6"/>
       <path d="M35 49 Q40 53 45 49" fill="none" stroke="#2B213A" stroke-width="2" stroke-linecap="round"/>`,
      '#FEFCE8'
    ),
  },
  {
    id: 'avatar-bintang',
    label: 'Bintang Ceria',
    bg: '#FEF08A',
    svgDataUrl: makeAvatarUrl(
      `<polygon points="40,12 48,30 68,32 53,45 57,64 40,54 23,64 27,45 12,32 32,30" fill="#FDE047" stroke="#2B213A" stroke-width="2.5" stroke-linejoin="round"/>
       <circle cx="34" cy="39" r="2.5" fill="#2B213A"/>
       <circle cx="46" cy="39" r="2.5" fill="#2B213A"/>
       <path d="M35 45 Q40 49 45 45" fill="none" stroke="#2B213A" stroke-width="2" stroke-linecap="round"/>`,
      '#FEFCE8'
    ),
  },
  {
    id: 'avatar-kucing',
    label: 'Kucing Lucu',
    bg: '#FBCFE8',
    svgDataUrl: makeAvatarUrl(
      `<polygon points="22,36 18,16 36,26" fill="#F9A8D4" stroke="#2B213A" stroke-width="2.2" stroke-linejoin="round"/>
       <polygon points="58,36 62,16 44,26" fill="#F9A8D4" stroke="#2B213A" stroke-width="2.2" stroke-linejoin="round"/>
       <ellipse cx="40" cy="44" rx="22" ry="18" fill="#FDE68A" stroke="#2B213A" stroke-width="2.2"/>
       <circle cx="32" cy="42" r="2.6" fill="#2B213A"/>
       <circle cx="48" cy="42" r="2.6" fill="#2B213A"/>
       <polygon points="40,46 37,50 43,50" fill="#F472B6"/>
       <path d="M40 50 Q36 54 33 51 M40 50 Q44 54 47 51" fill="none" stroke="#2B213A" stroke-width="1.8" stroke-linecap="round"/>`,
      '#FDF2F8'
    ),
  },
  {
    id: 'avatar-buku',
    label: 'Teman Buku',
    bg: '#DDD6FE',
    svgDataUrl: makeAvatarUrl(
      `<path d="M16 26 Q28 22 40 28 L40 58 Q28 52 16 56 Z" fill="#FBCFE8" stroke="#2B213A" stroke-width="2.2" stroke-linejoin="round"/>
       <path d="M64 26 Q52 22 40 28 L40 58 Q52 52 64 56 Z" fill="#FFFFFF" stroke="#2B213A" stroke-width="2.2" stroke-linejoin="round"/>
       <circle cx="40" cy="18" r="7" fill="#FDE047" stroke="#2B213A" stroke-width="2"/>
       <circle cx="28" cy="40" r="2" fill="#2B213A"/>
       <circle cx="52" cy="40" r="2" fill="#2B213A"/>
       <path d="M35 45 Q40 49 45 45" fill="none" stroke="#2B213A" stroke-width="2" stroke-linecap="round"/>`,
      '#F5F3FF'
    ),
  },
];

export function getAvatarUrl(avatarId: string, customDataUrl?: string | null): string {
  if (customDataUrl) return customDataUrl;
  return AVATAR_OPTIONS.find((a) => a.id === avatarId)?.svgDataUrl ?? AVATAR_OPTIONS[0].svgDataUrl;
}
