import React from 'react';

interface ViewportLandscapeBackdropProps {
  variant?: 'game' | 'lobby';
}

/**
 * Full-bleed sunlit Vietnamese mountain-and-river panorama that eliminates any empty void
 * around the 3D board and Lobby on both PC and Mobile viewports.
 */
export const ViewportLandscapeBackdrop: React.FC<ViewportLandscapeBackdropProps> = ({
  variant = 'game',
}) => {
  return (
    <div
      className={`vn-sky-backdrop ${variant === 'lobby' ? 'is-lobby' : ''}`}
      aria-hidden="true"
    >
      {/* Warm morning sun glow + atmospheric golden haze */}
      <div className="vn-sun-glow" />

      {/* Drifting soft watercolor cloud banks */}
      <div className="vn-cloud-layer">
        <svg className="vn-cloud cloud-1" viewBox="0 0 360 110" fill="none">
          <path
            d="M28 84C14 84 6 74 10 62C14 52 28 48 40 50C49 30 74 18 102 22C122 8 156 8 178 24C198 16 226 20 242 36C262 32 284 40 294 56C312 56 330 64 334 76C338 86 326 92 312 92H44C36 92 32 88 28 84Z"
            fill="url(#cloudGrad1)"
          />
          <defs>
            <linearGradient id="cloudGrad1" x1="170" y1="12" x2="170" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fffdf6" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#e8dfc8" stopOpacity="0.18" />
            </linearGradient>
          </defs>
        </svg>

        <svg className="vn-cloud cloud-2" viewBox="0 0 320 96" fill="none">
          <path
            d="M20 74C10 74 4 64 10 54C16 44 30 42 42 44C54 24 84 16 112 24C132 10 166 12 186 28C210 22 238 30 250 48C272 48 294 56 298 68C300 76 288 80 274 80H36C28 80 24 78 20 74Z"
            fill="url(#cloudGrad2)"
          />
          <defs>
            <linearGradient id="cloudGrad2" x1="150" y1="14" x2="150" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#d9e7dc" stopOpacity="0.14" />
            </linearGradient>
          </defs>
        </svg>

        <svg className="vn-cloud cloud-3" viewBox="0 0 280 84" fill="none">
          <path
            d="M18 66C8 66 4 58 10 48C16 40 28 38 40 40C52 22 80 14 106 24C126 14 156 16 174 30C196 26 222 34 234 48C252 48 266 54 268 62C270 68 260 72 246 72H32C24 72 22 68 18 66Z"
            fill="url(#cloudGrad3)"
          />
          <defs>
            <linearGradient id="cloudGrad3" x1="140" y1="14" x2="140" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fffcf2" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#dbe9e0" stopOpacity="0.12" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Layered Distant Karst Mountains, Misty Valleys, Waterfalls & Horizon River */}
      <svg
        className="vn-horizon-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <defs>
          <linearGradient id="farMtnGrad" x1="800" y1="210" x2="800" y2="620" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#85aba2" stopOpacity="0.75" />
            <stop offset="55%" stopColor="#658f87" stopOpacity="0.84" />
            <stop offset="100%" stopColor="#b8d5c9" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id="midMtnGrad" x1="800" y1="300" x2="800" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4f8272" />
            <stop offset="58%" stopColor="#356558" />
            <stop offset="100%" stopColor="#264e45" />
          </linearGradient>

          <linearGradient id="sunlitPeakGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9cc39c" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#3c6f5d" stopOpacity="0.05" />
          </linearGradient>

          <linearGradient id="nearHillGrad" x1="800" y1="460" x2="800" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3e7257" />
            <stop offset="50%" stopColor="#2b5944" />
            <stop offset="100%" stopColor="#1d4234" />
          </linearGradient>

          <linearGradient id="horizonRiverGrad" x1="800" y1="620" x2="800" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#67b7ae" />
            <stop offset="45%" stopColor="#378b89" />
            <stop offset="100%" stopColor="#1e5e62" />
          </linearGradient>

          <linearGradient id="mistBandGrad" x1="800" y1="450" x2="800" y2="640" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8f2e2" stopOpacity="0" />
            <stop offset="50%" stopColor="#f6efdc" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#d9ebd9" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="waterfallRibbon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="70%" stopColor="#c7f2ef" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.25" />
          </linearGradient>

          <linearGradient id="goldenRiceHillL" x1="0" y1="560" x2="540" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7eb553" />
            <stop offset="42%" stopColor="#d9b942" />
            <stop offset="78%" stopColor="#e5b83b" />
            <stop offset="100%" stopColor="#b88424" />
          </linearGradient>

          <linearGradient id="goldenRiceHillR" x1="1620" y1="550" x2="1060" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#72aa4e" />
            <stop offset="44%" stopColor="#d6b43e" />
            <stop offset="80%" stopColor="#e2b034" />
            <stop offset="100%" stopColor="#b37e20" />
          </linearGradient>
        </defs>

        {/* Layer 1: Distant Misty Karst Ranges (Tây Bắc & Hạ Long silhouette) */}
        <path
          d="M-40 590 L70 390 C100 340 135 330 165 368 L225 430 L315 280 C345 232 390 232 425 278 L520 402 L605 322 C638 292 676 296 708 334 L795 426 L900 250 C938 195 985 202 1020 258 L1115 394 L1215 292 C1248 258 1286 266 1318 308 L1412 420 L1505 316 C1535 282 1575 286 1640 356 L1640 650 L-40 650 Z"
          fill="url(#farMtnGrad)"
        />

        {/* Soft Golden Morning Mist Ribbon between far & mid mountains */}
        <rect x="0" y="420" width="1600" height="210" fill="url(#mistBandGrad)" />

        {/* Layer 2: Midground Sculpted Limestone Peaks & Forested Slopes */}
        <path
          d="M-40 680 L45 456 C82 382 142 372 192 438 L272 544 L365 408 C402 356 456 364 494 422 L595 568 L712 458 C752 422 802 426 842 470 L942 574 L1068 386 C1112 324 1172 332 1212 398 L1315 548 L1428 418 C1472 368 1532 378 1640 488 L1640 730 L-40 730 Z"
          fill="url(#midMtnGrad)"
        />

        {/* Sunlit facets on mid peaks */}
        <path
          d="M112 396 L192 438 L250 532 L145 546 Z M410 374 L494 422 L560 546 L444 556 Z M1124 344 L1212 398 L1288 538 L1164 548 Z"
          fill="url(#sunlitPeakGrad)"
        />

        {/* Two subtle mountain waterfalls cascading into mist */}
        <path d="M432 452 Q436 502 428 552 Q435 588 432 612" stroke="url(#waterfallRibbon)" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="432" cy="614" rx="22" ry="7" fill="#eefaf7" fillOpacity="0.58" />
        <path d="M1168 416 Q1174 474 1164 532 Q1170 572 1168 602" stroke="url(#waterfallRibbon)" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="1168" cy="604" rx="26" ry="8" fill="#eefaf7" fillOpacity="0.6" />

        {/* Layer 3: Wide Winding Jade Horizon River */}
        <path
          d="M-40 652 C240 618 460 668 790 644 C1120 620 1350 676 1640 636 L1640 900 L-40 900 Z"
          fill="url(#horizonRiverGrad)"
        />

        {/* River water reflection highlights */}
        <g stroke="#d4f6ea" strokeOpacity="0.42" strokeWidth="2.5" strokeLinecap="round">
          <path d="M180 710 Q260 704 340 712" />
          <path d="M520 694 Q620 688 710 696" />
          <path d="M920 718 Q1030 710 1130 720" />
          <path d="M1280 696 Q1390 690 1480 698" />
          <path d="M360 772 Q460 766 560 776" />
          <path d="M1040 784 Q1160 778 1260 786" />
        </g>

        {/* Layer 4: Foreground Golden Ripening Rice Fields (Đồng lúa chín vàng) Framing Left & Right */}
        <path
          d="M-40 582 C90 546 218 594 342 664 C432 714 520 792 590 900 L-40 900 Z"
          fill="url(#goldenRiceHillL)"
        />
        <path
          d="M1640 568 C1490 540 1364 590 1246 668 C1154 728 1072 802 1004 900 L1640 900 Z"
          fill="url(#goldenRiceHillR)"
        />

        {/* Crisp Rice Paddy Bunds & Golden Stalk Furrows (Bờ ruộng bậc thang & đồng lúa) */}
        <g stroke="#8a6822" strokeOpacity="0.52" strokeWidth="3" fill="none">
          <path d="M-10 638 C95 616 210 652 308 708" />
          <path d="M-10 688 C115 668 238 704 358 766" />
          <path d="M-10 744 C132 726 270 762 426 832" />
          <path d="M-10 806 C150 794 306 828 492 895" />
          <path d="M1610 632 C1498 614 1390 648 1290 706" />
          <path d="M1610 684 C1490 666 1372 702 1252 764" />
          <path d="M1610 742 C1472 724 1336 760 1188 830" />
          <path d="M1610 804 C1454 790 1304 824 1114 894" />
        </g>
        <g stroke="#fff3b0" strokeOpacity="0.48" strokeWidth="1.8" fill="none">
          <path d="M22 652 C110 636 205 664 290 714" />
          <path d="M30 706 C135 690 245 722 350 778" />
          <path d="M1576 648 C1488 634 1392 662 1306 712" />
          <path d="M1568 702 C1468 688 1362 720 1258 776" />
        </g>

        {/* White Vietnamese Egrets (Đàn cò trắng) soaring over rice fields */}
        <g stroke="#fffdf5" strokeOpacity="0.88" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M210 508 Q220 496 230 508 Q240 496 250 508" />
          <path d="M262 532 Q270 522 278 532 Q286 522 294 532" />
          <path d="M1320 492 Q1330 480 1340 492 Q1350 480 1360 492" />
          <path d="M1372 518 Q1380 509 1388 518 Q1396 509 1404 518" />
        </g>

        {/* Distant soaring mountain birds */}
        <g stroke="#294c44" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" fill="none">
          <path d="M620 210 Q628 202 636 210 Q644 202 652 210" />
          <path d="M666 232 Q672 226 678 232 Q684 226 690 232" />
          <path d="M1018 192 Q1025 185 1032 192 Q1039 185 1046 192" />
        </g>
      </svg>
    </div>
  );
};

