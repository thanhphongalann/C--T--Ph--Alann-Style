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
  skin: number; // 0..19
  hair: number; // 0..19
  hairColor: number; // 0..19
  eyes: number; // 0..19
  nose: number; // 0..19
  mouth: number; // 0..19
  shirt: number; // 0..19
  pants: number; // 0..19
  accessory: number; // 0..19
}

export interface PartOptionMeta {
  id: number;
  label: string;
  swatch?: string;
  secondarySwatch?: string;
}

export const OPTIONS_PER_PART = 20;

export const DEFAULT_CHARACTER: CharacterConfig = {
  skin: 4,
  hair: 0,
  hairColor: 2,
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
  { id: 0, label: 'Trắng sứ hồng', swatch: '#fff1ea', secondarySwatch: '#eec4b3' },
  { id: 1, label: 'Sữa kem sáng', swatch: '#fde7d6', secondarySwatch: '#e5b99b' },
  { id: 2, label: 'Hồng đào nhẹ', swatch: '#fbd8ca', secondarySwatch: '#e0a490' },
  { id: 3, label: 'Trắng ngà ấm', swatch: '#fae0c3', secondarySwatch: '#deb288' },
  { id: 4, label: 'Da tự nhiên', swatch: '#f5cbb0', secondarySwatch: '#d89b77' },
  { id: 5, label: 'Đào mật ấm', swatch: '#f2bfa2', secondarySwatch: '#d18c6b' },
  { id: 6, label: 'Vàng dịu nhẹ', swatch: '#f0c597', secondarySwatch: '#cf9560' },
  { id: 7, label: 'Mật ong sáng', swatch: '#eab488', secondarySwatch: '#c58553' },
  { id: 8, label: 'Kem hạnh nhân', swatch: '#e2aa7e', secondarySwatch: '#bc7c4e' },
  { id: 9, label: 'Nắng vàng dịu', swatch: '#d99d6b', secondarySwatch: '#b2703f' },
  { id: 10, label: 'Đồng sáng', swatch: '#cf8e5c', secondarySwatch: '#a56235' },
  { id: 11, label: 'Caramel ấm', swatch: '#c3804e', secondarySwatch: '#98562b' },
  { id: 12, label: 'Hổ phách dịu', swatch: '#b67143', secondarySwatch: '#894923' },
  { id: 13, label: 'Quế nâu', swatch: '#a56239', secondarySwatch: '#793f1e' },
  { id: 14, label: 'Hạt dẻ ấm', swatch: '#925330', secondarySwatch: '#693419' },
  { id: 15, label: 'Ca cao sữa', swatch: '#804628', secondarySwatch: '#582b14' },
  { id: 16, label: 'Sô-cô-la ngọt', swatch: '#6e3b22', secondarySwatch: '#492210' },
  { id: 17, label: 'Cà phê rang', swatch: '#5c311c', secondarySwatch: '#3c1d0e' },
  { id: 18, label: 'Nâu mun ấm', swatch: '#4a2717', secondarySwatch: '#2f160b' },
  { id: 19, label: 'Ngọc lạnh', swatch: '#f6eef6', secondarySwatch: '#d5c0dc' },
];

export const HAIR_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Layer Hàn Quốc' },
  { id: 1, label: 'Tóc dựng trẻ trung' },
  { id: 2, label: 'Rẽ ngôi lãng tử' },
  { id: 3, label: 'Thẳng dài suôn' },
  { id: 4, label: 'Bob uốn cụp' },
  { id: 5, label: 'Đuôi ngựa năng động' },
  { id: 6, label: 'Hai búi dễ thương' },
  { id: 7, label: 'Xoăn sóng bồng bềnh' },
  { id: 8, label: 'Vuốt lịch lãm' },
  { id: 9, label: 'Tết hai bím' },
  { id: 10, label: 'Mullet cá tính' },
  { id: 11, label: 'Pixie tém gọn' },
  { id: 12, label: 'Búi cao thanh lịch' },
  { id: 13, label: 'Sóng lơi ngang vai' },
  { id: 14, label: 'Buộc hai chùm thấp' },
  { id: 15, label: 'Xoăn bông mềm' },
  { id: 16, label: 'Mái ngố Hime' },
  { id: 17, label: 'Mái lệch quý tộc' },
  { id: 18, label: 'Tết vương miện' },
  { id: 19, label: 'Buộc nửa đầu' },
];

