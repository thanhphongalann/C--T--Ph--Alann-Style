import type { CardDefinition } from './types.js';

export const MAX_HELD_CARDS = 5;

export type CardKeepMode = 'keep_only' | 'optional_keep' | 'must_execute';

/**
 * Classifies how a drawn Chance / Community card can be kept:
 * - keep_only: Passive utility cards (Miễn ra tù, Phiếu giảm 50% xây dựng) -> cất lại để dùng sau
 * - optional_keep: Beneficial functional cards (+tiền, thu tiền người chơi, bay tới #1/#21/#31) -> chọn Dùng ngay hoặc Giữ thẻ dùng sau
 * - must_execute: Negative / penalty cards -> phải thực hiện ngay
 */
export function getCardKeepMode(card: CardDefinition): CardKeepMode {
  if (
    card.effect === 'escape_island_card' ||
    card.effect === 'build_discount_voucher'
  ) {
    return 'keep_only';
  }
  if (card.effect === 'money_delta' && (card.amount ?? 0) > 0) {
    return 'optional_keep';
  }
  if (card.effect === 'collect_all') {
    return 'optional_keep';
  }
  if (card.effect === 'move_to_tile') {
    return 'optional_keep';
  }
  return 'must_execute';
}

/**
 * 10 Thẻ Cơ Hội chuẩn gắn khớp với 4 góc mới (#1 Bắt đầu, #11 Đảo hoang, #21 Sự kiện, #31 Du lịch).
 */
export const CHANCE_CARDS: CardDefinition[] = [
  {
    id: 'ch-1',
    deck: 'chance',
    title: 'Nhận thưởng',
    effectLabel: 'Nhận tiền từ ngân hàng',
    description: 'Ngân hàng trao thưởng phát triển thương mại trị giá +250K vào tài khoản của bạn.',
    badgeText: '+250K',
    theme: 'reward',
    artKey: 'reward',
    effect: 'money_delta',
    amount: 250,
  },
  {
    id: 'ch-2',
    deck: 'chance',
    title: 'Nộp phạt',
    effectLabel: 'Trả tiền cho ngân hàng',
    description: 'Bạn phải nộp khoản phạt 150K cho ngân hàng.',
    badgeText: '-150K',
    theme: 'penalty',
    artKey: 'fine',
    effect: 'money_delta',
    amount: -150,
  },
  {
    id: 'ch-3',
    deck: 'chance',
    title: 'Tiến đến GO',
    effectLabel: 'Đi đến ô bắt đầu, nhận thưởng',
    description: 'Di chuyển thẳng tới ô Bắt đầu (#1) và nhận ngay thưởng vòng mới +400K!',
    badgeText: '→ Ô #1 • +400K',
    theme: 'move',
    artKey: 'go',
    effect: 'move_to_tile',
    targetStt: 1,
  },
  {
    id: 'ch-4',
    deck: 'chance',
    title: 'Di chuyển',
    effectLabel: 'Đến một địa điểm được chỉ định',
    description: 'Vé đặc biệt! Di chuyển thẳng tới góc Du lịch (#31) để chọn bay tới bất kỳ thành phố nào!',
    badgeText: '→ DU LỊCH #31',
    theme: 'move',
    artKey: 'move',
    effect: 'move_to_tile',
    targetStt: 31,
  },
  {
    id: 'ch-5',
    deck: 'chance',
    title: 'Lùi 3 ô',
    effectLabel: 'Di chuyển ngược 3 ô',
    description: 'Gió ngược bất ngờ! Quân cờ của bạn phải lùi lại 3 ô và thực hiện chức năng tại ô dừng.',
    badgeText: '↺ LÙI 3 Ô',
    theme: 'warn',
    artKey: 'back3',
    effect: 'move_steps',
    steps: -3,
  },
  {
    id: 'ch-6',
    deck: 'chance',
    title: 'Vào tù',
    effectLabel: 'Đi thẳng vào đảo hoang',
    description: 'Đi thẳng đến góc Đảo hoang (#11), không nhận thưởng đi qua Bắt đầu.',
    badgeText: '⛓️ Ô #11',
    theme: 'danger',
    artKey: 'jail',
    effect: 'go_to_deserted',
  },
  {
    id: 'ch-7',
    deck: 'chance',
    title: 'Miễn ra tù',
    effectLabel: 'Giữ thẻ để sử dụng sau',
    description: 'Giữ lại 1 Thẻ Miễn ra tù để thoát ngay khỏi Đảo hoang (#11) bất cứ lúc nào!',
    badgeText: '🎫 GIỮ THẺ',
    theme: 'special',
    artKey: 'escape',
    effect: 'escape_island_card',
  },
  {
    id: 'ch-8',
    deck: 'chance',
    title: 'Đóng phí sửa chữa',
    effectLabel: 'Trả tiền dựa trên số nhà, khách sạn',
    description: 'Nộp 45K cho mỗi căn nhà (Cấp 1–3) và 90K cho mỗi Biểu tượng / Khách sạn (Cấp 4) đang sở hữu.',
    badgeText: '45K/NHÀ • 90K/KS',
    theme: 'penalty',
    artKey: 'repair',
    effect: 'property_maintenance',
    perHouse: 45,
    perHotel: 90,
    perLandmark: 90,
  },
  {
    id: 'ch-9',
    deck: 'chance',
    title: 'Thu tiền người chơi',
    effectLabel: 'Mỗi người chơi trả bạn một khoản',
    description: 'Mỗi người chơi khác trên bàn cờ phải thanh toán ngay cho bạn 80K!',
    badgeText: '+80K / NGƯỜI',
    theme: 'reward',
    artKey: 'collect_all',
    effect: 'collect_all',
    amount: 80,
  },
  {
    id: 'ch-10',
    deck: 'chance',
    title: 'Trả tiền người chơi',
    effectLabel: 'Bạn trả mỗi người chơi một khoản',
    description: 'Bạn chia sẻ lợi nhuận, trả cho mỗi người chơi khác trên bàn cờ 60K.',
    badgeText: '-60K / NGƯỜI',
    theme: 'warn',
    artKey: 'pay_all',
    effect: 'pay_all',
    amount: 60,
  },
];

