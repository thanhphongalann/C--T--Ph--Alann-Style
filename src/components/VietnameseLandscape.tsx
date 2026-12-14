import React from 'react';

interface ViewportLandscapeBackdropProps {
  variant?: 'game' | 'lobby';
}

/**
 * Bright, lush stylized 3D cartoon Vietnamese panorama (Monopoly Go / Ghibli vibe):
 * sunny azure sky, fluffy sculpted clouds, rolling emerald & golden-rice hills,
 * sparkling turquoise lake/river, waterfalls & soaring white birds.
 */
export const ViewportLandscapeBackdrop: React.FC<ViewportLandscapeBackdropProps> = ({
  variant = 'game',
}) => {
  return (
    <div
      className={`vn-sky-backdrop ${variant === 'lobby' ? 'is-lobby' : ''}`}
      aria-hidden="true"
    >
      {/* Bright warm sunlight halo */}
      <div className="vn-sun-glow" />

      {/* Fluffy 3D-shaded marshmallow cartoon clouds */}
      <div className="vn-cloud-layer">
        <svg className="vn-cloud cloud-1" viewBox="0 0 360 120" fill="none">
          <defs>
            <linearGradient id="cToon1" x1="180" y1="12" x2="180" y2="108" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="72%" stopColor="#f0f9ff" />
              <stop offset="100%" stopColor="#bfe6fa" />
            </linearGradient>
          </defs>
          <path
            d="M42 96C20 96 10 82 16 66C21 53 36 48 52 50C62 24 92 10 124 18C148 2 190 4 214 24C238 14 272 22 288 44C312 42 336 52 342 70C348 86 334 96 314 96H42Z"
            fill="url(#cToon1)"
          />
          <ellipse cx="148" cy="40" rx="54" ry="18" fill="#ffffff" fillOpacity="0.65" />
        </svg>

        <svg className="vn-cloud cloud-2" viewBox="0 0 320 105" fill="none">
          <defs>
            <linearGradient id="cToon2" x1="160" y1="10" x2="160" y2="94" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="75%" stopColor="#ecfeff" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <path
            d="M34 86C16 86 8 74 14 60C20 48 34 44 48 46C60 22 92 12 122 22C146 8 184 12 204 30C228 24 258 34 270 52C290 52 308 62 310 74C312 84 300 86 284 86H34Z"
            fill="url(#cToon2)"
          />
          <ellipse cx="152" cy="36" rx="44" ry="14" fill="#ffffff" fillOpacity="0.62" />
        </svg>

        <svg className="vn-cloud cloud-3" viewBox="0 0 280 90" fill="none">
          <path
            d="M28 74C14 74 8 64 14 52C20 42 34 38 46 40C58 20 88 12 114 22C136 10 170 14 188 30C210 24 236 34 246 50C264 50 274 58 274 66C274 72 264 74 250 74H28Z"
            fill="#ffffff"
            fillOpacity="0.82"
          />
        </svg>
      </div>

      {/* Stylized 3D Cartoon Horizon: Sunlit Peaks, Rolling Emerald & Golden Rice Hills, Crystal Lake */}
      <svg
        className="vn-horizon-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <defs>
          <linearGradient id="farToonMtn" x1="800" y1="220" x2="800" y2="610" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7cc7d9" />
            <stop offset="60%" stopColor="#5eb4b8" />
            <stop offset="100%" stopColor="#9ce3dc" />
          </linearGradient>

          <linearGradient id="midToonMtn" x1="800" y1="300" x2="800" y2="700" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#65c96f" />
            <stop offset="52%" stopColor="#3fa85b" />
            <stop offset="100%" stopColor="#2a8252" />
          </linearGradient>

          <linearGradient id="toonWater" x1="800" y1="590" x2="800" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#64e3f2" />
            <stop offset="45%" stopColor="#28b8d6" />
            <stop offset="100%" stopColor="#1484ab" />
          </linearGradient>

          <linearGradient id="riceSwellL" x1="0" y1="540" x2="540" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9ce053" />
            <stop offset="45%" stopColor="#f2cf4e" />
            <stop offset="85%" stopColor="#e5b32e" />
            <stop offset="100%" stopColor="#c9911c" />
          </linearGradient>

          <linearGradient id="riceSwellR" x1="1600" y1="530" x2="1060" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94dc52" />
            <stop offset="48%" stopColor="#f0ca48" />
            <stop offset="86%" stopColor="#e0ac28" />
            <stop offset="100%" stopColor="#c48a18" />
          </linearGradient>

          <linearGradient id="softMist" x1="800" y1="450" x2="800" y2="620" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="55%" stopColor="#e6fbff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 1: Soft Pastel Blue-Teal Cartoon Mountain Peaks */}
        <path
          d="M-40 590 C60 410 130 350 210 410 C285 466 340 280 430 278 C520 276 580 430 670 360 C760 290 840 430 935 280 C1025 190 1110 380 1210 325 C1310 270 1420 440 1530 330 C1585 280 1620 330 1640 380 L1640 650 L-40 650 Z"
          fill="url(#farToonMtn)"
        />

        {/* Soft dreamy cloud mist band */}
        <rect x="0" y="445" width="1600" height="175" fill="url(#softMist)" />

        {/* Layer 2: Sunlit Rounded Green Cartoon Mountains + Waterfalls */}
        <path
          d="M-40 660 C70 430 165 395 265 495 C355 585 425 385 520 400 C615 415 690 570 795 490 C900 410 985 560 1105 385 C1210 310 1305 520 1425 430 C1515 365 1585 430 1640 490 L1640 700 L-40 700 Z"
          fill="url(#midToonMtn)"
        />
        {/* Bright sunlit slope highlights */}
        <path
          d="M120 435 C175 430 225 470 275 555 L140 580 Z M475 405 C530 412 580 465 625 565 L485 580 Z M1125 385 C1190 360 1245 430 1295 555 L1145 570 Z"
          fill="#a9eb7a"
          fillOpacity="0.45"
        />

        {/* Sparkling Cartoon Waterfalls */}
        <path d="M518 456 Q524 510 516 565 Q522 595 518 616" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" strokeOpacity="0.88" />
        <path d="M518 456 Q522 510 516 565" stroke="#a5f3fc" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="518" cy="618" rx="30" ry="10" fill="#ffffff" fillOpacity="0.72" />

        <path d="M1162 424 Q1168 484 1158 548 Q1164 584 1162 608" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeOpacity="0.88" />
        <ellipse cx="1162" cy="610" rx="34" ry="11" fill="#ffffff" fillOpacity="0.74" />

        {/* Layer 3: Crystal-Clear Sparkling Turquoise Ocean / River Horizon */}
        <path
          d="M-40 618 C280 594 520 634 810 612 C1110 590 1360 636 1640 604 L1640 900 L-40 900 Z"
          fill="url(#toonWater)"
        />
        {/* Glossy Cartoon Water Sparkles */}
        <g stroke="#ffffff" strokeOpacity="0.58" strokeWidth="3.5" strokeLinecap="round">
          <path d="M240 676 Q310 668 380 678" />
          <path d="M580 660 Q680 652 770 662" />
          <path d="M920 682 Q1030 674 1120 684" />
          <path d="M1260 664 Q1360 656 1440 666" />
          <path d="M440 744 Q540 736 630 746" />
          <path d="M980 756 Q1100 748 1190 758" />
        </g>

        {/* Layer 4: Smooth Organic Rolling Golden Rice Hills on Left & Right */}
        <path
          d="M-40 572 C105 538 220 590 332 666 C410 720 472 796 520 900 L-40 900 Z"
          fill="url(#riceSwellL)"
        />
        <path
          d="M1640 562 C1495 534 1380 588 1268 666 C1190 720 1128 796 1080 900 L1640 900 Z"
          fill="url(#riceSwellR)"
        />
        {/* Soft Sunlit Golden Terrace Ribbons */}
        <g stroke="#fff8c9" strokeOpacity="0.55" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M-10 636 C105 612 215 648 312 712" />
          <path d="M-10 704 C122 684 248 724 365 798" />
          <path d="M-10 778 C140 764 285 804 435 884" />
          <path d="M1610 630 C1495 608 1385 644 1288 708" />
          <path d="M1610 700 C1478 680 1352 720 1235 794" />
          <path d="M1610 776 C1460 760 1315 800 1165 882" />
        </g>

        {/* Cute Puffy Cartoon Trees Dot the Hillside */}
        <g>
          <circle cx="96" cy="574" r="24" fill="#3da34d" />
          <circle cx="88" cy="566" r="16" fill="#77d65c" />
          <circle cx="144" cy="596" r="20" fill="#2f8f44" />
          <circle cx="138" cy="589" r="13" fill="#68cc54" />
          <circle cx="1504" cy="568" r="24" fill="#3da34d" />
          <circle cx="1496" cy="560" r="16" fill="#77d65c" />
          <circle cx="1456" cy="590" r="19" fill="#2f8f44" />
          <circle cx="1450" cy="584" r="12" fill="#68cc54" />
        </g>

        {/* White Egrets soaring over the sunlit valley */}
        <g stroke="#ffffff" strokeOpacity="0.92" strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M240 460 Q250 448 260 460 Q270 448 280 460" />
          <path d="M292 486 Q300 476 308 486 Q316 476 324 486" />
          <path d="M1290 446 Q1300 434 1310 446 Q1320 434 1330 446" />
        </g>
      </svg>
    </div>
  );
};