export const HAIR_COLOR_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Đen tuyền', swatch: '#1f2533', secondarySwatch: '#4c5773' },
  { id: 1, label: 'Đen ánh xanh', swatch: '#1c2942', secondarySwatch: '#4a689c' },
  { id: 2, label: 'Nâu sô-cô-la', swatch: '#4a2c20', secondarySwatch: '#85533e' },
  { id: 3, label: 'Nâu hạt dẻ', swatch: '#6d4029', secondarySwatch: '#ad6d4a' },
  { id: 4, label: 'Nâu trà sữa', swatch: '#9c7154', secondarySwatch: '#d4a789' },
  { id: 5, label: 'Vàng mật ong', swatch: '#c98a2c', secondarySwatch: '#f6cb6a' },
  { id: 6, label: 'Vàng rơm sáng', swatch: '#dfb856', secondarySwatch: '#fde59d' },
  { id: 7, label: 'Bạch kim', swatch: '#cbd5e1', secondarySwatch: '#f8fafc' },
  { id: 8, label: 'Xám khói', swatch: '#64748b', secondarySwatch: '#cbd5e1' },
  { id: 9, label: 'Đỏ rượu vang', swatch: '#9f1239', secondarySwatch: '#fb7185' },
  { id: 10, label: 'Đỏ đồng ấm', swatch: '#b93c28', secondarySwatch: '#f28263' },
  { id: 11, label: 'Cam san hô', swatch: '#d95d28', secondarySwatch: '#fca677' },
  { id: 12, label: 'Hồng đào', swatch: '#db5b84', secondarySwatch: '#fbcfe8' },
  { id: 13, label: 'Hồng pastel', swatch: '#e879a8', secondarySwatch: '#fdf2f8' },
  { id: 14, label: 'Tím oải hương', swatch: '#7e3af2', secondarySwatch: '#c4b5fd' },
  { id: 15, label: 'Tím mận đậm', swatch: '#6b21a8', secondarySwatch: '#a855f7' },
  { id: 16, label: 'Xanh coban', swatch: '#1d4ed8', secondarySwatch: '#60a5fa' },
  { id: 17, label: 'Xanh biển dịu', swatch: '#0284c7', secondarySwatch: '#7dd3fc' },
  { id: 18, label: 'Xanh ngọc bích', swatch: '#0f766e', secondarySwatch: '#5eead4' },
  { id: 19, label: 'Xanh bạc hà', swatch: '#2d9d78', secondarySwatch: '#86efac' },
];

export const EYES_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Tròn long lanh' },
  { id: 1, label: 'Cười tít mắt' },
  { id: 2, label: 'Nháy mắt tinh nghịch' },
  { id: 3, label: 'Mắt lấp lánh sao' },
  { id: 4, label: 'Sắc sảo cá tính' },
  { id: 5, label: 'Anime xanh biển' },
  { id: 6, label: 'Anime hổ phách' },
  { id: 7, label: 'Anime ngọc bích' },
  { id: 8, label: 'Kính tròn tri thức' },
  { id: 9, label: 'Kính gọng vuông' },
  { id: 10, label: 'Kính phi công' },
  { id: 11, label: 'Kính râm VIP' },
  { id: 12, label: 'Mắt mèo quyến rũ' },
  { id: 13, label: 'Mắt cún ngây thơ' },
  { id: 14, label: 'Mắt mơ màng dịu' },
  { id: 15, label: 'Mắt quyết tâm' },
  { id: 16, label: 'Tròn ngạc nhiên' },
  { id: 17, label: 'Ánh mắt trái tim' },
  { id: 18, label: 'Kính đơn quý tộc' },
  { id: 19, label: 'Kính mát trái tim' },
];

export const NOSE_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Chấm tinh tế' },
  { id: 1, label: 'Nét cong mảnh' },
  { id: 2, label: 'Chữ L gọn' },
  { id: 3, label: 'Mũi hếch nhẹ' },
  { id: 4, label: 'Sống mũi thanh tú' },
  { id: 5, label: 'Cúc áo nhỏ' },
  { id: 6, label: 'Kèm tàn nhang nhẹ' },
  { id: 7, label: 'Má ửng hồng ấm' },
  { id: 8, label: 'Băng cá nhân nhỏ' },
  { id: 9, label: 'Tối giản Anime' },
  { id: 10, label: 'Mũi mèo nhỏ' },
  { id: 11, label: 'Mũi thỏ pastel' },
  { id: 12, label: 'Nốt ruồi má trái' },
  { id: 13, label: 'Nốt ruồi dưới mắt' },
  { id: 14, label: 'Bóng sáng 3D' },
  { id: 15, label: 'Má lấp lánh kẹo' },
  { id: 16, label: 'Thẳng thanh lịch' },
  { id: 17, label: 'Sticker sao nhỏ' },
  { id: 18, label: 'Vệt thể thao' },
  { id: 19, label: 'Trong suốt Chibi' },
];

