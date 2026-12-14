export type CharacterPartKey =
  | 'hair'
  | 'hairColor'
  | 'eyes'
  | 'nose'
  | 'mouth'
  | 'shirt'
  | 'pants'
  | 'skin'
  | 'accessory';

export interface CharacterConfig {
  skin: number; // 0..9
  hair: number; // 0..9
  hairColor: number; // 0..9
  eyes: number; // 0..9
  nose: number; // 0..9
  mouth: number; // 0..9
  shirt: number; // 0..9
  pants: number; // 0..9
  accessory: number; // 0..9
}

export interface PartOptionMeta {
  id: number;
  label: string;
  swatch?: string;
  secondarySwatch?: string;
}

export const DEFAULT_CHARACTER: CharacterConfig = {
  skin: 2,
  hair: 0,
  hairColor: 0,
  eyes: 0,
  nose: 0,
  mouth: 0,
  shirt: 0,
  pants: 0,
  accessory: 0,
};

export const CHARACTER_PART_CATEGORIES: Array<{
  key: CharacterPartKey;
  label: string;
  icon: string;
}> = [
  { key: 'hair', label: 'Kiểu tóc', icon: '💇' },
  { key: 'hairColor', label: 'Màu tóc', icon: '🎨' },
  { key: 'eyes', label: 'Mắt', icon: '👀' },
  { key: 'nose', label: 'Mũi', icon: '👃' },
  { key: 'mouth', label: 'Miệng', icon: '👄' },
  { key: 'shirt', label: 'Áo', icon: '👕' },
  { key: 'pants', label: 'Quần', icon: '👖' },
  { key: 'skin', label: 'Màu da', icon: '🧑' },
  { key: 'accessory', label: 'Phụ kiện', icon: '👑' },
];

export const SKIN_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Trắng sứ', swatch: '#fff0e6', secondarySwatch: '#f6d5c0' },
  { id: 1, label: 'Kem sáng', swatch: '#fde0c8', secondarySwatch: '#efc29f' },
  { id: 2, label: 'Tự nhiên', swatch: '#f6c8a4', secondarySwatch: '#e2a67a' },
  { id: 3, label: 'Hồng hào', swatch: '#f7c1b0', secondarySwatch: '#df9987' },
  { id: 4, label: 'Mật ong', swatch: '#e7b181', secondarySwatch: '#cb8d59' },
  { id: 5, label: 'Nắng ấm', swatch: '#d89b67', secondarySwatch: '#b97a46' },
  { id: 6, label: 'Đồng nhẹ', swatch: '#c58352', secondarySwatch: '#a36437' },
  { id: 7, label: 'Caramel', swatch: '#a7683e', secondarySwatch: '#864e2a' },
  { id: 8, label: 'Sô-cô-la', swatch: '#824d2d', secondarySwatch: '#64371d' },
  { id: 9, label: 'Nâu đậm', swatch: '#5e351e', secondarySwatch: '#442412' },
];

export const HAIR_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Ngắn gọn' },
  { id: 1, label: 'Tóc dựng' },
  { id: 2, label: 'Mái rẽ đôi' },
  { id: 3, label: 'Dài thẳng' },
  { id: 4, label: 'Tóc Bob' },
  { id: 5, label: 'Đuôi ngựa' },
  { id: 6, label: 'Hai búi củ tỏi' },
  { id: 7, label: 'Xoăn xù' },
  { id: 8, label: 'Vuốt ngược' },
  { id: 9, label: 'Tết hai bím' },
];

export const HAIR_COLOR_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Đen tuyền', swatch: '#1e2433', secondarySwatch: '#3b455e' },
  { id: 1, label: 'Nâu hạt dẻ', swatch: '#5c3824', secondarySwatch: '#875438' },
  { id: 2, label: 'Vàng mật ong', swatch: '#e5a93c', secondarySwatch: '#fbe088' },
  { id: 3, label: 'Đỏ rượu vang', swatch: '#b91c3a', secondarySwatch: '#f43f5e' },
  { id: 4, label: 'Xanh đại dương', swatch: '#1d4ed8', secondarySwatch: '#60a5fa' },
  { id: 5, label: 'Tím oải hương', swatch: '#7e22ce', secondarySwatch: '#c084fc' },
  { id: 6, label: 'Hồng phấn', swatch: '#db2777', secondarySwatch: '#f9a8d4' },
  { id: 7, label: 'Bạch kim', swatch: '#cbd5e1', secondarySwatch: '#f8fafc' },
  { id: 8, label: 'Xanh ngọc', swatch: '#0d9488', secondarySwatch: '#5eead4' },
  { id: 9, label: 'Cam rực rỡ', swatch: '#ea580c', secondarySwatch: '#fdba74' },
];

export const EYES_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Tròn long lanh' },
  { id: 1, label: 'Cười tít mắt' },
  { id: 2, label: 'Nháy mắt' },
  { id: 3, label: 'Mắt ngôi sao' },
  { id: 4, label: 'Sắc bén ngầu' },
  { id: 5, label: 'Kính cận' },
  { id: 6, label: 'Kính râm VIP' },
  { id: 7, label: 'Mắt to Anime' },
  { id: 8, label: 'Mắt mèo' },
  { id: 9, label: 'Mắt trái tim' },
];

export const NOSE_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Chấm nhỏ' },
  { id: 1, label: 'Chữ L gọn' },
  { id: 2, label: 'Mũi hếch' },
  { id: 3, label: 'Thẳng thanh tú' },
  { id: 4, label: 'Tròn đầy' },
  { id: 5, label: 'Cong mềm mại' },
  { id: 6, label: 'Kèm tàn nhang' },
  { id: 7, label: 'Dán băng cá nhân' },
  { id: 8, label: 'Tam giác cách điệu' },
  { id: 9, label: 'Bóng sáng Chibi' },
];

