'use client';

import Link from 'next/link';

export function SharedPageFallback() {
  return (
    <div className="min-h-screen text-text-primary flex items-center justify-center p-4">
      <div className="text-center space-y-4 max-w-md">
        <h1 className="text-2xl font-display uppercase tracking-[2px] text-accent glow-text">
          Shared Message
        </h1>
        <p className="text-text-muted text-sm">
          Shared message links require the server version of Multiplex.
          This static deployment supports the full encoder — try it below.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 min-h-[44px] bg-accent/20 text-accent border border-accent/40 hover:bg-accent/30 rounded font-display uppercase tracking-wider text-sm transition-all shadow-glow-cyan-sm"
        >
          Open Encoder
        </Link>
      </div>
    </div>
  );
}
