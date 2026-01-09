import type { EncodingMode, SymbolData, BinarySymbolData, TernarySymbolData, StealthSymbolData } from './types';
import { COLORS, ANGLES, FILLS, SIZES, ALPHAS, TERNARY_COLOR, TERNARY_HALF_COLOR, CJ_FILLED_COLOR, CJ_HOLLOW_COLOR } from './constants';
import { encode, tritToIndex } from './encoding';

const SYMBOL_SIZE = 40;
const SYMBOL_GAP = 4;
const PADDING = 20;
const SYMBOLS_PER_ROW = 12;

/**
 * Generate SVG string for a single symbol.
 */
function renderSymbol(
  data: SymbolData,
  mode: EncodingMode,
  x: number,
  y: number,
  size: number = SYMBOL_SIZE
): string {
  const cx = x + size / 2;
  const cy = y + size / 2;

  if (mode === 'stealth') {
    const stealthData = data as StealthSymbolData;
    const isCircle = stealthData.shape === '1';
    const color = COLORS[stealthData.color];
    const angle = ANGLES[stealthData.angle];
    const fillIdx = tritToIndex(stealthData.fillTrit);
    const sizeIdx = tritToIndex(stealthData.sizeTrit);
    const alphaIdx = tritToIndex(stealthData.alphaTrit);
    const baseSize = SIZES[sizeIdx] * size;
    const opacity = ALPHAS[alphaIdx];
    const fillType = FILLS[fillIdx];
    const halfColor = color + '80';
    const fillColor = fillType === 'full' ? color : fillType === 'half' ? halfColor : 'none';
    const markerOffset = baseSize / 2 - 3;

    const shape = isCircle
      ? `<circle cx="${cx}" cy="${cy}" r="${baseSize / 2}" fill="${fillColor}" stroke="${color}" stroke-width="2" opacity="${opacity}"/>`
      : `<rect x="${cx - baseSize / 2}" y="${cy - baseSize / 2}" width="${baseSize}" height="${baseSize}" fill="${fillColor}" stroke="${color}" stroke-width="2" opacity="${opacity}"/>`;

    const marker = `<circle cx="${cx}" cy="${cy - markerOffset}" r="3" fill="#ffffff" stroke="${color}" stroke-width="1" opacity="${opacity}"/>`;

    return `<g transform="rotate(${angle}, ${cx}, ${cy})">${shape}${marker}</g>`;
  }

  if (mode === 'ternary') {
    const ternaryData = data as TernarySymbolData;
    const fillIdx = tritToIndex(ternaryData.fillTrit);
    const sizeIdx = tritToIndex(ternaryData.sizeTrit);
    const alphaIdx = tritToIndex(ternaryData.alphaTrit);
    const baseSize = SIZES[sizeIdx] * size;
    const opacity = ALPHAS[alphaIdx];
    const fillType = FILLS[fillIdx];
    const fillColor = fillType === 'full' ? TERNARY_COLOR : fillType === 'half' ? TERNARY_HALF_COLOR : 'none';

    return `<rect x="${cx - baseSize / 2}" y="${cy - baseSize / 2}" width="${baseSize}" height="${baseSize}" fill="${fillColor}" stroke="${TERNARY_COLOR}" stroke-width="2" opacity="${opacity}"/>`;
  }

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

  if (mode === 'cj') {
    const isLine = binaryData.shape === '1';
    const lineWidth = isFilled ? 6 : 2;
    const lineColor = isFilled ? CJ_FILLED_COLOR : CJ_HOLLOW_COLOR;
    const lineOpacity = isFilled ? 1 : 0.6;

    if (isLine) {
      return `<line x1="${cx}" y1="${y + size * 0.15}" x2="${cx}" y2="${y + size * 0.85}" stroke="${lineColor}" stroke-width="${lineWidth}" stroke-linecap="round" opacity="${lineOpacity}"/>`;
    }
    return `<rect x="${x + size * 0.2}" y="${y + size * 0.2}" width="${size * 0.6}" height="${size * 0.6}" fill="${isFilled ? CJ_FILLED_COLOR : 'none'}" stroke="${CJ_FILLED_COLOR}" stroke-width="2" opacity="${lineOpacity}"/>`;
  }

  // Full mode
  const fillColor = isFilled ? color : 'none';
  const shape = isCircle
    ? `<circle cx="${cx}" cy="${cy}" r="${baseSize / 2}" fill="${fillColor}" stroke="${color}" stroke-width="2" opacity="${opacity}"/>`
    : `<rect x="${cx - baseSize / 2}" y="${cy - baseSize / 2}" width="${baseSize}" height="${baseSize}" fill="${fillColor}" stroke="${color}" stroke-width="2" opacity="${opacity}"/>`;

  const marker = `<circle cx="${cx}" cy="${cy - markerOffset}" r="3" fill="#ffffff" stroke="${color}" stroke-width="1" opacity="${opacity}"/>`;

  return `<g transform="rotate(${angle}, ${cx}, ${cy})">${shape}${marker}</g>`;
}

/**
 * Generate complete SVG for a message.
 */
export function renderMessageSVG(
  text: string,
  mode: EncodingMode,
  secret?: string
): string {
  const symbols = encode(text, mode, secret);
  const symbolSize = mode === 'cj' ? 28 : SYMBOL_SIZE;

  const rows = Math.ceil(symbols.length / SYMBOLS_PER_ROW);
  const cols = Math.min(symbols.length, SYMBOLS_PER_ROW);

  const width = cols * (symbolSize + SYMBOL_GAP) - SYMBOL_GAP + PADDING * 2;
  const height = rows * (symbolSize + SYMBOL_GAP) - SYMBOL_GAP + PADDING * 2;

  const symbolsSVG = symbols.map((symbol, i) => {
    const row = Math.floor(i / SYMBOLS_PER_ROW);
    const col = i % SYMBOLS_PER_ROW;
    const x = PADDING + col * (symbolSize + SYMBOL_GAP);
    const y = PADDING + row * (symbolSize + SYMBOL_GAP);
    return renderSymbol(symbol, mode, x, y, symbolSize);
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#030712"/>
  ${symbolsSVG}
</svg>`;
}
