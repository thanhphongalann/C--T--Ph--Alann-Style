import { formatMoney } from '@shared/constants';
import type { TileDefinition } from '@shared/types';

export function tileAmount(tile: TileDefinition) {
  if (tile.price) return formatMoney(tile.price);
  if (tile.taxAmount) return formatMoney(-tile.taxAmount);
  return '';
}
