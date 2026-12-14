import React from 'react';
import type { CardArtKey } from '@shared/types';

interface ChanceCardArtProps {
  artKey: CardArtKey;
}

export const ChanceCardArt: React.FC<ChanceCardArtProps> = ({ artKey }) => {
  switch (artKey) {
    /* 1. NHẬN THƯỞNG — Golden Treasury & Bank Notes */
    case 'reward':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <radialGradient id="g-rew-bg" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="g-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="g-bill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <circle cx="110" cy="70" r="64" fill="url(#g-rew-bg)" />
          {/* Banknotes fanned behind */}
          <g transform="rotate(-14 110 78)">
            <rect x="52" y="42" width="116" height="58" rx="9" fill="url(#g-bill)" stroke="#a7f3d0" strokeWidth="2" />
            <rect x="60" y="50" width="100" height="42" rx="5" fill="none" stroke="#a7f3d0" strokeDasharray="4 3" strokeWidth="1.5" />
          </g>
          <g transform="rotate(8 110 78)">
            <rect x="54" y="44" width="116" height="58" rx="9" fill="#10b981" stroke="#d1fae5" strokeWidth="2" />
            <circle cx="112" cy="73" r="16" fill="#065f46" stroke="#a7f3d0" strokeWidth="1.8" />
            <text x="112" y="79" textAnchor="middle" fill="#fde047" fontSize="18" fontWeight="800">₫</text>
          </g>
          {/* Gleaming Coin Stack Foreground */}
          <ellipse cx="72" cy="108" rx="22" ry="8" fill="#92400e" />
          <ellipse cx="72" cy="102" rx="22" ry="8" fill="url(#g-gold)" stroke="#fef08a" strokeWidth="1.4" />
          <ellipse cx="72" cy="96" rx="22" ry="8" fill="url(#g-gold)" stroke="#fef08a" strokeWidth="1.4" />
          <circle cx="152" cy="96" r="19" fill="url(#g-gold)" stroke="#fef9c3" strokeWidth="2.2" />
          <text x="152" y="102" textAnchor="middle" fill="#78350f" fontSize="17" fontWeight="900">★</text>
          {/* Sparkles */}
          <path d="M40 34 L43 42 L51 45 L43 48 L40 56 L37 48 L29 45 L37 42 Z" fill="#fef08a" />
          <path d="M182 28 L184 35 L191 37 L184 39 L182 46 L180 39 L173 37 L180 35 Z" fill="#fde047" />
          <circle cx="176" cy="64" r="3.5" fill="#a7f3d0" />
        </svg>
      );

    /* 2. NỘP PHẠT — Crimson Official Penalty Notice & Gavel */
    case 'fine':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <radialGradient id="g-fine-bg" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#fb7185" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#881337" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="g-ticket" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff1f2" />
              <stop offset="100%" stopColor="#fecdd3" />
            </linearGradient>
          </defs>
          <circle cx="110" cy="70" r="64" fill="url(#g-fine-bg)" />
          {/* Penalty Citation Document */}
          <g transform="rotate(-6 105 72)">
            <rect x="64" y="24" width="84" height="96" rx="10" fill="url(#g-ticket)" stroke="#fb7185" strokeWidth="2.5" />
            <rect x="76" y="37" width="60" height="10" rx="4" fill="#e11d48" />
            <rect x="76" y="56" width="48" height="6" rx="3" fill="#fda4af" />
            <rect x="76" y="68" width="56" height="6" rx="3" fill="#fda4af" />
            <rect x="76" y="80" width="38" height="6" rx="3" fill="#fda4af" />
          </g>
          {/* Red Warning Stamp */}
          <circle cx="144" cy="90" r="24" fill="#be123c" stroke="#fecdd3" strokeWidth="3" />
          <circle cx="144" cy="90" r="18" fill="none" stroke="#fda4af" strokeDasharray="3 2" strokeWidth="1.5" />
          <text x="144" y="98" textAnchor="middle" fill="#fff" fontSize="24" fontWeight="900">!</text>
          {/* Outgoing Coin */}
          <circle cx="54" cy="92" r="14" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
          <text x="54" y="97" textAnchor="middle" fill="#451a03" fontSize="14" fontWeight="900">−</text>
        </svg>
      );

    /* 3. TIẾN ĐẾN GO — Emerald Express Arrow & Start Flag */
    case 'go':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <linearGradient id="g-go-arrow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="55%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          {/* Speed lines */}
          <line x1="20" y1="42" x2="72" y2="42" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          <line x1="14" y1="70" x2="54" y2="70" stroke="#34d399" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
          <line x1="26" y1="98" x2="76" y2="98" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          {/* Express Forward Arrow Banner */}
          <path
            d="M42 50 H134 V32 L188 70 L134 108 V90 H42 Z"
            fill="url(#g-go-arrow)"
            stroke="#ecfeff"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <text x="108" y="79" textAnchor="middle" fill="#042f2e" fontSize="28" fontWeight="900" letterSpacing="2">
            GO!
          </text>
          {/* Reward Star Burst */}
          <circle cx="176" cy="36" r="15" fill="#fbbf24" stroke="#fef9c3" strokeWidth="2" />
          <text x="176" y="41" textAnchor="middle" fill="#78350f" fontSize="13" fontWeight="900">#1</text>
        </svg>
      );

    /* 4. DI CHUYỂN — Sea Route Map & Destination Pin */
    case 'move':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <linearGradient id="g-map" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
            <linearGradient id="g-pin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          {/* Folded Map Card */}
          <path d="M28 36 L82 26 L138 38 L192 28 V108 L138 118 L82 106 L28 116 Z" fill="url(#g-map)" stroke="#7dd3fc" strokeWidth="2.2" />
          <line x1="82" y1="26" x2="82" y2="106" stroke="#38bdf8" strokeWidth="1.2" opacity="0.45" />
          <line x1="138" y1="38" x2="138" y2="118" stroke="#38bdf8" strokeWidth="1.2" opacity="0.45" />
          {/* Dashed Navigation Path */}
          <path
            d="M48 94 C72 64, 102 98, 126 70 C138 56, 148 56, 158 58"
            fill="none"
            stroke="#fde047"
            strokeWidth="3.5"
            strokeDasharray="7 5"
            strokeLinecap="round"
          />
          {/* Origin Dot */}
          <circle cx="48" cy="94" r="6" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
          {/* Glowing Location Pin */}
          <path
            d="M158 22 C143 22 132 33 132 47 C132 66 158 90 158 90 C158 90 184 66 184 47 C184 33 173 22 158 22 Z"
            fill="url(#g-pin)"
            stroke="#fff"
            strokeWidth="2.4"
          />
          <circle cx="158" cy="47" r="9" fill="#0f172a" />
          <circle cx="158" cy="47" r="4" fill="#fde047" />
        </svg>
      );

    /* 5. LÙI 3 Ô — Sweeping Reverse Arrow & -3 Steps */
    case 'back3':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <linearGradient id="g-back" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>
          {/* 3 Tile Stepping Stones */}
          <rect x="34" y="96" width="34" height="18" rx="5" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
          <rect x="88" y="96" width="34" height="18" rx="5" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" opacity="0.75" />
          <rect x="142" y="96" width="34" height="18" rx="5" fill="#1e293b" stroke="#ea580c" strokeWidth="2" opacity="0.45" />
          {/* Curved Reverse Leap Arrow */}
          <path
            d="M164 88 C156 30, 74 26, 54 74"
            fill="none"
            stroke="url(#g-back)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <polygon points="36,64 68,86 44,92" fill="#fde047" />
          {/* Big -3 Emblem */}
          <circle cx="114" cy="64" r="24" fill="#7c2d12" stroke="#fde047" strokeWidth="2.5" />
          <text x="114" y="73" textAnchor="middle" fill="#fef08a" fontSize="24" fontWeight="900">−3</text>
        </svg>
      );

    /* 6. VÀO TÙ — Iron Bars & Heavy Padlock */
    case 'jail':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <linearGradient id="g-bars" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="50%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <radialGradient id="g-jail-glow" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#4c0519" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="110" cy="70" r="64" fill="url(#g-jail-glow)" />
          {/* Cell Window Frame */}
          <rect x="46" y="18" width="128" height="104" rx="12" fill="#1e1b2e" stroke="#fb7185" strokeWidth="3" />
          {/* Iron Bars */}
          {[72, 97, 123, 148].map((x) => (
            <rect key={x} x={x - 4} y="20" width="8" height="100" fill="url(#g-bars)" />
          ))}
          <rect x="48" y="42" width="124" height="7" fill="#475569" />
          <rect x="48" y="94" width="124" height="7" fill="#475569" />
          {/* Heavy Crimson/Gold Padlock */}
          <path d="M95 66 V54 C95 45 125 45 125 54 V66" fill="none" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
          <rect x="86" y="64" width="48" height="40" rx="8" fill="#e11d48" stroke="#fecdd3" strokeWidth="2.2" />
          <circle cx="110" cy="80" r="6" fill="#0f172a" />
          <path d="M107 82 L113 82 L115 95 L105 95 Z" fill="#0f172a" />
        </svg>
      );

    /* 7. MIỄN RA TÙ — Winged Golden Skeleton Key & VIP Pass */
    case 'escape':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <radialGradient id="g-esc-bg" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="g-key" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <circle cx="110" cy="70" r="64" fill="url(#g-esc-bg)" />
          {/* Wing silhouettes */}
          <path d="M110 66 C82 34, 42 28, 28 46 C44 50, 52 58, 38 66 C56 70, 74 72, 92 76 Z" fill="#5eead4" opacity="0.85" />
          <path d="M110 66 C138 34, 178 28, 192 46 C176 50, 168 58, 182 66 C164 70, 146 72, 128 76 Z" fill="#5eead4" opacity="0.85" />
          {/* VIP Pass Shield */}
          <circle cx="110" cy="70" r="34" fill="#0f172a" stroke="#2dd4bf" strokeWidth="2.5" />
          {/* Golden Key */}
          <g transform="rotate(-32 110 70)">
            <circle cx="88" cy="70" r="14" fill="none" stroke="url(#g-key)" strokeWidth="6" />
            <rect x="102" y="66.5" width="44" height="7" rx="3" fill="url(#g-key)" />
            <rect x="130" y="73" width="6" height="12" rx="2" fill="url(#g-key)" />
            <rect x="140" y="73" width="6" height="9" rx="2" fill="url(#g-key)" />
          </g>
          {/* Sparkles */}
          <path d="M110 18 L113 25 L120 28 L113 31 L110 38 L107 31 L100 28 L107 25 Z" fill="#fef08a" />
        </svg>
      );

    /* 8. ĐÓNG PHÍ SỬA CHỮA — Houses, Hotel Tower & Wrench */
    case 'repair':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <linearGradient id="g-tower" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
            <linearGradient id="g-wrench" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>
          {/* Hotel Tower */}
          <rect x="116" y="28" width="52" height="86" rx="6" fill="url(#g-tower)" stroke="#fed7aa" strokeWidth="2" />
          {[40, 56, 72, 88].map((y) => (
            <React.Fragment key={y}>
              <rect x="126" y={y} width="12" height="9" rx="2" fill="#fef3c7" />
              <rect x="146" y={y} width="12" height="9" rx="2" fill="#fef3c7" />
            </React.Fragment>
          ))}
          {/* House */}
          <polygon points="44,68 78,42 112,68" fill="#34d399" stroke="#d1fae5" strokeWidth="2" strokeLinejoin="round" />
          <rect x="52" y="68" width="52" height="46" rx="4" fill="#059669" stroke="#a7f3d0" strokeWidth="2" />
          <rect x="70" y="86" width="16" height="28" rx="3" fill="#fef08a" />
          {/* Crossed Wrench Foreground */}
          <g transform="rotate(-35 112 78)">
            <rect x="104" y="34" width="16" height="74" rx="7" fill="url(#g-wrench)" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="112" cy="34" r="16" fill="url(#g-wrench)" stroke="#0f172a" strokeWidth="2.5" />
            <rect x="105" y="18" width="14" height="18" rx="3" fill="#0f172a" />
          </g>
        </svg>
      );

    /* 9. THU TIỀN NGƯỜI CHƠI — Crown Pulling Coins Inward */
    case 'collect_all':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <radialGradient id="g-col-bg" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="110" cy="70" r="64" fill="url(#g-col-bg)" />
          {/* Surrounding Player Nodes */}
          <circle cx="40" cy="40" r="15" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.2" />
          <circle cx="180" cy="40" r="15" fill="#1e293b" stroke="#a855f7" strokeWidth="2.2" />
          <circle cx="44" cy="108" r="15" fill="#1e293b" stroke="#f43f5e" strokeWidth="2.2" />
          <circle cx="176" cy="108" r="15" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.2" />
          {/* Arrows pointing IN to Center */}
          <path d="M58 49 L82 60" stroke="#6ee7b7" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M162 49 L138 60" stroke="#6ee7b7" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M60 99 L82 84" stroke="#6ee7b7" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M160 99 L138 84" stroke="#6ee7b7" strokeWidth="3.5" strokeLinecap="round" />
          {/* Center Royal Collector Emblem */}
          <circle cx="110" cy="70" r="28" fill="#065f46" stroke="#fde047" strokeWidth="3" />
          <path d="M94 78 L98 58 L110 68 L122 58 L126 78 Z" fill="#fbbf24" stroke="#fef9c3" strokeWidth="1.5" strokeLinejoin="round" />
          <text x="110" y="92" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="900">+THU</text>
        </svg>
      );

    /* 10. TRẢ TIỀN NGƯỜI CHƠI — Outgoing Coin Sharing */
    case 'pay_all':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <defs>
            <radialGradient id="g-pay-bg" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#7c2d12" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="110" cy="70" r="64" fill="url(#g-pay-bg)" />
          {/* Surrounding Receiver Nodes */}
          <circle cx="40" cy="40" r="15" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.2" />
          <circle cx="180" cy="40" r="15" fill="#1e293b" stroke="#a855f7" strokeWidth="2.2" />
          <circle cx="44" cy="108" r="15" fill="#1e293b" stroke="#34d399" strokeWidth="2.2" />
          <circle cx="176" cy="108" r="15" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.2" />
          {/* Outgoing Dashed Coin Streams */}
          <path d="M84 58 L58 46" stroke="#fdba74" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" />
          <path d="M136 58 L162 46" stroke="#fdba74" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" />
          <path d="M84 84 L60 98" stroke="#fdba74" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" />
          <path d="M136 84 L160 98" stroke="#fdba74" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" />
          {/* Center Wallet Paying Out */}
          <circle cx="110" cy="70" r="28" fill="#7c2d12" stroke="#fdba74" strokeWidth="3" />
          <rect x="94" y="57" width="32" height="22" rx="5" fill="#f97316" stroke="#ffedd5" strokeWidth="2" />
          <circle cx="118" cy="68" r="3.5" fill="#fef08a" />
          <text x="110" y="92" textAnchor="middle" fill="#fed7aa" fontSize="10.5" fontWeight="900">−CHIA</text>
        </svg>
      );

    /* Community Chest Extras */
    case 'community_voucher':
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <rect x="40" y="34" width="140" height="72" rx="14" fill="#312e81" stroke="#c084fc" strokeWidth="3" strokeDasharray="6 4" />
          <text x="110" y="76" textAnchor="middle" fill="#fde047" fontSize="34" fontWeight="900">−50%</text>
          <text x="110" y="96" textAnchor="middle" fill="#e9d5ff" fontSize="11" fontWeight="700">PHIẾU XÂY DỰNG</text>
        </svg>
      );

    case 'community_money':
    default:
      return (
        <svg viewBox="0 0 220 140" className="card-svg-art" aria-hidden="true">
          <rect x="48" y="42" width="124" height="68" rx="12" fill="#0369a1" stroke="#7dd3fc" strokeWidth="2.5" />
          <path d="M48 62 H172" stroke="#38bdf8" strokeWidth="4" />
          <circle cx="110" cy="62" r="14" fill="#fbbf24" stroke="#fef9c3" strokeWidth="2" />
          <text x="110" y="67" textAnchor="middle" fill="#78350f" fontSize="15" fontWeight="900">₫</text>
        </svg>
      );
  }
};
