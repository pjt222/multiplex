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
            className="flex-1 py-2 bg-green-600 rounded text-xs text-white hover:bg-green-500"
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <Link
            href="/"
            className="flex-1 py-2 bg-gray-800 rounded text-xs text-gray-400 hover:bg-gray-700 text-center"
          >
            Create New
          </Link>
        </div>

        <div className="text-center text-xs text-gray-600">
          Created {new Date(createdAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}