interface KarstFeature {
  id: string;
  x: number;
  y: number;
  kind: 'peak-tall' | 'peak-waterfall' | 'peak-twin' | 'bamboo' | 'pagoda-hill';
  scale: number;
}

/**
 * 14 sculpted 3D landscape props anchored strictly outside the 912x912 board footprint
 * (board occupies [544..1456, 544..1456] inside this 2000x2000 3D world plane).
 */
const SURROUNDING_3D_FEATURES: KarstFeature[] = [
  // North highlands (behind top edge)
  { id: 'nw-tall', x: 370, y: 365, kind: 'peak-tall', scale: 1.15 },
  { id: 'n-fall', x: 760, y: 330, kind: 'peak-waterfall', scale: 1.05 },
  { id: 'n-twin', x: 1185, y: 315, kind: 'peak-twin', scale: 1.08 },
  { id: 'ne-tall', x: 1620, y: 385, kind: 'peak-tall', scale: 1.12 },

  // East mountain ridge & bamboo
  { id: 'e-fall', x: 1685, y: 765, kind: 'peak-waterfall', scale: 1.02 },
  { id: 'e-bamboo', x: 1605, y: 1120, kind: 'bamboo', scale: 0.96 },
  { id: 'se-pagoda', x: 1650, y: 1555, kind: 'pagoda-hill', scale: 1.05 },

  // South riverbanks & gentle hills (kept slightly further back so bottom view stays clear)
  { id: 's-bamboo-r', x: 1290, y: 1675, kind: 'bamboo', scale: 0.92 },
  { id: 's-twin', x: 825, y: 1715, kind: 'peak-twin', scale: 0.96 },
  { id: 'sw-pagoda', x: 370, y: 1620, kind: 'pagoda-hill', scale: 1.02 },

  // West terraced valley & karst peaks
  { id: 'w-bamboo', x: 392, y: 1210, kind: 'bamboo', scale: 0.95 },
  { id: 'w-twin', x: 318, y: 840, kind: 'peak-twin', scale: 1.06 },
  { id: 'nw-bamboo', x: 565, y: 400, kind: 'bamboo', scale: 0.85 },
  { id: 'ne-bamboo', x: 1455, y: 412, kind: 'bamboo', scale: 0.85 },
];

