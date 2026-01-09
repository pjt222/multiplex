'use client';

import type { EncodingMode } from '@/lib/types';
import { MODES } from '@/lib/constants';

interface ModeSelectorProps {
  mode: EncodingMode;
  onModeChange: (mode: EncodingMode) => void;
}

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-1">
      {(Object.entries(MODES) as [EncodingMode, typeof MODES[string]][]).map(([key, m]) => (
        <button
          key={key}
          onClick={() => onModeChange(key)}
          className={`py-2 px-1 rounded text-xs font-mono transition-all ${
            mode === key
              ? 'bg-green-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          {m.name}
        </button>
      ))}
    </div>
  );
}
