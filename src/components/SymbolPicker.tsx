'use client';

import { useState, useMemo, useEffect } from 'react';
import type { EncodingMode, Trit } from '@/lib/types';
import { COLORS, TRIT_SYMBOLS } from '@/lib/constants';
import { bitsToChar, balancedTernaryToText } from '@/lib/encoding';

interface SymbolPickerProps {
  mode: EncodingMode;
  onDecoded: (text: string) => void;
}

// CJ mode symbols: 4 options (2 bits each)
const CJ_SYMBOLS = [
  { bits: '00', label: '□', desc: 'hollow square' },
  { bits: '01', label: '■', desc: 'filled square' },
  { bits: '10', label: '│', desc: 'thin line' },
  { bits: '11', label: '┃', desc: 'thick line' },
];

// Ternary symbols: 3 options per channel
const TERNARY_OPTIONS: { trit: Trit; label: string }[] = [
  { trit: -1, label: '−' },
  { trit: 0, label: '0' },
  { trit: 1, label: '+' },
];

// Full mode: simplified to common patterns
const FULL_PATTERNS = [
  { bits: '00000000', label: 'A', char: 'A' },
  { bits: '00000001', label: 'B', char: 'B' },
  // Users can type for full mode
];

export function SymbolPicker({ mode, onDecoded }: SymbolPickerProps) {
  const [selectedBits, setSelectedBits] = useState<string[]>([]);
  const [selectedTrits, setSelectedTrits] = useState<Trit[]>([]);

  // Decode based on mode
  const decoded = useMemo(() => {
    if (mode === 'cj') {
      // CJ: 4 symbols = 8 bits = 1 char
      const fullBits = selectedBits.join('');
      let result = '';
      for (let i = 0; i + 8 <= fullBits.length; i += 8) {
        result += bitsToChar(fullBits.slice(i, i + 8));
      }
      return result;
    }

    if (mode === 'ternary') {
      // Ternary: 6 trits = 1 char
      return balancedTernaryToText(selectedTrits);
    }

    return '';
  }, [mode, selectedBits, selectedTrits]);

  // Update parent when decoded changes
  useEffect(() => {
    onDecoded(decoded);
  }, [decoded, onDecoded]);

  const handleCJClick = (bits: string) => {
    setSelectedBits(prev => [...prev, bits]);
  };

  const handleTritClick = (trit: Trit) => {
    setSelectedTrits(prev => [...prev, trit]);
  };

  const handleBackspace = () => {
    if (mode === 'cj') {
      setSelectedBits(prev => prev.slice(0, -1));
    } else if (mode === 'ternary') {
      setSelectedTrits(prev => prev.slice(0, -1));
    }
  };

  const handleClear = () => {
    setSelectedBits([]);
    setSelectedTrits([]);
  };

  // Progress indicator
  const getProgress = () => {
    if (mode === 'cj') {
      const bitsEntered = selectedBits.length * 2;
      const remainder = bitsEntered % 8;
      return remainder > 0 ? `${remainder}/8 bits` : null;
    }
    if (mode === 'ternary') {
      const remainder = selectedTrits.length % 6;
      return remainder > 0 ? `${remainder}/6 trits` : null;
    }
    return null;
  };

  if (mode !== 'cj' && mode !== 'ternary') {
    return (
      <div className="panel rounded-lg p-3 text-xs text-text-muted">
        Symbol picker available for CJ and Ternary modes. Use text input for other modes.
      </div>
    );
  }

  return (
    <div className="panel rounded-lg p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-muted">Click symbols to build message:</span>
        <div className="flex gap-1">
          <button
            onClick={handleBackspace}
            className="px-2 py-1 bg-white/[0.06] hover:bg-white/[0.1] rounded text-xs text-text-muted"
          >
            ← Back
          </button>
          <button
            onClick={handleClear}
            className="px-2 py-1 bg-white/[0.06] hover:bg-white/[0.1] rounded text-xs text-text-muted"
          >
            Clear
          </button>
        </div>
      </div>

      {/* CJ Mode Picker */}
      {mode === 'cj' && (
        <div className="flex gap-2 justify-center">
          {CJ_SYMBOLS.map(({ bits, label, desc }) => (
            <button
              key={bits}
              onClick={() => handleCJClick(bits)}
              className="w-14 h-14 bg-white/[0.06] hover:bg-white/[0.1] rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95"
              title={desc}
            >
              <span className="text-2xl text-accent">{label}</span>
              <span className="text-[10px] text-text-muted">{bits}</span>
            </button>
          ))}
        </div>
      )}

      {/* Ternary Mode Picker */}
      {mode === 'ternary' && (
        <div className="space-y-2">
          <div className="text-xs text-text-muted text-center">Select trits (−, 0, +):</div>
          <div className="flex gap-2 justify-center">
            {TERNARY_OPTIONS.map(({ trit, label }) => (
              <button
                key={trit}
                onClick={() => handleTritClick(trit)}
                className="w-14 h-14 bg-white/[0.06] hover:bg-white/[0.1] rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95"
              >
                <span className="text-2xl text-accent font-mono">{label}</span>
                <span className="text-[10px] text-text-muted">{trit}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected sequence display */}
      <div className="bg-bg-primary rounded p-2 min-h-[40px]">
        <div className="flex flex-wrap gap-1 items-center">
          {mode === 'cj' && selectedBits.map((bits, i) => {
            const symbol = CJ_SYMBOLS.find(s => s.bits === bits);
            const isCharBoundary = (i + 1) % 4 === 0;
            return (
              <span key={i} className={`text-lg ${isCharBoundary ? 'mr-2' : ''}`}>
                <span className="text-accent">{symbol?.label}</span>
              </span>
            );
          })}
          {mode === 'ternary' && selectedTrits.map((trit, i) => {
            const isCharBoundary = (i + 1) % 6 === 0;
            return (
              <span key={i} className={`text-lg font-mono ${isCharBoundary ? 'mr-2' : ''}`}>
                <span className="text-accent">{TRIT_SYMBOLS[trit + 1]}</span>
              </span>
            );
          })}
          {(selectedBits.length === 0 && selectedTrits.length === 0) && (
            <span className="text-text-muted/50 text-sm">No symbols selected</span>
          )}
        </div>
      </div>

      {/* Progress and decoded */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-muted">
          {getProgress() || 'Ready for next character'}
        </span>
        {decoded && (
          <span className="text-accent font-mono">
            Decoded: "{decoded}"
          </span>
        )}
      </div>
    </div>
  );
}