interface KarstFeature {
  id: string;
  x: number;
  y: number;
  kind: 'peak-waterfall' | 'peak-twin' | 'tree-cluster' | 'rice-cottage' | 'bamboo';
  scale: number;
}

/**
 * 14 sculpted 3D cartoon nature props anchored around the lush grassy island & river
 * surrounding the 912x912 board [544..1456, 544..1456]. Zero overlap with tiles!
 */
const SURROUNDING_3D_FEATURES: KarstFeature[] = [
  // North scenic karst mountains & cascading waterfalls
  { id: 'nw-twin', x: 350, y: 365, kind: 'peak-twin', scale: 1.15 },
  { id: 'n-fall', x: 780, y: 315, kind: 'peak-waterfall', scale: 1.1 },
  { id: 'n-trees', x: 1215, y: 345, kind: 'tree-cluster', scale: 1.05 },
  { id: 'ne-twin', x: 1645, y: 375, kind: 'peak-twin', scale: 1.12 },

  // East golden rice cottage, waterfall & puffy trees
  { id: 'e-fall', x: 1705, y: 785, kind: 'peak-waterfall', scale: 1.04 },
  { id: 'e-cottage', x: 1625, y: 1170, kind: 'rice-cottage', scale: 1.06 },
  { id: 'se-trees', x: 1625, y: 1560, kind: 'tree-cluster', scale: 1.05 },

  // South lotus riverbanks & bamboo
  { id: 's-bamboo', x: 1295, y: 1680, kind: 'bamboo', scale: 0.96 },
  { id: 's-trees', x: 845, y: 1710, kind: 'tree-cluster', scale: 0.95 },
  { id: 'sw-cottage', x: 385, y: 1605, kind: 'rice-cottage', scale: 1.04 },

  // West terraced hills & lush groves
  { id: 'w-bamboo', x: 375, y: 1215, kind: 'bamboo', scale: 0.98 },
  { id: 'w-trees', x: 335, y: 805, kind: 'tree-cluster', scale: 1.08 },
  { id: 'nw-bamboo', x: 560, y: 405, kind: 'bamboo', scale: 0.85 },
  { id: 'ne-bamboo', x: 1455, y: 410, kind: 'bamboo', scale: 0.85 },
];