const FeatureArt: React.FC<{ kind: KarstFeature['kind'] }> = ({ kind }) => {
  switch (kind) {
    case 'peak-tall':
      return (
        <svg viewBox="0 0 180 150" className="terrain-prop-svg" fill="none">
          <defs>
            <linearGradient id="pkTallL" x1="20" y1="20" x2="100" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8fbe8c" />
              <stop offset="48%" stopColor="#4c8364" />
              <stop offset="100%" stopColor="#28503f" />
            </linearGradient>
            <linearGradient id="pkTallR" x1="90" y1="15" x2="155" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4f826a" />
              <stop offset="100%" stopColor="#1e3f35" />
            </linearGradient>
          </defs>
          {/* Secondary back peak */}
          <path d="M12 138 L48 64 C55 52 68 54 76 68 L112 138 Z" fill="#3a6b58" />
          {/* Main towering limestone peak */}
          <path d="M40 142 L86 24 C92 10 105 12 112 28 L168 142 Z" fill="url(#pkTallR)" />
          <path d="M40 142 L86 24 C92 10 98 12 100 22 L92 142 Z" fill="url(#pkTallL)" />
          {/* Limestone cliff striations */}
          <path d="M88 46 L72 96 M102 52 L118 106 M76 74 L60 120" stroke="#c8e1be" strokeOpacity="0.34" strokeWidth="2" strokeLinecap="round" />
          {/* Soft mist hug at base */}
          <ellipse cx="92" cy="138" rx="74" ry="11" fill="#f2ebd5" fillOpacity="0.52" />
        </svg>
      );

    case 'peak-waterfall':
      return (
        <svg viewBox="0 0 180 150" className="terrain-prop-svg" fill="none">
          <defs>
            <linearGradient id="pkFallL" x1="30" y1="18" x2="90" y2="138" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#94c28e" />
              <stop offset="100%" stopColor="#2e5a46" />
            </linearGradient>
            <linearGradient id="pkFallR" x1="95" y1="18" x2="150" y2="138" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#447360" />
              <stop offset="100%" stopColor="#1c3d34" />
            </linearGradient>
            <linearGradient id="wfStream" x1="92" y1="44" x2="92" y2="138" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#b5f0ea" />
              <stop offset="100%" stopColor="#6ed4cc" />
            </linearGradient>
          </defs>
          <path d="M16 140 L64 34 C72 18 88 18 98 34 L164 140 Z" fill="url(#pkFallR)" />
          <path d="M16 140 L64 34 C72 18 82 20 86 30 L80 140 Z" fill="url(#pkFallL)" />
          {/* Cascading multi-tier waterfall */}
          <path d="M84 48 C90 66 86 84 94 104 C98 118 92 128 96 138" stroke="url(#wfStream)" strokeWidth="9" strokeLinecap="round" />
          <path d="M84 48 C88 68 85 88 92 110" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
          {/* Splash foam pool */}
          <ellipse cx="96" cy="138" rx="34" ry="10" fill="#d9faf7" fillOpacity="0.86" />
          <ellipse cx="96" cy="139" rx="22" ry="6" fill="#ffffff" fillOpacity="0.8" />
        </svg>
      );

    case 'peak-twin':
      return (
        <svg viewBox="0 0 180 135" className="terrain-prop-svg" fill="none">
          {/* Twin Hạ Long / Ninh Bình karst domes */}
          <path d="M10 126 C26 70 46 32 66 32 C84 32 98 68 116 126 Z" fill="#376b56" />
          <path d="M10 126 C26 70 46 32 66 32 L62 126 Z" fill="#6ea578" />
          <path d="M74 126 C92 78 110 48 128 48 C144 48 158 78 172 126 Z" fill="#2a5646" />
          <path d="M74 126 C92 78 110 48 128 48 L124 126 Z" fill="#5b936d" />
          {/* Tiny pine tufts on base */}
          <circle cx="38" cy="118" r="10" fill="#2b5f42" />
          <circle cx="54" cy="116" r="12" fill="#3d7a51" />
          <circle cx="136" cy="118" r="11" fill="#2a5c40" />
          <ellipse cx="92" cy="126" rx="76" ry="9" fill="#f3ebd6" fillOpacity="0.45" />
        </svg>
      );

    case 'pagoda-hill':
      return (
        <svg viewBox="0 0 165 130" className="terrain-prop-svg" fill="none">
          {/* Rolling mossy hill */}
          <path d="M10 122 C30 74 58 58 84 58 C112 58 138 78 156 122 Z" fill="#3a7252" />
          <path d="M10 122 C30 74 58 58 84 58 L80 122 Z" fill="#639d6d" />
          {/* Miniature Vietnamese hill pavilion (Đình / Chùa mái cong) */}
          <rect x="69" y="47" width="30" height="16" rx="2" fill="#e9d8b4" stroke="#5a341b" strokeWidth="1.5" />
          <rect x="79" y="51" width="10" height="12" fill="#6b2e1b" />
          {/* Curved red terracotta tiled roofs */}
          <path d="M58 49 Q84 34 110 49 L103 42 Q84 31 65 42 Z" fill="#b43c26" stroke="#6b1d12" strokeWidth="1.2" />
          <path d="M64 38 Q84 23 104 38 L97 32 Q84 22 71 32 Z" fill="#c94a2d" stroke="#6b1d12" strokeWidth="1.2" />
          <circle cx="84" cy="23" r="3" fill="#eab308" />
          {/* Framing trees */}
          <circle cx="48" cy="96" r="12" fill="#2d6342" />
          <circle cx="118" cy="98" r="13" fill="#255439" />
          <circle cx="104" cy="104" r="10" fill="#448256" />
        </svg>
      );

    case 'bamboo':
    default:
      return (
        <svg viewBox="0 0 130 115" className="terrain-prop-svg" fill="none">
          {/* Mossy mound */}
          <ellipse cx="65" cy="102" rx="46" ry="12" fill="#427a54" />
          {/* Tall Vietnamese bamboo stalks (Lũy tre làng) */}
          <path d="M44 100 Q38 64 46 28" stroke="#6a9e48" strokeWidth="4" strokeLinecap="round" />
          <path d="M58 102 Q56 58 64 16" stroke="#558a3c" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M74 101 Q80 62 72 24" stroke="#76ad50" strokeWidth="4" strokeLinecap="round" />
          <path d="M88 100 Q96 68 92 38" stroke="#4c7d36" strokeWidth="3.5" strokeLinecap="round" />
          {/* Bamboo leaf tufts */}
          <g fill="#7bb652">
            <ellipse cx="38" cy="40" rx="14" ry="5" transform="rotate(-24 38 40)" />
            <ellipse cx="56" cy="26" rx="15" ry="5" transform="rotate(-12 56 26)" />
            <ellipse cx="76" cy="34" rx="15" ry="5" transform="rotate(18 76 34)" />
            <ellipse cx="94" cy="48" rx="13" ry="4.5" transform="rotate(24 94 48)" />
          </g>
          <g fill="#4d853c">
            <ellipse cx="48" cy="52" rx="13" ry="4.5" transform="rotate(14 48 52)" />
            <ellipse cx="68" cy="44" rx="14" ry="5" transform="rotate(-16 68 44)" />
            <ellipse cx="82" cy="58" rx="13" ry="4.5" transform="rotate(20 82 58)" />
          </g>
        </svg>
      );
  }
};

