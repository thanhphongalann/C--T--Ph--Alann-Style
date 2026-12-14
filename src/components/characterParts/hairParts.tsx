import React from 'react';

/**
 * Back-layer hair silhouettes (rendered behind ears, neck & face).
 * All 20 styles share harmonious Chibi vinyl proportions anchored around (80, 61).
 */
export function renderHairBack(hair: number, fill: string, hi: string, shade: string): React.ReactNode {
  switch (hair) {
    case 3: // Sleek Long Straight
      return (
        <g>
          <path
            d="M42 52 C38 86, 36 118, 43 142 Q80 148 117 142 C124 118, 122 86, 118 52 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.6"
          />
          <path d="M48 72 C46 100, 46 122, 49 136" stroke={hi} strokeWidth="2.4" opacity="0.35" fill="none" strokeLinecap="round" />
          <path d="M112 72 C114 100, 114 122, 111 136" stroke={hi} strokeWidth="2.4" opacity="0.35" fill="none" strokeLinecap="round" />
        </g>
      );
    case 4: // Sleek Inward Chin Bob
      return (
        <path
          d="M42 52 C36 78, 39 98, 54 106 L106 106 C121 98, 124 78, 118 52 Z"
          fill={fill}
          stroke={shade}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 5: // High Bouncy Ponytail
      return (
        <g>
          <path
            d="M108 38 C134 32, 144 68, 132 106 C125 99, 122 80, 113 66 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M118 48 C131 54, 134 74, 128 94" stroke={hi} strokeWidth="2.5" opacity="0.4" fill="none" strokeLinecap="round" />
          <ellipse cx="111" cy="43" rx="6" ry="5" fill="#fb7185" stroke="#fff" strokeWidth="1.3" />
        </g>
      );
    case 6: // Cute Twin Buns
      return (
        <g>
          <circle cx="43" cy="34" r="14" fill={fill} stroke={shade} strokeWidth="1.6" />
          <circle cx="117" cy="34" r="14" fill={fill} stroke={shade} strokeWidth="1.6" />
          <path d="M36 28 A8 8 0 0 1 46 25" stroke={hi} strokeWidth="2.5" opacity="0.48" fill="none" strokeLinecap="round" />
          <path d="M110 28 A8 8 0 0 1 120 25" stroke={hi} strokeWidth="2.5" opacity="0.48" fill="none" strokeLinecap="round" />
          <path d="M47 44 Q52 40 55 37" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M113 44 Q108 40 105 37" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case 7: // Soft Lush Waves
      return (
        <g>
          <path
            d="M42 50 C31 66, 33 88, 39 102 C35 116, 40 132, 50 138 L110 138 C120 132, 125 116, 121 102 C127 88, 129 66, 118 50 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.6"
          />
          <path d="M43 76 Q38 92 45 106" stroke={hi} strokeWidth="2.2" opacity="0.35" fill="none" strokeLinecap="round" />
          <path d="M117 76 Q122 92 115 106" stroke={hi} strokeWidth="2.2" opacity="0.35" fill="none" strokeLinecap="round" />
        </g>
      );
    case 9: // Neat Twin Braids
      return (
        <g>
          {[78, 92, 106, 120].map((y, i) => (
            <React.Fragment key={y}>
              <ellipse cx={46 - i * 1.1} cy={y} rx="7" ry="8.5" fill={fill} stroke={shade} strokeWidth="1.4" />
              <ellipse cx={114 + i * 1.1} cy={y} rx="7" ry="8.5" fill={fill} stroke={shade} strokeWidth="1.4" />
            </React.Fragment>
          ))}
          <circle cx="42" cy="129" r="4" fill="#fb7185" stroke="#fff" strokeWidth="1.1" />
          <circle cx="118" cy="129" r="4" fill="#fb7185" stroke="#fff" strokeWidth="1.1" />
        </g>
      );
    case 10: // Modern Layered Mullet
      return (
        <path
          d="M44 58 C38 78, 42 100, 50 112 L64 106 L96 106 L110 112 C118 100, 122 78, 116 58 Z"
          fill={fill}
          stroke={shade}
          strokeWidth="1.5"
        />
      );
    case 12: // Elegant High Topknot Bun
      return (
        <g>
          <ellipse cx="80" cy="16" rx="16" ry="13" fill={fill} stroke={shade} strokeWidth="1.6" />
          <path d="M70 12 Q80 6 90 12" stroke={hi} strokeWidth="2.4" opacity="0.5" fill="none" strokeLinecap="round" />
          <rect x="69" y="23" width="22" height="4.5" rx="2.2" fill="#f43f5e" stroke="#fff" strokeWidth="1" />
        </g>
      );
    case 13: // Shoulder-Length Lob Waves
      return (
        <path
          d="M42 54 C35 76, 37 100, 48 116 Q64 121 80 118 Q96 121 112 116 C123 100, 125 76, 118 54 Z"
          fill={fill}
          stroke={shade}
          strokeWidth="1.6"
        />
      );
    case 14: // Cute Low Twin-Tails
      return (
        <g>
          <path d="M46 78 C32 86, 30 112, 39 130 C46 125, 50 110, 50 92 Z" fill={fill} stroke={shade} strokeWidth="1.5" />
          <path d="M114 78 C128 86, 130 112, 121 130 C114 125, 110 110, 110 92 Z" fill={fill} stroke={shade} strokeWidth="1.5" />
          <circle cx="46" cy="83" r="4.2" fill="#38bdf8" stroke="#fff" strokeWidth="1.1" />
          <circle cx="114" cy="83" r="4.2" fill="#38bdf8" stroke="#fff" strokeWidth="1.1" />
        </g>
      );
    case 15: // Fluffy Soft Curly Puff
      return (
        <path
          d="M44 82 C32 76, 31 58, 39 46 C36 32, 48 20, 62 22 C68 12, 92 12, 98 22 C112 20, 124 32, 121 46 C129 58, 128 76, 116 82 Z"
          fill={fill}
          stroke={shade}
          strokeWidth="1.6"
        />
      );
    case 16: // Long Hime Cut Back + Side Locks
      return (
        <path
          d="M41 52 L39 144 Q80 148 121 144 L119 52 Z"
          fill={fill}
          stroke={shade}
          strokeWidth="1.6"
        />
      );
    case 17: // Aristocratic Swept Mid-Length
      return (
        <path
          d="M42 54 C35 80, 39 102, 49 114 L111 114 C121 102, 125 80, 118 54 Z"
          fill={fill}
          stroke={shade}
          strokeWidth="1.6"
        />
      );
    case 18: // Crown Braid Halo Back
      return (
        <path
          d="M43 56 C38 86, 40 116, 48 134 Q80 140 112 134 C120 116, 122 86, 117 56 Z"
          fill={fill}
          stroke={shade}
          strokeWidth="1.6"
        />
      );
    case 19: // Half-Up Half-Down Flowing
      return (
        <g>
          <path
            d="M42 54 C36 86, 37 118, 45 140 Q80 146 115 140 C123 118, 124 86, 118 54 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.6"
          />
          <path d="M68 20 L80 26 L92 20 L88 30 H72 Z" fill="#fb7185" stroke="#fff" strokeWidth="1" />
        </g>
      );
    default:
      return null;
  }
}

/**
 * Front hair crowns, parted fringes & sideburns framing the chibi face naturally.
 */
export function renderHairFront(hair: number, fill: string, hi: string, shade: string): React.ReactNode {
  switch (hair) {
    case 0: // Korean Layered Bangs
      return (
        <g>
          <path
            d="M42 60 C41 28, 60 19, 80 19 C100 19, 119 28, 118 60 C114 48, 108 42, 101 44 L97 36 L88 47 L80 39 L72 47 L63 36 L58 44 C51 42, 46 48, 42 60 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M56 30 Q80 22 104 30" stroke={hi} strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.45" />
        </g>
      );
    case 1: // Dynamic Rounded Spiky Crop
      return (
        <g>
          <path
            d="M43 58 C41 44, 42 36, 48 32 L54 18 L66 26 L80 12 L94 26 L106 18 L112 32 C118 36, 119 44, 117 58 C110 46, 101 38, 92 43 L84 34 L74 44 L66 36 C56 39, 49 47, 43 58 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M62 24 L69 32 M82 18 L86 28 M98 24 L94 31" stroke={hi} strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
        </g>
      );
    case 2: // Curtain Middle-Part Swoop
      return (
        <g>
          <path
            d="M42 63 C40 28, 60 18, 80 19 C100 18, 120 28, 118 63 C112 49, 100 39, 81 33 C72 46, 56 54, 42 63 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M81 33 C92 46, 106 54, 118 63 C114 42, 101 27, 81 33 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M56 31 Q72 24 80 28 Q88 24 104 31" stroke={hi} strokeWidth="2.4" fill="none" opacity="0.42" strokeLinecap="round" />
        </g>
      );
    case 3: // Sleek Long + Side Locks + Wispy Bangs
      return (
        <g>
          <path
            d="M43 68 C42 29, 60 19, 80 19 C100 19, 118 29, 117 68 C113 55, 109 46, 102 43 L96 48 L88 40 L80 49 L72 40 L64 48 L58 43 C51 46, 47 55, 43 68 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M56 30 Q80 23 104 30" stroke={hi} strokeWidth="2.6" fill="none" opacity="0.42" strokeLinecap="round" />
        </g>
      );
    case 4: // Rounded Bob + Airy Full Bangs
      return (
        <g>
          <path
            d="M42 62 C41 27, 59 19, 80 19 C101 19, 119 27, 118 62 C114 52, 110 47, 106 46 L102 45 L98 39 L94 45 L66 45 L62 39 L58 45 L54 46 C50 47, 46 52, 42 62 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M57 30 Q80 23 103 30" stroke={hi} strokeWidth="2.6" fill="none" opacity="0.42" strokeLinecap="round" />
        </g>
      );
    case 5: // Ponytail Swept Forehead
      return (
        <g>
          <path
            d="M43 58 C44 26, 61 19, 80 19 C99 19, 116 26, 117 58 C108 42, 95 35, 80 37 C65 35, 52 42, 43 58 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M52 54 Q46 66 49 74" stroke={fill} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M108 54 Q114 66 111 74" stroke={fill} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </g>
      );
    case 6: // Twin Buns Front Parted Bangs
      return (
        <g>
          <path
            d="M43 58 C44 27, 61 20, 80 20 C99 20, 116 27, 117 58 C108 44, 94 37, 80 42 C66 37, 52 44, 43 58 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M58 31 Q80 24 102 31" stroke={hi} strokeWidth="2.4" fill="none" opacity="0.4" strokeLinecap="round" />
        </g>
      );
    case 7: // Soft Lush Waves Front
      return (
        <g>
          <path
            d="M41 64 C39 29, 59 18, 80 19 C101 18, 121 29, 119 64 C112 49, 102 39, 86 35 C76 46, 61 52, 41 64 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M56 29 Q78 21 102 29" stroke={hi} strokeWidth="2.6" fill="none" opacity="0.42" strokeLinecap="round" />
        </g>
      );
    case 8: // Polished Gentleman Undercut Sweep
      return (
        <g>
          <path
            d="M44 56 C42 30, 56 15, 84 15 C107 15, 119 26, 116 54 C107 39, 91 33, 66 36 C54 38, 48 46, 44 56 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M58 24 Q84 17 105 25" stroke={hi} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.48" />
        </g>
      );
    case 9: // Twin Braids Front
      return (
        <g>
          <path
            d="M42 60 C43 27, 61 19, 80 19 C99 19, 117 27, 118 60 C110 47, 96 38, 80 34 C64 38, 50 47, 42 60 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M57 31 Q74 24 80 28 Q86 24 103 31" stroke={hi} strokeWidth="2.3" fill="none" opacity="0.4" strokeLinecap="round" />
        </g>
      );
    case 10: // Edgy Textured Mullet Front
      return (
        <g>
          <path
            d="M42 60 C42 27, 60 19, 80 19 C100 19, 118 27, 118 60 L110 47 L101 50 L96 38 L85 48 L75 37 L64 49 L57 42 L49 52 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      );
    case 11: // Cute Pixie Cut
      return (
        <g>
          <path
            d="M44 57 C44 26, 62 19, 80 19 C99 19, 117 27, 116 57 C110 44, 100 39, 88 37 C77 45, 62 48, 44 57 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M58 29 Q80 22 100 28" stroke={hi} strokeWidth="2.5" fill="none" opacity="0.42" strokeLinecap="round" />
        </g>
      );
    case 12: // Topknot Neat Front + Wispy Strands
      return (
        <g>
          <path
            d="M44 57 C44 27, 62 20, 80 20 C98 20, 116 27, 116 57 C106 41, 93 36, 80 36 C67 36, 54 41, 44 57 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M49 55 Q46 69 50 77" stroke={fill} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M111 55 Q114 69 110 77" stroke={fill} strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </g>
      );
    case 13: // Lob Center-Part Side Locks
      return (
        <g>
          <path
            d="M42 64 C41 28, 60 19, 80 20 C100 19, 119 28, 118 64 C112 52, 101 40, 80 34 C59 40, 48 52, 42 64 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
        </g>
      );
    case 14: // Low Twin-Tails Sweet Fringe
      return (
        <path
          d="M43 60 C43 27, 61 19, 80 19 C99 19, 117 27, 117 60 C110 47, 102 42, 92 43 L80 37 L68 43 C58 42, 50 47, 43 60 Z"
          fill={fill}
          stroke={shade}
          strokeWidth="1.5"
        />
      );
    case 15: // Fluffy Curl Fringe
      return (
        <g>
          <path
            d="M42 58 C40 30, 56 18, 80 18 C104 18, 120 30, 118 58 C113 46, 105 42, 99 45 C93 38, 86 38, 80 43 C74 38, 67 38, 61 45 C55 42, 47 46, 42 58 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M56 28 Q80 20 104 28" stroke={hi} strokeWidth="2.5" fill="none" opacity="0.38" strokeLinecap="round" />
        </g>
      );
    case 16: // Straight Hime Cut Front + Cheek-Framing Locks
      return (
        <g>
          <path
            d="M42 78 L42 54 C42 26, 60 19, 80 19 C100 19, 118 26, 118 54 L118 78 L109 78 L108 45 L52 45 L51 78 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M55 33 Q80 27 105 33" stroke={hi} strokeWidth="2.4" fill="none" opacity="0.4" strokeLinecap="round" />
        </g>
      );
    case 17: // Aristocratic Swept Side Waves
      return (
        <g>
          <path
            d="M42 60 C41 27, 61 18, 82 18 C103 18, 119 28, 118 60 C110 43, 95 36, 72 39 C58 41, 48 48, 42 60 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M58 27 Q82 20 104 29" stroke={hi} strokeWidth="2.8" fill="none" opacity="0.45" strokeLinecap="round" />
        </g>
      );
    case 18: // Crown Braid Halo Front
      return (
        <g>
          <path
            d="M43 58 C43 28, 61 20, 80 20 C99 20, 117 28, 117 58 C108 44, 96 38, 80 39 C64 38, 52 44, 43 58 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          {/* Sculpted Braid Band Across Crown */}
          <path d="M49 38 Q64 26 80 26 Q96 26 111 38" fill="none" stroke={hi} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M49 38 Q64 26 80 26 Q96 26 111 38" fill="none" stroke={shade} strokeWidth="5.5" strokeDasharray="3 5" strokeLinecap="round" opacity="0.65" />
        </g>
      );
    case 19: // Half-Up Soft Bangs
    default:
      return (
        <g>
          <path
            d="M42 60 C42 27, 61 19, 80 19 C99 19, 118 27, 118 60 C110 46, 98 40, 86 41 L80 35 L74 41 C62 40, 50 46, 42 60 Z"
            fill={fill}
            stroke={shade}
            strokeWidth="1.5"
          />
          <path d="M58 29 Q80 22 102 29" stroke={hi} strokeWidth="2.5" fill="none" opacity="0.45" strokeLinecap="round" />
        </g>
      );
  }
}
