import React from 'react';

/**
 * 20 Harmonious Styled Tops/Outfits with smooth tapered Chibi shoulders,
 * organic curved arms & crisp vinyl outlines.
 */
export function renderShirt(
  shirt: number,
  skinFill: string,
  skinShade: string,
): React.ReactNode {
  const renderArms = (sleeveColor: string, cuffColor?: string, shortSleeve = false) => (
    <g>
      {/* Left Arm */}
      <path
        d={
          shortSleeve
            ? 'M55 107 C45 111, 39 125, 41 139 L49 140 C49 128, 52 120, 56 116 Z'
            : 'M55 107 C45 111, 39 125, 41 139 L50 140 C50 128, 53 120, 56 116 Z'
        }
        fill={shortSleeve ? skinFill : sleeveColor}
        stroke={shortSleeve ? skinShade : 'rgba(15,23,42,0.28)'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {shortSleeve && (
        <path
          d="M55 106 C47 109, 43 116, 42 123 L51 126 C52 120, 54 117, 56 115 Z"
          fill={sleeveColor}
          stroke="rgba(15,23,42,0.25)"
          strokeWidth="1.4"
        />
      )}
      {cuffColor && !shortSleeve && (
        <rect x="40" y="135" width="11" height="5" rx="2.5" fill={cuffColor} />
      )}
      <circle cx="45" cy="142" r="5" fill={skinFill} stroke={skinShade} strokeWidth="1.4" />

      {/* Right Arm */}
      <path
        d="M105 107 C115 111, 121 125, 119 139 L110 140 C110 128, 107 120, 104 116 Z"
        fill={shortSleeve ? skinFill : sleeveColor}
        stroke={shortSleeve ? skinShade : 'rgba(15,23,42,0.28)'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {shortSleeve && (
        <path
          d="M105 106 C113 109, 117 116, 118 123 L109 126 C108 120, 106 117, 104 115 Z"
          fill={sleeveColor}
          stroke="rgba(15,23,42,0.25)"
          strokeWidth="1.4"
        />
      )}
      {cuffColor && !shortSleeve && (
        <rect x="109" y="135" width="11" height="5" rx="2.5" fill={cuffColor} />
      )}
      <circle cx="115" cy="142" r="5" fill={skinFill} stroke={skinShade} strokeWidth="1.4" />
    </g>
  );

  // Soft tapered chibi torso contour shared across outfits
  const torsoPath =
    'M54 111 C54 103, 64 101, 80 101 C96 101, 106 103, 106 111 L104 146 C104 150, 96 152, 80 152 C64 152, 56 150, 56 146 Z';

  switch (shirt) {
    case 0: // Sky Blue Star Tee
      return (
        <g>
          {renderArms('#38bdf8', undefined, true)}
          <path d={torsoPath} fill="#38bdf8" stroke="#0284c7" strokeWidth="1.6" />
          <path d="M68 102 Q80 112 92 102" fill="none" stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M80 117 L82.3 122.5 L88 123 L83.5 126.8 L84.8 132.5 L80 129.4 L75.2 132.5 L76.5 126.8 L72 123 L77.7 122.5 Z" fill="#fef08a" />
        </g>
      );
    case 1: // Cherry Red Hoodie
      return (
        <g>
          {renderArms('#e11d48', '#ffe4e6')}
          <path d={torsoPath} fill="#e11d48" stroke="#9f1239" strokeWidth="1.6" />
          <path d="M63 103 Q80 117 97 103" fill="#be123c" stroke="#fda4af" strokeWidth="1.8" />
          <line x1="74" y1="112" x2="74" y2="124" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
          <line x1="86" y1="112" x2="86" y2="124" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
          <rect x="65" y="134" width="30" height="13" rx="5" fill="#be123c" stroke="#fda4af" strokeWidth="1" />
        </g>
      );
    case 2: // Navy Tycoon Suit + Gold Tie
      return (
        <g>
          {renderArms('#1e293b', '#f8fafc')}
          <path d={torsoPath} fill="#1e293b" stroke="#0f172a" strokeWidth="1.6" />
          <polygon points="71,102 89,102 80,132" fill="#f8fafc" />
          <polygon points="78,106 82,106 83.5,127 80,133 76.5,127" fill="#f59e0b" />
          <polygon points="64,102 72,102 76,125 66,118" fill="#334155" />
          <polygon points="96,102 88,102 84,125 94,118" fill="#334155" />
        </g>
      );
    case 3: // Crisp White Shirt + Red Bowtie
      return (
        <g>
          {renderArms('#f8fafc', '#cbd5e1')}
          <path d={torsoPath} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.6" />
          <line x1="80" y1="111" x2="80" y2="151" stroke="#cbd5e1" strokeWidth="1.5" />
          <polygon points="80,110 70,105 70,115" fill="#e11d48" />
          <polygon points="80,110 90,105 90,115" fill="#e11d48" />
          <circle cx="80" cy="110" r="2.7" fill="#9f1239" />
        </g>
      );
    case 4: // Emerald Varsity Bomber
      return (
        <g>
          {renderArms('#f8fafc', '#0d9488')}
          <path d={torsoPath} fill="#0d9488" stroke="#115e59" strokeWidth="1.6" />
          <line x1="80" y1="102" x2="80" y2="151" stroke="#ccfbf1" strokeWidth="2.2" />
          <circle cx="67" cy="121" r="6" fill="#0f766e" stroke="#fde047" strokeWidth="1.2" />
          <rect x="57" y="145" width="46" height="5.5" rx="2.8" fill="#134e4a" />
        </g>
      );
    case 5: // Traditional Crimson Áo Dài
      return (
        <g>
          {renderArms('#be123c', '#fde047')}
          <path d={torsoPath} fill="#be123c" stroke="#881337" strokeWidth="1.6" />
          <path d="M62 142 H98 L101 178 Q80 184 59 178 Z" fill="#be123c" stroke="#fde047" strokeWidth="1.6" />
          <rect x="70" y="97" width="20" height="7" rx="3" fill="#9f1239" stroke="#fde047" strokeWidth="1.4" />
          <circle cx="80" cy="124" r="6.5" fill="none" stroke="#fde047" strokeWidth="1.6" />
          <circle cx="80" cy="124" r="2.4" fill="#fde047" />
        </g>
      );
    case 6: // Modern Sky Áo Dài Cách Tân
      return (
        <g>
          {renderArms('#0284c7', '#fef08a')}
          <path d={torsoPath} fill="#0284c7" stroke="#075985" strokeWidth="1.6" />
          <path d="M61 142 H99 L102 172 Q80 178 58 172 Z" fill="#0284c7" stroke="#fef08a" strokeWidth="1.5" />
          <rect x="70" y="97" width="20" height="7" rx="3" fill="#0369a1" stroke="#fef08a" strokeWidth="1.3" />
          <circle cx="80" cy="125" r="4" fill="#fef08a" opacity="0.85" />
          <circle cx="72" cy="133" r="2.5" fill="#bae6fd" />
          <circle cx="88" cy="133" r="2.5" fill="#bae6fd" />
        </g>
      );
    case 7: // Southern VN Áo Bà Ba + Khăn Rằn Scarf
      return (
        <g>
          {renderArms('#78350f', '#fde68a')}
          <path d={torsoPath} fill="#92400e" stroke="#451a03" strokeWidth="1.6" />
          <line x1="80" y1="112" x2="80" y2="150" stroke="#fde68a" strokeWidth="1.2" strokeDasharray="3 4" />
          {/* Checkered Khăn Rằn scarf around neck */}
          <path d="M63 102 Q80 118 97 102 L93 114 Q80 124 67 114 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.3" />
          <path d="M69 107 H91 M72 112 H88" stroke="#1e293b" strokeWidth="1.6" strokeDasharray="3 3" />
        </g>
      );
    case 8: // Cozy Lavender Turtleneck
      return (
        <g>
          {renderArms('#7c3aed', '#ede9fe')}
          <path d={torsoPath} fill="#7c3aed" stroke="#5b21b6" strokeWidth="1.6" />
          <rect x="69" y="96" width="22" height="10" rx="4" fill="#6d28d9" stroke="#ddd6fe" strokeWidth="1.3" />
          <path d="M58 122 H102 M58 134 H102" stroke="#ddd6fe" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.55" />
        </g>
      );
    case 9: // Classic Blue Denim Jacket
      return (
        <g>
          {renderArms('#2563eb', '#bfdbfe')}
          <path d={torsoPath} fill="#2563eb" stroke="#1e40af" strokeWidth="1.6" />
          <rect x="70" y="102" width="20" height="49" fill="#f8fafc" />
          <rect x="58" y="119" width="9" height="9" rx="2" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.1" />
          <rect x="93" y="119" width="9" height="9" rx="2" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.1" />
        </g>
      );
    case 10: // Sailor Collar Top
      return (
        <g>
          {renderArms('#f8fafc', '#1d4ed8')}
          <path d={torsoPath} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="57" y="128" width="46" height="4" fill="#1d4ed8" />
          <rect x="57" y="137" width="46" height="4" fill="#1d4ed8" />
          <polygon points="57,102 103,102 80,122" fill="#1d4ed8" />
          <polygon points="80,115 74,126 86,126" fill="#e11d48" />
        </g>
      );
    case 11: // Warm Cream-Beige Chic Blazer
      return (
        <g>
          {renderArms('#e7dcc8', '#a89070')}
          <path d={torsoPath} fill="#e7dcc8" stroke="#a89070" strokeWidth="1.6" />
          <polygon points="69,102 91,102 87,150 73,150" fill="#78350f" />
          <polygon points="63,102 71,102 74,132 64,122" fill="#d6c6aa" />
          <polygon points="97,102 89,102 86,132 96,122" fill="#d6c6aa" />
        </g>
      );
    case 12: // Pastel Rose Bunny Hoodie
      return (
        <g>
          {renderArms('#ec4899', '#fdf2f8')}
          <path d={torsoPath} fill="#ec4899" stroke="#be185d" strokeWidth="1.6" />
          <path d="M64 103 Q80 116 96 103" fill="#fdf2f8" stroke="#f9a8d4" strokeWidth="1.6" />
          <line x1="80" y1="112" x2="80" y2="151" stroke="#fdf2f8" strokeWidth="2" />
          <circle cx="80" cy="126" r="5" fill="#fdf2f8" />
          <circle cx="77" cy="120" r="2" fill="#fdf2f8" />
          <circle cx="83" cy="120" r="2" fill="#fdf2f8" />
        </g>
      );
    case 13: // Aviator Shearling Jacket
      return (
        <g>
          {renderArms('#7c2d12', '#fef3c7')}
          <path d={torsoPath} fill="#7c2d12" stroke="#451a03" strokeWidth="1.6" />
          <path d="M62 102 Q80 116 98 102 L94 114 Q80 122 66 114 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
          <line x1="80" y1="116" x2="80" y2="151" stroke="#fbbf24" strokeWidth="2" />
        </g>
      );
    case 14: // Indigo Yukata Wrap
      return (
        <g>
          {renderArms('#312e81', '#e0e7ff')}
          <path d={torsoPath} fill="#312e81" stroke="#1e1b4b" strokeWidth="1.6" />
          <path d="M66 102 L84 128 L94 102" fill="none" stroke="#e0e7ff" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="57" y="135" width="46" height="10" rx="2" fill="#e11d48" stroke="#fde047" strokeWidth="1" />
        </g>
      );
    case 15: // Sleek #10 Sport Jersey
      return (
        <g>
          {renderArms('#ea580c', undefined, true)}
          <path d={torsoPath} fill="#ea580c" stroke="#9a3412" strokeWidth="1.6" />
          <rect x="64" y="102" width="6" height="49" fill="#1e293b" />
          <rect x="90" y="102" width="6" height="49" fill="#1e293b" />
          <text x="80" y="133" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900">10</text>
        </g>
      );
    case 16: // Princess Puff-Sleeve Bodice
      return (
        <g>
          {renderArms('#a855f7', '#fce7f3', true)}
          <circle cx="51" cy="112" r="8" fill="#c084fc" stroke="#7e22ce" strokeWidth="1.4" />
          <circle cx="109" cy="112" r="8" fill="#c084fc" stroke="#7e22ce" strokeWidth="1.4" />
          <path d={torsoPath} fill="#9333ea" stroke="#6b21a8" strokeWidth="1.6" />
          <path d="M64 103 Q80 112 96 103 L90 148 H70 Z" fill="#fce7f3" opacity="0.9" />
          <circle cx="80" cy="112" r="2.8" fill="#fbbf24" />
        </g>
      );
    case 17: // Techwear Cyan Harness
      return (
        <g>
          {renderArms('#111827', '#22d3ee')}
          <path d={torsoPath} fill="#111827" stroke="#030712" strokeWidth="1.6" />
          <rect x="69" y="97" width="22" height="9" rx="3" fill="#1f2937" stroke="#22d3ee" strokeWidth="1.3" />
          <line x1="65" y1="103" x2="65" y2="151" stroke="#22d3ee" strokeWidth="2.4" />
          <line x1="95" y1="103" x2="95" y2="151" stroke="#22d3ee" strokeWidth="2.4" />
          <rect x="62" y="128" width="36" height="6" rx="2" fill="#374151" stroke="#22d3ee" strokeWidth="1.2" />
        </g>
      );
    case 18: // Preppy Academy Knit Vest
      return (
        <g>
          {renderArms('#f8fafc', '#cbd5e1')}
          <path d={torsoPath} fill="#1e3a8a" stroke="#172554" strokeWidth="1.6" />
          <polygon points="71,102 89,102 80,122" fill="#f8fafc" />
          <polygon points="78,104 82,104 82,118 80,121 78,118" fill="#e11d48" />
          <path d="M69 102 L80 123 L91 102" fill="none" stroke="#f8fafc" strokeWidth="2" />
        </g>
      );
    case 19: // Royal Velvet Cloak & Gold Trim
    default:
      return (
        <g>
          {renderArms('#7f1d1d', '#fbbf24')}
          <path d={torsoPath} fill="#7f1d1d" stroke="#450a0a" strokeWidth="1.6" />
          <path d="M62 103 L80 116 L98 103" fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
          <line x1="80" y1="116" x2="80" y2="151" stroke="#fbbf24" strokeWidth="2.4" />
          <circle cx="71" cy="108" r="3" fill="#fbbf24" />
          <circle cx="89" cy="108" r="3" fill="#fbbf24" />
        </g>
      );
  }
}

/**
 * 20 Harmonious Pants/Skirts + Crisp Proportioned Vinyl Footwear (y=147..204).
 */
export function renderPants(
  pants: number,
  skinFill: string,
  skinShade: string,
): React.ReactNode {
  const renderShoes = (shoeColor: string, soleColor = '#f8fafc', outline = '#1e293b') => (
    <g>
      <path d="M57 200 C57 194, 74 194, 75 200 L76 203 H56 Z" fill={shoeColor} stroke={outline} strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="56" y="202" width="20" height="3.2" rx="1.6" fill={soleColor} stroke={outline} strokeWidth="1" />
      <path d="M85 200 C85 194, 102 194, 103 200 L104 203 H84 Z" fill={shoeColor} stroke={outline} strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="84" y="202" width="20" height="3.2" rx="1.6" fill={soleColor} stroke={outline} strokeWidth="1" />
    </g>
  );

  const legL = (fill: string, stroke = 'rgba(15,23,42,0.28)') => (
    <rect x="57.5" y="152" width="18" height="44" rx="6" fill={fill} stroke={stroke} strokeWidth="1.4" />
  );
  const legR = (fill: string, stroke = 'rgba(15,23,42,0.28)') => (
    <rect x="84.5" y="152" width="18" height="44" rx="6" fill={fill} stroke={stroke} strokeWidth="1.4" />
  );
  const waistBand = (fill: string) => (
    <rect x="56" y="146" width="48" height="12" rx="4" fill={fill} />
  );

  switch (pants) {
    case 0: // Classic Blue Denim Jeans
      return (
        <g>
          {legL('#1d4ed8', '#1e3a8a')}
          {legR('#1d4ed8', '#1e3a8a')}
          {waistBand('#1d4ed8')}
          <rect x="57.5" y="191" width="18" height="5" rx="2" fill="#93c5fd" />
          <rect x="84.5" y="191" width="18" height="5" rx="2" fill="#93c5fd" />
          <rect x="56" y="146" width="48" height="4" fill="#78350f" />
          <rect x="76.5" y="145.5" width="7" height="5" rx="1" fill="#fbbf24" />
          {renderShoes('#334155')}
        </g>
      );
    case 1: // Tailored Black Slacks
      return (
        <g>
          {legL('#1e293b', '#0f172a')}
          {legR('#1e293b', '#0f172a')}
          {waistBand('#1e293b')}
          <line x1="66.5" y1="158" x2="66.5" y2="192" stroke="#475569" strokeWidth="1.4" />
          <line x1="93.5" y1="158" x2="93.5" y2="192" stroke="#475569" strokeWidth="1.4" />
          {renderShoes('#0f172a', '#64748b')}
        </g>
      );
    case 2: // Warm Tan Chino Shorts
      return (
        <g>
          <rect x="60" y="170" width="13" height="27" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.3" />
          <rect x="87" y="170" width="13" height="27" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.3" />
          <rect x="56" y="148" width="20" height="27" rx="5.5" fill="#d97706" stroke="#92400e" strokeWidth="1.4" />
          <rect x="84" y="148" width="20" height="27" rx="5.5" fill="#d97706" stroke="#92400e" strokeWidth="1.4" />
          {waistBand('#d97706')}
          {renderShoes('#0284c7')}
        </g>
      );
    case 3: // Slate Mint Joggers
      return (
        <g>
          {legL('#334155', '#1e293b')}
          {legR('#334155', '#1e293b')}
          {waistBand('#334155')}
          <line x1="60" y1="154" x2="60" y2="192" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="100" y1="154" x2="100" y2="192" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
          {renderShoes('#0d9488')}
        </g>
      );
    case 4: // Blue Denim Overalls
      return (
        <g>
          {legL('#2563eb', '#1e40af')}
          {legR('#2563eb', '#1e40af')}
          {waistBand('#2563eb')}
          {renderShoes('#e11d48')}
        </g>
      );
    case 5: // Olive Cargo + Boots
      return (
        <g>
          {legL('#4d7c0f', '#365314')}
          {legR('#4d7c0f', '#365314')}
          {waistBand('#4d7c0f')}
          <rect x="54.5" y="167" width="8" height="12" rx="2" fill="#65a30d" stroke="#365314" strokeWidth="1.2" />
          <rect x="97.5" y="167" width="8" height="12" rx="2" fill="#65a30d" stroke="#365314" strokeWidth="1.2" />
          {renderShoes('#78350f', '#d97706')}
        </g>
      );
    case 6: // Burgundy Pleated Skirt + Knee Socks
      return (
        <g>
          <rect x="60" y="172" width="13" height="25" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.2" />
          <rect x="87" y="172" width="13" height="25" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.2" />
          <rect x="60" y="183" width="13" height="14" rx="2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <rect x="87" y="183" width="13" height="14" rx="2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <path d="M56 147 H104 L110 176 H50 Z" fill="#9f1239" stroke="#881337" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="66" y1="149" x2="62" y2="175" stroke="#881337" strokeWidth="1.8" />
          <line x1="80" y1="149" x2="80" y2="175" stroke="#881337" strokeWidth="1.8" />
          <line x1="94" y1="149" x2="98" y2="175" stroke="#881337" strokeWidth="1.8" />
          {renderShoes('#4c0519', '#fda4af')}
        </g>
      );
    case 7: // Cream Wide-Leg Trousers
      return (
        <g>
          <path d="M56 150 H77 L79 196 H54 Z" fill="#f1e8d8" stroke="#a89070" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M83 150 H104 L106 196 H81 Z" fill="#f1e8d8" stroke="#a89070" strokeWidth="1.4" strokeLinejoin="round" />
          {waistBand('#f1e8d8')}
          {renderShoes('#78350f', '#e7dcc8')}
        </g>
      );
    case 8: // White Silk Pants (Pairs with Áo Dài)
      return (
        <g>
          <path d="M57 150 H78 L79 197 H55 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M82 150 H103 L105 197 H81 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" strokeLinejoin="round" />
          {waistBand('#f8fafc')}
          {renderShoes('#eab308', '#fef08a')}
        </g>
      );
    case 9: // Black Satin Pants (Pairs with Áo Bà Ba)
      return (
        <g>
          <path d="M57 150 H78 L79 197 H55 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M82 150 H103 L105 197 H81 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
          {waistBand('#1e293b')}
          {renderShoes('#78350f', '#fde68a')}
        </g>
      );
    case 10: // Navy A-Line Preppy Skirt
      return (
        <g>
          <rect x="60" y="172" width="13" height="25" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.2" />
          <rect x="87" y="172" width="13" height="25" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.2" />
          <path d="M56 147 H104 L109 175 H51 Z" fill="#1e3a8a" stroke="#172554" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M52 170 H108" stroke="#f8fafc" strokeWidth="2.2" />
          {renderShoes('#1e3a8a')}
        </g>
      );
    case 11: // Caramel Dress Trousers
      return (
        <g>
          {legL('#92400e', '#78350f')}
          {legR('#92400e', '#78350f')}
          {waistBand('#92400e')}
          {renderShoes('#451a03', '#b45309')}
        </g>
      );
    case 12: // Light Denim Shorts
      return (
        <g>
          <rect x="60" y="169" width="13" height="28" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.2" />
          <rect x="87" y="169" width="13" height="28" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.2" />
          <rect x="56" y="148" width="20" height="24" rx="5" fill="#60a5fa" stroke="#2563eb" strokeWidth="1.4" />
          <rect x="84" y="148" width="20" height="24" rx="5" fill="#60a5fa" stroke="#2563eb" strokeWidth="1.4" />
          {waistBand('#60a5fa')}
          {renderShoes('#f472b6')}
        </g>
      );
    case 13: // Pastel Lavender Pleated Skirt
      return (
        <g>
          <rect x="60" y="172" width="13" height="25" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.2" />
          <rect x="87" y="172" width="13" height="25" rx="5" fill={skinFill} stroke={skinShade} strokeWidth="1.2" />
          <path d="M56 147 H104 L110 175 H50 Z" fill="#c084fc" stroke="#7e22ce" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="68" y1="149" x2="65" y2="174" stroke="#9333ea" strokeWidth="1.5" />
          <line x1="80" y1="149" x2="80" y2="174" stroke="#9333ea" strokeWidth="1.5" />
          <line x1="92" y1="149" x2="95" y2="174" stroke="#9333ea" strokeWidth="1.5" />
          {renderShoes('#f8fafc', '#e9d5ff', '#9333ea')}
        </g>
      );
    case 14: // Cyber Dark Neon Cyan Joggers
      return (
        <g>
          {legL('#111827', '#030712')}
          {legR('#111827', '#030712')}
          {waistBand('#111827')}
          <line x1="60" y1="154" x2="60" y2="192" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="100" y1="154" x2="100" y2="192" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
          {renderShoes('#1f2937', '#22d3ee')}
        </g>
      );
    case 15: // Cobalt Trackpants
      return (
        <g>
          {legL('#1d4ed8', '#1e3a8a')}
          {legR('#1d4ed8', '#1e3a8a')}
          {waistBand('#1d4ed8')}
          <line x1="60" y1="154" x2="60" y2="192" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="100" y1="154" x2="100" y2="192" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          {renderShoes('#e11d48')}
        </g>
      );
    case 16: // Cool Slate Chinos
      return (
        <g>
          {legL('#475569', '#334155')}
          {legR('#475569', '#334155')}
          {waistBand('#475569')}
          {renderShoes('#78350f', '#cbd5e1')}
        </g>
      );
    case 17: // Cozy Beige Overalls
      return (
        <g>
          {legL('#d97706', '#92400e')}
          {legR('#d97706', '#92400e')}
          {waistBand('#d97706')}
          {renderShoes('#78350f', '#fef3c7')}
        </g>
      );
    case 18: // Stealth Black Cargo
      return (
        <g>
          {legL('#18181b', '#09090b')}
          {legR('#18181b', '#09090b')}
          {waistBand('#18181b')}
          <rect x="54.5" y="167" width="8" height="12" rx="2" fill="#27272a" stroke="#52525b" strokeWidth="1.1" />
          <rect x="97.5" y="167" width="8" height="12" rx="2" fill="#27272a" stroke="#52525b" strokeWidth="1.1" />
          {renderShoes('#09090b', '#3f3f46')}
        </g>
      );
    case 19: // Royal Ivory + Gold Boots
    default:
      return (
        <g>
          {legL('#fef9c3', '#ca8a04')}
          {legR('#fef9c3', '#ca8a04')}
          {waistBand('#fef9c3')}
          <rect x="56" y="146" width="48" height="4" fill="#eab308" />
          {renderShoes('#eab308', '#fef08a', '#854d0e')}
        </g>
      );
  }
}

export function renderOverallsBibOverlay(pants: number): React.ReactNode {
  if (pants !== 4 && pants !== 17) return null;
  const fill = pants === 17 ? '#d97706' : '#2563eb';
  const stroke = pants === 17 ? '#fef3c7' : '#93c5fd';
  const btn = '#fbbf24';
  return (
    <g>
      <rect x="65" y="125" width="30" height="24" rx="4" fill={fill} stroke={stroke} strokeWidth="1.4" />
      <rect x="66" y="103" width="5.5" height="24" fill={fill} />
      <rect x="88.5" y="103" width="5.5" height="24" fill={fill} />
      <circle cx="68.8" cy="128" r="2.2" fill={btn} />
      <circle cx="91.2" cy="128" r="2.2" fill={btn} />
    </g>
  );
}
