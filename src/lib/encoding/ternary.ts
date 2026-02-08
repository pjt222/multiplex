import type { Trit, TernarySymbolData } from '../types';
import { TRITS_PER_CHAR } from '../constants';

/**
 * Convert a decimal number to balanced ternary representation.
 * Balanced ternary uses digits -1, 0, +1 instead of 0, 1, 2.
 */
export function decToBalancedTernary(num: number, length: number): Trit[] {
  const trits: Trit[] = [];
  let n = num;

  for (let i = 0; i < length; i++) {
    // Fix JS negative modulo: ((n % 3) + 3) % 3 gives proper 0,1,2
    let rem = ((n % 3) + 3) % 3;
    n = Math.floor(n / 3);

    // Adjust for negative numbers
    if (n < 0 && rem !== 0) {
      n += 1;
    }

    if (rem === 2) {
      rem = -1;
      n += 1;
    }

    trits.unshift(rem as Trit);
  }
  return trits;
}

/**
 * Convert balanced ternary trits back to decimal.
 */
export function balancedTernaryToDec(trits: Trit[]): number {
  return trits.reduce<number>((acc, trit, i) => {
    return acc + trit * Math.pow(3, trits.length - 1 - i);
  }, 0);
}

/**
 * Convert text string to balanced ternary trits.
 * Each ASCII character (0-127) is encoded as 6 trits.
 */
export function textToBalancedTernary(text: string): Trit[] {
  const trits: Trit[] = [];
  for (const char of text) {
    const code = char.charCodeAt(0);
    const charTrits = decToBalancedTernary(code, TRITS_PER_CHAR);
    trits.push(...charTrits);
  }
  return trits;
}

/**
 * Convert balanced ternary trits back to text.
 */
export function balancedTernaryToText(trits: Trit[]): string {
  let result = '';
  for (let i = 0; i + TRITS_PER_CHAR <= trits.length; i += TRITS_PER_CHAR) {
    const charTrits = trits.slice(i, i + TRITS_PER_CHAR) as Trit[];
    const code = balancedTernaryToDec(charTrits);
    if (code >= 32 && code < 127) {
      result += String.fromCharCode(code);
    } else if (code > 0 && code < 32) {
      result += '?'; // Control char
    }
    // code === 0 is padding, skip
  }
  return result;
}

/**
 * Convert trit value (-1, 0, 1) to array index (0, 1, 2).
 */
export function tritToIndex(trit: Trit): number {
  return trit + 1;
}

/**
 * Encode text as ternary symbols (3 trits per symbol).
 */
export function encodeTextAsTernary(text: string): TernarySymbolData[] {
  const trits = textToBalancedTernary(text);

  // Pad to multiple of 3
  while (trits.length % 3 !== 0) {
    trits.push(0);
  }

  const symbols: TernarySymbolData[] = [];
  for (let i = 0; i < trits.length; i += 3) {
    symbols.push({
      fillTrit: trits[i],
      sizeTrit: trits[i + 1],
      alphaTrit: trits[i + 2],
      index: symbols.length,
    });
  }
  return symbols;
}

/**
 * Decode ternary symbols back to text.
 */
export function decodeTernarySymbols(symbols: TernarySymbolData[]): string {
  const trits = symbols.flatMap(s => [s.fillTrit, s.sizeTrit, s.alphaTrit]);
  return balancedTernaryToText(trits as Trit[]);
}
