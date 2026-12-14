import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CHANCE_CARDS } from '@shared/cardsData';
import type { CardDefinition } from '@shared/types';
import { CardRevealOverlay } from './CardRevealOverlay';
import { ChanceCardArt } from './ChanceCardArt';

export const ChanceDeckGallery: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [previewCard, setPreviewCard] = useState<CardDefinition | null>(null);

  return (
    <>
      <section className="lobby-spec-strip">
        <button
          type="button"
          className="spec-toggle-btn"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="db-toggle-title">
            <Sparkles size={15} />
            Bộ 10 Thẻ Cơ Hội (Chạm xem hiệu ứng lật 3D)
          </span>
          <span>{open ? 'Ẩn ▲' : 'Xem ▼'}</span>
        </button>

        {open && (
          <div className="chance-gallery-drawer">
            <p className="chance-gallery-hint">
              Chạm vào bất kỳ thẻ nào bên dưới để chạy thử hiệu ứng thẻ bật nhảy &amp; lật 3D!
            </p>
            <div className="chance-gallery-grid">
              {CHANCE_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  className={`mini-chance-card theme-${card.theme}`}
                  onClick={() => setPreviewCard(card)}
                >
                  <div className="mini-chance-art">
                    <ChanceCardArt artKey={card.artKey} />
                  </div>
                  <div className="mini-chance-meta">
                    <span className="mini-chance-badge">{card.badgeText}</span>
                    <strong>{card.title}</strong>
                    <span>{card.effectLabel}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {previewCard && (
        <CardRevealOverlay
          card={previewCard}
          isMyCard={true}
          isPreview={true}
          onClosePreview={() => setPreviewCard(null)}
        />
      )}
    </>
  );
};
