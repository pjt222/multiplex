import { NextRequest, NextResponse } from 'next/server';
import { getMessage } from '@/lib/db';
import { renderMessageSVG } from '@/lib/render';
import type { EncodingMode } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    const text = searchParams.get('text');
    const mode = searchParams.get('mode');
    const secret = searchParams.get('secret');
    // Either get message by ID or use direct parameters
    let messageText: string;
    let messageMode: EncodingMode;
    let messageSecret: string | undefined;

    if (id) {
      const message = await getMessage(id);
      if (!message) {
        return NextResponse.json(
          { error: 'Message not found' },
          { status: 404 }
        );
      }
      messageText = message.text;
      messageMode = message.mode;
      messageSecret = message.secret;
    } else if (text && mode) {
      messageText = text;
      messageMode = mode as EncodingMode;
      messageSecret = secret || undefined;
    } else {
      return NextResponse.json(
        { error: 'Either id or (text + mode) is required' },
        { status: 400 }
      );
    }

    // Validate text length
    if (messageText.length > 10000) {
      return NextResponse.json(
        { error: 'Text too long (max 10,000 characters)' },
        { status: 400 }
      );
    }

    // Validate secret length
    if (messageSecret && messageSecret.length > 10000) {
      return NextResponse.json(
        { error: 'Secret too long (max 10,000 characters)' },
        { status: 400 }
      );
    }

    // Validate mode
    if (!['full', 'cj', 'ternary', 'stealth'].includes(messageMode)) {
      return NextResponse.json(
        { error: 'Invalid mode' },
        { status: 400 }
      );
    }

    // Generate SVG
    const svg = renderMessageSVG(messageText, messageMode, messageSecret);

    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Render error:', error);
    return NextResponse.json(
      { error: 'Failed to render image' },
      { status: 500 }
    );
  }
}
