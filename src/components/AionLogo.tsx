import logoOnly from '@/assets/brand/aion-logo-color-for-light.svg.asset.json';
import smallLogo from '@/assets/brand/aion-logo-small-color-for-light.svg.asset.json';
import taglineLogo from '@/assets/brand/aion-logo-tagline-color-for-light.svg.asset.json';

interface AionLogoProps {
  className?: string;
  width?: number;
  showTagline?: boolean;
}

const artwork = {
  primary: { src: logoOnly.url, ratio: 1008.44 / 2299.06 },
  small: { src: smallLogo.url, ratio: 869.58 / 2209.45 },
  tagline: { src: taglineLogo.url, ratio: 1355.11 / 2299.06 },
} as const;

export function AionLogo({ className = '', width = 130, showTagline = false }: AionLogoProps) {
  const selected = showTagline ? artwork.tagline : width < 140 ? artwork.small : artwork.primary;

  return (
    <img
      src={selected.src}
      width={width}
      height={width * selected.ratio}
      alt={showTagline ? 'aiOn — Intelligence. Always On' : 'aiOn'}
      className={className}
      draggable={false}
    />
  );
}
