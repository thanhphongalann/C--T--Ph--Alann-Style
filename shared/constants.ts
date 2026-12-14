import type { ColorGroupId, IslandId, RoomSettings } from './types.js';

export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  maxPlayers: 4,
  startingCash: 2500,
  passGoBonus: 300,
  matchDurationMinutes: 20,
};

export const START_TILE_STT = 1;
export const DESERTED_TILE_STT = 11; // Corner 2: Đảo hoang
export const FESTIVAL_TILE_STT = 21; // Corner 3: Sự kiện (x2 giá thuê)
export const TRAVEL_TILE_STT = 31; // Corner 4: Du lịch (đi tới ô bất kỳ)

export const LAND_GO_EXACT_BONUS = 400;
export const FESTIVAL_EMPTY_BONUS = 150;
export const PARKING_BASE_REWARD = 150; // Tax jackpot pool (awarded via events/GO)
export const DESERTED_BAIL_COST = 150;
export const MAX_MAROONED_TURNS = 3;
export const MAX_HOUSE_LEVEL = 4; // 1..3 = nhà, 4 = Biểu tượng / Kỳ quan tỉnh!
export const ISLAND_TAKEOVER_MULTIPLIER = 1.6;
export const CITY_TAKEOVER_MULTIPLIER = 1.5;
export const COLOR_SETS_TO_WIN = 3; // Đủ 3 bộ màu (Triple Monopoly)

export const PLAYER_COLORS = [
  '#f43f5e', // Rose
  '#38bdf8', // Sky
  '#f59e0b', // Amber
  '#a855f7', // Purple
  '#10b981', // Emerald
  '#fb7185', // Coral
];

export const PLAYER_AVATARS = ['🧭', '⛵', '🐉', '🏯', '👑', '🦊', '🐯', '🦩'];

export const ISLAND_META: Record<
  IslandId,
  {
    id: IslandId;
    label: string;
    name: string;
    tileStt: number;
    accent: string;
    glow: string;
    bg: string;
  }
> = {
  'island-1': {
    id: 'island-1',
    label: 'Đảo 1',
    name: 'Đảo Lam',
    tileStt: 6,
    accent: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.45)',
    bg: 'linear-gradient(135deg, #083344 0%, #0e7490 100%)',
  },
  'island-2': {
    id: 'island-2',
    label: 'Đảo 2',
    name: 'Đảo San Hô',
    tileStt: 16,
    accent: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.45)',
    bg: 'linear-gradient(135deg, #4c0519 0%, #be123c 100%)',
  },
  'island-3': {
    id: 'island-3',
    label: 'Đảo 3',
    name: 'Đảo Gió',
    tileStt: 26,
    accent: '#34d399',
    glow: 'rgba(52, 211, 153, 0.45)',
    bg: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
  },
  'island-4': {
    id: 'island-4',
    label: 'Đảo 4',
    name: 'Đảo Mây',
    tileStt: 36,
    accent: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.45)',
    bg: 'linear-gradient(135deg, #3b0764 0%, #7e22ce 100%)',
  },
};

export const COLOR_GROUP_META: Record<
  ColorGroupId,
  {
    id: ColorGroupId;
    label: string;
    hex: string;
    soft: string;
    tileStts: number[];
  }
> = {
  teal: {
    id: 'teal',
    label: 'Đông Bắc',
    hex: '#14b8a6',
    soft: 'rgba(20, 184, 166, 0.22)',
    tileStts: [2, 4],
  },
  sky: {
    id: 'sky',
    label: 'Đồng Bằng Bắc',
    hex: '#38bdf8',
    soft: 'rgba(56, 189, 248, 0.22)',
    tileStts: [7, 9, 10],
  },
  pink: {
    id: 'pink',
    label: 'Thủ Đô & Vịnh',
    hex: '#ec4899',
    soft: 'rgba(236, 72, 153, 0.22)',
    tileStts: [12, 13, 15],
  },
  orange: {
    id: 'orange',
    label: 'Bắc Trung Bộ',
    hex: '#f97316',
    soft: 'rgba(249, 115, 22, 0.22)',
    tileStts: [17, 19, 20],
  },
  red: {
    id: 'red',
    label: 'Di Sản Miền Trung',
    hex: '#ef4444',
    soft: 'rgba(239, 68, 68, 0.22)',
    tileStts: [22, 24, 25],
  },
  yellow: {
    id: 'yellow',
    label: 'Biển & Tây Nguyên',
    hex: '#eab308',
    soft: 'rgba(234, 179, 8, 0.24)',
    tileStts: [27, 28, 29],
  },
  green: {
    id: 'green',
    label: 'Miền Tây & Nam Bộ',
    hex: '#22c55e',
    soft: 'rgba(34, 197, 94, 0.22)',
    tileStts: [32, 33, 35],
  },
  purple: {
    id: 'purple',
    label: 'Trung Tâm Phía Nam',
    hex: '#a855f7',
    soft: 'rgba(168, 85, 247, 0.24)',
    tileStts: [38, 40],
  },
};

export const ALL_ISLAND_IDS: IslandId[] = [
  'island-1',
  'island-2',
  'island-3',
  'island-4',
];

export const ALL_COLOR_GROUPS: ColorGroupId[] = [
  'teal',
  'sky',
  'pink',
  'orange',
  'red',
  'yellow',
  'green',
  'purple',
];

export const WIN_CONDITIONS_META = [
  {
    stt: 1,
    key: 'four_islands',
    title: 'Đủ 4 Đảo du lịch',
    description: 'Sở hữu trọn 4 đảo chính (Lam, San Hô, Gió, Mây)',
  },
  {
    stt: 2,
    key: 'three_color_sets',
    title: 'Đủ 3 Bộ màu tỉnh thành',
    description: 'Sở hữu trọn vẹn 3 cụm màu bất kỳ trong 22 tỉnh/thành phố Việt Nam',
  },
  {
    stt: 3,
    key: 'last_standing',
    title: 'Đối thủ phá sản',
    description: 'Tất cả người chơi khác bị phá sản',
  },
  {
    stt: 4,
    key: 'time_limit',
    title: 'Thắng theo thời gian',
    description: 'Hết giờ, người có tổng tài sản cao nhất chiến thắng',
  },
] as const;

export function formatMoney(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(Math.round(amount));
  return `${sign}${abs.toLocaleString('vi-VN')}K`;
}
