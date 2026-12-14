import { BOARD_TILES, TILE_BY_STT } from './boardData.js';
import {
  ALL_COLOR_GROUPS,
  ALL_ISLAND_IDS,
  CITY_TAKEOVER_MULTIPLIER,
  COLOR_GROUP_META,
  ISLAND_META,
  ISLAND_TAKEOVER_MULTIPLIER,
} from './constants.js';
import type {
  ColorGroupId,
  GameState,
  IslandId,
  PlayerState,
  PropertyState,
} from './types.js';

export function getPlayerOwnedIslands(
  properties: Record<number, PropertyState>,
  playerId: string,
): IslandId[] {
  return ALL_ISLAND_IDS.filter((islandId) => {
    const stt = ISLAND_META[islandId].tileStt;
    return properties[stt]?.ownerId === playerId;
  });
}

export function getPlayerOwnedColorSets(
  properties: Record<number, PropertyState>,
  playerId: string,
): ColorGroupId[] {
  return ALL_COLOR_GROUPS.filter((group) => {
    const stts = COLOR_GROUP_META[group].tileStts;
    return stts.every((stt) => properties[stt]?.ownerId === playerId);
  });
}

// Keep alias for backward-compatible callers
export const getPlayerOwnedColorPairs = getPlayerOwnedColorSets;

export function playerHasFullColorSet(
  properties: Record<number, PropertyState>,
  playerId: string,
  colorGroup: ColorGroupId,
): boolean {
  const stts = COLOR_GROUP_META[colorGroup].tileStts;
  return stts.every((stt) => properties[stt]?.ownerId === playerId);
}

export function getPlayerOwnedProperties(
  properties: Record<number, PropertyState>,
  playerId: string,
): PropertyState[] {
  return Object.values(properties).filter((p) => p.ownerId === playerId);
}

export function calculateTileRent(
  tileStt: number,
  properties: Record<number, PropertyState>,
): number {
  const tile = TILE_BY_STT[tileStt];
  const prop = properties[tileStt];
  if (!tile || !prop || !prop.ownerId) return 0;

  const eventMult = Math.max(1, prop.eventMultiplier || 1);

  if (tile.type === 'city') {
    const base = tile.baseRent ?? 40;
    const hasSet = tile.colorGroup
      ? playerHasFullColorSet(properties, prop.ownerId, tile.colorGroup)
      : false;
    const multipliers = [1, 1.5, 3.5, 6.5, 12];
    const mult = multipliers[Math.min(Math.max(prop.houseLevel, 1), 4)] ?? 12;
    const raw = Math.round(base * mult * (hasSet ? 1.3 : 1));
    return Math.round(raw * eventMult);
  }

  if (tile.type === 'island') {
    const base = tile.baseRent ?? 75;
    const ownedIslandsCount = getPlayerOwnedIslands(
      properties,
      prop.ownerId,
    ).length;
    const synergyMult = 1 + Math.max(0, ownedIslandsCount - 1) * 0.45;
    return Math.round(base * synergyMult * eventMult);
  }

  return 0;
}

export function calculateIslandTakeoverCost(
  tileStt: number,
  properties: Record<number, PropertyState>,
): number {
  const tile = TILE_BY_STT[tileStt];
  const prop = properties[tileStt];
  if (!tile || tile.type !== 'island' || !prop) return 0;
  const basePrice = tile.price ?? 260;
  const eventBoost = prop.eventMultiplier > 1 ? 1.25 : 1;
  return Math.round(basePrice * ISLAND_TAKEOVER_MULTIPLIER * eventBoost);
}

export function calculateCityTakeoverCost(
  tileStt: number,
  properties: Record<number, PropertyState>,
): number {
  const tile = TILE_BY_STT[tileStt];
  const prop = properties[tileStt];
  if (!tile || tile.type !== 'city' || !prop) return 0;
  const extraLevels = Math.max(0, prop.houseLevel - 1);
  const invested =
    (tile.price ?? 180) + extraLevels * (tile.houseCost ?? 100);
  const eventBoost = prop.eventMultiplier > 1 ? 1.2 : 1;
  return Math.round(invested * CITY_TAKEOVER_MULTIPLIER * eventBoost);
}

export function calculatePropertySellValue(
  tileStt: number,
  prop: PropertyState,
): number {
  const tile = TILE_BY_STT[tileStt];
  if (!tile) return 0;
  if (tile.type === 'city') {
    if (prop.houseLevel > 1) {
      return Math.round((tile.houseCost ?? 100) * 0.5);
    }
    return Math.round((tile.price ?? 180) * 0.5);
  }
  if (tile.type === 'island') {
    return Math.round((tile.price ?? 260) * 0.5);
  }
  return 0;
}

export function calculatePlayerNetWorth(
  player: PlayerState,
  game: GameState,
): number {
  if (player.bankrupt) return 0;
  let total = player.cash;
  for (const tile of BOARD_TILES) {
    const prop = game.properties[tile.stt];
    if (!prop || prop.ownerId !== player.id) continue;
    if (tile.type === 'city') {
      const extraLevels = Math.max(0, prop.houseLevel - 1);
      const base = (tile.price ?? 0) + extraLevels * (tile.houseCost ?? 0);
      total += prop.eventMultiplier > 1 ? Math.round(base * 1.15) : base;
    } else if (tile.type === 'island') {
      total += tile.price ?? 0;
    }
  }
  return Math.round(total);
}

export function getPlayerBuiltLandmarkCount(
  properties: Record<number, PropertyState>,
  playerId: string,
): number {
  let count = 0;
  for (const prop of Object.values(properties)) {
    if (prop.ownerId === playerId && prop.houseLevel >= 4) {
      count += 1;
    }
  }
  return count;
}
