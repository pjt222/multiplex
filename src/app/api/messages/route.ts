import { NextRequest, NextResponse } from 'next/server';
import type { SaveMessageRequest, SaveMessageResponse, EncodingMode } from '@/lib/types';
import { saveMessage } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body: SaveMessageRequest = await request.json();
    const { text, mode, secret } = body;

    // Validate input
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    if (!mode || !['full', 'cj', 'ternary', 'stealth'].includes(mode)) {
      return NextResponse.json(
        { error: 'Valid mode is required (full, cj, ternary, stealth)' },
        { status: 400 }
      );
    }

    // Limit text length (10KB max)
    if (text.length > 10000) {
      return NextResponse.json(
        { error: 'Text too long (max 10,000 characters)' },
        { status: 400 }
      );
    }

    if (secret && typeof secret === 'string' && secret.length > 10000) {
      return NextResponse.json(
        { error: 'Secret too long (max 10,000 characters)' },
        { status: 400 }
      );
    }

    // Save the message
    const id = await saveMessage(text, mode as EncodingMode, secret);

    // Build the URL
    const baseUrl = request.nextUrl.origin;
    const url = `${baseUrl}/${id}`;

    const response: SaveMessageResponse = {
      id,
      url,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Save message error:', error);
    return NextResponse.json(
      { error: 'Failed to save message' },
      { status: 500 }
    );
  }
}

