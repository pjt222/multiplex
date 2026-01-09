'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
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
  const [mode, setMode] = useState<EncodingMode>(initialMode);
  const [showLabels, setShowLabels] = useState(true);
  const [useSymbolPicker, setUseSymbolPicker] = useState(false);

  // Animation state
  const [animating, setAnimating] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(Infinity);
  const [speed, setSpeed] = useState(150);

  // Capacity calculations for stealth mode
  const { tritsAvailable, charsCapacity } = calculateStealthCapacity(inputText.length);
  const secretTritsNeeded = secretText.length * TRITS_PER_CHAR;
  const canFitSecret = tritsAvailable >= secretTritsNeeded;
  const symbolsNeeded = calculateTernarySymbols(inputText.length);

  // Encode the message
  const encoded = useMemo(() => {
    return encode(inputText, mode, secretText);
  }, [inputText, secretText, mode]);

  // Extract channels for display
  const channels = useMemo(() => {
    return extractChannels(encoded, mode);
  }, [encoded, mode]);

  // Decode main message
  const decoded = useMemo(() => {
    if (mode === 'stealth') return inputText;
    return decode(encoded, mode).text;
  }, [encoded, mode, inputText]);

  // Decode secret (stealth mode only)
  const decodedSecret = useMemo(() => {
    if (mode !== 'stealth') return '';
    return decode(encoded, mode).secret || '';
  }, [encoded, mode]);

  // Stealth mode: both cover and secret as ternary for molecular display
  const stealthData = useMemo(() => {
    if (mode !== 'stealth') return null;

    const coverTrits = textToBalancedTernary(inputText);
    const secretTrits = textToBalancedTernary(secretText);
    const coverChars = inputText.split('');

    return { coverTrits, secretTrits, coverChars };
  }, [mode, inputText, secretText]);

  // Reset animation when input or mode changes
  useEffect(() => {
    setAnimating(false);
    setVisibleCount(Infinity);
  }, [inputText, secretText, mode]);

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
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className="text-center relative">
          <Link
            href="/about"
            className="absolute right-0 top-0 text-gray-500 hover:text-green-400 transition-colors"
            title="About"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </Link>
          <h1 className="text-lg font-bold text-green-400 font-mono">
            Multiplex Encoder
          </h1>
          <p className="text-xs text-gray-500">
            {MODES[mode].description}
          </p>
        </div>

        {/* Mode selector */}
        {!readOnly && (
          <ModeSelector mode={mode} onModeChange={setMode} />
        )}

        {/* Input Mode Toggle */}
        {!readOnly && (mode === 'cj' || mode === 'ternary') && (
          <div className="flex gap-1">
            <button
              onClick={() => setUseSymbolPicker(false)}
              className={`flex-1 py-2 px-3 rounded text-xs font-mono transition-all ${
                !useSymbolPicker
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              Text Input
            </button>
            <button
              onClick={() => setUseSymbolPicker(true)}
              className={`flex-1 py-2 px-3 rounded text-xs font-mono transition-all ${
                useSymbolPicker
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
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
                className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-green-400 font-mono text-sm focus:outline-none focus:border-green-500 resize-y"
              />
            )}

            {mode === 'stealth' && (
              <>
                <textarea
                  value={secretText}
                  onChange={(e) => setSecretText(e.target.value)}
                  placeholder="Secret message..."
                  rows={2}
                  className={`w-full bg-gray-900 border rounded px-3 py-2 text-red-400 font-mono text-sm focus:outline-none resize-y ${
                    canFitSecret ? 'border-gray-700 focus:border-red-500' : 'border-red-600'
                  }`}
                />
                <div className="text-xs text-gray-500">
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
              <div className="text-xs text-gray-500">
                {inputText.length} chars × {TRITS_PER_CHAR} trits = {inputText.length * TRITS_PER_CHAR} trits → {symbolsNeeded} symbols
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
        <div className="bg-gray-900 rounded-lg p-4 min-h-[120px]">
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
        <div className="bg-gray-900 rounded-lg p-3 space-y-3">
          <div>
            <p className="text-xs text-gray-500">Decoded message:</p>
            <p className="text-green-400 font-mono text-lg">{decoded}</p>
          </div>
          {mode === 'stealth' && (
            <div className="pt-2 border-t border-gray-800">
              <p className="text-xs text-red-400">Decoded secret:</p>
              <p className="text-red-300 font-mono text-lg">{decodedSecret || '(need more cover text)'}</p>
            </div>
          )}
        </div>

        {/* Toggle and Save */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowLabels(!showLabels)}
            className="flex-1 py-2 bg-gray-800 rounded text-xs text-gray-400 hover:bg-gray-700"
          >
            {showLabels ? 'Hide' : 'Show'} labels
          </button>
          {onSave && !readOnly && (
            <button
              onClick={() => onSave(inputText, mode, mode === 'stealth' ? secretText : undefined)}
              className="flex-1 py-2 bg-green-600 rounded text-xs text-white hover:bg-green-500"
            >
              Share
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
