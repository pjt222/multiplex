'use client';

import type { EncodingMode, Channels, Trit } from '@/lib/types';
import { TRIT_SYMBOLS } from '@/lib/constants';
import { tritToIndex } from '@/lib/encoding';

interface ChannelRowProps {
  label: string;
  bits: string | Trit[];
  color: string;
  isTernary?: boolean;
}

function ChannelRow({ label, bits, color, isTernary = false }: ChannelRowProps) {
  const displayValue = isTernary && Array.isArray(bits)
    ? (bits as Trit[]).map(t => TRIT_SYMBOLS[tritToIndex(t)]).join(' ')
    : bits;

  return (
    <div className="flex items-center gap-2 text-xs font-mono">
      <span className="w-16 text-text-muted">{label}:</span>
      <span style={{ color }} className="break-all">
        {displayValue}
      </span>
    </div>
  );
}

interface ChannelDisplayProps {
  channels: Channels;
  mode: EncodingMode;
}

export function ChannelDisplay({ channels, mode }: ChannelDisplayProps) {
  return (
    <div className="panel rounded-lg p-3 space-y-1">
      <p className="text-[11px] text-text-muted mb-2 font-display uppercase tracking-[1.5px]">Channels</p>

      {mode === 'ternary' && (
        <>
          <ChannelRow label="fill" bits={channels.fill as Trit[]} color="#5ec962" isTernary />
          <ChannelRow label="size" bits={channels.size as Trit[]} color="#fde725" isTernary />
          <ChannelRow label="alpha" bits={channels.alpha as Trit[]} color="#21918c" isTernary />
        </>
      )}

      {mode === 'stealth' && (
        <>
          <ChannelRow label="shape" bits={channels.shape || ''} color="#888899" />
          <ChannelRow label="fill" bits={channels.fill as Trit[]} color="#ef4444" isTernary />
          <ChannelRow label="size" bits={channels.size as Trit[]} color="#ef4444" isTernary />
          <ChannelRow label="alpha" bits={channels.alpha as Trit[]} color="#ef4444" isTernary />
          <ChannelRow label="color" bits={channels.color || ''} color="#888899" />
          <ChannelRow label="angle" bits={channels.angle || ''} color="#888899" />
        </>
      )}

      {mode === 'cj' && (
        <>
          <ChannelRow label="shape" bits={channels.shape || ''} color="#5ec962" />
          <ChannelRow label="fill" bits={channels.fill as string} color="#21918c" />
        </>
      )}

      {mode === 'full' && (
        <>
          <ChannelRow label="shape" bits={channels.shape || ''} color="#f87171" />
          <ChannelRow label="fill" bits={channels.fill as string} color="#fb923c" />
          <ChannelRow label="size" bits={channels.size as string} color="#fde725" />
          <ChannelRow label="alpha" bits={channels.alpha as string} color="#5ec962" />
          <ChannelRow label="color" bits={channels.color || ''} color="#21918c" />
          <ChannelRow label="angle" bits={channels.angle || ''} color="#7e4e90" />
        </>
      )}
    </div>
  );
}