export const MOUTH_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Cười tươi nhẹ' },
  { id: 1, label: 'Cười rạng rỡ' },
  { id: 2, label: 'Mỉm cười dịu dàng' },
  { id: 3, label: 'Nhếch mép tự tin' },
  { id: 4, label: 'Miệng mèo :3' },
  { id: 5, label: 'Ngạc nhiên O' },
  { id: 6, label: 'Cười tủm tỉm' },
  { id: 7, label: 'Răng nanh dễ thương' },
  { id: 8, label: 'Thè lưỡi tinh nghịch' },
  { id: 9, label: 'Môi hồng chúm chím' },
  { id: 10, label: 'Cười híp chữ D' },
  { id: 11, label: 'Cười e thẹn' },
  { id: 12, label: 'Ngậm kẹo ngọt' },
  { id: 13, label: 'Ria mép quý ông' },
  { id: 14, label: 'Râu gọn nam tính' },
  { id: 15, label: 'Huýt sáo vui' },
  { id: 16, label: 'Ngậm nhành cỏ' },
  { id: 17, label: 'Son đỏ quyến rũ' },
  { id: 18, label: 'Điềm đạm ngầu' },
  { id: 19, label: 'Lúm đồng tiền' },
];

export const SHIRT_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Thun xanh trời', swatch: '#38bdf8', secondarySwatch: '#e0f2fe' },
  { id: 1, label: 'Hoodie anh đào', swatch: '#e11d48', secondarySwatch: '#ffe4e6' },
  { id: 2, label: 'Vest Tỷ Phú', swatch: '#1e293b', secondarySwatch: '#fbbf24' },
  { id: 3, label: 'Sơ mi nơ đỏ', swatch: '#f8fafc', secondarySwatch: '#e11d48' },
  { id: 4, label: 'Bomber ngọc bích', swatch: '#0d9488', secondarySwatch: '#f8fafc' },
  { id: 5, label: 'Áo dài đỏ vàng', swatch: '#be123c', secondarySwatch: '#fde047' },
  { id: 6, label: 'Áo dài cách tân', swatch: '#0284c7', secondarySwatch: '#fef08a' },
  { id: 7, label: 'Áo Bà Ba khăn rằn', swatch: '#78350f', secondarySwatch: '#fde68a' },
  { id: 8, label: 'Len cổ lọ tím', swatch: '#7c3aed', secondarySwatch: '#ede9fe' },
  { id: 9, label: 'Khoác Denim', swatch: '#2563eb', secondarySwatch: '#f8fafc' },
  { id: 10, label: 'Áo thủy thủ', swatch: '#f8fafc', secondarySwatch: '#1d4ed8' },
  { id: 11, label: 'Blazer kem ấm', swatch: '#e7dcc8', secondarySwatch: '#92400e' },
  { id: 12, label: 'Hoodie tai thỏ hồng', swatch: '#ec4899', secondarySwatch: '#fdf2f8' },
  { id: 13, label: 'Khoác phi công', swatch: '#7c2d12', secondarySwatch: '#fef3c7' },
  { id: 14, label: 'Áo Nhật cổ chéo', swatch: '#312e81', secondarySwatch: '#f43f5e' },
  { id: 15, label: 'Áo đấu cam đen', swatch: '#ea580c', secondarySwatch: '#1e293b' },
  { id: 16, label: 'Váy tay phồng', swatch: '#9333ea', secondarySwatch: '#fce7f3' },
  { id: 17, label: 'Techwear neon', swatch: '#111827', secondarySwatch: '#22d3ee' },
  { id: 18, label: 'Gile len học đường', swatch: '#1e3a8a', secondarySwatch: '#f8fafc' },
  { id: 19, label: 'Áo choàng Hoàng gia', swatch: '#7f1d1d', secondarySwatch: '#fbbf24' },
];

