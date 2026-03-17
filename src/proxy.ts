import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory rate limiter using token bucket per IP
const rateLimit = new Map<string, { tokens: number; lastRefill: number }>();

const MAX_TOKENS = 60; // requests per window
const REFILL_INTERVAL = 60_000; // 1 minute

function getRateLimitResult(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = rateLimit.get(ip);

  if (!entry) {
    rateLimit.set(ip, { tokens: MAX_TOKENS - 1, lastRefill: now });
    return { allowed: true, remaining: MAX_TOKENS - 1 };
  }

  // Refill tokens based on elapsed time
  const elapsed = now - entry.lastRefill;
  if (elapsed >= REFILL_INTERVAL) {
    entry.tokens = MAX_TOKENS;
    entry.lastRefill = now;
  }

  if (entry.tokens <= 0) {
    return { allowed: false, remaining: 0 };
  }

  entry.tokens--;
  return { allowed: true, remaining: entry.tokens };
}

// Periodic cleanup to prevent memory leak
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimit) {
    if (now - entry.lastRefill > REFILL_INTERVAL * 5) {
      rateLimit.delete(ip);
    }
  }
}, REFILL_INTERVAL * 5);

export default function proxy(request: NextRequest) {
  // Only rate-limit API routes
  if (!request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown';

  const { allowed, remaining } = getRateLimitResult(ip);

  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': '60',
          'X-RateLimit-Limit': MAX_TOKENS.toString(),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  const response = NextResponse.next();
  response.headers.set('X-RateLimit-Limit', MAX_TOKENS.toString());
  response.headers.set('X-RateLimit-Remaining', remaining.toString());
  return response;
}

export const config = {
  matcher: '/api/:path*',
};
