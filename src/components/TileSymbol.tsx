import { Gift, Percent } from 'lucide-react';
import type { TileDefinition } from '@shared/types';

type SymbolType = 'chance' | 'community' | 'tax';

export function hasTileSymbol(type: TileDefinition['type']): type is SymbolType {
  return type === 'chance' || type === 'community' || type === 'tax';
}

export function TileSymbol({ type }: { type: SymbolType }) {
  return (
    <span aria-hidden="true" className={'tile-symbol symbol-' + type}>
      {type === 'chance' ? '?' : type === 'community'
        ? <Gift size="69%" strokeWidth={2.6} />
        : <Percent size="66%" strokeWidth={3.4} />}
    </span>
  );
}
