import React, { useEffect } from 'react';
import { Backpack, Eye, Sparkles, X, Zap } from 'lucide-react';
import { MAX_HELD_CARDS, getCardKeepMode } from '@shared/cardsData';
import type { CharacterConfig } from '@shared/characterData';
import type { CardDefinition } from '@shared/types';
import { soundEngine } from '../utils/soundEngine';
import { ChanceCardArt } from './ChanceCardArt';
import { CharacterAvatar } from './CharacterAvatar';

interface CardRevealOverlayProps {
  card: CardDefinition;
  drawerName?: string;
  drawerAvatar?: string;
  drawerCharacter?: CharacterConfig;
  drawerColor?: string;
  isMyCard: boolean;
  isPreview?: boolean;
  heldCardsCount?: number;
  onConfirm?: () => void;
  onKeep?: () => void;
  onMinimize?: () => void;
  onClosePreview?: () => void;
}

export const CardRevealOverlay: React.FC<CardRevealOverlayProps> = ({
  card,
  drawerName,
  drawerAvatar,
  drawerCharacter,
  drawerColor,
  isMyCard,
  isPreview = false,
  heldCardsCount = 0,
  onConfirm,
  onKeep,
  onMinimize,
  onClosePreview,
}) => {
  const isChance = card.deck === 'chance';
  const keepMode = getCardKeepMode(card);
  const bagFull = heldCardsCount >= MAX_HELD_CARDS;

  useEffect(() => {
    if (!isPreview) {
      soundEngine.playCardFlip();
    }
  }, [card.id, isPreview]);

  return (
    <div
      className="cardfx-backdrop"
      onClick={isPreview ? onClosePreview : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={`Thẻ ${isChance ? 'Cơ hội' : 'Quỹ chung'}: ${card.title}`}
    >
      <div
        className={`cardfx-stage theme-${card.theme} deck-${card.deck}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Expanding Radiant Burst Rings & Sparkles */}
        <div className="cardfx-shockwave" aria-hidden="true" />
        <div className="cardfx-sparkles" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span key={idx} className={`sparkle-dot sp-${idx + 1}`} />
          ))}
        </div>

        {/* Top Drawer Context Pill */}
        {!isPreview && drawerName && (
          <div className="cardfx-drawer-pill">
            {drawerCharacter ? (
              <CharacterAvatar
                character={drawerCharacter}
                variant="head"
                size={24}
              />
            ) : (
              <span
                className="drawer-badge-dot"
                style={{ backgroundColor: drawerColor ?? '#fbbf24' }}
              />
            )}
            <span>
              {!drawerCharacter && drawerAvatar}{' '}
              <strong>{drawerName}</strong> vừa rút thẻ{' '}
              {isChance ? 'Cơ hội!' : 'Quỹ chung!'}
            </span>
          </div>
        )}

        {isPreview && (
          <div className="cardfx-drawer-pill preview">
            <Sparkles size={14} />
            <span>Xem trước hiệu ứng thẻ Cơ hội</span>
          </div>
        )}

        {/* 3D Flip & Pop-Out Card Container */}
        <div className="cardfx-perspective">
          <div key={card.id} className="cardfx-flipper">
            {/* CARD BACK (visible during launch before 180° flip) */}
            <div className={`cardfx-face cardfx-back deck-${card.deck}`}>
              <div className="cardback-frame">
                <span className="cardback-corner tl">✦</span>
                <span className="cardback-corner tr">✦</span>
                <span className="cardback-corner bl">✦</span>
                <span className="cardback-corner br">✦</span>
                <div className="cardback-emblem">
                  <span>{isChance ? '?' : '📦'}</span>
                </div>
                <strong className="cardback-title">
                  {isChance ? 'CƠ HỘI' : 'QUỸ CHUNG'}
                </strong>
                <span className="cardback-sub">ALANN STYLE</span>
              </div>
            </div>

            {/* CARD FRONT (custom illustrated face) */}
            <div className={`cardfx-face cardfx-front theme-${card.theme}`}>
              <div className="cardfront-foil-sweep" aria-hidden="true" />

              <div className="cardfront-header">
                <span className="cardfront-deck-pill">
                  {isChance ? '❓ THẺ CƠ HỘI' : '📦 QUỸ CHUNG'}
                </span>
                <span className="cardfront-impact-badge">{card.badgeText}</span>
              </div>

              <div className="cardfront-art-window">
                <ChanceCardArt artKey={card.artKey} />
              </div>

              <div className="cardfront-text">
                <h3 className="cardfront-title">{card.title}</h3>
                <div className="cardfront-effect-chip">{card.effectLabel}</div>
                <p className="cardfront-desc">{card.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="cardfx-actions">
          {isPreview ? (
            <button
              type="button"
              className="primary-cta cardfx-btn"
              onClick={onClosePreview}
            >
              <X size={17} /> Đóng xem trước
            </button>
          ) : isMyCard ? (
            <>
              {keepMode === 'keep_only' ? (
                <button
                  type="button"
                  className="primary-cta cardfx-btn cardfx-keep-primary pulse-cta"
                  onClick={onKeep ?? onConfirm}
                >
                  <Backpack size={18} />
                  {card.effect === 'escape_island_card'
                    ? 'Cất Thẻ Miễn ra tù (dùng khi vào tù)'
                    : 'Cất Phiếu giảm 50% sử dụng sau'}
                </button>
              ) : keepMode === 'optional_keep' ? (
                <div className="cardfx-dual-btns">
                  <button
                    type="button"
                    className="primary-cta cardfx-btn pulse-cta"
                    onClick={() => {
                      soundEngine.playCelebrate3s();
                      onConfirm?.();
                    }}
                  >
                    <Zap size={17} /> Dùng ngay
                  </button>
                  <button
                    type="button"
                    className="cardfx-keep-btn"
                    disabled={bagFull}
                    onClick={onKeep}
                    title={
                      bagFull
                        ? `Túi thẻ đã đầy (${MAX_HELD_CARDS}/${MAX_HELD_CARDS})`
                        : 'Cất thẻ vào túi để dùng ở lượt sau'
                    }
                  >
                    <Backpack size={16} />
                    {bagFull ? `Túi đầy (${MAX_HELD_CARDS})` : 'Giữ dùng sau'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="primary-cta cardfx-btn pulse-cta"
                  onClick={() => {
                    soundEngine.playCelebrate3s();
                    onConfirm?.();
                  }}
                >
                  Thực hiện thẻ ngay
                </button>
              )}
              {onMinimize && (
                <button
                  type="button"
                  className="cardfx-ghost-btn"
                  onClick={onMinimize}
                >
                  <Eye size={14} /> Xem bàn cờ
                </button>
              )}
            </>
          ) : (
            <div className="cardfx-spectator-row">
              <span className="spectator-wait-pill">
                ⏳ Đang chờ {drawerName ?? 'người chơi'} xác nhận...
              </span>
              {onMinimize && (
                <button
                  type="button"
                  className="cardfx-ghost-btn"
                  onClick={onMinimize}
                >
                  Ẩn tạm
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