/**
 * Extended 3D Isometric Valley World attached directly beneath/around the 3D board plinth
 * inside .board3d-camera so rotating, zooming, or panning ALWAYS reveals winding rivers,
 * mountain streams, terraced fields, wooden bridges, lotus coves, sampan boats & 3D karst peaks.
 */
export const BoardTerrainSkirt3D: React.FC = () => {
  return (
    <div className="terrain3d-world" aria-hidden="true">
      {/* Ground plane SVG: 2000x2000 valley surrounding the 912x912 board [544..1456, 544..1456] */}
      <svg
        className="terrain3d-ground-svg"
        viewBox="0 0 2000 2000"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Lush sunlit valley meadow */}
          <radialGradient id="valleyFloor" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor="#94b678" />
            <stop offset="48%" stopColor="#6f9c63" />
            <stop offset="80%" stopColor="#4c7d55" />
            <stop offset="100%" stopColor="#356149" />
          </radialGradient>

          {/* Warm sunlit meadow patches */}
          <radialGradient id="sunPatch" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d7dc92" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#8bb26c" stopOpacity="0" />
          </radialGradient>

          {/* Jade-turquoise river water gradient */}
          <linearGradient id="jadeRiver" x1="150" y1="200" x2="1850" y2="1800" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5ec2b7" />
            <stop offset="45%" stopColor="#2e9694" />
            <stop offset="100%" stopColor="#1e6f75" />
          </linearGradient>

          {/* Sandy/mossy stone riverbank */}
          <linearGradient id="riverBank" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d9c698" />
            <stop offset="100%" stopColor="#b89f6e" />
          </linearGradient>

          {/* Stone foundation courtyard directly beneath the wooden board */}
          <linearGradient id="stonePlateau" x1="510" y1="510" x2="1490" y2="1490" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d7c7a2" />
            <stop offset="50%" stopColor="#bda77c" />
            <stop offset="100%" stopColor="#947d56" />
          </linearGradient>
        </defs>

        {/* Base lush valley floor */}
        <rect x="0" y="0" width="2000" height="2000" rx="140" fill="url(#valleyFloor)" />

        {/* Warm sunlight patches across hills */}
        <ellipse cx="440" cy="490" rx="340" ry="260" fill="url(#sunPatch)" />
        <ellipse cx="1580" cy="1480" rx="380" ry="280" fill="url(#sunPatch)" />
        <ellipse cx="1520" cy="520" rx="280" ry="240" fill="url(#sunPatch)" />

        {/* === EXPANSIVE GOLDEN VIETNAMESE RICE PADDIES (ĐỒNG LÚA CHÍN VÀNG 4 PHÍA) === */}
        <g>
          {/* West Golden Rice Field Checkered Plots */}
          <g stroke="#8c6e32" strokeWidth="6" strokeLinejoin="round">
            <polygon points="318,548 486,548 486,745 304,745" fill="#e5be45" />
            <polygon points="304,745 486,745 486,912 292,912" fill="#9bc559" />
            <polygon points="296,1055 486,1055 486,1252 325,1252" fill="#e8c34c" />
            <polygon points="325,1252 486,1252 486,1445 385,1445" fill="#d9ad38" />
          </g>
          {/* East Golden & Emerald Rice Fields */}
          <g stroke="#8c6e32" strokeWidth="6" strokeLinejoin="round">
            <polygon points="1512,550 1650,550 1672,728 1512,728" fill="#a2c95e" />
            <polygon points="1512,920 1720,920 1744,1132 1512,1132" fill="#e6be44" />
            <polygon points="1512,1132 1744,1132 1698,1345 1512,1345" fill="#d9ad36" />
          </g>
          {/* North & South Sunlit Harvest Rice Plots */}
          <g stroke="#8c6e32" strokeWidth="6" strokeLinejoin="round">
            <polygon points="555,408 825,408 825,498 555,498" fill="#e2ba42" />
            <polygon points="825,408 1125,408 1125,498 825,498" fill="#9cc45a" />
            <polygon points="1125,408 1392,408 1392,498 1125,498" fill="#e8c44e" />
            <polygon points="562,1504 868,1504 868,1585 595,1585" fill="#e6be46" />
            <polygon points="1135,1504 1435,1504 1412,1582 1135,1582" fill="#a8cc5f" />
          </g>
          {/* Golden Rice Stalk Texture Lines & Mini Haystacks (Ụ rơm vàng) */}
          <g stroke="#fff2a8" strokeOpacity="0.58" strokeWidth="3" strokeDasharray="18 14">
            <line x1="335" y1="600" x2="468" y2="600" />
            <line x1="325" y1="655" x2="468" y2="655" />
            <line x1="318" y1="710" x2="468" y2="710" />
            <line x1="322" y1="1115" x2="468" y2="1115" />
            <line x1="332" y1="1185" x2="468" y2="1185" />
            <line x1="1532" y1="985" x2="1705" y2="985" />
            <line x1="1532" y1="1062" x2="1720" y2="1062" />
            <line x1="1532" y1="1205" x2="1702" y2="1205" />
            <line x1="590" y1="452" x2="800" y2="452" />
            <line x1="1152" y1="452" x2="1365" y2="452" />
          </g>
          {/* Round Golden Village Haystacks (Ụ rơm) */}
          <g fill="#f0c752" stroke="#996d1e" strokeWidth="2.5">
            <circle cx="445" cy="1295" r="15" />
            <circle cx="468" cy="1320" r="11" />
            <circle cx="1552" cy="1308" r="15" />
            <circle cx="1580" cy="1288" r="11" />
          </g>
        </g>

        {/* Organic terraced rice paddies (Ruộng bậc thang) around NW & SE hillsides */}
        <g opacity="0.82">
          {/* NW Terraces */}
          <path d="M120 420 C260 350 420 380 540 460 C460 540 310 560 150 540 Z" fill="#b4cf5e" stroke="#6d8f3c" strokeWidth="4" />
          <path d="M150 470 C275 415 410 436 510 494" stroke="#f0db78" strokeWidth="5" fill="none" />
          <path d="M170 515 C285 470 398 486 485 528" stroke="#e2cc6a" strokeWidth="4" fill="none" />

          {/* SE Golden Harvest Terraces */}
          <path d="M1440 1445 C1590 1390 1750 1430 1875 1545 C1805 1665 1625 1705 1475 1625 Z" fill="#e2be47" stroke="#967422" strokeWidth="4" />
          <path d="M1475 1505 C1605 1465 1735 1495 1840 1585" stroke="#fae894" strokeWidth="5" fill="none" />
          <path d="M1495 1560 C1610 1530 1715 1555 1805 1622" stroke="#eed474" strokeWidth="4" fill="none" />

          {/* SW Meadow Terraces */}
          <path d="M120 1340 C245 1290 380 1320 475 1410 C420 1510 270 1545 140 1475 Z" fill="#d9be52" stroke="#85752a" strokeWidth="4" />
          <path d="M150 1405 C260 1365 365 1385 445 1455" stroke="#f4e08a" strokeWidth="4" fill="none" />
        </g>

        {/* Sparkling Mountain & Lotus Lakes (Hồ nước trong xanh hai bên thung lũng) */}
        <g>
          <ellipse cx="475" cy="1665" rx="115" ry="68" fill="#2c9694" stroke="#d9c698" strokeWidth="11" />
          <ellipse cx="465" cy="1655" rx="74" ry="34" fill="#52b8b1" fillOpacity="0.45" />
          <circle cx="435" cy="1662" r="12" fill="#3c8f58" />
          <circle cx="437" cy="1660" r="4.5" fill="#f472b6" />
          <circle cx="512" cy="1680" r="14" fill="#469e62" />
          <circle cx="515" cy="1678" r="5" fill="#fbcfe8" />
        </g>

        {/* === MAIN WINDING RIVER (BẮC → TÂY → NAM → ĐÔNG) === */}
        {/* Outer sandy/stone riverbank stroke */}
        <path
          d="M 90 180
             C 240 240, 320 340, 290 520
             C 255 720, 195 940, 240 1160
             C 285 1380, 395 1545, 620 1605
             C 845 1665, 1140 1635, 1385 1590
             C 1620 1545, 1755 1420, 1815 1215
             C 1865 1035, 1915 920, 2020 885"
          stroke="url(#riverBank)"
          strokeWidth="156"
          strokeLinecap="round"
          fill="none"
        />
        {/* Deep Jade River Water */}
        <path
          d="M 90 180
             C 240 240, 320 340, 290 520
             C 255 720, 195 940, 240 1160
             C 285 1380, 395 1545, 620 1605
             C 845 1665, 1140 1635, 1385 1590
             C 1620 1545, 1755 1420, 1815 1215
             C 1865 1035, 1915 920, 2020 885"
          stroke="url(#jadeRiver)"
          strokeWidth="122"
          strokeLinecap="round"
          fill="none"
        />

        {/* === NORTHERN & EASTERN MOUNTAIN STREAM TRIBUTARY (SUỐI NGUỒN) === */}
        <path
          d="M 760 330
             C 890 365, 1080 390, 1280 370
             C 1460 350, 1615 430, 1675 610
             C 1725 765, 1765 920, 1815 1215"
          stroke="url(#riverBank)"
          strokeWidth="92"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 760 330
             C 890 365, 1080 390, 1280 370
             C 1460 350, 1615 430, 1675 610
             C 1725 765, 1765 920, 1815 1215"
          stroke="url(#jadeRiver)"
          strokeWidth="66"
          strokeLinecap="round"
          fill="none"
        />

        {/* Calm Lotus Lagoon on East-North bend */}
        <ellipse cx="1690" cy="795" rx="74" ry="52" fill="#2c928f" stroke="#d4c196" strokeWidth="10" />
        {/* Lotus pads & pink blossoms */}
        <g>
          <circle cx="1668" cy="785" r="14" fill="#3c8f58" />
          <circle cx="1696" cy="806" r="16" fill="#4aa365" />
          <circle cx="1718" cy="782" r="12" fill="#3b8853" />
          <circle cx="1672" cy="782" r="5" fill="#f472b6" />
          <circle cx="1698" cy="802" r="6" fill="#fb7185" />
          <circle cx="1716" cy="780" r="4.5" fill="#fbcfe8" />
        </g>

        {/* Animated shimmering river current lines */}
        <g className="river-flow-lines" stroke="#cbf4ec" strokeOpacity="0.58" strokeWidth="4" strokeLinecap="round" strokeDasharray="34 42">
          <path
            d="M 110 192 C 250 250, 320 350, 290 520 C 255 720, 195 940, 240 1160 C 285 1380, 395 1545, 620 1605 C 845 1665, 1140 1635, 1385 1590 C 1620 1545, 1755 1420, 1815 1215"
          />
          <path
            d="M 775 338 C 910 370, 1085 390, 1280 370 C 1460 350, 1615 430, 1675 610 C 1720 755, 1760 915, 1810 1185"
          />
        </g>

        {/* === 3 MINIATURE WOODEN FOOTBRIDGES SPANNING THE STREAMS === */}
        {/* West bridge */}
        <g transform="translate(232 980) rotate(-10)">
          <rect x="-78" y="-22" width="156" height="44" rx="8" fill="#8b5a2b" stroke="#4d2c12" strokeWidth="4" />
          <line x1="-60" y1="-20" x2="-60" y2="20" stroke="#5c3517" strokeWidth="3" />
          <line x1="-30" y1="-20" x2="-30" y2="20" stroke="#5c3517" strokeWidth="3" />
          <line x1="0" y1="-20" x2="0" y2="20" stroke="#5c3517" strokeWidth="3" />
          <line x1="30" y1="-20" x2="30" y2="20" stroke="#5c3517" strokeWidth="3" />
          <line x1="60" y1="-20" x2="60" y2="20" stroke="#5c3517" strokeWidth="3" />
          <rect x="-78" y="-24" width="156" height="6" rx="3" fill="#b7793d" />
          <rect x="-78" y="18" width="156" height="6" rx="3" fill="#b7793d" />
        </g>
        {/* South bridge */}
        <g transform="translate(1030 1628) rotate(86)">
          <rect x="-74" y="-22" width="148" height="44" rx="8" fill="#8b5a2b" stroke="#4d2c12" strokeWidth="4" />
          <line x1="-45" y1="-20" x2="-45" y2="20" stroke="#5c3517" strokeWidth="3" />
          <line x1="0" y1="-20" x2="0" y2="20" stroke="#5c3517" strokeWidth="3" />
          <line x1="45" y1="-20" x2="45" y2="20" stroke="#5c3517" strokeWidth="3" />
          <rect x="-74" y="-24" width="148" height="6" rx="3" fill="#b7793d" />
          <rect x="-74" y="18" width="148" height="6" rx="3" fill="#b7793d" />
        </g>
        {/* North-East stream bridge */}
        <g transform="translate(1425 385) rotate(-68)">
          <rect x="-56" y="-18" width="112" height="36" rx="6" fill="#8b5a2b" stroke="#4d2c12" strokeWidth="3.5" />
          <line x1="-26" y1="-16" x2="-26" y2="16" stroke="#5c3517" strokeWidth="3" />
          <line x1="0" y1="-16" x2="0" y2="16" stroke="#5c3517" strokeWidth="3" />
          <line x1="26" y1="-16" x2="26" y2="16" stroke="#5c3517" strokeWidth="3" />
        </g>

        {/* === DRIFTING MINIATURE WOODEN SAMPAN BOATS (THUYỀN NAN) === */}
        <g className="sampan-boat boat-1" transform="translate(690 1618) rotate(12)">
          <path d="M-32 0 Q0 -14 32 0 Q0 14 -32 0 Z" fill="#8a5226" stroke="#4a2810" strokeWidth="2.5" />
          <path d="M-14 -4 Q0 -10 14 -4 L12 4 Q0 8 -12 4 Z" fill="#d9c396" />
          <circle cx="-18" cy="0" r="4" fill="#f5e6c4" />
        </g>
        <g className="sampan-boat boat-2" transform="translate(248 730) rotate(98)">
          <path d="M-30 0 Q0 -13 30 0 Q0 13 -30 0 Z" fill="#7c471e" stroke="#45230c" strokeWidth="2.5" />
          <path d="M-12 -4 Q0 -9 12 -4 L10 4 Q0 7 -10 4 Z" fill="#e2cda0" />
          <circle cx="15" cy="0" r="4" fill="#f5e6c4" />
        </g>
        <g className="sampan-boat boat-3" transform="translate(1748 1345) rotate(-52)">
          <path d="M-28 0 Q0 -12 28 0 Q0 12 -28 0 Z" fill="#8a5226" stroke="#4a2810" strokeWidth="2.5" />
          <path d="M-11 -3 Q0 -8 11 -3 L9 3 Q0 6 -9 3 Z" fill="#dcc69a" />
        </g>

        {/* === SCATTERED TREETOPS, RIVER ROCKS & VILLAGE PATHS === */}
        <g fill="#2e623f" opacity="0.88">
          <circle cx="482" cy="520" r="24" />
          <circle cx="515" cy="500" r="18" fill="#447e4e" />
          <circle cx="1520" cy="505" r="26" />
          <circle cx="1552" cy="532" r="19" fill="#4b8753" />
          <circle cx="1535" cy="1440" r="24" />
          <circle cx="1498" cy="1472" r="20" fill="#4c8451" />
          <circle cx="478" cy="1470" r="26" />
          <circle cx="445" cy="1442" r="18" fill="#467f4d" />
          <circle cx="965" cy="462" r="21" />
          <circle cx="1002" cy="454" r="16" fill="#4e8954" />
          <circle cx="458" cy="968" r="22" />
          <circle cx="1538" cy="988" r="22" />
          <circle cx="1564" cy="1020" r="17" fill="#4c8451" />
        </g>

        {/* Smooth grey-moss river boulders */}
        <g fill="#8c8e82" stroke="#5f6258" strokeWidth="2">
          <ellipse cx="364" cy="560" rx="16" ry="11" />
          <ellipse cx="384" cy="574" rx="10" ry="7" />
          <ellipse cx="1605" cy="675" rx="18" ry="12" />
          <ellipse cx="1630" cy="690" rx="11" ry="8" />
          <ellipse cx="520" cy="1530" rx="16" ry="10" />
          <ellipse cx="1445" cy="1515" rx="15" ry="10" />
        </g>

        {/* === CARVED STONE FOUNDATION TERRACE RIGHT UNDER THE 912x912 BOARD === */}
        <rect
          x="506"
          y="506"
          width="988"
          height="988"
          rx="36"
          fill="url(#stonePlateau)"
          stroke="#6b5637"
          strokeWidth="10"
        />
        <rect
          x="524"
          y="524"
          width="952"
          height="952"
          rx="26"
          fill="none"
          stroke="#eadcb8"
          strokeOpacity="0.65"
          strokeWidth="3"
          strokeDasharray="16 10"
        />
      </svg>

      {/* Standing 3D counter-rotated Vietnamese Karst Peaks, Waterfalls & Bamboo Groves */}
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
