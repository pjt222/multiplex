import type { BinarySymbolData, Trit, StealthSymbolData } from '../types';
import { textToBalancedTernary, balancedTernaryToText } from './ternary';

/**
 * Convert text to array of 8-bit binary strings.
 */
export function textToBits(text: string): string[] {
  return Array.from(text).map(char => {
    const code = char.charCodeAt(0);
    return code.toString(2).padStart(8, '0');
  });
}

/**
 * Convert 8-bit binary string to character.
 */
export function bitsToChar(bits: string): string {
  const code = parseInt(bits, 2);
  return code >= 32 && code < 127 ? String.fromCharCode(code) : '?';
}

/**
 * Parse 8-bit binary string into full symbol data.
 * Bits: shape(1), fill(1), size(1), alpha(1), color(2), angle(2)
 */
export function parseBitsFull(bits: string): BinarySymbolData {
  return {
    shape: bits[0],
    fill: bits[1],
    size: bits[2],
    alpha: bits[3],
    color: bits.slice(4, 6),
    angle: bits.slice(6, 8),
    raw: bits,
  };
}

/**
 * Parse 2-bit binary string into CJ symbol data.
 * Bits: shape(1), fill(1)
 */
export function parseBitsCJ(bits: string): BinarySymbolData {
  return {
    shape: bits[0],
    fill: bits[1],
    size: '1',
    alpha: '1',
    color: '00',
    angle: '00',
    raw: bits,
  };
}

/**
 * Encode text as full 8-bit symbols (1 symbol per character).
 */
export function encodeTextAsFull(text: string): BinarySymbolData[] {
  const bits = textToBits(text);
  return bits.map((b, i) => ({
    ...parseBitsFull(b),
    char: text[i],
    index: i,
  }));
}

/**
 * Encode text as CJ symbols (4 symbols per character).
 */
export function encodeTextAsCJ(text: string): BinarySymbolData[] {
  const bits = textToBits(text);
  const symbols: BinarySymbolData[] = [];

  bits.forEach((charBits, charIndex) => {
    for (let i = 0; i < 8; i += 2) {
      symbols.push({
        ...parseBitsCJ(charBits.slice(i, i + 2)),
        char: i === 0 ? text[charIndex] : '',
        index: symbols.length,
      });
    }
  });

  return symbols;
}

/**
 * Encode text as stealth symbols (binary cover with ternary hidden message).
 */
export function encodeTextAsStealth(text: string, secret: string): StealthSymbolData[] {
  const mainBits = textToBits(text);
  const secretTrits = textToBalancedTernary(secret);

  return mainBits.map((bits, i) => {
    const idx = i * 3;
    return {
      shape: bits[0],
      color: bits.slice(4, 6),
      angle: bits.slice(6, 8),
      fillTrit: (secretTrits[idx] ?? 0) as Trit,
      sizeTrit: (secretTrits[idx + 1] ?? 0) as Trit,
      alphaTrit: (secretTrits[idx + 2] ?? 0) as Trit,
      char: text[i],
      originalBits: bits,
    };
  });
}

/**
 * Decode full 8-bit symbols back to text.
 */
export function decodeFullSymbols(symbols: BinarySymbolData[]): string {
  return symbols.map(s => bitsToChar(s.raw)).join('');
}

/**
 * Decode CJ symbols back to text.
 */
export function decodeCJSymbols(symbols: BinarySymbolData[]): string {
  let result = '';
  for (let i = 0; i < symbols.length; i += 4) {
    const bits = symbols.slice(i, i + 4).map(s => s.raw).join('');
    if (bits.length === 8) {
      result += bitsToChar(bits);
    }
  }
  return result;
}

/**
 * Decode stealth symbols - returns both cover text and hidden secret.
 */
export function decodeStealthSymbols(symbols: StealthSymbolData[]): { text: string; secret: string } {
  // Cover text is the original text (stored in char property or reconstruct from visible bits)
  const text = symbols.map(s => s.char || '').join('');

  // Secret is in the ternary channels
  const trits = symbols.flatMap(s => [s.fillTrit, s.sizeTrit, s.alphaTrit]);
  const secret = balancedTernaryToText(trits as Trit[]);

  return { text, secret };
}
