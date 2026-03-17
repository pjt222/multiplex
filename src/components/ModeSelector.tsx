'use client';

import type { EncodingMode } from '@/lib/types';
import { MODES } from '@/lib/constants';

interface ModeSelectorProps {
  mode: EncodingMode;
  onModeChange: (mode: EncodingMode) => void;
}

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-1" role="tablist" aria-label="Encoding mode">
      {(Object.entries(MODES) as [EncodingMode, typeof MODES[string]][]).map(([key, m]) => (
        <button
          key={key}
          role="tab"
          aria-selected={mode === key}
          onClick={() => onModeChange(key)}
          className={`py-2 px-1 rounded text-xs font-display uppercase tracking-wider transition-all min-h-[44px] ${
            mode === key
              ? 'bg-accent/20 text-accent border border-accent/40 shadow-glow-cyan-sm glow-text'
              : 'bg-white/[0.06] text-text-muted border border-border-panel hover:border-accent/30 hover:text-accent'
          }`}
        >
          {m.name}
        </button>
      ))}
    </div>
  );
}
