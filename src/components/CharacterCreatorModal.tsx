import React, { useState } from 'react';
import { Check, Dices, RotateCcw, Save, UserCheck, X } from 'lucide-react';
import {
  CHARACTER_PART_CATEGORIES,
  CHARACTER_STYLE_PRESETS,
  DEFAULT_CHARACTER,
  OPTIONS_BY_PART,
  OPTIONS_PER_PART,
  randomCharacter,
  sanitizeCharacter,
  type CharacterConfig,
  type CharacterPartKey,
} from '@shared/characterData';
import {
  CharacterAvatar,
  type CharacterAvatarVariant,
} from './CharacterAvatar';

interface CharacterCreatorModalProps {
  initialCharacter: CharacterConfig;
  accountUsername?: string;
  saving?: boolean;
  onSave: (nextCharacter: CharacterConfig) => void | Promise<void>;
  onOpenAuth?: () => void;
  onClose: () => void;
}

function getThumbVariant(part: CharacterPartKey): CharacterAvatarVariant {
  switch (part) {
    case 'eyes':
    case 'nose':
    case 'mouth':
      return 'face';
    case 'shirt':
      return 'shirt';
    case 'pants':
      return 'pants';
    default:
      return 'head';
  }
}

export const CharacterCreatorModal: React.FC<CharacterCreatorModalProps> = ({
  initialCharacter,
  accountUsername,
  saving = false,
  onSave,
  onOpenAuth,
  onClose,
}) => {
  const [draft, setDraft] = useState<CharacterConfig>(() =>
    sanitizeCharacter(initialCharacter),
  );
  const [activePart, setActivePart] = useState<CharacterPartKey>('hair');

  const options = OPTIONS_BY_PART[activePart];
  const isColorPicker = activePart === 'skin' || activePart === 'hairColor';
  const thumbVariant = getThumbVariant(activePart);

  const selectOption = (part: CharacterPartKey, id: number) => {
    setDraft((prev) => ({ ...prev, [part]: id }));
  };

  return (
    <div className="creator-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="creator-modal" onClick={(e) => e.stopPropagation()}>
        <header className="creator-header">
          <div>
            <h3>✨ Xưởng Tạo Nhân Vật</h3>
            <p>
              9 bộ phận × {OPTIONS_PER_PART} lựa chọn •{' '}
              {accountUsername ? (
                <span className="creator-acc-tag">@{accountUsername}</span>
              ) : (
                'Lưu cục bộ hoặc đăng nhập để đồng bộ DB'
              )}
            </p>
          </div>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </header>

        <div className="creator-body">
          {/* Left / Top Stage: Live Full-Body Character Preview */}
          <div className="creator-stage">
            <div className="creator-preview-card">
              <div className="creator-pedestal-glow" aria-hidden="true" />
              <CharacterAvatar
                character={draft}
                variant="full"
                className="creator-main-avatar"
              />
              <div className="creator-pedestal-disc" aria-hidden="true" />
            </div>

            <div className="creator-quick-tools">
              <button
                type="button"
                className="chip-btn accent"
                onClick={() => setDraft(randomCharacter())}
              >
                <Dices size={14} /> Ngẫu nhiên hợp tông
              </button>
              <button
                type="button"
                className="chip-btn"
                onClick={() => setDraft({ ...DEFAULT_CHARACTER })}
              >
                <RotateCcw size={14} /> Mặc định
              </button>
            </div>

            <div className="creator-presets" aria-label="Bộ phối đồ gợi ý">
              {CHARACTER_STYLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="preset-pill-btn"
                  onClick={() => setDraft({ ...preset.config })}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right / Bottom Controls: Category Tabs + 20 Options Grid */}
          <div className="creator-controls">
            <div className="creator-part-tabs" role="tablist">
              {CHARACTER_PART_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={activePart === cat.key}
                  className={`part-tab-btn ${
                    activePart === cat.key ? 'active' : ''
                  }`}
                  onClick={() => setActivePart(cat.key)}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                  <small>#{draft[cat.key] + 1}</small>
                </button>
              ))}
            </div>

            <div className="creator-options-head">
              <strong>
                {
                  CHARACTER_PART_CATEGORIES.find((c) => c.key === activePart)
                    ?.label
                }
              </strong>
              <span>{options.length} lựa chọn</span>
            </div>

            <div
              className={`creator-options-grid ${
                isColorPicker ? 'is-swatches' : ''
              }`}
            >
              {options.map((opt) => {
                const selected = draft[activePart] === opt.id;
                const previewChar: CharacterConfig = {
                  ...draft,
                  [activePart]: opt.id,
                };

                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`part-option-card ${selected ? 'selected' : ''}`}
                    onClick={() => selectOption(activePart, opt.id)}
                  >
                    <span className="opt-num">{opt.id + 1}</span>
                    {selected && (
                      <span className="opt-check" aria-hidden="true">
                        <Check size={11} />
                      </span>
                    )}

                    {isColorPicker ? (
                      <span
                        className="opt-swatch-circle"
                        style={{
                          background: `linear-gradient(135deg, ${opt.swatch} 0%, ${
                            opt.secondarySwatch ?? opt.swatch
                          } 100%)`,
                        }}
                      />
                    ) : (
                      <div className="opt-mini-avatar">
                        <CharacterAvatar
                          character={previewChar}
                          variant={thumbVariant}
                        />
                      </div>
                    )}
                    <span className="opt-label">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="creator-footer">
          {!accountUsername && onOpenAuth && (
            <button
              type="button"
              className="secondary-btn creator-auth-nudge"
              onClick={onOpenAuth}
            >
              <UserCheck size={16} /> Đăng nhập / Đăng ký để lưu DB
            </button>
          )}
          <button
            type="button"
            className="primary-cta creator-save-btn"
            disabled={saving}
            onClick={() => onSave(draft)}
          >
            <Save size={17} />
            {saving
              ? 'Đang lưu...'
              : accountUsername
                ? 'Lưu nhân vật vào tài khoản'
                : 'Áp dụng nhân vật này'}
          </button>
        </footer>
      </div>
    </div>
  );
};
