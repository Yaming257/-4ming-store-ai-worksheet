import { useMemo } from 'react';
import { getBrandLogoSvgDataUrl } from '../lib/brandLogo';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 36, className = '' }: BrandLogoProps) {
  const logoUrl = useMemo(() => getBrandLogoSvgDataUrl(), []);

  return (
    <img
      src={logoUrl}
      width={size}
      height={size}
      alt="Logo 4MING STORE"
      className={`shrink-0 select-none ${className}`}
    />
  );
}
