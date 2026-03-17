import type {
  EncodingMode,
  SymbolData,
  Channels,
  Trit,
  BinarySymbolData,
  TernarySymbolData,
  StealthSymbolData,
} from '../types';
import {
  encodeTextAsTernary,
  decodeTernarySymbols,
  tritToIndex,
} from './ternary';
import {
  encodeTextAsFull,
  encodeTextAsCJ,
  encodeTextAsStealth,
  decodeFullSymbols,
  decodeCJSymbols,
  decodeStealthSymbols,
} from './binary';

// Re-export individual functions
export * from './ternary';
export * from './binary';

/**
 * Validate that text contains only printable ASCII characters.
 * Returns the first non-ASCII character found, or null if all valid.
 */
export function findNonAsciiChar(text: string): string | null {
  for (const char of text) {
    const code = char.charCodeAt(0);
    if (code < 32 || code > 126) {
      return char;
    }
  }
  return null;
}

/**
 * Unified encode function - encodes text based on mode.
 */
export function encode(
  text: string,
  mode: EncodingMode,
  secret?: string
): SymbolData[] {
  switch (mode) {
    case 'full':
      return encodeTextAsFull(text);
    case 'cj':
      return encodeTextAsCJ(text);
    case 'ternary':
      return encodeTextAsTernary(text);
    case 'stealth':
      return encodeTextAsStealth(text, secret || '');
    default:
      throw new Error(`Unknown encoding mode: ${mode}`);
  }
}

/**
 * Unified decode function - decodes symbols based on mode.
 */
export function decode(
  symbols: SymbolData[],
  mode: EncodingMode
): { text: string; secret?: string } {
  switch (mode) {
    case 'full':
      return { text: decodeFullSymbols(symbols as BinarySymbolData[]) };
    case 'cj':
      return { text: decodeCJSymbols(symbols as BinarySymbolData[]) };
    case 'ternary':
      return { text: decodeTernarySymbols(symbols as TernarySymbolData[]) };
    case 'stealth':
      return decodeStealthSymbols(symbols as StealthSymbolData[]);
    default:
      throw new Error(`Unknown encoding mode: ${mode}`);
  }
}

/**
 * Extract channel data from encoded symbols for display.
 */
export function extractChannels(
  symbols: SymbolData[],
  mode: EncodingMode
): Channels {
  if (mode === 'ternary') {
    const ternarySymbols = symbols as TernarySymbolData[];
    return {
      fill: ternarySymbols.map(s => s.fillTrit),
      size: ternarySymbols.map(s => s.sizeTrit),
      alpha: ternarySymbols.map(s => s.alphaTrit),
    };
  }

  if (mode === 'stealth') {
    const stealthSymbols = symbols as StealthSymbolData[];
    return {
      shape: stealthSymbols.map(s => s.shape).join(''),
      fill: stealthSymbols.map(s => s.fillTrit),
      size: stealthSymbols.map(s => s.sizeTrit),
      alpha: stealthSymbols.map(s => s.alphaTrit),
      color: stealthSymbols.map(s => s.color).join(' '),
      angle: stealthSymbols.map(s => s.angle).join(' '),
    };
  }

  if (mode === 'cj') {
    const binarySymbols = symbols as BinarySymbolData[];
    return {
      shape: binarySymbols.map(s => s.shape).join(''),
      fill: binarySymbols.map(s => s.fill).join(''),
    };
  }

  // Full mode
  const binarySymbols = symbols as BinarySymbolData[];
  return {
    shape: binarySymbols.map(s => s.shape).join(''),
    fill: binarySymbols.map(s => s.fill).join(''),
    size: binarySymbols.map(s => s.size).join(''),
    alpha: binarySymbols.map(s => s.alpha).join(''),
    color: binarySymbols.map(s => s.color).join(' '),
    angle: binarySymbols.map(s => s.angle).join(' '),
  };
}

/**
 * Calculate stealth mode capacity.
 */
export function calculateStealthCapacity(coverLength: number): {
  tritsAvailable: number;
  charsCapacity: number;
} {
  const tritsPerSymbol = 3;
  const tritsAvailable = coverLength * tritsPerSymbol;
  const charsCapacity = Math.floor(tritsAvailable / 6); // 6 trits per char
  return { tritsAvailable, charsCapacity };
}

/**
 * Calculate how many symbols are needed for ternary encoding.
 */
export function calculateTernarySymbols(textLength: number): number {
  const totalTrits = textLength * 6; // TRITS_PER_CHAR
  return Math.ceil(totalTrits / 3); // 3 trits per symbol
}
