'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { EncodingMode } from '@/lib/types';
import { MultiplexEncoder } from '@/components';

interface SharedMessageViewProps {
  id: string;
  text: string;
  mode: EncodingMode;
  secret?: string;
  createdAt: string;
}

export function SharedMessageView({ id, text, mode, secret, createdAt }: SharedMessageViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  return (
    <div>
      <MultiplexEncoder
        initialText={text}
        initialMode={mode}
        initialSecret={secret || ''}
        readOnly
      />

      {/* Share controls */}
      <div className="max-w-2xl mx-auto px-4 pb-4 space-y-3">
        <div className="flex gap-2">
          <button
            onClick={handleCopyLink}
            className="flex-1 py-2 min-h-[44px] bg-accent/20 text-accent border border-accent/40 hover:bg-accent/30 rounded text-xs font-display uppercase tracking-wider transition-all shadow-glow-cyan-sm"
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <Link
            href="/"
            className="flex-1 py-2 min-h-[44px] bg-white/[0.06] border border-border-panel rounded text-xs text-text-muted hover:border-accent/30 hover:text-accent text-center font-display uppercase tracking-wider transition-all flex items-center justify-center"
          >
            Create New
          </Link>
        </div>

        <div className="text-center text-xs text-text-muted">
          Created {new Date(createdAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}
