import React, { useEffect, useState } from 'react';
import {
  Building2,
  Eye,
  PartyPopper,
  Plane,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { BOARD_TILES, TILE_BY_STT } from '@shared/boardData';
import {
  COLOR_GROUP_META,
  ISLAND_META,
  MAX_HOUSE_LEVEL,
  formatMoney,
} from '@shared/constants';
import { LANDMARK_BY_ID } from '@shared/landmarksData';
import {
  calculatePropertySellValue,
  calculateTileRent,
  getPlayerOwnedProperties,
} from '@shared/rules';
import type {
  ActionPrompt,
  ActionResponsePayload,
  GameState,
  PlayerState,
  RoomState,
} from '@shared/types';
import {
  HOUSE_ASSET_SLOTS,
  getOwnedHouseAssetUrl,
  getTileAssetUrl,
} from '../assets/assetRegistry';
import { CardRevealOverlay } from './CardRevealOverlay';

interface ActionModalProps {
  room: RoomState;
  game: GameState;
  me: PlayerState | null;
  prompt: ActionPrompt | null;
  minimized: boolean;
  onMinimize: () => void;
  onSubmitAction: (payload: ActionResponsePayload) => void;
  onUseHeldCard: (cardIndex: number) => void;
  onEnterFestivalMapMode: (mode: 'festival' | 'build_landmark') => void;
  onRematchLobby: () => void;
}

export const ActionModal: React.FC<ActionModalProps> = ({
  room,
  game,
  me,
  prompt,
  minimized,
  onMinimize,
  onSubmitAction,
  onUseHeldCard,
  onEnterFestivalMapMode,
  onRematchLobby,
}) => {
  const [useVoucher, setUseVoucher] = useState(false);
  const [corner21Mode, setCorner21Mode] = useState<'festival' | 'build_landmark'>(
    'festival',
  );
  const [selectedFestivalStt, setSelectedFestivalStt] = useState<number | null>(
    null,
  );
  const [selectedBuildStt, setSelectedBuildStt] = useState<number | null>(null);

  useEffect(() => {
    if (!prompt) return;
    setUseVoucher(false);
    if (prompt.type === 'festival_select') {
      setCorner21Mode('festival');
      setSelectedFestivalStt(prompt.eligibleTileStts[0] ?? null);
      setSelectedBuildStt(prompt.buildableCityStts[0] ?? null);
    }
  }, [prompt]);

  // --- Victory Modal (Shown to everyone) ---
  if (room.status === 'finished' && game.winner) {
    const win = game.winner;
    const isHost = me?.isHost ?? false;
    return (
      <div className="modal-backdrop">
        <div className="action-modal victory-modal">
          <div className="victory-crown">
            <Trophy size={34} />
          </div>
          <span className="modal-kicker">KẾT THÚC TRẬN ĐẤU • {win.title}</span>
          <h2>{win.winnerName} Chiến Thắng!</h2>
          <p className="modal-desc">{win.summary}</p>

          <div className="rankings-table">
            {win.rankings.map((r, idx) => (
              <div
                key={r.playerId}
                className={`ranking-row ${idx === 0 ? 'is-first' : ''} ${
                  r.bankrupt ? 'is-out' : ''
                }`}
              >
                <span className="rank-pos">#{idx + 1}</span>
                <span
                  className="rank-dot"
                  style={{ backgroundColor: r.color }}
                />
                <div className="rank-info">
                  <strong>{r.name}</strong>
                  <span>
                    {r.islandsCount}/4 Đảo • {r.colorPairsCount}/3 Bộ màu •{' '}
                    {r.landmarksCount} Kỳ quan
                  </span>
                </div>
                <div className="rank-worth">
                  <strong>
                    {r.bankrupt ? 'Phá sản' : formatMoney(r.netWorth)}
                  </strong>
                  <span>Tiền mặt: {formatMoney(r.cash)}</span>
                </div>
              </div>
            ))}
          </div>

          {isHost ? (
            <button
              type="button"
              className="primary-cta large"
              onClick={onRematchLobby}
            >
              <RotateCcw size={17} />
              Về phòng chờ chơi ván mới
            </button>
          ) : (
            <p className="muted-wait-note">
              Đang chờ chủ phòng mở ván mới...
            </p>
          )}
        </div>
      </div>
    );
  }

  // --- 3D Pop-Out Card Reveal (Shown to ALL players in the room!) ---
  if (prompt?.type === 'card_reveal' && !minimized) {
    const drawer = room.players.find((p) => p.id === prompt.playerId);
    const isMyCard = Boolean(me && prompt.playerId === me.id);
    return (
      <CardRevealOverlay
        card={prompt.card}
        drawerName={drawer?.name}
        drawerAvatar={drawer?.avatar}
        drawerCharacter={drawer?.character}
        drawerColor={drawer?.color}
        isMyCard={isMyCard}
        heldCardsCount={me?.heldCards?.length ?? 0}
        onConfirm={() => onSubmitAction({ kind: 'card_ack', keep: false })}
        onKeep={() => onSubmitAction({ kind: 'card_ack', keep: true })}
        onMinimize={onMinimize}
      />
    );
  }

  if (
    !prompt ||
    !me ||
    prompt.playerId !== me.id ||
    minimized ||
    prompt.type === 'travel_select' ||
    (prompt.type === 'festival_select' && prompt.eligibleTileStts.length > 0)
  ) {
    return null;
  }

  const tile =
    'tileStt' in prompt ? TILE_BY_STT[prompt.tileStt] : undefined;
  const landmark =
    tile?.landmarkId ? LANDMARK_BY_ID[tile.landmarkId] : undefined;

  return (
    <div className="modal-backdrop">
      <div className="action-modal">
        <button
          type="button"
          className="modal-peek-btn"
          onClick={onMinimize}
          title="Thu gọn để nhìn bàn cờ 3D"
        >
          <Eye size={14} /> Xem bàn cờ
        </button>

        {/* Visual 3D Asset Hero Preview */}
        {tile && prompt.type !== 'festival_select' && (
          <div className="modal-art-hero">
            <img
              src={
                prompt.type === 'upgrade_city' &&
                prompt.currentLevel + 1 < MAX_HOUSE_LEVEL
                  ? getOwnedHouseAssetUrl(prompt.currentLevel + 1, me.color)
                  : getTileAssetUrl(tile)
              }
              alt={tile.name}
            />
          </div>
        )}

        {/* 1. BUY ISLAND */}
        {prompt.type === 'buy_island' && tile && (
          <>
            <span className="modal-kicker">
              🏝️ Ô #{tile.stt} • {ISLAND_META[prompt.islandId].label}
            </span>
            <h3>Mua {tile.name}?</h3>
            <p className="modal-desc">
              Sở hữu đủ <strong>4 Đảo du lịch</strong> (Lam, San Hô, Gió, Mây) giúp bạn thắng ngay lập tức!
            </p>
            <div className="modal-stat-grid">
              <div>
                <span>Giá mua đảo</span>
                <strong>{formatMoney(prompt.price)}</strong>
              </div>
              <div>
                <span>Phí cơ bản</span>
                <strong>{formatMoney(tile.baseRent ?? 75)}</strong>
              </div>
              <div>
                <span>Tiền hiện có</span>
                <strong>{formatMoney(me.cash)}</strong>
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  onSubmitAction({ kind: 'buy_island', accept: false })
                }
              >
                Bỏ qua
              </button>
              <button
                type="button"
                className="primary-cta"
                disabled={me.cash < prompt.price}
                onClick={() =>
                  onSubmitAction({ kind: 'buy_island', accept: true })
                }
              >
                Mua đảo ({formatMoney(prompt.price)})
              </button>
            </div>
          </>
        )}

        {/* 2. TAKEOVER ISLAND */}
        {prompt.type === 'takeover_island' && tile && (
          <>
            <span className="modal-kicker">⚔️ CHIẾM ĐẢO DU LỊCH</span>
            <h3>Chiếm {tile.name}?</h3>
            <p className="modal-desc">
              Bạn vừa thanh toán <strong>{formatMoney(prompt.rentPaid)}</strong> phí tham quan. Bạn có muốn trả phí chuyển nhượng để chiếm đảo này không?
            </p>
            <div className="modal-stat-grid">
              <div>
                <span>Chi phí chiếm đảo</span>
                <strong className="text-accent">
                  {formatMoney(prompt.takeoverCost)}
                </strong>
              </div>
              <div>
                <span>Tiền hiện có</span>
                <strong>{formatMoney(me.cash)}</strong>
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  onSubmitAction({ kind: 'takeover_island', accept: false })
                }
              >
                Không chiếm
              </button>
              <button
                type="button"
                className="primary-cta danger-gradient"
                disabled={me.cash < prompt.takeoverCost}
                onClick={() =>
                  onSubmitAction({ kind: 'takeover_island', accept: true })
                }
              >
                Chiếm đảo ({formatMoney(prompt.takeoverCost)})
              </button>
            </div>
          </>
        )}

        {/* 3. BUY VIETNAMESE CITY */}
        {prompt.type === 'buy_city' && tile && (
          <>
            <span
              className="modal-kicker"
              style={{
                color: tile.colorGroup
                  ? COLOR_GROUP_META[tile.colorGroup].hex
                  : undefined,
              }}
            >
              🏙️ Ô #{tile.stt} • {tile.region} •{' '}
              {tile.colorGroup ? COLOR_GROUP_META[tile.colorGroup].label : ''}
            </span>
            <h3>Mua {tile.name}?</h3>
            <p className="modal-desc">
              Biểu tượng đặc trưng: <strong>{tile.groupLabel}</strong>
              {landmark ? ` (${landmark.visualDesc})` : ''}. Gom đủ 3 bộ màu tỉnh thành sẽ thắng lập tức!
            </p>
            <div className="modal-stat-grid">
              <div>
                <span>Giá mua</span>
                <strong>{formatMoney(prompt.price)}</strong>
              </div>
              <div>
                <span>Tiền thuê Cấp 1</span>
                <strong>{formatMoney(Math.round((tile.baseRent ?? 40) * 1.5))}</strong>
              </div>
              <div>
                <span>Tiền hiện có</span>
                <strong>{formatMoney(me.cash)}</strong>
              </div>
            </div>
            <p className="modal-desc" style={{ fontSize: '0.78rem', opacity: 0.9 }}>
              🏠 Mua lần đầu sẽ dựng ngay <strong>Nhà Cấp 1 nổi 3D</strong> trên ô {tile.name}. Các lần sau nâng Cấp 2 → Cấp 3 → <strong>Biểu tượng {tile.groupLabel} 3D</strong>!
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  onSubmitAction({ kind: 'buy_city', accept: false })
                }
              >
                Bỏ qua
              </button>
              <button
                type="button"
                className="primary-cta"
                disabled={me.cash < prompt.price}
                onClick={() =>
                  onSubmitAction({ kind: 'buy_city', accept: true })
                }
              >
                Mua &amp; Xây Cấp 1 ({formatMoney(prompt.price)})
              </button>
              {prompt.canBuyLevel3 && (() => {
                const totalCost = prompt.price + 2 * (tile.houseCost ?? 120);
                return (
                  <button
                    type="button"
                    className="secondary-btn accent-outline"
                    disabled={me.cash < totalCost}
                    onClick={() =>
                      onSubmitAction({
                        kind: 'buy_city',
                        accept: true,
                        targetLevel: 3,
                      })
                    }
                  >
                    Mua thẳng Cấp 3 ({formatMoney(totalCost)})
                  </button>
                );
              })()}
            </div>
          </>
        )}

        {/* 4. TAKEOVER CITY */}
        {prompt.type === 'takeover_city' && tile && (
          <>
            <span className="modal-kicker">⚔️ MUA LẠI THÀNH PHỐ</span>
            <h3>Mua lại {tile.name}?</h3>
            <p className="modal-desc">
              Bạn vừa trả <strong>{formatMoney(prompt.rentPaid)}</strong> tiền thuê. Thành phố này chưa dựng Kỳ quan Cấp 4 nên bạn có thể mua lại ngay!
            </p>
            <div className="modal-stat-grid">
              <div>
                <span>Giá mua lại</span>
                <strong className="text-accent">
                  {formatMoney(prompt.takeoverCost)}
                </strong>
              </div>
              <div>
                <span>Tiền hiện có</span>
                <strong>{formatMoney(me.cash)}</strong>
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  onSubmitAction({ kind: 'takeover_city', accept: false })
                }
              >
                Bỏ qua
              </button>
              <button
                type="button"
                className="primary-cta danger-gradient"
                disabled={me.cash < prompt.takeoverCost}
                onClick={() =>
                  onSubmitAction({ kind: 'takeover_city', accept: true })
                }
              >
                Mua lại ({formatMoney(prompt.takeoverCost)})
              </button>
            </div>
          </>
        )}

        {/* 5. UPGRADE CITY / BUILD VIETNAMESE LANDMARK LV 4 */}
        {prompt.type === 'upgrade_city' && tile && (
          <>
            <span className="modal-kicker">
              <Building2 size={14} /> NÂNG CẤP THÀNH PHỐ • Ô #{tile.stt}
            </span>
            <h3>
              {prompt.currentLevel + 1 === MAX_HOUSE_LEVEL
                ? `🏛️ Dựng ${tile.groupLabel} tại ${tile.name}!`
                : `Nâng cấp ${tile.name} lên Nhà Cấp ${prompt.currentLevel + 1}`}
            </h3>
            <p className="modal-desc">
              {prompt.currentLevel + 1 === MAX_HOUSE_LEVEL
                ? `Hoàn thiện Biểu tượng 3D ${tile.groupLabel} (×12 tiền thuê) nổi cao trên bản đồ và bảo vệ ${tile.name} không bị đối thủ mua lại!`
                : `Từ Cấp ${prompt.currentLevel} lên Cấp ${prompt.currentLevel + 1} nổi 3D cao hơn. Lên Cấp 4 sẽ dựng Biểu tượng 3D ${tile.groupLabel}!`}
            </p>

            {prompt.discountedCost !== undefined && (
              <label className="voucher-toggle">
                <input
                  type="checkbox"
                  checked={useVoucher}
                  onChange={(e) => setUseVoucher(e.target.checked)}
                />
                <span>
                  Dùng Phiếu giảm giá -50% (còn{' '}
                  <strong>{formatMoney(prompt.discountedCost)}</strong>)
                </span>
              </label>
            )}

            {(() => {
              const finalCost =
                useVoucher && prompt.discountedCost !== undefined
                  ? prompt.discountedCost
                  : prompt.upgradeCost;
              const level3BaseCost =
                prompt.upgradeCost * (3 - prompt.currentLevel);
              const level3Cost = useVoucher
                ? Math.round(level3BaseCost * 0.5)
                : level3BaseCost;
              return (
                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() =>
                      onSubmitAction({ kind: 'upgrade_city', accept: false })
                    }
                  >
                    Để sau
                  </button>
                  <button
                    type="button"
                    className="primary-cta"
                    disabled={me.cash < finalCost}
                    onClick={() =>
                      onSubmitAction({
                        kind: 'upgrade_city',
                        accept: true,
                        useVoucher,
                      })
                    }
                  >
                    {prompt.currentLevel + 1 === MAX_HOUSE_LEVEL
                      ? `Dựng Biểu tượng (${formatMoney(finalCost)})`
                      : `Nâng cấp (${formatMoney(finalCost)})`}
                  </button>
                  {prompt.canUpgradeToLevel3 && (
                    <button
                      type="button"
                      className="secondary-btn accent-outline"
                      disabled={me.cash < level3Cost}
                      onClick={() =>
                        onSubmitAction({
                          kind: 'upgrade_city',
                          accept: true,
                          useVoucher,
                          targetLevel: 3,
                        })
                      }
                    >
                      Mua thẳng Cấp 3 ({formatMoney(level3Cost)})
                    </button>
                  )}
                </div>
              );
            })()}
          </>
        )}

        {/* 6. GÓC #21 — SỰ KIỆN ×2 HOẶC XÂY BIỂU TƯỢNG / NÂNG CẤP */}
        {prompt.type === 'festival_select' && (() => {
          const canBuildAny = prompt.buildableCityStts.length > 0;
          const activeTargetStt =
            corner21Mode === 'festival' ? selectedFestivalStt : selectedBuildStt;
          const activeBuildTile =
            corner21Mode === 'build_landmark' && selectedBuildStt
              ? TILE_BY_STT[selectedBuildStt]
              : null;
          const activeBuildProp =
            corner21Mode === 'build_landmark' && selectedBuildStt
              ? game.properties[selectedBuildStt]
              : null;
          const baseBuildCost = activeBuildTile?.houseCost ?? 120;
          const finalBuildCost =
            useVoucher && (me?.buildDiscountVouchers ?? 0) > 0
              ? Math.round(baseBuildCost * 0.5)
              : baseBuildCost;
          const canAffordBuild = (me?.cash ?? 0) >= finalBuildCost;
          const nextBuildLevel = (activeBuildProp?.houseLevel ?? 0) + 1;
          const targetLandmark = activeBuildTile?.landmarkId
            ? LANDMARK_BY_ID[activeBuildTile.landmarkId]
            : null;

          return (
            <>
              <span className="modal-kicker" style={{ color: '#f5c04a' }}>
                <PartyPopper size={14} /> GÓC #21 • SỰ KIỆN ×2 &amp; XÂY BIỂU TƯỢNG
              </span>
              <h3>Chọn đặc quyền tại Góc #21!</h3>

              {/* Mode Switcher: Sự kiện x2 vs Xây dựng biểu tượng / nâng cấp */}
              <div className="mode-tabs">
                <button
                  type="button"
                  className={`mode-tab ${corner21Mode === 'festival' ? 'active' : ''}`}
                  onClick={() => setCorner21Mode('festival')}
                >
                  🎉 Sự kiện ×2
                </button>
                <button
                  type="button"
                  className={`mode-tab ${corner21Mode === 'build_landmark' ? 'active' : ''}`}
                  disabled={!canBuildAny}
                  onClick={() => setCorner21Mode('build_landmark')}
                >
                  🏛️ Xây biểu tượng ({prompt.buildableCityStts.length})
                </button>
              </div>

              {corner21Mode === 'festival' ? (
                <>
                  <p className="modal-desc">
                    <strong>Miễn phí:</strong> Chọn 1 thành phố hoặc đảo bạn đang sở hữu để tổ chức Sự kiện — người khác bước vào sẽ bị trừ tiền thuê <strong>gấp đôi (×2)</strong>!
                  </p>

                  <button
                    type="button"
                    className="secondary-btn accent-outline"
                    onClick={() => onEnterFestivalMapMode('festival')}
                  >
                    🗺️ Hoặc chạm chọn trực tiếp trên bàn cờ 3D
                  </button>

                  <div className="landmark-picker-list">
                    {prompt.eligibleTileStts.map((stt) => {
                      const t = TILE_BY_STT[stt];
                      const prop = game.properties[stt];
                      if (!t || !prop) return null;
                      const currRent = calculateTileRent(stt, game.properties);
                      const nextMult =
                        prop.eventMultiplier < 2
                          ? 2
                          : Math.min(4, prop.eventMultiplier * 2);
                      const nextRent = Math.round(
                        (currRent / Math.max(1, prop.eventMultiplier)) * nextMult,
                      );
                      return (
                        <button
                          key={stt}
                          type="button"
                          className={`lm-pick-card ${
                            selectedFestivalStt === stt ? 'selected' : ''
                          }`}
                          onClick={() => setSelectedFestivalStt(stt)}
                        >
                          <img
                            src={getTileAssetUrl(t)}
                            alt={t.name}
                            className="lm-pick-thumb"
                          />
                          <div className="lm-pick-info">
                            <strong>
                              #{t.stt} {t.name}
                            </strong>
                            <span>
                              {t.groupLabel} • Hiện tại:{' '}
                              {prop.eventMultiplier > 1
                                ? `🎉 ×${prop.eventMultiplier}`
                                : 'Bình thường'}
                            </span>
                          </div>
                          <div className="lm-pick-price">
                            <strong>×{nextMult}</strong>
                            <span>
                              {formatMoney(currRent)} → {formatMoney(nextRent)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <p className="modal-desc">
                    Chọn 1 tỉnh/thành phố bạn đang sở hữu để <strong>nâng cấp nhà hoặc dựng ngay Biểu tượng kỳ quan (Cấp 4)</strong> mà không cần đi hết vòng!
                  </p>

                  <button
                    type="button"
                    className="secondary-btn accent-outline"
                    onClick={() => onEnterFestivalMapMode('build_landmark')}
                  >
                    🗺️ Hoặc chạm chọn tỉnh trên bàn cờ 3D
                  </button>

                  {(me?.buildDiscountVouchers ?? 0) > 0 && (
                    <label className="voucher-toggle">
                      <input
                        type="checkbox"
                        checked={useVoucher}
                        onChange={(e) => setUseVoucher(e.target.checked)}
                      />
                      <span>
                        Dùng Phiếu giảm 50% chi phí xây dựng (đang có{' '}
                        {me?.buildDiscountVouchers})
                      </span>
                    </label>
                  )}

                  <div className="landmark-picker-list">
                    {prompt.buildableCityStts.map((stt) => {
                      const t = TILE_BY_STT[stt];
                      const prop = game.properties[stt];
                      if (!t || !prop) return null;
                      const lm = t.landmarkId ? LANDMARK_BY_ID[t.landmarkId] : null;
                      const lvNext = prop.houseLevel + 1;
                      const cost =
                        useVoucher && (me?.buildDiscountVouchers ?? 0) > 0
                          ? Math.round((t.houseCost ?? 120) * 0.5)
                          : (t.houseCost ?? 120);
                      const affordable = (me?.cash ?? 0) >= cost;
                      return (
                        <button
                          key={stt}
                          type="button"
                          className={`lm-pick-card ${
                            selectedBuildStt === stt ? 'selected' : ''
                          } ${!affordable ? 'cant-afford' : ''}`}
                          onClick={() => setSelectedBuildStt(stt)}
                        >
                          <img
                            src={getTileAssetUrl(t)}
                            alt={t.name}
                            className="lm-pick-thumb"
                          />
                          <div className="lm-pick-info">
                            <strong>
                              #{t.stt} {t.name}
                            </strong>
                            <span>
                              {lvNext === MAX_HOUSE_LEVEL
                                ? `🏛️ Dựng Biểu tượng ${lm?.name ?? t.groupLabel}!`
                                : `Cấp ${prop.houseLevel} → Nhà Cấp ${lvNext} (${t.groupLabel})`}
                            </span>
                          </div>
                          <div className="lm-pick-price">
                            <strong>{formatMoney(cost)}</strong>
                            <span>{affordable ? 'Đủ tiền' : 'Thiếu tiền'}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    onSubmitAction({ kind: 'festival_select', skip: true })
                  }
                >
                  Bỏ qua
                </button>
                {corner21Mode === 'festival' ? (
                  <button
                    type="button"
                    className="primary-cta"
                    disabled={!activeTargetStt}
                    onClick={() =>
                      onSubmitAction({
                        kind: 'festival_select',
                        mode: 'festival',
                        targetStt: selectedFestivalStt ?? undefined,
                      })
                    }
                  >
                    🎉 Tổ chức Sự kiện ×2
                  </button>
                ) : (
                  <button
                    type="button"
                    className="primary-cta"
                    disabled={!activeTargetStt || !canAffordBuild}
                    onClick={() =>
                      onSubmitAction({
                        kind: 'festival_select',
                        mode: 'build_landmark',
                        targetStt: selectedBuildStt ?? undefined,
                        useVoucher,
                      })
                    }
                  >
                    {nextBuildLevel === MAX_HOUSE_LEVEL
                      ? `🏛️ Dựng ${targetLandmark?.name ?? 'Biểu tượng'} (${formatMoney(finalBuildCost)})`
                      : `🏗️ Nâng cấp (${formatMoney(finalBuildCost)})`}
                  </button>
                )}
              </div>
            </>
          );
        })()}

        {/* 7. GÓC #31 — DU LỊCH (DI CHUYỂN TỚI 1 Ô BẤT KỲ!) */}
        {prompt.type === 'travel_select' && (
          <>
            <span className="modal-kicker" style={{ color: '#2dd4bf' }}>
              <Plane size={14} /> GÓC #31 • DU LỊCH CHỌN ĐIỂM ĐẾN
            </span>
            <h3>Bay tới 1 ô bất kỳ trên bàn cờ!</h3>
            <p className="modal-desc">
              Bạn nhận được <strong>1 chuyến du lịch miễn phí</strong> tới bất kỳ tỉnh/thành phố, đảo hoặc góc nào trên bản đồ (đi qua Bắt đầu #1 vẫn nhận +300K!).
            </p>

            <div className="port-sail-controls">
              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  onSubmitAction({ kind: 'travel_select', skip: true })
                }
              >
                Ở lại nghỉ chân (không di chuyển)
              </button>
            </div>
          </>
        )}

        {/* 8. GÓC #11 — ĐẢO HOANG ESCAPE (Đầu lượt khi đang bị giam trên đảo) */}
        {prompt.type === 'deserted_escape' && (
          <>
            <span className="modal-kicker">🏝️ GÓC #11 • LUẬT ĐẢO HOANG / NHÀ TÙ</span>
            <h3>
              {prompt.hasEscapeCard
                ? 'Bạn có muốn dùng Thẻ Miễn ra tù không?'
                : 'Bạn đang ở Đảo hoang'}
            </h3>
            <p className="modal-desc">
              Còn <strong>{prompt.turnsLeft} lượt</strong> nữa sẽ tự động rời đảo.{' '}
              {prompt.hasEscapeCard
                ? `Bạn đang giữ ${me.escapeCards} Thẻ Miễn ra tù — có thể dùng ngay để thoát miễn phí và tung xúc xắc!`
                : 'Chọn cách thoát đảo ngay bây giờ:'}
            </p>
            <div className="escape-btn-stack">
              {prompt.hasEscapeCard && (
                <button
                  type="button"
                  className="primary-cta pulse-cta"
                  onClick={() =>
                    onSubmitAction({
                      kind: 'deserted_escape',
                      method: 'use_card',
                    })
                  }
                >
                  🎫 Dùng Thẻ Miễn ra tù (Thoát ngay &amp; tung xúc xắc!)
                </button>
              )}
              <button
                type="button"
                className={prompt.hasEscapeCard ? 'secondary-btn' : 'primary-cta'}
                onClick={() =>
                  onSubmitAction({ kind: 'deserted_escape', method: 'roll' })
                }
              >
                🎲 Tung xúc xắc tìm ĐÔI (Miễn phí)
              </button>
              <button
                type="button"
                className="secondary-btn"
                disabled={me.cash < prompt.bailCost}
                onClick={() =>
                  onSubmitAction({
                    kind: 'deserted_escape',
                    method: 'pay_bail',
                  })
                }
              >
                🚤 Nộp phí cứu hộ ({formatMoney(prompt.bailCost)}) &amp; tung ngay
              </button>
            </div>
          </>
        )}

        {/* 8b. VỪA VÀO TÙ / ĐẢO HOANG (#11) KHI ĐANG GIỮ THẺ MIỄN RA TÙ */}
        {prompt.type === 'jail_card_offer' && (
          <>
            <div className="modal-art-hero">
              <img src="/assets/tiles/tile-jail-deserted.png" alt="Đảo hoang" />
            </div>
            <span className="modal-kicker" style={{ color: '#fde047' }}>
              🎫 PHÁT HIỆN THẺ MIỄN RA TÙ ({prompt.escapeCardsCount} THẺ)
            </span>
            <h3>Bạn có muốn dùng Thẻ Miễn ra tù ngay không?</h3>
            <p className="modal-desc">
              {prompt.reason} Bạn đang cất{' '}
              <strong>{prompt.escapeCardsCount} Thẻ Miễn ra tù</strong>. Dùng ngay để thoát tù luôn (lượt sau đi bình thường), hoặc cất lại để dùng sau!
            </p>
            <div className="escape-btn-stack">
              <button
                type="button"
                className="primary-cta pulse-cta"
                onClick={() =>
                  onSubmitAction({ kind: 'jail_card_offer', useCard: true })
                }
              >
                🎫 Dùng Thẻ Miễn ra tù thoát ngay!
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  onSubmitAction({ kind: 'jail_card_offer', useCard: false })
                }
              >
                🎒 Không dùng — Cất thẻ lại (Ở Đảo hoang 3 lượt)
              </button>
            </div>
          </>
        )}

        {/* 9. LIQUIDATION */}
        {prompt.type === 'liquidation' && (
          <>
            <span className="modal-kicker text-danger">
              ⚠️ CẢNH BÁO THANH LÝ TÀI SẢN
            </span>
            <h3>Cần thanh toán {formatMoney(prompt.amountOwed)}</h3>
            <p className="modal-desc">
              Lý do: {prompt.reason}. Hiện bạn có{' '}
              <strong>{formatMoney(me.cash)}</strong> — còn thiếu{' '}
              <strong className="text-danger">
                {formatMoney(Math.max(0, prompt.amountOwed - me.cash))}
              </strong>
              . Hãy dùng thẻ cộng tiền dự phòng hoặc bán nhà/tài sản để thanh toán!
            </p>
            {(me.heldCards ?? []).some(
              (c) =>
                (c.effect === 'money_delta' && (c.amount ?? 0) > 0) ||
                c.effect === 'collect_all',
            ) && (
              <div className="liquidation-list">
                {(me.heldCards ?? []).map((card, idx) => {
                  const isCashCard =
                    (card.effect === 'money_delta' && (card.amount ?? 0) > 0) ||
                    card.effect === 'collect_all';
                  if (!isCashCard) return null;
                  return (
                    <div key={`${card.id}-${idx}`} className="liq-row">
                      <div>
                        <strong>🎴 {card.title}</strong>
                        <span>Thẻ dự phòng ({card.badgeText})</span>
                      </div>
                      <button
                        type="button"
                        className="chip-btn accent"
                        onClick={() => onUseHeldCard(idx)}
                      >
                        Dùng ngay
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="liquidation-list">
              {getPlayerOwnedProperties(game.properties, me.id).map((prop) => {
                const t = TILE_BY_STT[prop.tileStt];
                const sellVal = calculatePropertySellValue(prop.tileStt, prop);
                return (
                  <div key={prop.tileStt} className="liq-row">
                    <div>
                      <strong>
                        #{t.stt} {t.name}
                      </strong>
                      <span>
                        {t.type === 'city' && prop.houseLevel > 0
                          ? `Bán 1 cấp nhà (đang Cấp ${prop.houseLevel})`
                          : 'Bán tài sản về ngân hàng (50% giá trị)'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="chip-btn accent"
                      onClick={() =>
                        onSubmitAction({
                          kind: 'sell_asset',
                          tileStt: prop.tileStt,
                        })
                      }
                    >
                      Bán +{formatMoney(sellVal)}
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              className="secondary-btn danger-outline"
              onClick={() => onSubmitAction({ kind: 'declare_bankruptcy' })}
            >
              Tuyên bố phá sản
            </button>
          </>
        )}
      </div>
    </div>
  );
};
