import React, { useId } from 'react';
import {
  HAIR_COLOR_OPTIONS,
  SKIN_OPTIONS,
  sanitizeCharacter,
  type CharacterConfig,
} from '@shared/characterData';

export type CharacterAvatarVariant = 'full' | 'head' | 'face' | 'shirt' | 'pants';

interface CharacterAvatarProps {
  character?: Partial<CharacterConfig> | null;
  variant?: CharacterAvatarVariant;
  className?: string;
  size?: number | string;
}

const VIEWBOX_BY_VARIANT: Record<CharacterAvatarVariant, string> = {
  full: '0 0 160 220',
  head: '16 4 128 114',
  face: '36 30 88 74',
  shirt: '18 92 124 84',
  pants: '26 134 108 86',
};

function renderHairBack(hair: number, fill: string, hi: string) {
  switch (hair) {
    case 3: // Long Straight
      return (
        <g>
          <path d="M40 54 C36 92, 34 124, 42 146 L118 146 C126 124, 124 92, 120 54 Z" fill={fill} />
          <path d="M46 66 C44 96, 44 120, 48 140" stroke={hi} strokeWidth="3" opacity="0.35" fill="none" />
          <path d="M114 66 C116 96, 116 120, 112 140" stroke={hi} strokeWidth="3" opacity="0.35" fill="none" />
        </g>
      );
    case 4: // Bob Cut
      return (
        <path
          d="M40 52 C34 78, 36 102, 49 112 L111 112 C124 102, 126 78, 120 52 Z"
          fill={fill}
        />
      );
    case 5: // Ponytail
      return (
        <g>
          <path
            d="M112 46 C138 42, 148 76, 134 114 C126 108, 124 88, 116 74 Z"
            fill={fill}
          />
          <circle cx="116" cy="52" r="6" fill="#f43f5e" />
        </g>
      );
    case 6: // Twin Buns
      return (
        <g>
          <circle cx="40" cy="36" r="15" fill={fill} />
          <circle cx="120" cy="36" r="15" fill={fill} />
          <circle cx="38" cy="33" r="5" fill={hi} opacity="0.35" />
          <circle cx="118" cy="33" r="5" fill={hi} opacity="0.35" />
          <path d="M48 44 L36 30" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
          <path d="M112 44 L124 30" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 7: // Curly Afro
      return (
        <g fill={fill}>
          <circle cx="44" cy="48" r="18" />
          <circle cx="116" cy="48" r="18" />
          <circle cx="40" cy="70" r="15" />
          <circle cx="120" cy="70" r="15" />
          <circle cx="58" cy="28" r="18" />
          <circle cx="102" cy="28" r="18" />
          <circle cx="80" cy="22" r="20" />
        </g>
      );
    case 9: // Twin Braids
      return (
        <g>
          {[82, 98, 114, 130].map((y, i) => (
            <React.Fragment key={y}>
              <ellipse cx={44 - i * 1.2} cy={y} rx="8" ry="10" fill={fill} stroke={hi} strokeWidth="1" />
              <ellipse cx={116 + i * 1.2} cy={y} rx="8" ry="10" fill={fill} stroke={hi} strokeWidth="1" />
            </React.Fragment>
          ))}
          <circle cx="40" cy="140" r="4.5" fill="#fb7185" />
          <circle cx="120" cy="140" r="4.5" fill="#fb7185" />
        </g>
      );
    default:
      return null;
  }
}

function renderHairFront(hair: number, fill: string, hi: string) {
  switch (hair) {
    case 0: // Classic Short
      return (
        <g>
          <path
            d="M42 58 C42 28, 62 20, 80 20 C98 20, 118 28, 118 58 C110 44, 96 40, 80 42 C64 40, 50 44, 42 58 Z"
            fill={fill}
          />
          <path d="M56 32 Q80 24 104 32" stroke={hi} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.4" />
        </g>
      );
    case 1: // Spiky
      return (
        <g>
          <path
            d="M42 56 L38 36 L54 38 L58 16 L74 30 L84 12 L94 30 L110 18 L108 38 L124 38 L118 58 C108 42, 94 38, 80 40 C66 38, 52 42, 42 56 Z"
            fill={fill}
          />
          <path d="M62 26 L70 34 M84 20 L88 32" stroke={hi} strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
        </g>
      );
    case 2: // Curtain / Side Part
      return (
        <g>
          <path
            d="M42 60 C40 28, 62 18, 80 18 C98 18, 120 28, 118 60 C112 46, 100 40, 82 36 C78 46, 62 54, 42 60 Z"
            fill={fill}
          />
          <path d="M82 36 C96 42, 108 50, 116 62 C110 42, 98 30, 82 36 Z" fill={fill} />
          <path d="M58 32 Q74 26 84 32" stroke={hi} strokeWidth="2.5" fill="none" opacity="0.45" />
        </g>
      );
    case 3: // Long Straight Bangs
      return (
        <g>
          <path
            d="M42 58 C42 26, 60 19, 80 19 C100 19, 118 26, 118 58 C110 48, 104 42, 96 46 L94 38 L86 48 L74 48 L66 38 L62 47 C54 44, 48 48, 42 58 Z"
            fill={fill}
          />
          <path d="M58 30 Q80 23 102 30" stroke={hi} strokeWidth="3" fill="none" opacity="0.4" />
        </g>
      );
    case 4: // Bob Bangs
      return (
        <path
          d="M41 58 C41 26, 60 19, 80 19 C100 19, 119 26, 119 58 L112 48 H48 Z"
          fill={fill}
        />
      );
    case 5: // Ponytail Swept Front
      return (
        <path
          d="M43 56 C44 26, 62 20, 80 20 C98 20, 116 26, 117 56 C106 40, 92 36, 76 38 C60 40, 50 46, 43 56 Z"
          fill={fill}
        />
      );
    case 6: // Twin Buns Front
      return (
        <path
          d="M43 56 C44 27, 62 21, 80 21 C98 21, 116 27, 117 56 C108 42, 94 40, 80 44 C66 40, 52 42, 43 56 Z"
          fill={fill}
        />
      );
    case 7: // Curly Afro Front
      return (
        <g fill={fill}>
          <circle cx="54" cy="36" r="12" />
          <circle cx="71" cy="31" r="13" />
          <circle cx="89" cy="31" r="13" />
          <circle cx="106" cy="36" r="12" />
          <circle cx="76" cy="27" r="4" fill={hi} opacity="0.35" />
        </g>
      );
    case 8: // Pompadour / Undercut
      return (
        <g>
          <path
            d="M44 52 C42 26, 56 12, 86 12 C110 12, 122 24, 116 50 C106 36, 86 32, 62 38 C52 40, 48 46, 44 52 Z"
            fill={fill}
          />
          <path d="M58 24 Q84 16 106 24" stroke={hi} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.5" />
        </g>
      );
    case 9: // Twin Braids Front
    default:
      return (
        <path
          d="M42 58 C42 26, 62 19, 80 19 C98 19, 118 26, 118 58 C108 46, 94 38, 80 34 C66 38, 52 46, 42 58 Z"
          fill={fill}
        />
      );
  }
}

function renderEyes(eyes: number) {
  switch (eyes) {
    case 0: // Classic Bright Round
      return (
        <g>
          <circle cx="65" cy="62" r="5.5" fill="#0f172a" />
          <circle cx="95" cy="62" r="5.5" fill="#0f172a" />
          <circle cx="63" cy="60" r="2" fill="#fff" />
          <circle cx="93" cy="60" r="2" fill="#fff" />
        </g>
      );
    case 1: // Happy ^ ^
      return (
        <g stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M58 64 Q65 55 72 64" />
          <path d="M88 64 Q95 55 102 64" />
        </g>
      );
    case 2: // Playful Wink
      return (
        <g>
          <circle cx="65" cy="62" r="5.5" fill="#0f172a" />
          <circle cx="63" cy="60" r="2" fill="#fff" />
          <path d="M88 63 Q95 56 102 63" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 3: // Starry Eyes
      return (
        <g>
          <circle cx="65" cy="62" r="6.8" fill="#0f172a" />
          <circle cx="95" cy="62" r="6.8" fill="#0f172a" />
          <path d="M65 56 L66.6 60.4 L71 62 L66.6 63.6 L65 68 L63.4 63.6 L59 62 L63.4 60.4 Z" fill="#fde047" />
          <path d="M95 56 L96.6 60.4 L101 62 L96.6 63.6 L95 68 L93.4 63.6 L89 62 L93.4 60.4 Z" fill="#fde047" />
        </g>
      );
    case 4: // Cool Sharp
      return (
        <g>
          <path d="M57 58 L73 61 L71 65 L59 65 Z" fill="#0f172a" />
          <path d="M103 58 L87 61 L89 65 L101 65 Z" fill="#0f172a" />
          <line x1="56" y1="54" x2="73" y2="57" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="104" y1="54" x2="87" y2="57" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 5: // Nerd / Smart Glasses
      return (
        <g>
          <circle cx="65" cy="62" r="4.2" fill="#0f172a" />
          <circle cx="95" cy="62" r="4.2" fill="#0f172a" />
          <circle cx="65" cy="62" r="10.5" fill="rgba(224,242,254,0.28)" stroke="#1e293b" strokeWidth="2.4" />
          <circle cx="95" cy="62" r="10.5" fill="rgba(224,242,254,0.28)" stroke="#1e293b" strokeWidth="2.4" />
          <line x1="75.5" y1="62" x2="84.5" y2="62" stroke="#1e293b" strokeWidth="2.4" />
        </g>
      );
    case 6: // VIP Sunglasses
      return (
        <g>
          <rect x="52" y="54" width="25" height="16" rx="5" fill="#090d16" stroke="#fbbf24" strokeWidth="2" />
          <rect x="83" y="54" width="25" height="16" rx="5" fill="#090d16" stroke="#fbbf24" strokeWidth="2" />
          <line x1="77" y1="60" x2="83" y2="60" stroke="#fbbf24" strokeWidth="2.5" />
          <line x1="57" y1="58" x2="64" y2="66" stroke="#fff" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
          <line x1="88" y1="58" x2="95" y2="66" stroke="#fff" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
        </g>
      );
    case 7: // Big Anime Eyes
      return (
        <g>
          <ellipse cx="65" cy="62" rx="6.5" ry="7.8" fill="#1d4ed8" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="95" cy="62" rx="6.5" ry="7.8" fill="#1d4ed8" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="65" cy="63" r="3.4" fill="#0f172a" />
          <circle cx="95" cy="63" r="3.4" fill="#0f172a" />
          <circle cx="62.5" cy="59" r="2.2" fill="#fff" />
          <circle cx="92.5" cy="59" r="2.2" fill="#fff" />
          <circle cx="67" cy="65.5" r="1.2" fill="#bae6fd" />
          <circle cx="97" cy="65.5" r="1.2" fill="#bae6fd" />
        </g>
      );
    case 8: // Cat Eyes
      return (
        <g>
          <path d="M56 61 Q65 55 73 63 Q65 68 56 61 Z" fill="#0f172a" />
          <path d="M104 61 Q95 55 87 63 Q95 68 104 61 Z" fill="#0f172a" />
          <ellipse cx="65" cy="62" rx="2.2" ry="4" fill="#34d399" />
          <ellipse cx="95" cy="62" rx="2.2" ry="4" fill="#34d399" />
          <circle cx="64" cy="60.5" r="1.1" fill="#fff" />
          <circle cx="94" cy="60.5" r="1.1" fill="#fff" />
        </g>
      );
    case 9: // Heart Eyes
    default:
      return (
        <g fill="#f43f5e">
          <path d="M65 68 C65 68 57 63 57 58.5 C57 56 59 54.5 61.5 54.5 C63.2 54.5 64.4 55.6 65 57 C65.6 55.6 66.8 54.5 68.5 54.5 C71 54.5 73 56 73 58.5 C73 63 65 68 65 68 Z" />
          <path d="M95 68 C95 68 87 63 87 58.5 C87 56 89 54.5 91.5 54.5 C93.2 54.5 94.4 55.6 95 57 C95.6 55.6 96.8 54.5 98.5 54.5 C101 54.5 103 56 103 58.5 C103 63 95 68 95 68 Z" />
        </g>
      );
  }
}

function renderNose(nose: number, skinShade: string) {
  switch (nose) {
    case 0: // Small Dot
      return <circle cx="80" cy="72" r="2.1" fill={skinShade} />;
    case 1: // Crisp L
      return (
        <path
          d="M80 66 L78 73 L83 73"
          fill="none"
          stroke={skinShade}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 2: // Cute Upturned
      return (
        <path
          d="M77 72 Q80 68 83 72"
          fill="none"
          stroke={skinShade}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      );
    case 3: // Straight Elegant
      return (
        <path
          d="M80 64 V73 M77.5 73.5 Q80 75 82.5 73.5"
          fill="none"
          stroke={skinShade}
          strokeWidth="2"
          strokeLinecap="round"
        />
      );
    case 4: // Round Full
      return (
        <ellipse cx="80" cy="72" rx="4.2" ry="3.2" fill={skinShade} opacity="0.85" />
      );
    case 5: // Soft Curve
      return (
        <path
          d="M81 66 C77 69, 77 73, 81.5 74"
          fill="none"
          stroke={skinShade}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      );
    case 6: // Nose + Freckles
      return (
        <g>
          <path d="M78 72 Q80 74 82 72" fill="none" stroke={skinShade} strokeWidth="2.2" strokeLinecap="round" />
          <g fill="#b45309" opacity="0.6">
            <circle cx="58" cy="72" r="1.3" />
            <circle cx="63" cy="74" r="1.2" />
            <circle cx="61" cy="70" r="1.1" />
            <circle cx="102" cy="72" r="1.3" />
            <circle cx="97" cy="74" r="1.2" />
            <circle cx="99" cy="70" r="1.1" />
          </g>
        </g>
      );
    case 7: // Nose Band-Aid (Sporty!)
      return (
        <g>
          <rect x="70" y="68" width="20" height="7.5" rx="3.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
          <rect x="76.5" y="69" width="7" height="5.5" rx="1" fill="#fde68a" />
        </g>
      );
    case 8: // Stylized Triangle
      return <polygon points="80,67 76.5,74 83.5,74" fill={skinShade} />;
    case 9: // Chibi Glossy Nose
    default:
      return (
        <g>
          <ellipse cx="80" cy="72" rx="3.4" ry="2.4" fill="#fb7185" opacity="0.55" />
          <circle cx="79" cy="71" r="1.1" fill="#fff" opacity="0.85" />
        </g>
      );
  }
}

function renderMouth(mouth: number, hairFill: string) {
  switch (mouth) {
    case 0: // Friendly Smile
      return (
        <path
          d="M71 82 Q80 90 89 82"
          fill="none"
          stroke="#7f1d1d"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      );
    case 1: // Big Open Joyful Smile
      return (
        <g>
          <path d="M69 80 Q80 95 91 80 Z" fill="#9f1239" stroke="#4c0519" strokeWidth="1.6" />
          <path d="M72 81 H88 L87 84 H73 Z" fill="#fff" />
        </g>
      );
    case 2: // Calm Gentle Smile
      return (
        <path
          d="M73 84 Q80 87 87 84"
          fill="none"
          stroke="#7f1d1d"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      );
    case 3: // Confident Smirk
      return (
        <path
          d="M72 85 Q82 86 90 80"
          fill="none"
          stroke="#7f1d1d"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      );
    case 4: // Surprised O
      return (
        <ellipse cx="80" cy="84" rx="4.8" ry="5.6" fill="#9f1239" stroke="#4c0519" strokeWidth="1.8" />
      );
    case 5: // Cute Cat Mouth :3
      return (
        <path
          d="M71 83 Q75.5 88 80 83 Q84.5 88 89 83"
          fill="none"
          stroke="#7f1d1d"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 6: // Playful Tongue Out
      return (
        <g>
          <path d="M70 81 Q80 89 90 81" fill="none" stroke="#7f1d1d" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M76 85 C76 92, 84 92, 84 85 Z" fill="#fb7185" stroke="#be123c" strokeWidth="1.3" />
        </g>
      );
    case 7: // Cute Little Fang
      return (
        <g>
          <path d="M70 82 Q80 90 90 82" fill="none" stroke="#7f1d1d" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="84,84 87.5,84 85.8,89" fill="#ffffff" stroke="#7f1d1d" strokeWidth="0.9" />
        </g>
      );
    case 8: // Whistling
      return (
        <g>
          <circle cx="80" cy="84" r="3.6" fill="#be123c" />
          <path d="M90 81 L94 79 M92 84 L96 84" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case 9: // Gentleman Mustache
    default:
      return (
        <g>
          <path d="M73 87 Q80 90 87 87" fill="none" stroke="#7f1d1d" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M80 82 C75 78, 66 79, 64 84 C69 85, 76 85, 80 83 C84 85, 91 85, 96 84 C94 79, 85 78, 80 82 Z"
            fill={hairFill}
          />
        </g>
      );
  }
}

function renderShirt(shirt: number, skinFill: string) {
  // Base arms + hands shared cleanly
  const renderArms = (sleeveColor: string, cuffColor?: string, shortSleeve = false) => (
    <g>
      {/* Left Arm */}
      <path d="M52 110 L36 140 L46 144 L56 122 Z" fill={shortSleeve ? skinFill : sleeveColor} />
      {shortSleeve && <path d="M52 108 L41 124 L50 129 L56 118 Z" fill={sleeveColor} />}
      {cuffColor && !shortSleeve && <circle cx="41" cy="141" r="5" fill={cuffColor} />}
      <circle cx="40" cy="144" r="5.5" fill={skinFill} />
      {/* Right Arm */}
      <path d="M108 110 L124 140 L114 144 L104 122 Z" fill={shortSleeve ? skinFill : sleeveColor} />
      {shortSleeve && <path d="M108 108 L119 124 L110 129 L104 118 Z" fill={sleeveColor} />}
      {cuffColor && !shortSleeve && <circle cx="119" cy="141" r="5" fill={cuffColor} />}
      <circle cx="120" cy="144" r="5.5" fill={skinFill} />
    </g>
  );

  switch (shirt) {
    case 0: // Blue Crewneck Tee
      return (
        <g>
          {renderArms('#0ea5e9', undefined, true)}
          <rect x="52" y="106" width="56" height="46" rx="12" fill="#0ea5e9" />
          <path d="M68 106 Q80 115 92 106" fill="none" stroke="#bae6fd" strokeWidth="3" />
          <path d="M80 120 L82.5 126 L89 126.5 L84 130.5 L85.5 137 L80 133.5 L74.5 137 L76 130.5 L71 126.5 L77.5 126 Z" fill="#fef08a" />
        </g>
      );
    case 1: // Red Hoodie
      return (
        <g>
          {renderArms('#e11d48', '#fda4af')}
          <rect x="50" y="105" width="60" height="48" rx="13" fill="#e11d48" />
          <path d="M64 106 Q80 120 96 106" fill="#be123c" stroke="#fda4af" strokeWidth="2" />
          <line x1="74" y1="114" x2="74" y2="128" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <line x1="86" y1="114" x2="86" y2="128" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <rect x="64" y="135" width="32" height="14" rx="5" fill="#be123c" />
        </g>
      );
    case 2: // Tycoon Suit & Gold Tie
      return (
        <g>
          {renderArms('#1e293b', '#f8fafc')}
          <rect x="51" y="105" width="58" height="48" rx="11" fill="#1e293b" />
          <polygon points="71,106 89,106 80,136" fill="#f8fafc" />
          <polygon points="78,110 82,110 84,132 80,138 76,132" fill="#fbbf24" />
          <polygon points="64,106 72,106 76,128 66,120" fill="#334155" />
          <polygon points="96,106 88,106 84,128 94,120" fill="#334155" />
        </g>
      );
    case 3: // White Shirt & Red Bowtie
      return (
        <g>
          {renderArms('#f8fafc', '#cbd5e1')}
          <rect x="52" y="106" width="56" height="46" rx="11" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="80" y1="114" x2="80" y2="152" stroke="#cbd5e1" strokeWidth="1.5" />
          <polygon points="80,113 70,108 70,118" fill="#ef4444" />
          <polygon points="80,113 90,108 90,118" fill="#ef4444" />
          <circle cx="80" cy="113" r="3" fill="#b91c1c" />
        </g>
      );
    case 4: // Green-White Varsity Bomber
      return (
        <g>
          {renderArms('#f8fafc', '#059669')}
          <rect x="50" y="105" width="60" height="48" rx="12" fill="#059669" />
          <line x1="80" y1="106" x2="80" y2="152" stroke="#d1fae5" strokeWidth="2.5" />
          <text x="67" y="128" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="900">A</text>
          <rect x="52" y="146" width="56" height="6" rx="3" fill="#064e3b" />
        </g>
      );
    case 5: // Vietnamese Red Áo Dài!
      return (
        <g>
          {renderArms('#dc2626', '#fde047')}
          <rect x="52" y="105" width="56" height="50" rx="11" fill="#dc2626" />
          {/* Flowing Áo Dài front panel */}
          <path d="M60 144 H100 L103 182 Q80 188 57 182 Z" fill="#dc2626" stroke="#fde047" strokeWidth="1.8" />
          {/* Traditional Mandarin Collar */}
          <rect x="70" y="101" width="20" height="8" rx="3" fill="#b91c1c" stroke="#fde047" strokeWidth="1.6" />
          {/* Golden Lotus Emblem */}
          <circle cx="80" cy="128" r="7" fill="none" stroke="#fde047" strokeWidth="1.8" />
          <circle cx="80" cy="128" r="2.6" fill="#fde047" />
        </g>
      );
    case 6: // Orange-Black Sport Jersey
      return (
        <g>
          {renderArms('#f97316', undefined, true)}
          <rect x="52" y="106" width="56" height="46" rx="11" fill="#f97316" />
          <rect x="63" y="106" width="8" height="46" fill="#1e293b" />
          <rect x="89" y="106" width="8" height="46" fill="#1e293b" />
          <text x="80" y="134" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">10</text>
        </g>
      );
    case 7: // Purple Turtleneck Sweater
      return (
        <g>
          {renderArms('#7c3aed', '#c4b5fd')}
          <rect x="51" y="105" width="58" height="48" rx="13" fill="#7c3aed" />
          <rect x="69" y="99" width="22" height="11" rx="4" fill="#6d28d9" stroke="#ddd6fe" strokeWidth="1.4" />
          <path d="M56 124 H104 M56 136 H104" stroke="#c4b5fd" strokeWidth="2" strokeDasharray="5 4" opacity="0.55" />
        </g>
      );
    case 8: // Blue Denim Jacket + White Tee
      return (
        <g>
          {renderArms('#2563eb', '#93c5fd')}
          <rect x="51" y="105" width="58" height="48" rx="12" fill="#2563eb" />
          <rect x="69" y="106" width="22" height="46" fill="#f8fafc" />
          <rect x="55" y="122" width="11" height="10" rx="2" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.2" />
          <rect x="94" y="122" width="11" height="10" rx="2" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.2" />
        </g>
      );
    case 9: // Sailor Top
    default:
      return (
        <g>
          {renderArms('#f8fafc', '#1d4ed8')}
          <rect x="52" y="106" width="56" height="46" rx="11" fill="#f8fafc" />
          <rect x="52" y="124" width="56" height="5" fill="#1d4ed8" />
          <rect x="52" y="136" width="56" height="5" fill="#1d4ed8" />
          <polygon points="56,106 104,106 80,124" fill="#1d4ed8" />
          <polygon points="80,118 74,129 86,129" fill="#ef4444" />
        </g>
      );
  }
}

function renderPants(pants: number, skinFill: string) {
  const renderShoes = (shoeColor: string, soleColor = '#f8fafc') => (
    <g>
      <ellipse cx="66" cy="202" rx="12" ry="6.5" fill={shoeColor} />
      <rect x="55" y="203" width="22" height="3.5" rx="2" fill={soleColor} />
      <ellipse cx="94" cy="202" rx="12" ry="6.5" fill={shoeColor} />
      <rect x="83" y="203" width="22" height="3.5" rx="2" fill={soleColor} />
    </g>
  );

  switch (pants) {
    case 0: // Classic Blue Jeans
      return (
        <g>
          <rect x="56" y="148" width="48" height="14" rx="4" fill="#1d4ed8" />
          <rect x="56" y="156" width="20" height="42" rx="6" fill="#1d4ed8" />
          <rect x="84" y="156" width="20" height="42" rx="6" fill="#1d4ed8" />
          <rect x="56" y="147" width="48" height="4.5" fill="#78350f" />
          <rect x="76" y="146.5" width="8" height="5.5" rx="1" fill="#fbbf24" />
          {renderShoes('#0f172a')}
        </g>
      );
    case 1: // Black Slacks
      return (
        <g>
          <rect x="56" y="148" width="48" height="14" rx="4" fill="#0f172a" />
          <rect x="57" y="156" width="19" height="43" rx="5" fill="#0f172a" />
          <rect x="84" y="156" width="19" height="43" rx="5" fill="#0f172a" />
          <line x1="66" y1="160" x2="66" y2="194" stroke="#334155" strokeWidth="1.5" />
          <line x1="94" y1="160" x2="94" y2="194" stroke="#334155" strokeWidth="1.5" />
          {renderShoes('#1e293b', '#94a3b8')}
        </g>
      );
    case 2: // Khaki Shorts
      return (
        <g>
          {/* Legs */}
          <rect x="59" y="170" width="14" height="30" rx="5" fill={skinFill} />
          <rect x="87" y="170" width="14" height="30" rx="5" fill={skinFill} />
          {/* Shorts */}
          <rect x="55" y="148" width="50" height="14" rx="4" fill="#d97706" />
          <rect x="55" y="156" width="22" height="22" rx="5" fill="#d97706" />
          <rect x="83" y="156" width="22" height="22" rx="5" fill="#d97706" />
          {renderShoes('#0ea5e9')}
        </g>
      );
    case 3: // Grey Neon Jogger
      return (
        <g>
          <rect x="56" y="148" width="48" height="14" rx="4" fill="#334155" />
          <rect x="56" y="156" width="20" height="42" rx="7" fill="#334155" />
          <rect x="84" y="156" width="20" height="42" rx="7" fill="#334155" />
          <line x1="59" y1="154" x2="59" y2="193" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
          <line x1="101" y1="154" x2="101" y2="193" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
          {renderShoes('#10b981')}
        </g>
      );
    case 4: // Blue Overalls
      return (
        <g>
          <rect x="56" y="148" width="48" height="14" rx="4" fill="#2563eb" />
          <rect x="56" y="156" width="20" height="42" rx="6" fill="#2563eb" />
          <rect x="84" y="156" width="20" height="42" rx="6" fill="#2563eb" />
          {renderShoes('#dc2626')}
        </g>
      );
    case 5: // Olive Cargo Pants
      return (
        <g>
          <rect x="55" y="148" width="50" height="14" rx="4" fill="#3f6212" />
          <rect x="55" y="156" width="22" height="42" rx="5" fill="#3f6212" />
          <rect x="83" y="156" width="22" height="42" rx="5" fill="#3f6212" />
          <rect x="53" y="168" width="9" height="13" rx="2" fill="#4d7c0f" stroke="#a3e635" strokeWidth="1" />
          <rect x="98" y="168" width="9" height="13" rx="2" fill="#4d7c0f" stroke="#a3e635" strokeWidth="1" />
          {renderShoes('#451a03', '#a16207')}
        </g>
      );
    case 6: // Red Pleated Skirt
      return (
        <g>
          <rect x="59" y="170" width="14" height="30" rx="5" fill={skinFill} />
          <rect x="87" y="170" width="14" height="30" rx="5" fill={skinFill} />
          {/* White Socks */}
          <rect x="59" y="187" width="14" height="12" rx="2" fill="#f8fafc" />
          <rect x="87" y="187" width="14" height="12" rx="2" fill="#f8fafc" />
          {/* Pleated Skirt */}
          <path d="M55 148 H105 L112 178 H48 Z" fill="#be123c" stroke="#fda4af" strokeWidth="1.5" />
          <line x1="66" y1="150" x2="62" y2="177" stroke="#881337" strokeWidth="2" />
          <line x1="80" y1="150" x2="80" y2="177" stroke="#881337" strokeWidth="2" />
          <line x1="94" y1="150" x2="98" y2="177" stroke="#881337" strokeWidth="2" />
          {renderShoes('#881337')}
        </g>
      );
    case 7: // White Wide-Leg Trousers
      return (
        <g>
          <rect x="55" y="148" width="50" height="14" rx="4" fill="#e2e8f0" />
          <path d="M55 156 H77 L79 199 H52 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
          <path d="M83 156 H105 L108 199 H81 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
          {renderShoes('#6366f1')}
        </g>
      );
    case 8: // Purple Trackpants
      return (
        <g>
          <rect x="56" y="148" width="48" height="14" rx="4" fill="#6d28d9" />
          <rect x="56" y="156" width="20" height="42" rx="6" fill="#6d28d9" />
          <rect x="84" y="156" width="20" height="42" rx="6" fill="#6d28d9" />
          <line x1="60" y1="154" x2="60" y2="195" stroke="#f5f3ff" strokeWidth="2.4" />
          <line x1="100" y1="154" x2="100" y2="195" stroke="#f5f3ff" strokeWidth="2.4" />
          {renderShoes('#f43f5e')}
        </g>
      );
    case 9: // Traditional Cream-Gold Silk Trousers
    default:
      return (
        <g>
          <rect x="56" y="148" width="48" height="14" rx="4" fill="#fef08a" />
          <path d="M56 156 H78 L79 199 H53 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.3" />
          <path d="M82 156 H104 L107 199 H81 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.3" />
          {renderShoes('#b45309', '#fde68a')}
        </g>
      );
  }
}

function renderOverallsBibOverlay(pants: number) {
  if (pants !== 4) return null;
  return (
    <g>
      <rect x="64" y="126" width="32" height="24" rx="4" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.4" />
      <rect x="65" y="106" width="6" height="22" fill="#2563eb" />
      <rect x="89" y="106" width="6" height="22" fill="#2563eb" />
      <circle cx="68" cy="129" r="2.3" fill="#fbbf24" />
      <circle cx="92" cy="129" r="2.3" fill="#fbbf24" />
    </g>
  );
}

function renderAccessory(accessory: number) {
  switch (accessory) {
    case 0: // None
      return null;
    case 1: // Tycoon Crown
      return (
        <g>
          <path
            d="M56 26 L60 8 L72 19 L80 5 L88 19 L100 8 L104 26 Z"
            fill="#fbbf24"
            stroke="#fef9c3"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="80" cy="19" r="3" fill="#e11d48" />
          <circle cx="66" cy="21" r="2.2" fill="#38bdf8" />
          <circle cx="94" cy="21" r="2.2" fill="#38bdf8" />
        </g>
      );
    case 2: // Baseball Cap
      return (
        <g>
          <path d="M44 36 C46 14, 114 14, 116 36 Z" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="1.8" />
          <path d="M42 36 H132 C128 43, 108 43, 94 40 H42 Z" fill="#0369a1" />
          <circle cx="80" cy="24" r="5" fill="#fde047" />
        </g>
      );
    case 3: // Sailor Cap
      return (
        <g>
          <ellipse cx="80" cy="22" rx="34" ry="12" fill="#f8fafc" stroke="#1d4ed8" strokeWidth="2.4" />
          <rect x="52" y="26" width="56" height="8" rx="4" fill="#1d4ed8" />
          <circle cx="80" cy="30" r="3.5" fill="#fbbf24" />
        </g>
      );
    case 4: // Vietnamese Nón Lá!
      return (
        <g>
          <path
            d="M24 38 L80 4 L136 38 Q80 46 24 38 Z"
            fill="#fde68a"
            stroke="#b45309"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M44 30 Q80 35 116 30" fill="none" stroke="#d97706" strokeWidth="1.4" opacity="0.65" />
          <path d="M60 20 Q80 24 100 20" fill="none" stroke="#d97706" strokeWidth="1.4" opacity="0.65" />
          <path d="M48 40 Q46 78 60 94" fill="none" stroke="#e11d48" strokeWidth="2.2" />
          <path d="M112 40 Q114 78 100 94" fill="none" stroke="#e11d48" strokeWidth="2.2" />
        </g>
      );
    case 5: // Gaming Headphones
      return (
        <g>
          <path d="M39 62 C39 14, 121 14, 121 62" fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
          <rect x="31" y="52" width="13" height="24" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.4" />
          <rect x="116" y="52" width="13" height="24" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.4" />
          <circle cx="37.5" cy="64" r="3" fill="#f43f5e" />
          <circle cx="122.5" cy="64" r="3" fill="#f43f5e" />
        </g>
      );
    case 6: // Red Hair Bow
      return (
        <g transform="translate(0, -2)">
          <path d="M80 26 C66 12, 48 16, 54 30 C60 36, 74 32, 80 26 Z" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.8" />
          <path d="M80 26 C94 12, 112 16, 106 30 C100 36, 86 32, 80 26 Z" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.8" />
          <circle cx="80" cy="26" r="5.5" fill="#be123c" stroke="#fecdd3" strokeWidth="1.6" />
        </g>
      );
    case 7: // Wizard Hat
      return (
        <g>
          <ellipse cx="80" cy="32" rx="44" ry="8" fill="#581c87" stroke="#c084fc" strokeWidth="2" />
          <path d="M52 32 L78 2 L106 32 Z" fill="#6b21a8" stroke="#c084fc" strokeWidth="2" strokeLinejoin="round" />
          <path d="M58 26 Q80 30 102 26" fill="none" stroke="#fbbf24" strokeWidth="3.5" />
        </g>
      );
    case 8: // Sport Headband
      return (
        <g>
          <path d="M44 43 Q80 36 116 43 L115 51 Q80 44 45 51 Z" fill="#f43f5e" stroke="#fff" strokeWidth="1.4" />
          <circle cx="80" cy="43.5" r="3.5" fill="#fde047" />
        </g>
      );
    case 9: // Cowboy Hat
    default:
      return (
        <g>
          <path d="M30 34 Q80 44 130 34 Q118 26 106 28 L100 12 Q80 18 60 12 L54 28 Q42 26 30 34 Z" fill="#92400e" stroke="#fcd34d" strokeWidth="2" strokeLinejoin="round" />
          <path d="M55 28 Q80 32 105 28" fill="none" stroke="#fbbf24" strokeWidth="3.5" />
        </g>
      );
  }
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  variant = 'full',
  className = '',
  size,
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const c = sanitizeCharacter(character);
  const skinMeta = SKIN_OPTIONS[c.skin] ?? SKIN_OPTIONS[2];
  const hairColorMeta = HAIR_COLOR_OPTIONS[c.hairColor] ?? HAIR_COLOR_OPTIONS[0];

  const skinFill = skinMeta.swatch ?? '#f6c8a4';
  const skinShade = skinMeta.secondarySwatch ?? '#e2a67a';
  const hairFill = hairColorMeta.swatch ?? '#1e2433';
  const hairHi = hairColorMeta.secondarySwatch ?? '#3b455e';

  const headShadeId = `c3d-head-${uid}`;
  const headSpecId = `c3d-spec-${uid}`;
  const bodyShadeId = `c3d-body-${uid}`;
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
        {/* 3D Clay / Vinyl Toy Volumetric Head Shading */}
        <radialGradient id={headShadeId} cx="34%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.46" />
          <stop offset="44%" stopColor="#fff8eb" stopOpacity="0.06" />
          <stop offset="76%" stopColor="#5c2d16" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#261006" stopOpacity="0.38" />
        </radialGradient>

        {/* Studio Glossy Forehead Specular Highlight */}
        <radialGradient id={headSpecId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* 3D Cylindrical Shading Across Torso & Limbs */}
        <linearGradient id={bodyShadeId} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="82%" stopColor="#1e0d05" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0e0502" stopOpacity="0.4" />
        </linearGradient>

        {/* 3D Glossy Hair Crown Halo */}
        <linearGradient id={hairSheenId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Sculpted 3D Figurine Molded Rim Shadow (crisp internal SVG shadow, zero CSS blur!) */}
        <filter id={depthFilterId} x="-12%" y="-10%" width="124%" height="124%">
          <feDropShadow dx="2.5" dy="3.5" stdDeviation="2.2" floodColor="#1c0d06" floodOpacity="0.48" />
        </filter>
      </defs>

      {/* Soft 3D Ground Contact Shadow */}
      {variant === 'full' && (
        <g>
          <ellipse cx="80" cy="209" rx="38" ry="9.5" fill="#180a04" opacity="0.48" />
          <ellipse cx="80" cy="208" rx="26" ry="5.5" fill="#0c0402" opacity="0.58" />
        </g>
      )}

      {/* Entire Sculpted 3D Figurine Group */}
      <g filter={variant === 'full' ? `url(#${depthFilterId})` : undefined}>
        {/* 1. Back Hair */}
        {renderHairBack(c.hair, hairFill, hairHi)}

        {/* 2. Pants & Shoes (full / pants views) */}
        {(variant === 'full' || variant === 'pants') && (
          <g>
            {renderPants(c.pants, skinFill)}
            {/* 3D Cylindrical Depth Shading on Legs */}
            <rect
              x="54"
              y="148"
              width="52"
              height="52"
              rx="10"
              fill={`url(#${bodyShadeId})`}
              opacity="0.7"
              pointerEvents="none"
            />
            {/* Glossy 3D Sneaker Toe Highlights */}
            <ellipse cx="64" cy="199" rx="7" ry="2.6" fill="#ffffff" opacity="0.42" pointerEvents="none" />
            <ellipse cx="96" cy="199" rx="7" ry="2.6" fill="#ffffff" opacity="0.42" pointerEvents="none" />
          </g>
        )}

        {/* 3. Shirt & Arms */}
        {(variant === 'full' || variant === 'shirt' || variant === 'head' || variant === 'pants') &&
          renderShirt(c.shirt, skinFill)}

        {/* 4. Overalls Bib Overlay when pants === 4 */}
        {(variant === 'full' || variant === 'shirt' || variant === 'pants') &&
          renderOverallsBibOverlay(c.pants)}

        {/* 3D Volumetric Rim & Ambient Occlusion across Torso + Arms */}
        {(variant === 'full' || variant === 'shirt') && (
          <g pointerEvents="none">
            <rect
              x="44"
              y="102"
              width="72"
              height="52"
              rx="16"
              fill={`url(#${bodyShadeId})`}
            />
            {/* Sculpted Chin Shadow on Collar */}
            <ellipse cx="80" cy="108" rx="18" ry="6" fill="#2b1207" opacity="0.28" />
          </g>
        )}

        {/* 5. 3D Sculpted Neck + Dimensional Ears + Volumetric Vinyl Head */}
        <rect x="71" y="91" width="18" height="19" rx="7" fill={skinShade} stroke="#5a2e18" strokeOpacity="0.28" strokeWidth="1.2" />
        {/* Under-chin occlusion shadow on neck */}
        <ellipse cx="80" cy="96" rx="10" ry="4.5" fill="#3a190a" opacity="0.34" />

        {/* Left & Right 3D Ears with inner curve */}
        <circle cx="43.5" cy="67" r="8.2" fill={skinFill} stroke={skinShade} strokeWidth="1.8" />
        <path d="M41.5 64 C44.5 64 45.5 69 42 71" stroke={skinShade} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <circle cx="116.5" cy="67" r="8.2" fill={skinFill} stroke={skinShade} strokeWidth="1.8" />
        <path d="M118.5 64 C115.5 64 114.5 69 118 71" stroke={skinShade} strokeWidth="1.8" strokeLinecap="round" fill="none" />

        {/* Main 3D Rounded Head */}
        <ellipse
          cx="80"
          cy="64"
          rx="36"
          ry="34.5"
          fill={skinFill}
          stroke={skinShade}
          strokeWidth="2.2"
        />
        {/* 3D Clay Volumetric Shading Layer */}
        <ellipse
          cx="80"
          cy="64"
          rx="35.2"
          ry="33.8"
          fill={`url(#${headShadeId})`}
          pointerEvents="none"
        />
        {/* 3D Glossy Studio Specular Highlight on Forehead/Cheekbone */}
        <ellipse
          cx="65"
          cy="49"
          rx="14"
          ry="8.5"
          transform="rotate(-20 65 49)"
          fill={`url(#${headSpecId})`}
          pointerEvents="none"
        />
        {/* Subtle Rim Light on Lower Right Jaw */}
        <path
          d="M108 75 C104 88 92 95 79 96"
          stroke="#fff6e0"
          strokeOpacity="0.38"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
          pointerEvents="none"
        />

        {/* Soft Airbrushed 3D Rosy Cheeks */}
        <ellipse cx="56" cy="74" rx="7" ry="4" fill="#fb7185" opacity="0.34" />
        <ellipse cx="104" cy="74" rx="7" ry="4" fill="#fb7185" opacity="0.34" />
        <circle cx="54" cy="72.5" r="1.6" fill="#ffffff" opacity="0.55" />
        <circle cx="102" cy="72.5" r="1.6" fill="#ffffff" opacity="0.55" />

        {/* 6. Face Features: Eyes, Nose, Mouth */}
        {renderEyes(c.eyes)}
        {renderNose(c.nose, skinShade)}
        {renderMouth(c.mouth, hairFill)}

        {/* 7. Front Hair + 3D Crown Gloss Sheen */}
        {renderHairFront(c.hair, hairFill, hairHi)}
        <path
          d="M52 36 Q80 23 108 36 Q80 31 52 36 Z"
          fill={`url(#${hairSheenId})`}
          pointerEvents="none"
        />

        {/* 8. Head Accessory */}
        {renderAccessory(c.accessory)}
      </g>
    </svg>
  );
};