export const PANTS_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Jeans xanh cổ điển', swatch: '#1d4ed8', secondarySwatch: '#60a5fa' },
  { id: 1, label: 'Quần tây đen', swatch: '#0f172a', secondarySwatch: '#475569' },
  { id: 2, label: 'Short kaki ấm', swatch: '#d97706', secondarySwatch: '#fde68a' },
  { id: 3, label: 'Jogger sọc mint', swatch: '#334155', secondarySwatch: '#34d399' },
  { id: 4, label: 'Quần yếm denim', swatch: '#2563eb', secondarySwatch: '#fbbf24' },
  { id: 5, label: 'Túi hộp rêu', swatch: '#3f6212', secondarySwatch: '#84cc16' },
  { id: 6, label: 'Váy xếp ly đỏ đô', swatch: '#9f1239', secondarySwatch: '#fecdd3' },
  { id: 7, label: 'Ống rộng kem sữa', swatch: '#f1e8d8', secondarySwatch: '#a89070' },
  { id: 8, label: 'Quần lụa trắng', swatch: '#f8fafc', secondarySwatch: '#cbd5e1' },
  { id: 9, label: 'Quần lụa đen', swatch: '#1e293b', secondarySwatch: '#64748b' },
  { id: 10, label: 'Váy chữ A navy', swatch: '#1e3a8a', secondarySwatch: '#bfdbfe' },
  { id: 11, label: 'Quần tây caramel', swatch: '#92400e', secondarySwatch: '#fcd34d' },
  { id: 12, label: 'Short jean sáng', swatch: '#3b82f6', secondarySwatch: '#dbeafe' },
  { id: 13, label: 'Váy pastel tím', swatch: '#a855f7', secondarySwatch: '#f3e8ff' },
  { id: 14, label: 'Jogger neon cyan', swatch: '#0f172a', secondarySwatch: '#22d3ee' },
  { id: 15, label: 'Thể thao sọc trắng', swatch: '#1d4ed8', secondarySwatch: '#f8fafc' },
  { id: 16, label: 'Kaki xám tro', swatch: '#475569', secondarySwatch: '#cbd5e1' },
  { id: 17, label: 'Quần yếm nâu be', swatch: '#b45309', secondarySwatch: '#fef3c7' },
  { id: 18, label: 'Túi hộp đen ngầu', swatch: '#18181b', secondarySwatch: '#52525b' },
  { id: 19, label: 'Hoàng gia trắng vàng', swatch: '#fef9c3', secondarySwatch: '#eab308' },
];

export const ACCESSORY_OPTIONS: PartOptionMeta[] = [
  { id: 0, label: 'Không đeo' },
  { id: 1, label: 'Vương miện Tỷ Phú' },
  { id: 2, label: 'Mũ lưỡi trai' },
  { id: 3, label: 'Mũ nồi họa sĩ' },
  { id: 4, label: 'Nón lá Việt Nam' },
  { id: 5, label: 'Tai nghe Gaming' },
  { id: 6, label: 'Bờm tai mèo' },
  { id: 7, label: 'Bờm tai thỏ' },
  { id: 8, label: 'Vòng hoa xuân' },
  { id: 9, label: 'Nơ lụa cổ điển' },
  { id: 10, label: 'Mũ thủy thủ' },
  { id: 11, label: 'Mũ phù thủy' },
  { id: 12, label: 'Băng đô thể thao' },
  { id: 13, label: 'Mũ cao bồi' },
  { id: 14, label: 'Kính phi công trán' },
  { id: 15, label: 'Vòng thiên thần' },
  { id: 16, label: 'Sừng quỷ nhỏ' },
  { id: 17, label: 'Khăn buộc đầu' },
  { id: 18, label: 'Kẹp sao đôi' },
  { id: 19, label: 'Mũ tốt nghiệp' },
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

/**
 * Curated harmonious style presets (so every "Phối đồ sẵn" or harmonious
 * random roll looks cohesive in color, theme, and silhouette).
 */
export interface CharacterStylePreset {
  id: string;
  label: string;
  config: CharacterConfig;
}

export const CHARACTER_STYLE_PRESETS: CharacterStylePreset[] = [
  {
    id: 'heritage-vn',
    label: '🇻🇳 Nét Việt',
    config: { skin: 4, hair: 3, hairColor: 0, eyes: 0, nose: 4, mouth: 2, shirt: 5, pants: 8, accessory: 4 },
  },
  {
    id: 'tycoon-vip',
    label: '👑 Tỷ Phú VIP',
    config: { skin: 3, hair: 8, hairColor: 2, eyes: 11, nose: 4, mouth: 3, shirt: 2, pants: 1, accessory: 1 },
  },
  {
    id: 'pastel-idol',
    label: '🌸 Idol Pastel',
    config: { skin: 0, hair: 19, hairColor: 13, eyes: 5, nose: 7, mouth: 4, shirt: 12, pants: 13, accessory: 6 },
  },
  {
    id: 'street-tech',
    label: '🎧 Streetwear',
    config: { skin: 6, hair: 10, hairColor: 17, eyes: 4, nose: 8, mouth: 7, shirt: 17, pants: 14, accessory: 5 },
  },
  {
    id: 'academy-preppy',
    label: '🎓 Học đường',
    config: { skin: 2, hair: 4, hairColor: 3, eyes: 8, nose: 0, mouth: 0, shirt: 18, pants: 6, accessory: 3 },
  },
  {
    id: 'explorer-pilot',
    label: '🧭 Thám hiểm',
    config: { skin: 8, hair: 1, hairColor: 5, eyes: 15, nose: 6, mouth: 10, shirt: 13, pants: 5, accessory: 14 },
  },
];

function clampIndex(val: unknown, max: number, fallback = 0): number {
  const n = typeof val === 'number' ? Math.floor(val) : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(max, n));
}

