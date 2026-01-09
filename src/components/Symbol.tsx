'use client';

import type { EncodingMode, SymbolData, BinarySymbolData, TernarySymbolData, StealthSymbolData } from '@/lib/types';
import { COLORS, ANGLES, TRIT_SYMBOLS, FILLS, SIZES, ALPHAS, TERNARY_COLOR, TERNARY_HALF_COLOR, CJ_FILLED_COLOR, CJ_HOLLOW_COLOR } from '@/lib/constants';
import { tritToIndex } from '@/lib/encoding';

interface SymbolProps {
  data: SymbolData;
  mode: EncodingMode;
  size?: number;
  label?: string;
  showTrits?: boolean;
}

export function EncodedSymbol({ data, mode, size = 40, label = '', showTrits = true }: SymbolProps) {
  const cx = size / 2;
  const cy = size / 2;

  // Stealth mode: cover visible (shape/color/angle) + secret hidden (fill/size/alpha as ternary)
  if (mode === 'stealth') {
    const stealthData = data as StealthSymbolData;
    const isCircle = stealthData.shape === '1';
    const color = COLORS[stealthData.color];
    const angle = ANGLES[stealthData.angle];

    // Secret in ternary channels
    const fillIdx = tritToIndex(stealthData.fillTrit);
    const sizeIdx = tritToIndex(stealthData.sizeTrit);
    const alphaIdx = tritToIndex(stealthData.alphaTrit);

    const baseSize = SIZES[sizeIdx] * size;
    const opacity = ALPHAS[alphaIdx];
    const fillType = FILLS[fillIdx];

    // Half-fill: darker version of the color
    const halfColor = color + '80';
    const fillColor = fillType === 'full' ? color : fillType === 'half' ? halfColor : 'none';

    const markerOffset = baseSize / 2 - 3;

    return (
      <svg width={size} height={size + (showTrits ? 14 : 0)} className="inline-block">
        <g transform={`rotate(${angle}, ${cx}, ${cy})`}>
          {isCircle ? (
            <circle
              cx={cx}
              cy={cy}
              r={baseSize / 2}
              fill={fillColor}
              stroke={color}
              strokeWidth="2"
              opacity={opacity}
            />
          ) : (
            <rect
              x={cx - baseSize / 2}
              y={cy - baseSize / 2}
              width={baseSize}
              height={baseSize}
              fill={fillColor}
              stroke={color}
              strokeWidth="2"
              opacity={opacity}
            />
          )}

          <circle
            cx={cx}
            cy={cy - markerOffset}
            r={3}
            fill="#ffffff"
            stroke={color}
            strokeWidth="1"
            opacity={opacity}
          />
        </g>

        {showTrits && (
          <text
            x={cx}
            y={size + 10}
            textAnchor="middle"
            fontSize="9"
            fill="#666"
            fontFamily="monospace"
          >
            {TRIT_SYMBOLS[fillIdx]}{TRIT_SYMBOLS[sizeIdx]}{TRIT_SYMBOLS[alphaIdx]}
          </text>
        )}
      </svg>
    );
  }

  // Ternary mode (pure, no cover)
  if (mode === 'ternary') {
    const ternaryData = data as TernarySymbolData;
    const fillIdx = tritToIndex(ternaryData.fillTrit);
    const sizeIdx = tritToIndex(ternaryData.sizeTrit);
    const alphaIdx = tritToIndex(ternaryData.alphaTrit);

    const baseSize = SIZES[sizeIdx] * size;
    const opacity = ALPHAS[alphaIdx];
    const fillType = FILLS[fillIdx];

    return (
      <svg width={size} height={size + (showTrits ? 14 : 0)} className="inline-block">
        <rect
          x={cx - baseSize / 2}
          y={cy - baseSize / 2}
          width={baseSize}
          height={baseSize}
          fill={fillType === 'full' ? TERNARY_COLOR : fillType === 'half' ? TERNARY_HALF_COLOR : 'none'}
          stroke={TERNARY_COLOR}
          strokeWidth="2"
          opacity={opacity}
        />
        {showTrits && (
          <text
            x={cx}
            y={size + 10}
            textAnchor="middle"
            fontSize="9"
            fill="#666"
            fontFamily="monospace"
          >
            {TRIT_SYMBOLS[fillIdx]}{TRIT_SYMBOLS[sizeIdx]}{TRIT_SYMBOLS[alphaIdx]}
          </text>
        )}
      </svg>
    );
  }

  // Binary modes - get common properties
  const binaryData = data as BinarySymbolData;
  const isCircle = binaryData.shape === '1';
  const isFilled = binaryData.fill === '1';
  const isLarge = binaryData.size === '1';
  const isBright = binaryData.alpha === '1';
  const color = COLORS[binaryData.color];
  const angle = ANGLES[binaryData.angle];

  const baseSize = isLarge ? size * 0.65 : size * 0.4;
  const opacity = isBright ? 1 : 0.4;

  const markerOffset = baseSize / 2 - 3;

  // CJ mode - no rotation, simple shapes
  if (mode === 'cj') {
    const isLine = binaryData.shape === '1';
    const lineWidth = isFilled ? 6 : 2;

    return (
      <svg width={size} height={size + (label ? 14 : 0)} className="inline-block">
        {isLine ? (
          <line
            x1={cx}
            y1={size * 0.15}
            x2={cx}
            y2={size * 0.85}
            stroke={isFilled ? CJ_FILLED_COLOR : CJ_HOLLOW_COLOR}
            strokeWidth={lineWidth}
            strokeLinecap="round"
            opacity={isFilled ? 1 : 0.6}
          />
        ) : (
          <rect
            x={size * 0.2}
            y={size * 0.2}
            width={size * 0.6}
            height={size * 0.6}
            fill={isFilled ? CJ_FILLED_COLOR : 'none'}
            stroke={CJ_FILLED_COLOR}
            strokeWidth="2"
            opacity={isFilled ? 1 : 0.6}
          />
        )}
        {label && (
          <text x={cx} y={size + 10} textAnchor="middle" fontSize="9" fill="#666" fontFamily="monospace">
            {label}
          </text>
        )}
      </svg>
    );
  }

  // Full mode - rotating shapes with marker
  return (
    <svg width={size} height={size + (label ? 14 : 0)} className="inline-block">
      <g transform={`rotate(${angle}, ${cx}, ${cy})`}>
        {isCircle ? (
          <circle
            cx={cx}
            cy={cy}
            r={baseSize / 2}
            fill={isFilled ? color : 'none'}
            stroke={color}
            strokeWidth="2"
            opacity={opacity}
          />
        ) : (
          <rect
            x={cx - baseSize / 2}
            y={cy - baseSize / 2}
            width={baseSize}
            height={baseSize}
            fill={isFilled ? color : 'none'}
            stroke={color}
            strokeWidth="2"
            opacity={opacity}
          />
        )}

        <circle
          cx={cx}
          cy={cy - markerOffset}
          r={3}
          fill="#ffffff"
          stroke={color}
          strokeWidth="1"
          opacity={opacity}
        />
      </g>

      {label && (
        <text x={cx} y={size + 10} textAnchor="middle" fontSize="9" fill="#666" fontFamily="monospace">
          {label}
        </text>
      )}
    </svg>
  );
}
