import { NextRequest, NextResponse } from 'next/server';
import type { EncodeRequest, EncodeResponse, EncodingMode } from '@/lib/types';
import { encode, decode, extractChannels } from '@/lib/encoding';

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
