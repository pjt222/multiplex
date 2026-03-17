import { NextRequest, NextResponse } from 'next/server';
import type { DecodeRequest, DecodeResponse, EncodingMode } from '@/lib/types';
import { decode } from '@/lib/encoding';

export async function POST(request: NextRequest) {
  try {
    const body: DecodeRequest = await request.json();
    const { symbols, mode } = body;

    // Validate input
    if (!symbols || !Array.isArray(symbols)) {
      return NextResponse.json(
        { error: 'Symbols array is required' },
        { status: 400 }
      );
    }

    if (symbols.length > 100000) {
      return NextResponse.json(
        { error: 'Symbols array too large (max 100,000 elements)' },
        { status: 400 }
      );
    }

    if (!mode || !['full', 'cj', 'ternary', 'stealth'].includes(mode)) {
      return NextResponse.json(
        { error: 'Valid mode is required (full, cj, ternary, stealth)' },
        { status: 400 }
      );
    }

    // Validate symbol structure for the given mode
    const typedMode = mode as EncodingMode;

    for (let i = 0; i < symbols.length; i++) {
      const s = symbols[i];
      if (typeof s !== 'object' || s === null) {
        return NextResponse.json(
          { error: `Invalid symbol at index ${i}: expected object` },
          { status: 400 }
        );
      }

      if (typedMode === 'ternary') {
        if (!('fillTrit' in s && 'sizeTrit' in s && 'alphaTrit' in s)) {
          return NextResponse.json(
            { error: `Invalid ternary symbol at index ${i}: missing fillTrit, sizeTrit, or alphaTrit` },
            { status: 400 }
          );
        }
      } else if (typedMode === 'stealth') {
        if (!('shape' in s && 'fillTrit' in s && 'sizeTrit' in s && 'alphaTrit' in s)) {
          return NextResponse.json(
            { error: `Invalid stealth symbol at index ${i}: missing required fields` },
            { status: 400 }
          );
        }
      } else {
        // full or cj
        if (!('shape' in s && 'fill' in s && 'raw' in s)) {
          return NextResponse.json(
            { error: `Invalid binary symbol at index ${i}: missing shape, fill, or raw` },
            { status: 400 }
          );
        }
      }
    }

    // Decode the symbols
    const { text, secret } = decode(symbols, typedMode);

    const response: DecodeResponse = {
      text,
      secret,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Decode error:', error);
    return NextResponse.json(
      { error: 'Failed to decode symbols' },
      { status: 500 }
    );
  }
}
