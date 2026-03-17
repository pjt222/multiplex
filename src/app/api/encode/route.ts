import { NextRequest, NextResponse } from 'next/server';
import type { EncodeRequest, EncodeResponse, EncodingMode } from '@/lib/types';
import { encode, decode, extractChannels, findNonAsciiChar, calculateStealthCapacity } from '@/lib/encoding';

export async function POST(request: NextRequest) {
  try {
    const body: EncodeRequest = await request.json();
    const { text, mode, secret } = body;

    // Validate input
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    if (text.length > 10000) {
      return NextResponse.json(
        { error: 'Text too long (max 10,000 characters)' },
        { status: 400 }
      );
    }

    if (!mode || !['full', 'cj', 'ternary', 'stealth'].includes(mode)) {
      return NextResponse.json(
        { error: 'Valid mode is required (full, cj, ternary, stealth)' },
        { status: 400 }
      );
    }

    if (secret && typeof secret === 'string' && secret.length > 10000) {
      return NextResponse.json(
        { error: 'Secret too long (max 10,000 characters)' },
        { status: 400 }
      );
    }

    // Validate ASCII-only input
    const nonAsciiChar = findNonAsciiChar(text);
    if (nonAsciiChar) {
      return NextResponse.json(
        { error: `Text contains non-ASCII character: "${nonAsciiChar}" (code ${nonAsciiChar.charCodeAt(0)}). Only printable ASCII (32-126) is supported.` },
        { status: 400 }
      );
    }

    if (secret) {
      const nonAsciiSecret = findNonAsciiChar(secret);
      if (nonAsciiSecret) {
        return NextResponse.json(
          { error: `Secret contains non-ASCII character: "${nonAsciiSecret}". Only printable ASCII (32-126) is supported.` },
          { status: 400 }
        );
      }
    }

    // E2: Validate stealth secret fits within cover capacity
    if (mode === 'stealth' && secret) {
      const { charsCapacity } = calculateStealthCapacity(text.length);
      if (secret.length > charsCapacity) {
        return NextResponse.json(
          { error: `Secret too long for cover text. Cover supports ${charsCapacity} characters but secret has ${secret.length}. Add more cover text or shorten the secret.` },
          { status: 400 }
        );
      }
    }

    // Encode the message
    const symbols = encode(text, mode as EncodingMode, secret);
    const channels = extractChannels(symbols, mode as EncodingMode);
    const { text: decoded, secret: decodedSecret } = decode(symbols, mode as EncodingMode);

    const response: EncodeResponse = {
      symbols,
      channels,
      decoded,
      decodedSecret,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Encode error:', error);
    return NextResponse.json(
      { error: 'Failed to encode message' },
      { status: 500 }
    );
  }
}