const FeatureArt: React.FC<{ kind: KarstFeature['kind'] }> = ({ kind }) => {
  switch (kind) {
    case 'peak-waterfall':
      return (
        <svg viewBox="0 0 180 150" className="terrain-prop-svg" fill="none">
          <defs>
            <linearGradient id="cPeakL" x1="30" y1="18" x2="90" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#a7e673" />
              <stop offset="55%" stopColor="#5ec258" />
              <stop offset="100%" stopColor="#328f4d" />
            </linearGradient>
            <linearGradient id="cPeakR" x1="95" y1="18" x2="155" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#52b85f" />
              <stop offset="100%" stopColor="#267347" />
            </linearGradient>
          </defs>
          {/* Rounded stylized 3D cartoon limestone peak */}
          <path d="M16 138 C36 74 62 22 86 22 C110 22 142 74 164 138 Z" fill="url(#cPeakR)" />
          <path d="M16 138 C36 74 62 22 86 22 L82 138 Z" fill="url(#cPeakL)" />
          {/* Warm limestone rock shelves */}
          <path d="M52 108 Q72 96 92 108 L86 138 L46 138 Z" fill="#efe2c8" />
          <path d="M104 114 Q124 102 144 116 L140 138 L98 138 Z" fill="#d9c6a3" />
          {/* Sparkling sky-cyan waterfall ribbon */}
          <path d="M84 48 C90 72 86 94 94 116 C97 126 94 134 96 138" stroke="#74ebfa" strokeWidth="12" strokeLinecap="round" />
          <path d="M84 48 C89 72 86 96 92 122" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          {/* Fluffy foam splash */}
          <ellipse cx="96" cy="138" rx="36" ry="11" fill="#ffffff" fillOpacity="0.9" />
          <ellipse cx="96" cy="139" rx="22" ry="6" fill="#baf4fc" />
        </svg>
      );

    case 'peak-twin':
      return (
        <svg viewBox="0 0 180 140" className="terrain-prop-svg" fill="none">
          {/* Twin smooth Ghibli/Monopoly-Go emerald karst domes */}
          <path d="M12 130 C28 66 50 24 72 24 C94 24 110 66 126 130 Z" fill="#3da356" />
          <path d="M12 130 C28 66 50 24 72 24 L68 130 Z" fill="#82d962" />
          <path d="M74 130 C92 74 112 42 132 42 C152 42 164 78 174 130 Z" fill="#2f8b4d" />
          <path d="M74 130 C92 74 112 42 132 42 L128 130 Z" fill="#6ac95a" />
          {/* Cute puffy trees at base */}
          <circle cx="42" cy="118" r="16" fill="#2d8a45" />
          <circle cx="38" cy="113" r="11" fill="#7be05c" />
          <circle cx="140" cy="118" r="15" fill="#277d40" />
          <circle cx="136" cy="113" r="10" fill="#6bd154" />
        </svg>
      );

    case 'tree-cluster':
      return (
        <svg viewBox="0 0 150 125" className="terrain-prop-svg" fill="none">
          {/* Soft rounded 3D clay-cartoon tree grove */}
          <ellipse cx="75" cy="112" rx="54" ry="13" fill="#4aa844" />
          <rect x="44" y="72" width="10" height="36" rx="4" fill="#8f582f" />
          <rect x="70" y="58" width="12" height="50" rx="5" fill="#7d4a26" />
          <rect x="98" y="76" width="10" height="32" rx="4" fill="#8f582f" />
          {/* Left tree puff */}
          <circle cx="49" cy="64" r="24" fill="#3da84a" />
          <circle cx="43" cy="56" r="16" fill="#8de364" />
          {/* Center tall tree puff */}
          <circle cx="76" cy="48" r="30" fill="#2f9444" />
          <circle cx="68" cy="39" r="21" fill="#7ee058" />
          <circle cx="62" cy="32" r="10" fill="#c7fa98" fillOpacity="0.65" />
          {/* Right tree puff */}
          <circle cx="103" cy="68" r="22" fill="#3ea84b" />
          <circle cx="98" cy="60" r="14" fill="#8ce062" />
        </svg>
      );

    case 'rice-cottage':
      return (
        <svg viewBox="0 0 165 135" className="terrain-prop-svg" fill="none">
          {/* Lush cartoon golden-green hillock */}
          <path d="M12 126 C32 82 58 68 86 68 C114 68 138 84 156 126 Z" fill="#6cc24a" />
          <path d="M12 126 C32 82 58 68 86 68 L82 126 Z" fill="#a2df5e" />
          {/* Cute stylized red-roofed Vietnamese village pavilion */}
          <rect x="64" y="54" width="38" height="22" rx="4" fill="#fff7e6" stroke="#b8986b" strokeWidth="1.8" />
          <rect x="77" y="61" width="12" height="15" rx="2" fill="#8f4f24" />
          <rect x="69" y="60" width="6" height="6" rx="1" fill="#fde047" />
          <rect x="91" y="60" width="6" height="6" rx="1" fill="#fde047" />
          <path d="M52 57 Q83 34 114 57 L106 49 Q83 30 60 49 Z" fill="#e6533c" stroke="#991b1b" strokeWidth="1.6" />
          <path d="M62 43 Q83 24 104 43 Z" fill="#f06848" />
          {/* Puffy flanking trees + golden haystack */}
          <circle cx="44" cy="96" r="16" fill="#379c48" />
          <circle cx="40" cy="90" r="10" fill="#82de5c" />
          <path d="M112 108 Q126 84 140 108 Z" fill="#f5ca45" stroke="#c48f18" strokeWidth="1.6" />
        </svg>
      );

    case 'bamboo':
    default:
      return (
        <svg viewBox="0 0 130 118" className="terrain-prop-svg" fill="none">
          <ellipse cx="65" cy="105" rx="44" ry="12" fill="#52b349" />
          <path d="M44 103 Q38 66 46 28" stroke="#75c748" strokeWidth="5" strokeLinecap="round" />
          <path d="M59 105 Q57 58 65 16" stroke="#5bb33c" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M75 104 Q81 64 73 24" stroke="#85d654" strokeWidth="5" strokeLinecap="round" />
          <path d="M89 103 Q96 70 92 40" stroke="#4fa638" strokeWidth="4.2" strokeLinecap="round" />
          <g fill="#92e35e">
            <ellipse cx="38" cy="40" rx="15" ry="5.5" transform="rotate(-24 38 40)" />
            <ellipse cx="56" cy="26" rx="16" ry="5.5" transform="rotate(-12 56 26)" />
            <ellipse cx="77" cy="34" rx="16" ry="5.5" transform="rotate(18 77 34)" />
            <ellipse cx="95" cy="48" rx="14" ry="5" transform="rotate(24 95 48)" />
          </g>
          <g fill="#5cb844">
            <ellipse cx="48" cy="54" rx="14" ry="5" transform="rotate(14 48 54)" />
            <ellipse cx="69" cy="44" rx="15" ry="5.5" transform="rotate(-16 69 44)" />
            <ellipse cx="83" cy="59" rx="14" ry="5" transform="rotate(20 83 59)" />
          </g>
        </svg>
      );
  }
};

