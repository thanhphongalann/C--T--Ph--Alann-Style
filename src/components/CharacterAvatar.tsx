import React, { useId } from 'react';
import {
  HAIR_COLOR_OPTIONS,
  SKIN_OPTIONS,
  sanitizeCharacter,
  type CharacterConfig,
} from '@shared/characterData';
import { renderHairBack, renderHairFront } from './characterParts/hairParts';
import {
  renderAccessory,
  renderEyes,
  renderMouth,
  renderNose,
} from './characterParts/faceParts';
import {
  renderOverallsBibOverlay,
  renderPants,
  renderShirt,
} from './characterParts/outfitParts';

export type CharacterAvatarVariant = 'full' | 'head' | 'face' | 'shirt' | 'pants';

interface CharacterAvatarProps {
  character?: Partial<CharacterConfig> | null;
  variant?: CharacterAvatarVariant;
  className?: string;
  size?: number | string;
}

const VIEWBOX_BY_VARIANT: Record<CharacterAvatarVariant, string> = {
  full: '0 0 160 220',
  head: '14 0 132 124',
  face: '40 32 80 68',
  shirt: '24 94 112 78',
  pants: '34 138 92 74',
};

const HEAD_PATH =
  'M45 59 C45 32, 60 25, 80 25 C100 25, 115 32, 115 59 C115 82, 101 95, 80 95 C59 95, 45 82, 45 59 Z';

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  variant = 'full',
  className = '',
  size,
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const c = sanitizeCharacter(character);
  const skinMeta = SKIN_OPTIONS[c.skin] ?? SKIN_OPTIONS[4];
  const hairColorMeta = HAIR_COLOR_OPTIONS[c.hairColor] ?? HAIR_COLOR_OPTIONS[0];

  const skinFill = skinMeta.swatch ?? '#f5cbb0';
  const skinShade = skinMeta.secondarySwatch ?? '#d89b77';
  const hairFill = hairColorMeta.swatch ?? '#1f2533';
  const hairHi = hairColorMeta.secondarySwatch ?? '#4c5773';
  const browColor = c.hairColor === 7 ? '#64748b' : hairFill;

  const headShadeId = `c3d-head-${uid}`;
  const headClipId = `c3d-clip-${uid}`;
  const cheekGradId = `c3d-cheek-${uid}`;
  const hairSheenId = `c3d-hair-${uid}`;
  const depthFilterId = `c3d-depth-${uid}`;

  return (
    <svg
      viewBox={VIEWBOX_BY_VARIANT[variant]}
      className={`char-svg variant-${variant} ${className}`}
      style={size ? { width: size, height: size } : undefined}
      shapeRendering="geometricPrecision"
      role="img"
      aria-label="Nhân vật 3D tùy chỉnh"
    >
      <defs>
        <clipPath id={headClipId}>
          <path d={HEAD_PATH} />
        </clipPath>

        {/* Clean 3D Studio Vinyl Toy Head Lighting (clipped inside head!) */}
        <radialGradient id={headShadeId} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="56%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#4a1d0b" stopOpacity="0.18" />
        </radialGradient>

        {/* Soft Airbrushed Warm Cheek Gradient */}
        <radialGradient id={cheekGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
        </radialGradient>

        {/* Subtle Hair Crown Sheen */}
        <linearGradient id={hairSheenId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Crisp Figurine Drop Shadow (zero muddy smears!) */}
        <filter id={depthFilterId} x="-10%" y="-8%" width="120%" height="120%">
          <feDropShadow dx="1.5" dy="2.8" stdDeviation="1.8" floodColor="#0f172a" floodOpacity="0.34" />
        </filter>
      </defs>

      {/* Soft Contact Shadow on Ground */}
      {variant === 'full' && (
        <g>
          <ellipse cx="80" cy="208" rx="31" ry="7.5" fill="#0f172a" opacity="0.36" />
          <ellipse cx="80" cy="207.5" rx="20" ry="4.2" fill="#0f172a" opacity="0.46" />
        </g>
      )}

      {/* Main Cohesive Vinyl Chibi Figurine */}
      <g filter={variant === 'full' ? `url(#${depthFilterId})` : undefined}>
        {/* 1. Back Hair */}
        {renderHairBack(c.hair, hairFill, hairHi, 'rgba(15,23,42,0.28)')}

        {/* 2. Pants & Shoes */}
        {(variant === 'full' || variant === 'pants') && (
          <g>
            {renderPants(c.pants, skinFill, skinShade)}
            <ellipse cx="64" cy="198" rx="4.5" ry="1.6" fill="#ffffff" opacity="0.35" pointerEvents="none" />
            <ellipse cx="92" cy="198" rx="4.5" ry="1.6" fill="#ffffff" opacity="0.35" pointerEvents="none" />
          </g>
        )}

        {/* 3. Shirts & Arms */}
        {(variant === 'full' || variant === 'shirt' || variant === 'head' || variant === 'pants') &&
          renderShirt(c.shirt, skinFill, skinShade)}

        {/* 4. Overalls Bib Overlay when wearing Overalls (#4 or #17) */}
        {(variant === 'full' || variant === 'shirt' || variant === 'pants') &&
          renderOverallsBibOverlay(c.pants)}

        {/* Gentle Under-Chin Collar Shadow */}
        {(variant === 'full' || variant === 'shirt') && (
          <ellipse cx="80" cy="104" rx="13" ry="3.5" fill="#0f172a" opacity="0.16" pointerEvents="none" />
        )}

        {/* 5. Neck, Ears & Soft Chibi Head */}
        <rect
          x="73"
          y="91"
          width="14"
          height="15"
          rx="6"
          fill={skinShade}
        />
        <ellipse cx="80" cy="95" rx="8.5" ry="3.2" fill="#3a190a" opacity="0.24" />

        {/* Smooth Tucked Ears */}
        <ellipse cx="44.5" cy="64.5" rx="4.8" ry="6.8" fill={skinFill} stroke={skinShade} strokeWidth="1.5" />
        <path d="M43 62 C45.2 62 45.8 66.5 43.2 68" stroke={skinShade} strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <ellipse cx="115.5" cy="64.5" rx="4.8" ry="6.8" fill={skinFill} stroke={skinShade} strokeWidth="1.5" />
        <path d="M117 62 C114.8 62 114.2 66.5 116.8 68" stroke={skinShade} strokeWidth="1.4" strokeLinecap="round" fill="none" />

        {/* Chibi Head Silhouette + Clipped 3D Shading */}
        <path d={HEAD_PATH} fill={skinFill} stroke={skinShade} strokeWidth="1.7" strokeLinejoin="round" />
        <g clipPath={`url(#${headClipId})`} pointerEvents="none">
          <rect x="42" y="22" width="76" height="76" fill={`url(#${headShadeId})`} />
          <ellipse cx="55" cy="72" rx="9" ry="5.5" fill={`url(#${cheekGradId})`} />
          <ellipse cx="105" cy="72" rx="9" ry="5.5" fill={`url(#${cheekGradId})`} />
        </g>

        {/* 6. Balanced Facial Features */}
        {renderEyes(c.eyes, browColor)}
        {renderNose(c.nose, skinShade)}
        {renderMouth(c.mouth, hairFill)}

        {/* 7. Front Hair + Subtle Crown Sheen */}
        {renderHairFront(c.hair, hairFill, hairHi, 'rgba(15,23,42,0.28)')}
        <path
          d="M54 33 Q80 22 106 33 Q80 28 54 33 Z"
          fill={`url(#${hairSheenId})`}
          pointerEvents="none"
        />

        {/* 8. Fitted Accessory */}
        {renderAccessory(c.accessory)}
      </g>
    </svg>
  );
};
