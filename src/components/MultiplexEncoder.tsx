'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import type { EncodingMode, SymbolData, BinarySymbolData, TernarySymbolData, StealthSymbolData } from '@/lib/types';
import { MODES, TRITS_PER_CHAR } from '@/lib/constants';
import { encode, decode, extractChannels, calculateStealthCapacity, calculateTernarySymbols, textToBalancedTernary, textToBits } from '@/lib/encoding';
import { EncodedSymbol } from './Symbol';
import { ModeSelector } from './ModeSelector';
import { AnimationControls } from './AnimationControls';
import { ChannelDisplay } from './ChannelDisplay';
import { Legend } from './Legend';
import { SymbolPicker } from './SymbolPicker';
import { MolecularSymbol, MolecularLegend } from './MolecularSymbol';
import { StealthDisplay, StealthLegend } from './StealthDisplay';

const INPUT_DEBOUNCE_MS = 150;

interface MultiplexEncoderProps {
  initialText?: string;
  initialMode?: EncodingMode;
  initialSecret?: string;
  readOnly?: boolean;
  onSave?: (text: string, mode: EncodingMode, secret?: string) => void;
}

export function MultiplexEncoder({
  initialText = 'HELLO WORLD',
  initialMode = 'full',
  initialSecret = 'HI',
  readOnly = false,
  onSave,
}: MultiplexEncoderProps) {
  const [inputText, setInputText] = useState(initialText);
  const [secretText, setSecretText] = useState(initialSecret);
  const [debouncedText, setDebouncedText] = useState(initialText);
  const [debouncedSecret, setDebouncedSecret] = useState(initialSecret);
  const [mode, setMode] = useState<EncodingMode>(initialMode);
  const [showLabels, setShowLabels] = useState(true);
  const [useSymbolPicker, setUseSymbolPicker] = useState(false);
  const [pickerResetKey, setPickerResetKey] = useState(0);

  // Animation state
  const [animating, setAnimating] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(Infinity);
  const [speed, setSpeed] = useState(150);

  // Debounce text input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedText(inputText), INPUT_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [inputText]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSecret(secretText), INPUT_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [secretText]);

  // Capacity calculations for stealth mode
  const { tritsAvailable, charsCapacity } = calculateStealthCapacity(debouncedText.length);
  const secretTritsNeeded = debouncedSecret.length * TRITS_PER_CHAR;
  const canFitSecret = tritsAvailable >= secretTritsNeeded;
  const symbolsNeeded = calculateTernarySymbols(debouncedText.length);

  // Encode the message
  const encoded = useMemo(() => {
    return encode(debouncedText, mode, debouncedSecret);
  }, [debouncedText, debouncedSecret, mode]);

  // Extract channels for display
  const channels = useMemo(() => {
    return extractChannels(encoded, mode);
  }, [encoded, mode]);

  // Decode main message
  const decoded = useMemo(() => {
    if (mode === 'stealth') return debouncedText;
    return decode(encoded, mode).text;
  }, [encoded, mode, debouncedText]);

  // Decode secret (stealth mode only)
  const decodedSecret = useMemo(() => {
    if (mode !== 'stealth') return '';
    return decode(encoded, mode).secret || '';
  }, [encoded, mode]);

  // Stealth mode: both cover and secret as ternary for molecular display
  const stealthData = useMemo(() => {
    if (mode !== 'stealth') return null;

    const coverTrits = textToBalancedTernary(debouncedText);
    const secretTrits = textToBalancedTernary(debouncedSecret);
    const coverChars = debouncedText.split('');

    return { coverTrits, secretTrits, coverChars };
  }, [mode, debouncedText, debouncedSecret]);

  // Reset animation when input or mode changes
  useEffect(() => {
    setAnimating(false);
    setVisibleCount(Infinity);
  }, [debouncedText, debouncedSecret, mode]);

  // Animation interval
  useEffect(() => {
    if (!animating) return;

    const interval = setInterval(() => {
      setVisibleCount(prev => {
        if (prev >= encoded.length) {
          setAnimating(false);
          return prev;
        }
        return prev + 1;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [animating, speed, encoded.length]);

  // Animation controls
  const startAnimation = useCallback(() => {
    setVisibleCount(0);
    setAnimating(true);
  }, []);

  const stopAnimation = useCallback(() => {
    setAnimating(false);
  }, []);

  const resetAnimation = useCallback(() => {
    setAnimating(false);
    setVisibleCount(Infinity);
    setPickerResetKey(k => k + 1);
  }, []);

  // Symbols to display
  const visibleSymbols = visibleCount === Infinity
    ? encoded
    : encoded.slice(0, visibleCount);

  // Get label for a symbol
  const getSymbolLabel = (data: SymbolData, mode: EncodingMode): string => {
    if (!showLabels) return '';
    if (mode === 'stealth') {
      return (data as StealthSymbolData).char || '';
    }
    if (mode === 'ternary') {
      return '';
    }
    return (data as BinarySymbolData).char || '';
  };

  return (
    <div className="min-h-screen text-text-primary p-4">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className="text-center relative">
          <Link
            href="/about"
            className="absolute right-0 top-0 text-text-muted hover:text-accent transition-colors"
            title="About"
            aria-label="About Multiplex Encoder"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </Link>
          <h1 className="text-lg font-display uppercase tracking-[2px] text-accent glow-text">
            Multiplex Encoder
          </h1>
          <p className="text-xs text-text-muted">
            {MODES[mode].description}
          </p>
        </div>

        {/* Mode selector */}
        {!readOnly && (
          <ModeSelector mode={mode} onModeChange={setMode} />
        )}

        {/* Input Mode Toggle */}
        {!readOnly && (mode === 'cj' || mode === 'ternary') && (
          <div className="flex gap-1" role="tablist" aria-label="Input method">
            <button
              role="tab"
              aria-selected={!useSymbolPicker}
              onClick={() => setUseSymbolPicker(false)}
              className={`flex-1 py-2 px-3 rounded text-xs font-display uppercase tracking-wider transition-all min-h-[44px] ${
                !useSymbolPicker
                  ? 'bg-accent/20 text-accent border border-accent/40'
                  : 'bg-white/[0.06] text-text-muted border border-border-panel hover:border-accent/30 hover:text-accent'
              }`}
            >
              Text Input
            </button>
            <button
              role="tab"
              aria-selected={useSymbolPicker}
              onClick={() => setUseSymbolPicker(true)}
              className={`flex-1 py-2 px-3 rounded text-xs font-display uppercase tracking-wider transition-all min-h-[44px] ${
                useSymbolPicker
                  ? 'bg-accent/20 text-accent border border-accent/40'
                  : 'bg-white/[0.06] text-text-muted border border-border-panel hover:border-accent/30 hover:text-accent'
              }`}
            >
              Symbol Picker
            </button>
          </div>
        )}

        {/* Input */}
        {!readOnly && (
          <div className="space-y-2">
            {/* Symbol Picker Mode */}
            {useSymbolPicker && (mode === 'cj' || mode === 'ternary') ? (
              <SymbolPicker
                key={pickerResetKey}
                mode={mode}
                onDecoded={(text) => setInputText(text)}
              />
            ) : (
              /* Text Input Mode */
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter message..."
                rows={3}
                aria-label="Message text"
                className="w-full bg-bg-primary border border-border-panel rounded px-3 py-2 text-accent font-mono text-sm focus:outline-none focus:border-accent focus:shadow-glow-cyan-sm resize-y transition-all"
              />
            )}

            {mode === 'stealth' && (
              <>
                <textarea
                  value={secretText}
                  onChange={(e) => setSecretText(e.target.value)}
                  placeholder="Secret message..."
                  rows={2}
                  aria-label="Secret message"
                  className={`w-full bg-bg-primary border rounded px-3 py-2 text-red-400 font-mono text-sm focus:outline-none resize-y transition-all ${
                    canFitSecret ? 'border-border-panel focus:border-red-500' : 'border-red-600'
                  }`}
                />
                <div className="text-xs text-text-muted">
                  Capacity: {tritsAvailable} trits, need {secretTritsNeeded} trits
                  {!canFitSecret && (
                    <span className="text-red-400 ml-2">
                      (need {Math.ceil(secretTritsNeeded / 3)} cover chars)
                    </span>
                  )}
                </div>
              </>
            )}

            {mode === 'ternary' && !useSymbolPicker && (
              <div className="text-xs text-text-muted">
                {debouncedText.length} chars × {TRITS_PER_CHAR} trits = {debouncedText.length * TRITS_PER_CHAR} trits → {symbolsNeeded} symbols
              </div>
            )}
          </div>
        )}

        {/* Animation controls */}
        <AnimationControls
          animating={animating}
          speed={speed}
          visibleCount={visibleCount}
          totalCount={encoded.length}
          onPlay={startAnimation}
          onPause={stopAnimation}
          onReset={resetAnimation}
          onSpeedChange={setSpeed}
        />

        {/* Encoded visualization */}
        <div className="panel rounded-lg p-4 min-h-[120px]">
          {mode === 'stealth' && stealthData ? (
            <StealthDisplay
              coverTrits={stealthData.coverTrits}
              secretTrits={stealthData.secretTrits}
              coverChars={stealthData.coverChars}
              showLabels={showLabels}
            />
          ) : (
            <div className="flex flex-wrap justify-center gap-1">
              {visibleSymbols.map((data, i) => {
                // Use MolecularSymbol for ternary mode
                if (mode === 'ternary') {
                  const ternaryData = data as TernarySymbolData;
                  return (
                    <MolecularSymbol
                      key={i}
                      trit1={ternaryData.fillTrit}
                      trit2={ternaryData.sizeTrit}
                      trit3={ternaryData.alphaTrit}
                      size={50}
                      showLabels={showLabels}
                    />
                  );
                }
                return (
                  <EncodedSymbol
                    key={i}
                    data={data}
                    mode={mode}
                    size={mode === 'cj' ? 28 : 40}
                    label={getSymbolLabel(data, mode)}
                    showTrits={showLabels}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Legend */}
        {mode === 'stealth' ? (
          <StealthLegend />
        ) : mode === 'ternary' ? (
          <MolecularLegend />
        ) : (
          <Legend mode={mode} />
        )}

        {/* Channels */}
        <ChannelDisplay channels={channels} mode={mode} />

        {/* Decoded */}
        <div className="panel rounded-lg p-3 space-y-3">
          <div>
            <p className="text-[11px] text-text-muted font-display uppercase tracking-[1.5px]">Decoded message</p>
            <p className="text-accent font-mono text-lg glow-text">{decoded}</p>
          </div>
          {mode === 'stealth' && (
            <div className="pt-2 border-t border-border-panel">
              <p className="text-[11px] text-red-400 font-display uppercase tracking-[1.5px]">Decoded secret</p>
              <p className="text-red-300 font-mono text-lg">{decodedSecret || '(need more cover text)'}</p>
            </div>
          )}
        </div>

        {/* Toggle and Save */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowLabels(!showLabels)}
            aria-label={showLabels ? 'Hide labels' : 'Show labels'}
            className="flex-1 py-2 min-h-[44px] bg-white/[0.06] border border-border-panel rounded text-xs text-text-muted hover:border-accent/30 hover:text-accent font-display uppercase tracking-wider transition-all"
          >
            {showLabels ? 'Hide' : 'Show'} labels
          </button>
          {onSave && !readOnly && (
            <button
              onClick={() => onSave(inputText, mode, mode === 'stealth' ? secretText : undefined)}
              className="flex-1 py-2 min-h-[44px] bg-accent/20 text-accent border border-accent/40 hover:bg-accent/30 rounded text-xs font-display uppercase tracking-wider transition-all shadow-glow-cyan-sm"
            >
              Share
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