export const MOUTH_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Cười tươi' },
  { id: 1, label: 'Cười rạng rỡ' },
  { id: 2, label: 'Mỉm cười nhẹ' },
  { id: 3, label: 'Nhếch mép ngầu' },
  { id: 4, label: 'Ngạc nhiên O' },
  { id: 5, label: 'Miệng mèo :3' },
  { id: 6, label: 'Thè lưỡi vui' },
  { id: 7, label: 'Răng nanh nhỏ' },
  { id: 8, label: 'Huýt sáo' },
  { id: 9, label: 'Ria mép quý ông' },
];

export const SHIRT_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Áo thun xanh', swatch: '#0ea5e9', secondarySwatch: '#bae6fd' },
  { id: 1, label: 'Hoodie đỏ', swatch: '#e11d48', secondarySwatch: '#fda4af' },
  { id: 2, label: 'Vest Tỷ Phú', swatch: '#1e293b', secondarySwatch: '#fbbf24' },
  { id: 3, label: 'Sơ mi nơ đỏ', swatch: '#f8fafc', secondarySwatch: '#ef4444' },
  { id: 4, label: 'Bomber thể thao', swatch: '#059669', secondarySwatch: '#ecfdf5' },
  { id: 5, label: 'Áo dài Việt Nam', swatch: '#dc2626', secondarySwatch: '#fde047' },
  { id: 6, label: 'Áo đấu kẻ sọc', swatch: '#f97316', secondarySwatch: '#1e293b' },
  { id: 7, label: 'Len cổ lọ tím', swatch: '#7c3aed', secondarySwatch: '#ddd6fe' },
  { id: 8, label: 'Khoác Denim', swatch: '#2563eb', secondarySwatch: '#f1f5f9' },
  { id: 9, label: 'Áo thủy thủ', swatch: '#f8fafc', secondarySwatch: '#1d4ed8' },
];

export const PANTS_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Jeans xanh', swatch: '#1d4ed8', secondarySwatch: '#60a5fa' },
  { id: 1, label: 'Quần tây đen', swatch: '#0f172a', secondarySwatch: '#475569' },
  { id: 2, label: 'Short kaki', swatch: '#d97706', secondarySwatch: '#fde68a' },
  { id: 3, label: 'Jogger neon', swatch: '#334155', secondarySwatch: '#34d399' },
  { id: 4, label: 'Quần yếm', swatch: '#2563eb', secondarySwatch: '#fbbf24' },
  { id: 5, label: 'Túi hộp rêu', swatch: '#3f6212', secondarySwatch: '#84cc16' },
  { id: 6, label: 'Váy xếp ly đỏ', swatch: '#be123c', secondarySwatch: '#fecdd3' },
  { id: 7, label: 'Ống rộng trắng', swatch: '#e2e8f0', secondarySwatch: '#94a3b8' },
  { id: 8, label: 'Nỉ tím sọc', swatch: '#6d28d9', secondarySwatch: '#f5f3ff' },
  { id: 9, label: 'Lụa vàng kem', swatch: '#fef08a', secondarySwatch: '#f59e0b' },
];

export const ACCESSORY_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Không đeo' },
  { id: 1, label: 'Vương miện' },
  { id: 2, label: 'Mũ lưỡi trai' },
  { id: 3, label: 'Mũ thủy thủ' },
  { id: 4, label: 'Nón lá Việt Nam' },
  { id: 5, label: 'Tai nghe Gaming' },
  { id: 6, label: 'Nơ cài đỏ' },
  { id: 7, label: 'Mũ phù thủy' },
  { id: 8, label: 'Băng đô thể thao' },
  { id: 9, label: 'Mũ cao bồi' },
];

export const OPTIONS_BY_PART: Record<CharacterPartKey, PartOptionMeta[]> = {
  skin: SKIN_OPTIONS,
  hair: HAIR_OPTIONS,
  hairColor: HAIR_COLOR_OPTIONS,
  eyes: EYES_OPTIONS,
  nose: NOSE_OPTIONS,
  mouth: MOUTH_OPTIONS,
  shirt: SHIRT_OPTIONS,
  pants: PANTS_OPTIONS,
  accessory: ACCESSORY_OPTIONS,
};

function clampIndex(val: unknown, fallback = 0): number {
  const n = typeof val === 'number' ? Math.floor(val) : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(9, n));
}

export function sanitizeCharacter(
  input?: Partial<CharacterConfig> | null,
): CharacterConfig {
  if (!input || typeof input !== 'object') return { ...DEFAULT_CHARACTER };
  return {
    skin: clampIndex(input.skin, DEFAULT_CHARACTER.skin),
    hair: clampIndex(input.hair, DEFAULT_CHARACTER.hair),
    hairColor: clampIndex(input.hairColor, DEFAULT_CHARACTER.hairColor),
    eyes: clampIndex(input.eyes, DEFAULT_CHARACTER.eyes),
    nose: clampIndex(input.nose, DEFAULT_CHARACTER.nose),
    mouth: clampIndex(input.mouth, DEFAULT_CHARACTER.mouth),
    shirt: clampIndex(input.shirt, DEFAULT_CHARACTER.shirt),
    pants: clampIndex(input.pants, DEFAULT_CHARACTER.pants),
    accessory: clampIndex(input.accessory, DEFAULT_CHARACTER.accessory),
  };
}

export function randomCharacter(): CharacterConfig {
  const r = () => Math.floor(Math.random() * 10);
  return {
    skin: r(),
    hair: r(),
    hairColor: r(),
    eyes: r(),
    nose: r(),
    mouth: r(),
    shirt: r(),
    pants: r(),
    accessory: r(),
  };
}