export function sanitizeCharacter(
  input?: Partial<CharacterConfig> | null,
): CharacterConfig {
  if (!input || typeof input !== 'object') return { ...DEFAULT_CHARACTER };
  return {
    skin: clampIndex(input.skin, SKIN_OPTIONS.length - 1, DEFAULT_CHARACTER.skin),
    hair: clampIndex(input.hair, HAIR_OPTIONS.length - 1, DEFAULT_CHARACTER.hair),
    hairColor: clampIndex(input.hairColor, HAIR_COLOR_OPTIONS.length - 1, DEFAULT_CHARACTER.hairColor),
    eyes: clampIndex(input.eyes, EYES_OPTIONS.length - 1, DEFAULT_CHARACTER.eyes),
    nose: clampIndex(input.nose, NOSE_OPTIONS.length - 1, DEFAULT_CHARACTER.nose),
    mouth: clampIndex(input.mouth, MOUTH_OPTIONS.length - 1, DEFAULT_CHARACTER.mouth),
    shirt: clampIndex(input.shirt, SHIRT_OPTIONS.length - 1, DEFAULT_CHARACTER.shirt),
    pants: clampIndex(input.pants, PANTS_OPTIONS.length - 1, DEFAULT_CHARACTER.pants),
    accessory: clampIndex(input.accessory, ACCESSORY_OPTIONS.length - 1, DEFAULT_CHARACTER.accessory),
  };
}

// Harmonious shirt -> compatible pants pairings so random looks cohesive
const HARMONIOUS_OUTFIT_PAIRS: Array<{ shirt: number; pants: number[]; accessory: number[] }> = [
  { shirt: 0, pants: [0, 2, 12, 16], accessory: [0, 2, 5, 12] },
  { shirt: 1, pants: [1, 3, 15, 18], accessory: [0, 2, 5, 17] },
  { shirt: 2, pants: [1, 7, 11], accessory: [0, 1, 18, 19] },
  { shirt: 3, pants: [1, 6, 10, 11], accessory: [0, 3, 9, 19] },
  { shirt: 4, pants: [0, 3, 15, 16], accessory: [0, 2, 12] },
  { shirt: 5, pants: [8, 19], accessory: [0, 4, 8, 9] },
  { shirt: 6, pants: [8, 7], accessory: [0, 4, 8, 18] },
  { shirt: 7, pants: [9, 11], accessory: [0, 4, 17] },
  { shirt: 8, pants: [7, 10, 13, 16], accessory: [0, 3, 6, 18] },
  { shirt: 9, pants: [0, 12, 16], accessory: [0, 2, 13, 14] },
  { shirt: 10, pants: [10, 8, 7], accessory: [10, 0, 9] },
  { shirt: 11, pants: [7, 11, 16], accessory: [0, 3, 18] },
  { shirt: 12, pants: [6, 12, 13], accessory: [6, 7, 9, 18] },
  { shirt: 13, pants: [0, 5, 16, 18], accessory: [14, 13, 0] },
  { shirt: 14, pants: [1, 9, 7], accessory: [0, 9, 11, 15] },
  { shirt: 15, pants: [3, 14, 15], accessory: [12, 2, 5] },
  { shirt: 16, pants: [6, 10, 13], accessory: [1, 8, 15, 7] },
  { shirt: 17, pants: [14, 18, 3], accessory: [5, 14, 16, 17] },
  { shirt: 18, pants: [1, 6, 10, 16], accessory: [0, 3, 19, 18] },
  { shirt: 19, pants: [19, 8, 1], accessory: [1, 15, 11] },
];

export function randomCharacter(): CharacterConfig {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const r20 = () => Math.floor(Math.random() * OPTIONS_PER_PART);
  const outfit = pick(HARMONIOUS_OUTFIT_PAIRS);
  // Harmonize natural skin (0..18 mostly) & subtle noses/eyes/mouths
  return {
    skin: Math.floor(Math.random() * 18),
    hair: r20(),
    hairColor: r20(),
    eyes: r20(),
    nose: r20(),
    mouth: r20(),
    shirt: outfit.shirt,
    pants: pick(outfit.pants),
    accessory: pick(outfit.accessory),
  };
}
