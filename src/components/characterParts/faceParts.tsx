import React from 'react';

/**
 * 20 Harmonious Chibi Eye Styles (each includes balanced eyebrows at y=49..52).
 */
export function renderEyes(eyes: number, browColor: string): React.ReactNode {
  const stdBrows = (
    <g stroke={browColor} strokeWidth="2.1" strokeLinecap="round" fill="none" opacity="0.88">
      <path d="M57 51 Q65 48 72 51" />
      <path d="M88 51 Q95 48 103 51" />
    </g>
  );

  switch (eyes) {
    case 0: // Big Bright Sparkle Eyes
      return (
        <g>
          {stdBrows}
          <ellipse cx="65" cy="61" rx="5.6" ry="6.2" fill="#182032" />
          <ellipse cx="95" cy="61" rx="5.6" ry="6.2" fill="#182032" />
          <circle cx="63" cy="58.5" r="2.2" fill="#ffffff" />
          <circle cx="93" cy="58.5" r="2.2" fill="#ffffff" />
          <circle cx="67" cy="63.5" r="1.1" fill="#e0f2fe" />
          <circle cx="97" cy="63.5" r="1.1" fill="#e0f2fe" />
        </g>
      );
    case 1: // Happy ^ ^
      return (
        <g>
          {stdBrows}
          <g stroke="#1e2433" strokeWidth="2.8" strokeLinecap="round" fill="none">
            <path d="M58 63 Q65 55 72 63" />
            <path d="M88 63 Q95 55 102 63" />
          </g>
        </g>
      );
    case 2: // Cheeky Wink
      return (
        <g>
          <path d="M57 51 Q65 48 72 51" stroke={browColor} strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <path d="M88 49 Q95 46 103 49" stroke={browColor} strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <ellipse cx="65" cy="61" rx="5.5" ry="6" fill="#182032" />
          <circle cx="63" cy="58.5" r="2.1" fill="#ffffff" />
          <circle cx="67" cy="63.5" r="1" fill="#e0f2fe" />
          <path d="M88 62 Q95 56 102 62" stroke="#1e2433" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </g>
      );
    case 3: // Starry Dreamer Eyes
      return (
        <g>
          {stdBrows}
          <ellipse cx="65" cy="61" rx="6.2" ry="6.6" fill="#1e293b" />
          <ellipse cx="95" cy="61" rx="6.2" ry="6.6" fill="#1e293b" />
          <path d="M65 56 L66.3 59.7 L70 61 L66.3 62.3 L65 66 L63.7 62.3 L60 61 L63.7 59.7 Z" fill="#fef08a" />
          <path d="M95 56 L96.3 59.7 L100 61 L96.3 62.3 L95 66 L93.7 62.3 L90 61 L93.7 59.7 Z" fill="#fef08a" />
        </g>
      );
    case 4: // Cool Sharp Confidence
      return (
        <g>
          <g stroke={browColor} strokeWidth="2.4" strokeLinecap="round" fill="none">
            <path d="M56 50 L73 53" />
            <path d="M104 50 L87 53" />
          </g>
          <path d="M57 59 L73 60.5 L71 64.5 L59 64.5 Z" fill="#182032" />
          <path d="M103 59 L87 60.5 L89 64.5 L101 64.5 Z" fill="#182032" />
          <circle cx="63" cy="61" r="1.4" fill="#ffffff" />
          <circle cx="93" cy="61" r="1.4" fill="#ffffff" />
        </g>
      );
    case 5: // Anime Ocean Blue
    case 6: // Anime Warm Amber
    case 7: // Anime Emerald
    {
      const iris = eyes === 5 ? '#2563eb' : eyes === 6 ? '#d97706' : '#059669';
      const irisLo = eyes === 5 ? '#93c5fd' : eyes === 6 ? '#fde047' : '#6ee7b7';
      return (
        <g>
          {stdBrows}
          <ellipse cx="65" cy="61.5" rx="6.2" ry="7.4" fill="#ffffff" stroke="#182032" strokeWidth="1.5" />
          <ellipse cx="95" cy="61.5" rx="6.2" ry="7.4" fill="#ffffff" stroke="#182032" strokeWidth="1.5" />
          <ellipse cx="65" cy="61.5" rx="4.7" ry="5.9" fill={iris} />
          <ellipse cx="95" cy="61.5" rx="4.7" ry="5.9" fill={iris} />
          <circle cx="65" cy="61" r="2.4" fill="#0f172a" />
          <circle cx="95" cy="61" r="2.4" fill="#0f172a" />
          <ellipse cx="65" cy="65" rx="2.8" ry="1.4" fill={irisLo} opacity="0.7" />
          <ellipse cx="95" cy="65" rx="2.8" ry="1.4" fill={irisLo} opacity="0.7" />
          <circle cx="62.6" cy="58.2" r="2" fill="#ffffff" />
          <circle cx="92.6" cy="58.2" r="2" fill="#ffffff" />
          <path d="M57 58 Q65 53 72 57" stroke="#182032" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <path d="M103 58 Q95 53 88 57" stroke="#182032" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case 8: // Delicate Round Scholar Glasses
      return (
        <g>
          {stdBrows}
          <circle cx="65" cy="61" r="4.3" fill="#182032" />
          <circle cx="95" cy="61" r="4.3" fill="#182032" />
          <circle cx="63.5" cy="59.3" r="1.5" fill="#fff" />
          <circle cx="93.5" cy="59.3" r="1.5" fill="#fff" />
          <circle cx="65" cy="61" r="10.2" fill="rgba(224,242,254,0.22)" stroke="#334155" strokeWidth="2" />
          <circle cx="95" cy="61" r="10.2" fill="rgba(224,242,254,0.22)" stroke="#334155" strokeWidth="2" />
          <path d="M75.2 61 Q80 59.5 84.8 61" fill="none" stroke="#334155" strokeWidth="2" />
        </g>
      );
    case 9: // Stylish Square Frames
      return (
        <g>
          {stdBrows}
          <circle cx="65" cy="61" r="4.1" fill="#182032" />
          <circle cx="95" cy="61" r="4.1" fill="#182032" />
          <circle cx="63.6" cy="59.5" r="1.4" fill="#fff" />
          <circle cx="93.6" cy="59.5" r="1.4" fill="#fff" />
          <rect x="53.5" y="54" width="22" height="14" rx="4" fill="rgba(255,255,255,0.16)" stroke="#78350f" strokeWidth="2.2" />
          <rect x="84.5" y="54" width="22" height="14" rx="4" fill="rgba(255,255,255,0.16)" stroke="#78350f" strokeWidth="2.2" />
          <line x1="75.5" y1="59.5" x2="84.5" y2="59.5" stroke="#78350f" strokeWidth="2.2" />
        </g>
      );
    case 10: // Tinted Aviator Shades
      return (
        <g>
          {stdBrows}
          <path d="M52 55 H77 L75 67 Q64 72 54 66 Z" fill="#0f766e" fillOpacity="0.88" stroke="#f59e0b" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M83 55 H108 L106 66 Q96 72 85 67 Z" fill="#0f766e" fillOpacity="0.88" stroke="#f59e0b" strokeWidth="1.9" strokeLinejoin="round" />
          <line x1="77" y1="57" x2="83" y2="57" stroke="#f59e0b" strokeWidth="2" />
          <line x1="57" y1="58" x2="63" y2="65" stroke="#fff" strokeWidth="1.7" opacity="0.5" strokeLinecap="round" />
          <line x1="88" y1="58" x2="94" y2="65" stroke="#fff" strokeWidth="1.7" opacity="0.5" strokeLinecap="round" />
        </g>
      );
    case 11: // VIP Gold-Black Shades
      return (
        <g>
          <rect x="51" y="53.5" width="26" height="15.5" rx="5.5" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.9" />
          <rect x="83" y="53.5" width="26" height="15.5" rx="5.5" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.9" />
          <line x1="77" y1="59" x2="83" y2="59" stroke="#fbbf24" strokeWidth="2.4" />
          <line x1="56" y1="57" x2="64" y2="65" stroke="#fff" strokeWidth="1.8" opacity="0.45" strokeLinecap="round" />
          <line x1="88" y1="57" x2="96" y2="65" stroke="#fff" strokeWidth="1.8" opacity="0.45" strokeLinecap="round" />
        </g>
      );
    case 12: // Enchanting Emerald Cat Eyes
      return (
        <g>
          {stdBrows}
          <path d="M55 60 Q65 54 73 62 Q65 67 55 60 Z" fill="#182032" />
          <path d="M105 60 Q95 54 87 62 Q95 67 105 60 Z" fill="#182032" />
          <ellipse cx="65" cy="60.5" rx="2.4" ry="3.8" fill="#10b981" />
          <ellipse cx="95" cy="60.5" rx="2.4" ry="3.8" fill="#10b981" />
          <circle cx="64" cy="59" r="1.2" fill="#ffffff" />
          <circle cx="94" cy="59" r="1.2" fill="#ffffff" />
        </g>
      );
    case 13: // Sweet Innocent Puppy Eyes
      return (
        <g>
          <g stroke={browColor} strokeWidth="1.9" strokeLinecap="round" fill="none">
            <path d="M58 51 Q65 49 71 48" />
            <path d="M102 51 Q95 49 89 48" />
          </g>
          <ellipse cx="65" cy="62" rx="6" ry="6.5" fill="#291d18" />
          <ellipse cx="95" cy="62" rx="6" ry="6.5" fill="#291d18" />
          <circle cx="63" cy="59" r="2.5" fill="#ffffff" />
          <circle cx="93" cy="59" r="2.5" fill="#ffffff" />
          <circle cx="67.5" cy="64.5" r="1.3" fill="#ffffff" />
          <circle cx="97.5" cy="64.5" r="1.3" fill="#ffffff" />
        </g>
      );
    case 14: // Gentle Serene Dreamy Gaze
      return (
        <g>
          {stdBrows}
          <path d="M57 60 Q65 57 73 60 Q72 66 65 66 Q58 66 57 60 Z" fill="#1e293b" />
          <path d="M87 60 Q95 57 103 60 Q102 66 95 66 Q88 66 87 60 Z" fill="#1e293b" />
          <path d="M56 59.5 Q65 56 74 59.5" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M86 59.5 Q95 56 104 59.5" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="63" cy="62" r="1.6" fill="#fff" />
          <circle cx="93" cy="62" r="1.6" fill="#fff" />
        </g>
      );
    case 15: // Fierce Determined Eyes
      return (
        <g>
          <g stroke={browColor} strokeWidth="2.5" strokeLinecap="round" fill="none">
            <path d="M57 49 L73 53.5" />
            <path d="M103 49 L87 53.5" />
          </g>
          <ellipse cx="65" cy="61.5" rx="5.5" ry="5.5" fill="#ffffff" stroke="#182032" strokeWidth="1.6" />
          <ellipse cx="95" cy="61.5" rx="5.5" ry="5.5" fill="#ffffff" stroke="#182032" strokeWidth="1.6" />
          <circle cx="65.5" cy="61.5" r="3.4" fill="#b91c1c" />
          <circle cx="94.5" cy="61.5" r="3.4" fill="#b91c1c" />
          <circle cx="65.5" cy="61.5" r="1.6" fill="#0f172a" />
          <circle cx="94.5" cy="61.5" r="1.6" fill="#0f172a" />
          <circle cx="63.8" cy="59.8" r="1.3" fill="#fff" />
          <circle cx="92.8" cy="59.8" r="1.3" fill="#fff" />
        </g>
      );
    case 16: // Wide Surprised O_O
      return (
        <g>
          <g stroke={browColor} strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M58 48 Q65 44 72 48" />
            <path d="M88 48 Q95 44 102 48" />
          </g>
          <circle cx="65" cy="61" r="6.8" fill="#ffffff" stroke="#182032" strokeWidth="1.8" />
          <circle cx="95" cy="61" r="6.8" fill="#ffffff" stroke="#182032" strokeWidth="1.8" />
          <circle cx="65" cy="61" r="3.2" fill="#182032" />
          <circle cx="95" cy="61" r="3.2" fill="#182032" />
          <circle cx="63.5" cy="59.5" r="1.3" fill="#fff" />
          <circle cx="93.5" cy="59.5" r="1.3" fill="#fff" />
        </g>
      );
    case 17: // Sweet Ruby Heart Reflections
      return (
        <g>
          {stdBrows}
          <ellipse cx="65" cy="61" rx="6.2" ry="6.5" fill="#1e1b2e" />
          <ellipse cx="95" cy="61" rx="6.2" ry="6.5" fill="#1e1b2e" />
          <path d="M65 64.5 C65 64.5 60 61.3 60 58.6 C60 57 61.3 56 62.8 56 C63.9 56 64.6 56.7 65 57.6 C65.4 56.7 66.1 56 67.2 56 C68.7 56 70 57 70 58.6 C70 61.3 65 64.5 65 64.5 Z" fill="#fb7185" />
          <path d="M95 64.5 C95 64.5 90 61.3 90 58.6 C90 57 91.3 56 92.8 56 C93.9 56 94.6 56.7 95 57.6 C95.4 56.7 96.1 56 97.2 56 C98.7 56 100 57 100 58.6 C100 61.3 95 64.5 95 64.5 Z" fill="#fb7185" />
          <circle cx="62.5" cy="58" r="1.2" fill="#fff" />
          <circle cx="92.5" cy="58" r="1.2" fill="#fff" />
        </g>
      );
    case 18: // Aristocratic Gold Monocle
      return (
        <g>
          <path d="M57 51 Q65 48 72 51" stroke={browColor} strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <path d="M88 48 Q95 45 103 49" stroke={browColor} strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <circle cx="65" cy="61" r="4.6" fill="#182032" />
          <circle cx="95" cy="61" r="4.6" fill="#182032" />
          <circle cx="63.5" cy="59.2" r="1.6" fill="#fff" />
          <circle cx="93.5" cy="59.2" r="1.6" fill="#fff" />
          <circle cx="95" cy="61" r="10.4" fill="rgba(254,249,195,0.22)" stroke="#eab308" strokeWidth="2.1" />
          <path d="M105.5 62 Q108 75 102 86" fill="none" stroke="#eab308" strokeWidth="1.3" strokeDasharray="2 2" />
        </g>
      );
    case 19: // Cute Pastel Heart Sunglasses
    default:
      return (
        <g>
          <path d="M65 71 C65 71 51 64 51 56 C51 51.5 54.8 49 58.8 49 C61.8 49 63.8 50.8 65 53.2 C66.2 50.8 68.2 49 71.2 49 C75.2 49 79 51.5 79 56 C79 64 65 71 65 71 Z" fill="#f43f5e" fillOpacity="0.9" stroke="#fff1f2" strokeWidth="1.8" />
          <path d="M95 71 C95 71 81 64 81 56 C81 51.5 84.8 49 88.8 49 C91.8 49 93.8 50.8 95 53.2 C96.2 50.8 98.2 49 101.2 49 C105.2 49 109 51.5 109 56 C109 64 95 71 95 71 Z" fill="#f43f5e" fillOpacity="0.9" stroke="#fff1f2" strokeWidth="1.8" />
          <line x1="78" y1="56" x2="82" y2="56" stroke="#fff1f2" strokeWidth="2" />
        </g>
      );
  }
}

/**
 * 20 Clean Delicate Chibi Nose & Cheek Accent Styles.
 */
export function renderNose(nose: number, skinShade: string): React.ReactNode {
  switch (nose) {
    case 0: // Subtle Dot
      return <circle cx="80" cy="71" r="1.8" fill={skinShade} opacity="0.9" />;
    case 1: // Fine Curved Shadow
      return <path d="M78.5 71 Q80 73 82 71" fill="none" stroke={skinShade} strokeWidth="2" strokeLinecap="round" />;
    case 2: // Compact Soft L
      return <path d="M80 66 L78.5 72 L82 72" fill="none" stroke={skinShade} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />;
    case 3: // Cute Upturned
      return <path d="M77.5 71.5 Q80 68.5 82.5 71.5" fill="none" stroke={skinShade} strokeWidth="2" strokeLinecap="round" />;
    case 4: // Fine Bridge
      return <path d="M80 64.5 V71.5" fill="none" stroke={skinShade} strokeWidth="1.8" strokeLinecap="round" />;
    case 5: // Small Soft Button
      return <ellipse cx="80" cy="71" rx="2.8" ry="2" fill={skinShade} opacity="0.72" />;
    case 6: // Gentle Freckles
      return (
        <g>
          <circle cx="80" cy="71" r="1.6" fill={skinShade} />
          <g fill="#b45309" opacity="0.45">
            <circle cx="57" cy="71" r="1.1" />
            <circle cx="61" cy="73" r="1" />
            <circle cx="60" cy="69.5" r="0.9" />
            <circle cx="103" cy="71" r="1.1" />
            <circle cx="99" cy="73" r="1" />
            <circle cx="100" cy="69.5" r="0.9" />
          </g>
        </g>
      );
    case 7: // Rosy Warm Glow Nose
      return (
        <g>
          <ellipse cx="80" cy="71" rx="3" ry="2" fill="#fb7185" opacity="0.38" />
          <circle cx="79" cy="70.2" r="0.9" fill="#fff" opacity="0.7" />
        </g>
      );
    case 8: // Compact Mini Band-Aid
      return (
        <g>
          <rect x="74" y="68" width="12" height="5" rx="2.4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.1" />
          <rect x="78" y="68.8" width="4" height="3.4" rx="0.8" fill="#fde68a" />
        </g>
      );
    case 9: // Minimalist Anime Shadow Triangle
      return <polygon points="80,67.5 78,72.2 82,72.2" fill={skinShade} opacity="0.85" />;
    case 10: // Dainty Pink Kitty Nose
      return <path d="M77.8 69.8 H82.2 L80 72.5 Z" fill="#fb7185" stroke="#be123c" strokeWidth="0.6" strokeLinejoin="round" />;
    case 11: // Pastel Bunny Tip
      return <ellipse cx="80" cy="70.8" rx="2.4" ry="1.8" fill="#f9a8d4" stroke="#db2777" strokeWidth="0.7" />;
    case 12: // Left Cheek Beauty Mark
      return (
        <g>
          <circle cx="80" cy="71" r="1.5" fill={skinShade} />
          <circle cx="60" cy="74" r="1.3" fill="#3b261d" opacity="0.85" />
        </g>
      );
    case 13: // Under-Eye Beauty Mark
      return (
        <g>
          <circle cx="80" cy="71" r="1.5" fill={skinShade} />
          <circle cx="99" cy="68.5" r="1.3" fill="#3b261d" opacity="0.85" />
        </g>
      );
    case 14: // 3D Specular Nose Highlight
      return (
        <g>
          <ellipse cx="80" cy="71" rx="2.2" ry="1.6" fill={skinShade} opacity="0.65" />
          <ellipse cx="79.5" cy="68" rx="1.2" ry="2.8" fill="#ffffff" opacity="0.45" />
        </g>
      );
    case 15: // Sweet Cheek Sparkles
      return (
        <g>
          <circle cx="80" cy="71" r="1.5" fill={skinShade} />
          <circle cx="57" cy="72" r="1.4" fill="#ffffff" opacity="0.85" />
          <circle cx="103" cy="72" r="1.4" fill="#ffffff" opacity="0.85" />
        </g>
      );
    case 16: // Refined Vertical Bridge
      return (
        <g stroke={skinShade} strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M80 63.5 V70" />
          <path d="M78 72 H82" />
        </g>
      );
    case 17: // Tiny Gold Cheek Star
      return (
        <g>
          <circle cx="80" cy="71" r="1.5" fill={skinShade} />
          <path d="M101 70 L102 72.5 L104.5 73 L102.5 74.5 L103 77 L101 75.5 L99 77 L99.5 74.5 L97.5 73 L100 72.5 Z" fill="#facc15" />
        </g>
      );
    case 18: // Subtle Sporty Cheek Stripes
      return (
        <g>
          <circle cx="80" cy="71" r="1.6" fill={skinShade} />
          <line x1="53" y1="71" x2="59" y2="71" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          <line x1="101" y1="71" x2="107" y2="71" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case 19: // Ultra-Clean Chibi Highlight
    default:
      return <ellipse cx="80" cy="70.5" rx="1.8" ry="1.1" fill="#ffffff" opacity="0.52" />;
  }
}

/**
 * 20 Harmonious Expressive Mouths.
 */
export function renderMouth(mouth: number, hairFill: string): React.ReactNode {
  switch (mouth) {
    case 0: // Soft Happy Smile
      return <path d="M72 80.5 Q80 87 88 80.5" fill="none" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" />;
    case 1: // Joyful Open Smile
      return (
        <g>
          <path d="M70 79 Q80 91 90 79 Z" fill="#be123c" stroke="#7f1d1d" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M73 80 H87 L86 82.8 H74 Z" fill="#ffffff" />
          <ellipse cx="80" cy="86" rx="4.5" ry="2.2" fill="#fda4af" />
        </g>
      );
    case 2: // Gentle Serene Smile
      return <path d="M74 82 Q80 85 86 82" fill="none" stroke="#7c2d12" strokeWidth="2.1" strokeLinecap="round" />;
    case 3: // Cool Smirk
      return <path d="M73 83 Q82 84 89 79" fill="none" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" />;
    case 4: // Kitty :3
      return (
        <path
          d="M72 81.5 Q76 85.5 80 81 Q84 85.5 88 81.5"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 5: // Surprised O
      return <ellipse cx="80" cy="82.5" rx="3.8" ry="4.5" fill="#be123c" stroke="#7f1d1d" strokeWidth="1.5" />;
    case 6: // Sweet Shy Grin + Dimples
      return (
        <g>
          <path d="M74 81 Q80 85.5 86 81" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="71.5" cy="80.5" r="0.9" fill="#9a3412" opacity="0.6" />
          <circle cx="88.5" cy="80.5" r="0.9" fill="#9a3412" opacity="0.6" />
        </g>
      );
    case 7: // Cute Tiny Fang
      return (
        <g>
          <path d="M72 80.5 Q80 87 88 80.5" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="83.5,82.5 86.5,82.5 85,86.2" fill="#ffffff" stroke="#7c2d12" strokeWidth="0.9" />
        </g>
      );
    case 8: // Playful Tongue Out
      return (
        <g>
          <path d="M72 80 Q80 86.5 88 80" fill="none" stroke="#7c2d12" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M77 83.2 C77 89, 83 89, 83 83.2 Z" fill="#fb7185" stroke="#be123c" strokeWidth="1.1" />
        </g>
      );
    case 9: // Rosy Pout Lips
      return (
        <g>
          <ellipse cx="80" cy="82" rx="5.2" ry="2.6" fill="#fb7185" opacity="0.82" />
          <path d="M75.5 81.8 Q80 83.4 84.5 81.8" fill="none" stroke="#9f1239" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case 10: // Cheerful Big D Grin
      return (
        <g>
          <path d="M71 79.5 H89 C88 87, 72 87, 71 79.5 Z" fill="#ffffff" stroke="#7c2d12" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      );
    case 11: // Shy Wavy Mouth
      return (
        <path
          d="M73 82 Q76.5 80 80 82 Q83.5 84 87 82"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      );
    case 12: // Sweet Lollipop Smile
      return (
        <g>
          <path d="M73 81 Q80 86 87 81" fill="none" stroke="#7c2d12" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="87" y1="83.5" x2="96" y2="91" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="97" cy="92" r="4.2" fill="#f43f5e" stroke="#fff" strokeWidth="1.2" />
        </g>
      );
    case 13: // Refined Gentleman Mustache
      return (
        <g>
          <path d="M74 84.5 Q80 87 86 84.5" fill="none" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M80 80.5 C76 77.5, 69 78.5, 67 82 C71 83, 76.5 82.8, 80 81.5 C83.5 82.8, 89 83, 93 82 C91 78.5, 84 77.5, 80 80.5 Z"
            fill={hairFill}
          />
        </g>
      );
    case 14: // Tidy Goatee + Warm Smile
      return (
        <g>
          <path d="M73 80.5 Q80 86 87 80.5" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M74 88 Q80 94 86 88 Q80 91 74 88 Z" fill={hairFill} opacity="0.88" />
        </g>
      );
    case 15: // Whistling Happy
      return (
        <g>
          <circle cx="80" cy="82" r="3" fill="#be123c" />
          <path d="M89 79 L93 77 M91 82 L95 82" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 16: // Lucky Clover Leaf Straw
      return (
        <g>
          <path d="M73 82 Q80 85.5 87 82" fill="none" stroke="#7c2d12" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M86 83 Q92 86 96 81" fill="none" stroke="#16a34a" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="96.5" cy="80.5" r="2.2" fill="#4ade80" />
        </g>
      );
    case 17: // Charming Ruby Lipstick
      return (
        <g>
          <path d="M72 81.5 Q76 78.5 80 80 Q84 78.5 88 81.5 Q80 86.5 72 81.5 Z" fill="#e11d48" />
          <path d="M73.5 81.5 Q80 84 86.5 81.5" fill="none" stroke="#fff" strokeWidth="0.9" opacity="0.65" />
        </g>
      );
    case 18: // Calm Cool Expression
      return <line x1="74" y1="82.5" x2="86" y2="82.5" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />;
    case 19: // Radiant Dimple Smile
    default:
      return (
        <g>
          <path d="M71 80 Q80 89 89 80" fill="none" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M69 79 Q68 82 70 84" fill="none" stroke="#9a3412" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
          <path d="M91 79 Q92 82 90 84" fill="none" stroke="#9a3412" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        </g>
      );
  }
}

/**
 * 20 Harmoniously Fitted Head Accessories aligned to Chibi head contour (80, 20..60).
 */
export function renderAccessory(accessory: number): React.ReactNode {
  switch (accessory) {
    case 0:
      return null;
    case 1: // Royal Tycoon Crown
      return (
        <g>
          <path
            d="M59 25 L62 9 L72 19 L80 6 L88 19 L98 9 L101 25 Z"
            fill="#fbbf24"
            stroke="#92400e"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="80" cy="18" r="2.8" fill="#e11d48" stroke="#fff" strokeWidth="0.9" />
          <circle cx="67" cy="20" r="2" fill="#38bdf8" stroke="#fff" strokeWidth="0.8" />
          <circle cx="93" cy="20" r="2" fill="#38bdf8" stroke="#fff" strokeWidth="0.8" />
        </g>
      );
    case 2: // Fitted Baseball Cap
      return (
        <g>
          <path d="M45 35 C47 14, 113 14, 115 35 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="1.6" />
          <path d="M43 35 H129 C125 41, 105 41, 90 38 H43 Z" fill="#0369a1" stroke="#0c4a6e" strokeWidth="1.3" />
          <circle cx="80" cy="24" r="4.5" fill="#fde047" />
        </g>
      );
    case 3: // Cozy French Artist Beret
      return (
        <g transform="rotate(-10 80 24)">
          <ellipse cx="78" cy="24" rx="34" ry="12" fill="#be123c" stroke="#881337" strokeWidth="1.6" />
          <path d="M78 12 L81 7" stroke="#881337" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M52 24 Q78 30 104 24" fill="none" stroke="#881337" strokeWidth="2.4" />
        </g>
      );
    case 4: // Graceful Vietnamese Nón Lá
      return (
        <g>
          <path
            d="M27 36 L80 6 L133 36 Q80 43 27 36 Z"
            fill="#fde68a"
            stroke="#b45309"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M45 28 Q80 33 115 28" fill="none" stroke="#d97706" strokeWidth="1.3" opacity="0.6" />
          <path d="M60 19 Q80 23 100 19" fill="none" stroke="#d97706" strokeWidth="1.3" opacity="0.6" />
          <path d="M49 38 Q48 76 61 92" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" />
          <path d="M111 38 Q112 76 99 92" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 5: // Sleek Gaming Headphones
      return (
        <g>
          <path d="M41 61 C41 14, 119 14, 119 61" fill="none" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M41 61 C41 14, 119 14, 119 61" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="34" y="51" width="11" height="22" rx="5.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <rect x="115" y="51" width="11" height="22" rx="5.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="39.5" cy="62" r="2.6" fill="#22d3ee" />
          <circle cx="120.5" cy="62" r="2.6" fill="#22d3ee" />
        </g>
      );
    case 6: // Adorable Cat-Ear Headband
      return (
        <g>
          <path d="M47 36 Q80 22 113 36" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <polygon points="48,32 54,10 68,26" fill="#1e293b" stroke="#334155" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="53,27 56,15 64,25" fill="#fda4af" />
          <polygon points="112,32 106,10 92,26" fill="#1e293b" stroke="#334155" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="107,27 104,15 96,25" fill="#fda4af" />
        </g>
      );
    case 7: // Pastel Bunny-Ear Headband
      return (
        <g>
          <path d="M50 32 Q80 22 110 32" fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="64" cy="14" rx="6.5" ry="13" transform="rotate(-12 64 14)" fill="#fdf2f8" stroke="#ec4899" strokeWidth="1.6" />
          <ellipse cx="64" cy="15" rx="3.2" ry="8" transform="rotate(-12 64 15)" fill="#f9a8d4" />
          <ellipse cx="96" cy="14" rx="6.5" ry="13" transform="rotate(12 96 14)" fill="#fdf2f8" stroke="#ec4899" strokeWidth="1.6" />
          <ellipse cx="96" cy="15" rx="3.2" ry="8" transform="rotate(12 96 15)" fill="#f9a8d4" />
        </g>
      );
    case 8: // Spring Blossom Flower Crown
      return (
        <g>
          <path d="M46 37 Q80 26 114 37" fill="none" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" />
          {[
            { x: 54, y: 34, c: '#f43f5e' },
            { x: 67, y: 29, c: '#fbbf24' },
            { x: 80, y: 27, c: '#f472b6' },
            { x: 93, y: 29, c: '#a855f7' },
            { x: 106, y: 34, c: '#fb7185' },
          ].map((f, i) => (
            <g key={i}>
              <circle cx={f.x} cy={f.y} r="5" fill={f.c} stroke="#fff" strokeWidth="1" />
              <circle cx={f.x} cy={f.y} r="1.8" fill="#fef08a" />
            </g>
          ))}
        </g>
      );
    case 9: // Classic Satin Hair Bow
      return (
        <g>
          <path d="M80 24 C67 11, 51 15, 57 27 C62 32, 74 29, 80 24 Z" fill="#e11d48" stroke="#fff" strokeWidth="1.4" />
          <path d="M80 24 C93 11, 109 15, 103 27 C98 32, 86 29, 80 24 Z" fill="#e11d48" stroke="#fff" strokeWidth="1.4" />
          <circle cx="80" cy="24" r="4.8" fill="#9f1239" stroke="#fff" strokeWidth="1.3" />
        </g>
      );
    case 10: // Sailor Cap
      return (
        <g>
          <ellipse cx="80" cy="21" rx="31" ry="10.5" fill="#f8fafc" stroke="#1e3a8a" strokeWidth="2" />
          <rect x="54" y="24.5" width="52" height="7" rx="3.5" fill="#1d4ed8" />
          <circle cx="80" cy="28" r="3" fill="#fbbf24" />
        </g>
      );
    case 11: // Cozy Witch Hat
      return (
        <g>
          <ellipse cx="80" cy="30" rx="40" ry="7.5" fill="#4c1d95" stroke="#c084fc" strokeWidth="1.8" />
          <path d="M54 30 Q74 8 83 4 L104 30 Z" fill="#6b21a8" stroke="#c084fc" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M60 25 Q80 29 100 25" fill="none" stroke="#fbbf24" strokeWidth="3" />
        </g>
      );
    case 12: // Sporty Headband
      return (
        <g>
          <path d="M45 41 Q80 35 115 41 L114 48 Q80 42 46 48 Z" fill="#0d9488" stroke="#fff" strokeWidth="1.3" />
          <circle cx="80" cy="41.5" r="3" fill="#fde047" />
        </g>
      );
    case 13: // Western Explorer Hat
      return (
        <g>
          <path d="M34 33 Q80 42 126 33 Q115 26 104 27 L98 13 Q80 18 62 13 L56 27 Q45 26 34 33 Z" fill="#92400e" stroke="#451a03" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M57 27 Q80 31 103 27" fill="none" stroke="#fbbf24" strokeWidth="3" />
        </g>
      );
    case 14: // Pilot Forehead Goggles
      return (
        <g>
          <path d="M44 37 Q80 32 116 37" fill="none" stroke="#78350f" strokeWidth="4" />
          <rect x="55" y="29" width="21" height="14" rx="5" fill="#bae6fd" stroke="#b45309" strokeWidth="2.2" />
          <rect x="84" y="29" width="21" height="14" rx="5" fill="#bae6fd" stroke="#b45309" strokeWidth="2.2" />
          <line x1="76" y1="36" x2="84" y2="36" stroke="#b45309" strokeWidth="2.4" />
          <line x1="59" y1="32" x2="64" y2="39" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="88" y1="32" x2="93" y2="39" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 15: // Glowing Angel Halo
      return (
        <g>
          <ellipse cx="80" cy="11" rx="22" ry="5.5" fill="none" stroke="#fef08a" strokeWidth="4.2" opacity="0.55" />
          <ellipse cx="80" cy="11" rx="22" ry="5.5" fill="none" stroke="#facc15" strokeWidth="2.4" />
        </g>
      );
    case 16: // Playful Mini Devil Horns
      return (
        <g>
          <path d="M54 31 C47 22, 50 11, 58 10 C56 17, 60 22, 63 26 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M106 31 C113 22, 110 11, 102 10 C104 17, 100 22, 97 26 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      );
    case 17: // Pirate / Street Bandana Knot
      return (
        <g>
          <path d="M44 43 C46 21, 114 21, 116 43 Q80 35 44 43 Z" fill="#e11d48" stroke="#881337" strokeWidth="1.5" />
          <circle cx="116" cy="40" r="4" fill="#be123c" stroke="#881337" strokeWidth="1.2" />
          <path d="M119 40 L128 36 L124 44 Z" fill="#e11d48" />
          <path d="M119 42 L127 48 L121 50 Z" fill="#be123c" />
        </g>
      );
    case 18: // Twin Golden Star Hairpins
      return (
        <g>
          <path d="M56 36 L58 41 L63 41.5 L59 44.5 L60 49.5 L56 47 L52 49.5 L53 44.5 L49 41.5 L54 41 Z" fill="#fde047" stroke="#b45309" strokeWidth="1.1" />
          <path d="M104 36 L106 41 L111 41.5 L107 44.5 L108 49.5 L104 47 L100 49.5 L101 44.5 L97 41.5 L102 41 Z" fill="#fde047" stroke="#b45309" strokeWidth="1.1" />
        </g>
      );
    case 19: // Scholar Graduation Cap
    default:
      return (
        <g>
          <rect x="57" y="21" width="46" height="10" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="80,7 120,18 80,27 40,18" fill="#0f172a" stroke="#334155" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M80 17 L111 22 L113 36" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="113" cy="37" r="2.8" fill="#f59e0b" />
        </g>
      );
  }
}
