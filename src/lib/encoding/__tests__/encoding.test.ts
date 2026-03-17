import { describe, it, expect } from 'vitest';
import {
  encode,
  decode,
  extractChannels,
  findNonAsciiChar,
  calculateStealthCapacity,
  calculateTernarySymbols,
} from '../index';
import {
  textToBits,
  bitsToChar,
  encodeTextAsFull,
  encodeTextAsCJ,
  encodeTextAsStealth,
  decodeFullSymbols,
  decodeCJSymbols,
  decodeStealthSymbols,
} from '../binary';
import {
  decToBalancedTernary,
  balancedTernaryToDec,
  textToBalancedTernary,
  balancedTernaryToText,
  encodeTextAsTernary,
  decodeTernarySymbols,
} from '../ternary';
import type { EncodingMode, Trit } from '../../types';

// ── Balanced Ternary ──────────────────────────────────────────

describe('balanced ternary conversion', () => {
  it('converts 0 to all-zero trits', () => {
    expect(decToBalancedTernary(0, 6)).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it('converts 1 to [0,0,0,0,0,1]', () => {
    expect(decToBalancedTernary(1, 6)).toEqual([0, 0, 0, 0, 0, 1]);
  });

  it('round-trips for ASCII range', () => {
    for (let i = 32; i < 127; i++) {
      const trits = decToBalancedTernary(i, 6);
      const back = balancedTernaryToDec(trits);
      expect(back).toBe(i);
    }
  });

  it('uses only trits -1, 0, 1', () => {
    for (let i = 0; i < 128; i++) {
      const trits = decToBalancedTernary(i, 6);
      trits.forEach(t => expect([-1, 0, 1]).toContain(t));
    }
  });
});

// ── Binary Encoding ───────────────────────────────────────────

describe('textToBits', () => {
  it('converts A to 01000001', () => {
    expect(textToBits('A')).toEqual(['01000001']);
  });

  it('converts space to 00100000', () => {
    expect(textToBits(' ')).toEqual(['00100000']);
  });
});

describe('bitsToChar', () => {
  it('converts 01000001 back to A', () => {
    expect(bitsToChar('01000001')).toBe('A');
  });

  it('returns ? for control characters', () => {
    expect(bitsToChar('00000001')).toBe('?');
  });
});

// ── Full Mode Round-Trip ──────────────────────────────────────

describe('full mode encoding', () => {
  it('round-trips printable ASCII text', () => {
    const text = 'Hello, World! 123';
    const symbols = encodeTextAsFull(text);
    const decoded = decodeFullSymbols(symbols);
    expect(decoded).toBe(text);
  });

  it('produces one symbol per character', () => {
    const text = 'ABC';
    const symbols = encodeTextAsFull(text);
    expect(symbols).toHaveLength(3);
  });

  it('round-trips all printable ASCII', () => {
    let text = '';
    for (let i = 32; i < 127; i++) {
      text += String.fromCharCode(i);
    }
    const symbols = encodeTextAsFull(text);
    const decoded = decodeFullSymbols(symbols);
    expect(decoded).toBe(text);
  });

  it('round-trips empty string', () => {
    const symbols = encodeTextAsFull('');
    const decoded = decodeFullSymbols(symbols);
    expect(decoded).toBe('');
    expect(symbols).toHaveLength(0);
  });
});

// ── CJ Mode Round-Trip ───────────────────────────────────────

describe('CJ mode encoding', () => {
  it('round-trips text', () => {
    const text = 'HELLO';
    const symbols = encodeTextAsCJ(text);
    const decoded = decodeCJSymbols(symbols);
    expect(decoded).toBe(text);
  });

  it('produces 4 symbols per character', () => {
    const text = 'AB';
    const symbols = encodeTextAsCJ(text);
    expect(symbols).toHaveLength(8);
  });
});

// ── Ternary Mode Round-Trip ──────────────────────────────────

describe('ternary mode encoding', () => {
  it('round-trips text', () => {
    const text = 'HELLO WORLD';
    const symbols = encodeTextAsTernary(text);
    const decoded = decodeTernarySymbols(symbols);
    expect(decoded).toBe(text);
  });

  it('round-trips single character', () => {
    const text = 'A';
    const symbols = encodeTextAsTernary(text);
    const decoded = decodeTernarySymbols(symbols);
    expect(decoded).toBe(text);
  });

  it('round-trips all printable ASCII', () => {
    let text = '';
    for (let i = 32; i < 127; i++) {
      text += String.fromCharCode(i);
    }
    const symbols = encodeTextAsTernary(text);
    const decoded = decodeTernarySymbols(symbols);
    expect(decoded).toBe(text);
  });
});

// ── Stealth Mode Round-Trip ──────────────────────────────────

describe('stealth mode encoding', () => {
  it('recovers cover text', () => {
    const cover = 'HELLO WORLD';
    const secret = 'HI';
    const symbols = encodeTextAsStealth(cover, secret);
    const result = decodeStealthSymbols(symbols);
    expect(result.text).toBe(cover);
  });

  it('recovers secret text when capacity allows', () => {
    const cover = 'HELLO WORLD';
    const secret = 'HI';
    const symbols = encodeTextAsStealth(cover, secret);
    const result = decodeStealthSymbols(symbols);
    expect(result.secret).toBe(secret);
  });

  it('produces one symbol per cover character', () => {
    const cover = 'ABC';
    const secret = 'X';
    const symbols = encodeTextAsStealth(cover, secret);
    expect(symbols).toHaveLength(3);
  });
});

// ── Unified encode/decode ────────────────────────────────────

describe('unified encode/decode', () => {
  const testText = 'Test 123';

  it('round-trips in full mode', () => {
    const symbols = encode(testText, 'full');
    const { text } = decode(symbols, 'full');
    expect(text).toBe(testText);
  });

  it('round-trips in cj mode', () => {
    const symbols = encode(testText, 'cj');
    const { text } = decode(symbols, 'cj');
    expect(text).toBe(testText);
  });

  it('round-trips in ternary mode', () => {
    const symbols = encode(testText, 'ternary');
    const { text } = decode(symbols, 'ternary');
    expect(text).toBe(testText);
  });

  it('round-trips in stealth mode', () => {
    const cover = 'COVER MESSAGE';
    const secret = 'HI';
    const symbols = encode(cover, 'stealth', secret);
    const result = decode(symbols, 'stealth');
    expect(result.text).toBe(cover);
    expect(result.secret).toBe(secret);
  });

  it('throws for unknown mode', () => {
    expect(() => encode('test', 'invalid' as EncodingMode)).toThrow('Unknown encoding mode');
    expect(() => decode([], 'invalid' as EncodingMode)).toThrow('Unknown encoding mode');
  });
});

// ── Channel extraction ───────────────────────────────────────

describe('extractChannels', () => {
  it('extracts full mode channels', () => {
    const symbols = encode('A', 'full');
    const channels = extractChannels(symbols, 'full');
    expect(channels.shape).toBeDefined();
    expect(channels.fill).toBeDefined();
    expect(channels.size).toBeDefined();
    expect(channels.alpha).toBeDefined();
    expect(channels.color).toBeDefined();
    expect(channels.angle).toBeDefined();
  });

  it('extracts cj mode channels (shape and fill only)', () => {
    const symbols = encode('A', 'cj');
    const channels = extractChannels(symbols, 'cj');
    expect(channels.shape).toBeDefined();
    expect(channels.fill).toBeDefined();
    expect(channels.size).toBeUndefined();
  });

  it('extracts ternary mode channels (fill, size, alpha)', () => {
    const symbols = encode('A', 'ternary');
    const channels = extractChannels(symbols, 'ternary');
    expect(channels.fill).toBeDefined();
    expect(channels.size).toBeDefined();
    expect(channels.alpha).toBeDefined();
    expect(channels.shape).toBeUndefined();
  });
});

// ── Utility functions ────────────────────────────────────────

describe('findNonAsciiChar', () => {
  it('returns null for ASCII-only text', () => {
    expect(findNonAsciiChar('Hello World 123!@#')).toBeNull();
  });

  it('detects emoji', () => {
    const result = findNonAsciiChar('Hello 🌍');
    expect(result).not.toBeNull();
  });

  it('detects non-ASCII unicode', () => {
    const result = findNonAsciiChar('café');
    expect(result).toBe('é');
  });

  it('detects control characters', () => {
    const result = findNonAsciiChar('hello\x00world');
    expect(result).toBe('\x00');
  });

  it('returns null for empty string', () => {
    expect(findNonAsciiChar('')).toBeNull();
  });
});

describe('calculateStealthCapacity', () => {
  it('calculates correct capacity', () => {
    const result = calculateStealthCapacity(11); // "HELLO WORLD"
    expect(result.tritsAvailable).toBe(33); // 11 * 3
    expect(result.charsCapacity).toBe(5); // floor(33 / 6)
  });

  it('returns 0 for empty cover', () => {
    const result = calculateStealthCapacity(0);
    expect(result.tritsAvailable).toBe(0);
    expect(result.charsCapacity).toBe(0);
  });
});

describe('calculateTernarySymbols', () => {
  it('calculates correct symbol count', () => {
    expect(calculateTernarySymbols(1)).toBe(2); // 6 trits / 3 trits per symbol = 2
    expect(calculateTernarySymbols(2)).toBe(4); // 12 / 3 = 4
  });
});