/**
 * Seamless 3D Cartoon Island & Valley World attached directly beneath the 3D board!
 * ZERO rectangular board-framing boxes & ZERO harsh polygon outlines —
 * smooth sunlit emerald grass, organic sweeping golden rice swells, crystal-clear
 * turquoise lagoon & river with white foam ripples, wooden bridges, boats & 3D peaks!
 */
export const BoardTerrainSkirt3D: React.FC = () => {
  return (
    <div className="terrain3d-world" aria-hidden="true">
      <svg
        className="terrain3d-ground-svg"
        viewBox="0 0 2000 2000"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Crystal turquoise ocean / lake feathering seamlessly into horizon */}
          <radialGradient id="cartoonOcean" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6be8f5" stopOpacity="0.96" />
            <stop offset="56%" stopColor="#2ec4df" stopOpacity="0.9" />
            <stop offset="80%" stopColor="#1ca8cf" stopOpacity="0.52" />
            <stop offset="93%" stopColor="#28b8d6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#28b8d6" stopOpacity="0" />
          </radialGradient>

          <clipPath id="islandShoreClip">
            <path
              d="M 380 280
                 C 620 190, 1280 180, 1570 285
                 C 1820 380, 1860 720, 1815 1040
                 C 1780 1320, 1815 1600, 1550 1735
                 C 1260 1885, 710 1865, 425 1720
                 C 190 1600, 155 1290, 185 980
                 C 210 700, 170 365, 380 280 Z"
            />
          </clipPath>

          {/* Soft sunny warm sand beach halo */}
          <radialGradient id="sandyShoal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff2c2" />
            <stop offset="82%" stopColor="#f5db96" />
            <stop offset="100%" stopColor="#e5c173" />
          </radialGradient>

          {/* Plush sunlit cartoon green meadow */}
          <radialGradient id="lushGrass" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#a7e665" />
            <stop offset="58%" stopColor="#77c94c" />
            <stop offset="100%" stopColor="#4fa63f" />
          </radialGradient>

          {/* Golden ripening rice swell gradient */}
          <linearGradient id="goldenPaddy" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe56b" />
            <stop offset="55%" stopColor="#f5c63d" />
            <stop offset="100%" stopColor="#dca322" />
          </linearGradient>

          {/* Sparkling winding jade-turquoise river */}
          <linearGradient id="cartoonRiver" x1="150" y1="200" x2="1850" y2="1800" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7ff0fa" />
            <stop offset="50%" stopColor="#35c9e0" />
            <stop offset="100%" stopColor="#1c9ec4" />
          </linearGradient>
        </defs>

        {/* Soft circular lagoon halo — no square diamond edges */}
        <circle cx="1000" cy="1000" r="990" fill="url(#cartoonOcean)" />

        {/* Soft animated water shimmer rings around the island */}
        <ellipse cx="1000" cy="1000" rx="875" ry="845" stroke="#b8f8ff" strokeOpacity="0.32" strokeWidth="14" strokeDasharray="70 50" />

        {/* === ORGANIC SCULPTED EMERALD MAINLAND ISLAND (NO SQUARE FRAME!) === */}
        {/* Soft white-sand beach shoreline */}
        <path
          d="M 380 280
             C 620 190, 1280 180, 1570 285
             C 1820 380, 1860 720, 1815 1040
             C 1780 1320, 1815 1600, 1550 1735
             C 1260 1885, 710 1865, 425 1720
             C 190 1600, 155 1290, 185 980
             C 210 700, 170 365, 380 280 Z"
          fill="url(#sandyShoal)"
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="16"
        />

        {/* Plush Lush Emerald-Lime Cartoon Grass Island */}
        <path
          d="M 415 322
             C 645 240, 1265 230, 1535 330
             C 1755 412, 1795 735, 1755 1030
             C 1720 1290, 1748 1550, 1510 1675
             C 1245 1810, 735 1795, 465 1665
             C 250 1560, 218 1275, 245 985
             C 268 725, 228 400, 415 322 Z"
          fill="url(#lushGrass)"
        />

        {/* === SMOOTH ORGANIC GOLDEN RICE FIELDS (ĐỒNG LÚA CHÍN VÀNG UỐN LƯỢN — KHÔNG GÓC CẠNH!) === */}
        {/* West Golden Rice Swell */}
        <path
          d="M 278 600 C 380 540, 480 570, 505 680 C 525 810, 495 1090, 470 1260 C 440 1390, 320 1420, 272 1300 C 235 1140, 232 760, 278 600 Z"
          fill="url(#goldenPaddy)"
        />
        <g stroke="#fff8c4" strokeOpacity="0.68" strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M 310 675 Q 395 650 475 685" />
          <path d="M 295 790 Q 390 765 480 800" />
          <path d="M 285 925 Q 385 900 480 935" />
          <path d="M 290 1070 Q 385 1045 470 1080" />
          <path d="M 310 1210 Q 388 1190 452 1222" />
        </g>

        {/* East Golden Rice Swell */}
        <path
          d="M 1518 650 C 1595 570, 1705 610, 1732 750 C 1762 940, 1755 1230, 1690 1390 C 1625 1495, 1515 1450, 1498 1320 C 1485 1130, 1482 785, 1518 650 Z"
          fill="url(#goldenPaddy)"
        />
        <g stroke="#fff8c4" strokeOpacity="0.68" strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M 1528 755 Q 1620 730 1708 765" />
          <path d="M 1522 895 Q 1625 870 1720 908" />
          <path d="M 1518 1045 Q 1625 1020 1716 1058" />
          <path d="M 1520 1200 Q 1615 1178 1692 1212" />
          <path d="M 1532 1340 Q 1605 1325 1665 1352" />
        </g>

        {/* North & South Organic Golden Rice Ribbons */}
        <path
          d="M 595 375 C 790 325, 1185 320, 1385 385 C 1455 415, 1425 490, 1320 495 C 1105 505, 845 505, 635 495 C 535 490, 520 405, 595 375 Z"
          fill="url(#goldenPaddy)"
        />
        <path
          d="M 620 1515 C 830 1500, 1165 1500, 1365 1518 C 1445 1528, 1435 1625, 1325 1650 C 1110 1695, 865 1695, 650 1648 C 545 1622, 540 1526, 620 1515 Z"
          fill="url(#goldenPaddy)"
        />

        {/* === CRYSTAL WINDING CARTOON RIVER & SPARKLING LOTUS LAKES === */}
        <g clipPath="url(#islandShoreClip)">
        <path
          d="M 140 240
             C 295 320, 355 430, 305 620
             C 245 840, 225 1120, 290 1355
             C 360 1590, 560 1685, 840 1695
             C 1120 1705, 1425 1660, 1620 1515
             C 1785 1390, 1815 1150, 1875 940"
          stroke="#f8e2a8"
          strokeWidth="128"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 140 240
             C 295 320, 355 430, 305 620
             C 245 840, 225 1120, 290 1355
             C 360 1590, 560 1685, 840 1695
             C 1120 1705, 1425 1660, 1620 1515
             C 1785 1390, 1815 1150, 1875 940"
          stroke="url(#cartoonRiver)"
          strokeWidth="98"
          strokeLinecap="round"
          fill="none"
        />

        {/* Mountain Waterfall Stream Tributary flowing into Lotus Lake */}
        <path
          d="M 780 315 C 940 355, 1140 365, 1345 345 C 1535 325, 1680 440, 1715 660 C 1745 845, 1795 960, 1865 945"
          stroke="#f8e2a8"
          strokeWidth="76"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 780 315 C 940 355, 1140 365, 1345 345 C 1535 325, 1680 440, 1715 660 C 1745 845, 1795 960, 1865 945"
          stroke="url(#cartoonRiver)"
          strokeWidth="54"
          strokeLinecap="round"
          fill="none"
        />

        {/* Sparkling Lotus Pond Cove on East & South-West */}
        <ellipse cx="1715" cy="805" rx="76" ry="52" fill="#32c7de" stroke="#f7e2ab" strokeWidth="10" />
        <g>
          <circle cx="1692" cy="795" r="15" fill="#4cc75c" />
          <circle cx="1724" cy="816" r="17" fill="#5fd669" />
          <circle cx="1694" cy="793" r="6" fill="#ff7eb6" />
          <circle cx="1726" cy="814" r="6.5" fill="#ff99c8" />
        </g>

        {/* Animated Sparkling Water Current Ripples */}
        <g className="river-flow-lines" stroke="#ffffff" strokeOpacity="0.72" strokeWidth="5" strokeLinecap="round" strokeDasharray="36 48">
          <path d="M 165 255 C 305 330, 355 440, 305 620 C 245 840, 225 1120, 290 1355 C 360 1590, 560 1685, 840 1695 C 1120 1705, 1425 1660, 1620 1515" />
          <path d="M 800 325 C 950 358, 1145 365, 1345 345 C 1535 325, 1680 440, 1715 660" />
        </g>
        </g>

        {/* Cute Wooden Bridges Spanning the Streams */}
        <g transform="translate(262 990) rotate(-6)">
          <rect x="-68" y="-20" width="136" height="40" rx="10" fill="#c98644" stroke="#7d491c" strokeWidth="4" />
          <line x1="-42" y1="-18" x2="-42" y2="18" stroke="#8f5422" strokeWidth="3" />
          <line x1="0" y1="-18" x2="0" y2="18" stroke="#8f5422" strokeWidth="3" />
          <line x1="42" y1="-18" x2="42" y2="18" stroke="#8f5422" strokeWidth="3" />
          <rect x="-68" y="-22" width="136" height="6" rx="3" fill="#e6a965" />
          <rect x="-68" y="16" width="136" height="6" rx="3" fill="#e6a965" />
        </g>
        <g transform="translate(1030 1690) rotate(88)">
          <rect x="-64" y="-20" width="128" height="40" rx="10" fill="#c98644" stroke="#7d491c" strokeWidth="4" />
          <line x1="-36" y1="-18" x2="-36" y2="18" stroke="#8f5422" strokeWidth="3" />
          <line x1="0" y1="-18" x2="0" y2="18" stroke="#8f5422" strokeWidth="3" />
          <line x1="36" y1="-18" x2="36" y2="18" stroke="#8f5422" strokeWidth="3" />
        </g>

        {/* Cute Cartoon Wooden Sampan Boats Gliding on River */}
        <g className="sampan-boat boat-1" transform="translate(690 1678) rotate(10)">
          <path d="M-32 0 Q0 -14 32 0 Q0 14 -32 0 Z" fill="#c77d38" stroke="#6e3c14" strokeWidth="2.5" />
          <path d="M-13 -4 Q0 -10 13 -4 L11 4 Q0 8 -11 4 Z" fill="#fff5d6" />
          <circle cx="-17" cy="0" r="4.5" fill="#fde047" />
        </g>
        <g className="sampan-boat boat-2" transform="translate(275 735) rotate(98)">
          <path d="M-30 0 Q0 -13 30 0 Q0 13 -30 0 Z" fill="#b86f2c" stroke="#633410" strokeWidth="2.5" />
          <path d="M-12 -4 Q0 -9 12 -4 L10 4 Q0 7 -10 4 Z" fill="#fff5d6" />
        </g>

        {/* Soft Grassy Mound Halo Beneath Board (NO harsh square box/frame!) */}
        <ellipse cx="1000" cy="1000" rx="600" ry="600" fill="#89d657" fillOpacity="0.45" />
      </svg>

      {/* Standing 3D Cartoon Karst Mountains, Waterfalls, Village Cottages & Puffy Tree Groves */}
      {SURROUNDING_3D_FEATURES.map((feat) => (
        <div
          key={feat.id}
          className={`terrain3d-feature feat-${feat.kind}`}
          style={
            {
              left: `${feat.x}px`,
              top: `${feat.y}px`,
              '--feat-scale': feat.scale,
            } as React.CSSProperties
          }
        >
          <div className="terrain3d-feature-shadow" />
          <div className="terrain3d-feature-standee">
            <FeatureArt kind={feat.kind} />
          </div>
        </div>
      ))}
    </div>
  );
};