export const COMMUNITY_CARDS: CardDefinition[] = [
  {
    id: 'cm-1',
    deck: 'community',
    title: 'Cổ tức Quỹ chung',
    effectLabel: 'Nhận lợi nhuận đầu tư',
    description: 'Ngân hàng chi trả lợi nhuận đầu tư +220K vào tài khoản.',
    badgeText: '+220K',
    theme: 'reward',
    artKey: 'community_money',
    effect: 'money_delta',
    amount: 220,
  },
  {
    id: 'cm-2',
    deck: 'community',
    title: 'Lễ hội văn hóa vùng miền',
    effectLabel: 'Thu đóng góp từ người chơi',
    description: 'Mỗi người chơi khác đóng góp 75K tham dự lễ hội của bạn.',
    badgeText: '+75K / NGƯỜI',
    theme: 'reward',
    artKey: 'collect_all',
    effect: 'collect_all',
    amount: 75,
  },
  {
    id: 'cm-3',
    deck: 'community',
    title: 'Bảo tồn di sản Việt Nam',
    effectLabel: 'Đóng góp vào quỹ bảo tồn',
    description: 'Nộp 140K vào ngân khố để trùng tu các danh thắng Việt Nam.',
    badgeText: '-140K',
    theme: 'penalty',
    artKey: 'fine',
    effect: 'money_delta',
    amount: -140,
  },
  {
    id: 'cm-4',
    deck: 'community',
    title: 'Hoàn thuế doanh nghiệp',
    effectLabel: 'Nhận hoàn thuế từ kho bạc',
    description: 'Nhận hoàn thuế +180K trực tiếp vào ví của bạn.',
    badgeText: '+180K',
    theme: 'reward',
    artKey: 'reward',
    effect: 'money_delta',
    amount: 180,
  },
  {
    id: 'cm-5',
    deck: 'community',
    title: 'Xuồng cứu sinh dự phòng',
    effectLabel: 'Giữ thẻ thoát đảo miễn phí',
    description: 'Nhận 1 Thẻ Miễn ra tù / Thoát đảo hoang miễn phí để dùng sau.',
    badgeText: '🎫 GIỮ THẺ',
    theme: 'special',
    artKey: 'escape',
    effect: 'escape_island_card',
  },
  {
    id: 'cm-6',
    deck: 'community',
    title: 'Học bổng kiến trúc sư',
    effectLabel: 'Phiếu giảm 50% chi phí xây dựng',
    description: 'Nhận 1 Phiếu giảm 50% chi phí nâng cấp nhà hoặc dựng biểu tượng tỉnh.',
    badgeText: '🏷️ GIẢM 50%',
    theme: 'special',
    artKey: 'community_voucher',
    effect: 'build_discount_voucher',
  },
  {
    id: 'cm-7',
    deck: 'community',
    title: 'Kiểm định đất đai',
    effectLabel: 'Nộp phí thẩm định hồ sơ',
    description: 'Nộp 110K phí thẩm định hồ sơ đất đai.',
    badgeText: '-110K',
    theme: 'penalty',
    artKey: 'fine',
    effect: 'money_delta',
    amount: -110,
  },
  {
    id: 'cm-8',
    deck: 'community',
    title: 'Giải thưởng Du lịch Việt Nam',
    effectLabel: 'Thưởng quảng bá biểu tượng',
    description: 'Chiến thắng hạng mục quảng bá du lịch 3 miền! Nhận +300K.',
    badgeText: '+300K',
    theme: 'reward',
    artKey: 'reward',
    effect: 'money_delta',
    amount: 300,
  },
  {
    id: 'cm-9',
    deck: 'community',
    title: 'Lễ hội & Xây biểu tượng',
    effectLabel: 'Tiến tới góc #21 (Sự kiện / Xây biểu tượng)',
    description: 'Di chuyển thẳng tới góc #21 để tổ chức Sự kiện ×2 giá thuê hoặc nâng cấp / Xây biểu tượng cho thành phố của bạn!',
    badgeText: '→ GÓC #21',
    theme: 'special',
    artKey: 'move',
    effect: 'move_to_tile',
    targetStt: 21,
  },
  {
    id: 'cm-10',
    deck: 'community',
    title: 'Quay về Bắt đầu',
    effectLabel: 'Trở về ô Bắt đầu (#1)',
    description: 'Trở về ô Bắt đầu (#1) để nhận thưởng vòng mới +400K!',
    badgeText: '→ Ô #1',
    theme: 'move',
    artKey: 'go',
    effect: 'move_to_tile',
    targetStt: 1,
  },
];
