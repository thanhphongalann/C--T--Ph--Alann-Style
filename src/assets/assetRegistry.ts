import { VIETNAMESE_LANDMARKS } from '@shared/landmarksData';
import type { TileDefinition } from '@shared/types';

export interface AssetSlotConfig {
  slotId: string;
  category: 'house' | 'landmark' | 'island' | 'special_tile' | 'vfx';
  label: string;
  imageUrl: string | null;
  aspectRatio?: string;
  recommendedSize?: string;
}

export const HOUSE_ASSET_SLOTS: Record<number, AssetSlotConfig> = {
  1: {
    slotId: 'house-lv1',
    category: 'house',
    label: 'Nhà Cấp 1',
    imageUrl: '/assets/houses/house-lv1.png',
  },
  2: {
    slotId: 'house-lv2',
    category: 'house',
    label: 'Nhà Cấp 2',
    imageUrl: '/assets/houses/house-lv2.png',
  },
  3: {
    slotId: 'house-lv3',
    category: 'house',
    label: 'Khách sạn Cấp 3',
    imageUrl: '/assets/houses/house-lv3-f43f5e.png',
  },
  4: {
    slotId: 'house-villa',
    category: 'house',
    label: 'Biểu tượng / Kỳ quan tỉnh',
    imageUrl: '/assets/houses/house-villa.png',
  },
};

const SUPPORTED_ROOF_KEYS = new Set([
  'f43f5e',
  '38bdf8',
  'f59e0b',
  'a855f7',
  '10b981',
  'f97316',
  'fb7185',
]);

export function getOwnedHouseAssetUrl(
  level: number,
  ownerColor?: string | null,
): string {
  const cleanHex = ownerColor?.replace('#', '').trim().toLowerCase() ?? '';
  const colorKey = SUPPORTED_ROOF_KEYS.has(cleanHex) ? cleanHex : null;
  if (level === 1) {
    return colorKey
      ? `/assets/houses/house-lv1-${colorKey}.png`
      : '/assets/houses/house-lv1.png';
  }
  if (level === 2) {
    return colorKey
      ? `/assets/houses/house-lv2-${colorKey}.png`
      : '/assets/houses/house-lv2.png';
  }
  return colorKey
    ? `/assets/houses/house-lv3-${colorKey}.png`
    : '/assets/houses/house-villa.png';
}

export const LANDMARK_ASSET_SLOTS: Record<string, AssetSlotConfig> =
  Object.fromEntries(
    VIETNAMESE_LANDMARKS.map((lm) => [
      lm.id,
      {
        slotId: lm.assetSlotId,
        category: 'landmark',
        label: `${lm.name} (${lm.province})`,
        imageUrl: `/assets/landmarks/landmark-${String(lm.stt).padStart(2, '0')}.png`,
      },
    ]),
  );

export const SPECIAL_TILE_ASSET_SLOTS: Record<string, AssetSlotConfig> = {
  'tile-start': {
    slotId: 'tile-start',
    category: 'special_tile',
    label: 'Góc 1 — Bắt đầu (#1)',
    imageUrl: '/assets/tiles/tile-start.png',
  },
  'tile-jail-deserted': {
    slotId: 'tile-jail-deserted',
    category: 'special_tile',
    label: 'Góc 2 — Đảo hoang (#11)',
    imageUrl: '/assets/tiles/tile-jail-deserted.png',
  },
  'tile-festival': {
    slotId: 'tile-festival',
    category: 'special_tile',
    label: 'Góc 3 — Sự kiện ×2 & Xây biểu tượng (#21)',
    imageUrl: '/assets/tiles/tile-festival.png',
  },
  'tile-trade-port': {
    slotId: 'tile-trade-port',
    category: 'special_tile',
    label: 'Góc 4 — Du lịch (#31)',
    imageUrl: '/assets/tiles/tile-trade-port.png',
  },
  'tile-go-deserted': {
    slotId: 'tile-go-deserted',
    category: 'special_tile',
    label: 'Đi đến Đảo hoang (#30)',
    imageUrl: '/assets/tiles/tile-go-deserted.png',
  },
  'island-1-main': {
    slotId: 'island-1-main',
    category: 'island',
    label: 'Đảo Lam (#6)',
    imageUrl: '/assets/tiles/island-1-main.png',
  },
  'island-2-main': {
    slotId: 'island-2-main',
    category: 'island',
    label: 'Đảo San Hô (#16)',
    imageUrl: '/assets/tiles/island-2-main.png',
  },
  'island-3-main': {
    slotId: 'island-3-main',
    category: 'island',
    label: 'Đảo Gió (#26)',
    imageUrl: '/assets/tiles/island-3-main.png',
  },
  'island-4-main': {
    slotId: 'island-4-main',
    category: 'island',
    label: 'Đảo Mây (#36)',
    imageUrl: '/assets/tiles/island-4-main.png',
  },
};

export function getTileAssetUrl(tile: TileDefinition): string {
  // Every one of the 22 Vietnamese cities directly renders its unique 3D Landmark miniature!
  if (tile.landmarkId && LANDMARK_ASSET_SLOTS[tile.landmarkId]?.imageUrl) {
    return LANDMARK_ASSET_SLOTS[tile.landmarkId].imageUrl!;
  }

  const direct = SPECIAL_TILE_ASSET_SLOTS[tile.assetSlotId]?.imageUrl;
  if (direct) return direct;

  switch (tile.type) {
    case 'chance':
      return '/assets/tiles/tile-chance.png';
    case 'community':
      return '/assets/tiles/tile-community.png';
    case 'tax':
      return '/assets/tiles/tile-tax.png';
    default:
      return '/assets/tiles/tile-start.png';
  }
}

export const VFX_HOOK_SLOTS = [
  'vfx-dice-roll',
  'vfx-island-capture',
  'vfx-landmark-build',
  'vfx-festival-x2',
  'vfx-travel-flight',
  'vfx-rent-transfer',
  'vfx-jail-slam',
  'vfx-victory-confetti',
] as const;

export type VfxHookId = (typeof VFX_HOOK_SLOTS)[number];
