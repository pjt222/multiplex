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

    // Decode the symbols
    const { text, secret } = decode(symbols, mode as EncodingMode);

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
