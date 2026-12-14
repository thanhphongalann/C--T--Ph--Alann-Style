import React from 'react';
import { Trophy, WifiOff } from 'lucide-react';
import {
  ALL_COLOR_GROUPS,
  ALL_ISLAND_IDS,
  COLOR_GROUP_META,
  ISLAND_META,
  WIN_CONDITIONS_META,
  formatMoney,
} from '@shared/constants';
import {
  calculatePlayerNetWorth,
  getPlayerBuiltLandmarkCount,
  getPlayerOwnedColorPairs,
  getPlayerOwnedIslands,
} from '@shared/rules';
import type { GameState, PlayerState } from '@shared/types';
import { CharacterAvatar } from './CharacterAvatar';

interface PlayersPanelProps {
  players: PlayerState[];
  game: GameState;
  myPlayerId: string | null;
}

export const PlayersPanel: React.FC<PlayersPanelProps> = ({
  players,
  game,
  myPlayerId,
}) => {
  const currentPlayer = players[game.currentPlayerIndex];

  return (
    <div className="panel-stack">
      <div className="panel-section">
        <div className="panel-section-head">
          <h4>Người chơi ({players.filter((p) => !p.bankrupt).length}/{players.length})</h4>
          <span className="muted-pill">Lượt #{game.turnNumber}</span>
        </div>

        <div className="players-cards-list">
          {players.map((p) => {
            const isCurrent = currentPlayer?.id === p.id && !p.bankrupt;
            const ownedIslands = getPlayerOwnedIslands(game.properties, p.id);
            const ownedPairs = getPlayerOwnedColorPairs(game.properties, p.id);
            const landmarks = getPlayerBuiltLandmarkCount(game.properties, p.id);
            const netWorth = calculatePlayerNetWorth(p, game);

            return (
              <div
                key={p.id}
                className={[
                  'player-card',
                  isCurrent ? 'is-current' : '',
                  p.id === myPlayerId ? 'is-me' : '',
                  p.bankrupt ? 'is-bankrupt' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ '--p-color': p.color } as React.CSSProperties}
              >
                <div className="pc-top">
                  <div className="pc-avatar">
                    <CharacterAvatar
                      character={p.character}
                      variant="head"
                      size={32}
                    />
                  </div>
                  <div className="pc-meta">
                    <div className="pc-name-row">
                      <strong>{p.name}</strong>
                      {p.id === myPlayerId && <span className="mini-tag me">Bạn</span>}
                      {isCurrent && <span className="mini-tag turn">Đang đi</span>}
                      {p.maroonedTurns > 0 && (
                        <span className="mini-tag warn">
                          Đảo hoang ({p.maroonedTurns})
                        </span>
                      )}
                      {p.bankrupt && <span className="mini-tag danger">Phá sản</span>}
                      {!p.connected && !p.bankrupt && (
                        <WifiOff size={13} className="offline-ico" />
                      )}
                    </div>
                    <div className="pc-money-row">
                      <span className="pc-cash">{formatMoney(p.cash)}</span>
                      <span className="pc-net">
                        Tổng: {formatMoney(netWorth)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Pips: 4 Islands + 4 Color Pairs + Landmarks */}
                <div className="pc-progress-row">
                  <div className="pip-group" title="Đảo chính (cần 4/4 để thắng)">
                    <span className="pip-label">Đảo</span>
                    <div className="pips">
                      {ALL_ISLAND_IDS.map((id) => (
                        <span
                          key={id}
                          className={`pip-dot ${
                            ownedIslands.includes(id) ? 'filled' : ''
                          }`}
                          style={{
                            '--pip-color': ISLAND_META[id].accent,
                          } as React.CSSProperties}
                          title={ISLAND_META[id].name}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="pip-group" title="Bộ màu tỉnh thành (cần 3 bộ để thắng)">
                    <span className="pip-label">Bộ màu</span>
                    <div className="pips">
                      {ALL_COLOR_GROUPS.map((g) => (
                        <span
                          key={g}
                          className={`pip-dot ${
                            ownedPairs.includes(g) ? 'filled' : ''
                          }`}
                          style={{
                            '--pip-color': COLOR_GROUP_META[g].hex,
                          } as React.CSSProperties}
                          title={COLOR_GROUP_META[g].label}
                        />
                      ))}
                    </div>
                  </div>

                  <span className="pc-lm-badge" title="Biểu tượng đang sở hữu">
                    🏛️ {landmarks}
                  </span>
                </div>

                {(p.escapeCards > 0 || p.buildDiscountVouchers > 0) && (
                  <div className="pc-items-row">
                    {p.escapeCards > 0 && (
                      <span className="item-chip">🎫 Thoát đảo ×{p.escapeCards}</span>
                    )}
                    {p.buildDiscountVouchers > 0 && (
                      <span className="item-chip">
                        🏷️ Giảm 50% ×{p.buildDiscountVouchers}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4 Win Conditions Quick Card */}
      <div className="panel-section">
        <div className="panel-section-head">
          <h4>
            <Trophy size={15} /> 4 Điều kiện chiến thắng
          </h4>
        </div>
        <div className="win-rules-list">
          {WIN_CONDITIONS_META.map((w) => (
            <div key={w.key} className="win-rule-item">
              <span className="win-rule-num">{w.stt}</span>
              <div>
                <strong>{w.title}</strong>
                <p>{w.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
