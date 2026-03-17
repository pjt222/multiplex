'use client';

import type { Trit } from '@/lib/types';
import { TRIT_SYMBOLS } from '@/lib/constants';
import { tritToIndex } from '@/lib/encoding';

interface StealthDisplayProps {
  coverTrits: Trit[];
  secretTrits: Trit[];
  coverChars: string[];
  showLabels?: boolean;
}

// Colors for cover (prominent) vs secret (subtle)
const COVER_COLORS = {
  '-1': '#a855f7',  // Brighter purple
  '0': '#e5e7eb',   // Light gray
  '1': '#22c55e',   // Brighter green
};

const SECRET_COLORS = {
  '-1': '#7e4e90',  // Muted purple
  '0': '#6b7280',   // Gray
  '1': '#5ec962',   // Muted green
};

/**
 * Renders a molecular symbol with wedge/dash/plain bonds
 */
function MolecularUnit({
  trit1,
  trit2,
  trit3,
  size,
  colors,
  atomColor,
  opacity = 1,
  label,
  showTrits = false,
}: {
  trit1: Trit;
  trit2: Trit;
  trit3: Trit;
  size: number;
  colors: Record<string, string>;
  atomColor: string;
  opacity?: number;
  label?: string;
  showTrits?: boolean;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const bondLength = size * 0.38;
  const atomRadius = size * 0.08;

  const deg2rad = (deg: number) => (deg * Math.PI) / 180;

  const top = {
    x: cx + bondLength * Math.cos(deg2rad(90)),
    y: cy - bondLength * Math.sin(deg2rad(90))
  };
  const bottomLeft = {
    x: cx + bondLength * Math.cos(deg2rad(210)),
    y: cy - bondLength * Math.sin(deg2rad(210))
  };
  const bottomRight = {
    x: cx + bondLength * Math.cos(deg2rad(330)),
    y: cy - bondLength * Math.sin(deg2rad(330))
  };

  const renderBond = (x1: number, y1: number, x2: number, y2: number, trit: Trit, strokeWidth: number) => {
    const color = colors[trit.toString()];

    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    const px = -dy / len;
    const py = dx / len;

    if (trit === -1) {
      // Dashed bond
      return (
        <line
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${strokeWidth * 1.5},${strokeWidth}`}
          strokeLinecap="round"
        />
      );
    }
    if (trit === 0) {
      // Plain bond
      return (
        <line
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      );
    }
    // Wedge bond
    const wedgeWidth = strokeWidth * 2.5;
    return (
      <polygon
        points={`${x1},${y1} ${x2 + px * wedgeWidth},${y2 + py * wedgeWidth} ${x2 - px * wedgeWidth},${y2 - py * wedgeWidth}`}
        fill={color}
      />
    );
  };

  const strokeWidth = size * 0.05;
  const terminalRadius = size * 0.04;

  return (
    <svg
      width={size}
      height={size + (showTrits || label ? 14 : 0)}
      className="inline-block"
      style={{ opacity }}
    >
      {renderBond(cx, cy, top.x, top.y, trit1, strokeWidth)}
      {renderBond(cx, cy, bottomLeft.x, bottomLeft.y, trit2, strokeWidth)}
      {renderBond(cx, cy, bottomRight.x, bottomRight.y, trit3, strokeWidth)}

      {/* Central atom */}
      <circle
        cx={cx}
        cy={cy}
        r={atomRadius}
        fill={atomColor}
        stroke="#9ca3af"
        strokeWidth="1"
      />

      {/* Terminal atoms */}
      <circle cx={top.x} cy={top.y} r={terminalRadius} fill="#6b7280" />
      <circle cx={bottomLeft.x} cy={bottomLeft.y} r={terminalRadius} fill="#6b7280" />
      <circle cx={bottomRight.x} cy={bottomRight.y} r={terminalRadius} fill="#6b7280" />

      {/* Label */}
      {(showTrits || label) && (
        <text
          x={cx}
          y={size + 10}
          textAnchor="middle"
          fontSize="9"
          fill="#9ca3af"
          fontFamily="monospace"
        >
          {label || `${TRIT_SYMBOLS[tritToIndex(trit1)]}${TRIT_SYMBOLS[tritToIndex(trit2)]}${TRIT_SYMBOLS[tritToIndex(trit3)]}`}
        </text>
      )}
    </svg>
  );
}

/**
 * Combined molecular unit - overlays cover and secret with 60° rotation
 */
function CombinedMolecularUnit({
  coverTrit1,
  coverTrit2,
  coverTrit3,
  secretTrit1,
  secretTrit2,
  secretTrit3,
  size,
  label,
  showTrits = false,
  hasSecret = true,
}: {
  coverTrit1: Trit;
  coverTrit2: Trit;
  coverTrit3: Trit;
  secretTrit1?: Trit;
  secretTrit2?: Trit;
  secretTrit3?: Trit;
  size: number;
  label?: string;
  showTrits?: boolean;
  hasSecret?: boolean;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const bondLength = size * 0.38;
  const atomRadius = size * 0.08;
  const terminalRadius = size * 0.04;
  const strokeWidth = size * 0.05;

  const deg2rad = (deg: number) => (deg * Math.PI) / 180;

  // Cover bonds: 90°, 210°, 330° (pointing up, down-left, down-right)
  const coverAngles = [90, 210, 330];
  // Secret bonds: rotated 60° → 150°, 270°, 30° (interleaved)
  const secretAngles = [150, 270, 30];

  const getEndpoint = (angle: number) => ({
    x: cx + bondLength * Math.cos(deg2rad(angle)),
    y: cy - bondLength * Math.sin(deg2rad(angle)),
  });

  const coverEnds = coverAngles.map(getEndpoint);
  const secretEnds = secretAngles.map(getEndpoint);

  const renderBond = (
    x1: number, y1: number, x2: number, y2: number,
    trit: Trit, colors: Record<string, string>, sw: number, opacity: number = 1
  ) => {
    const color = colors[trit.toString()];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    const px = -dy / len;
    const py = dx / len;

    if (trit === -1) {
      return (
        <line
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={color}
          strokeWidth={sw}
          strokeDasharray={`${sw * 1.5},${sw}`}
          strokeLinecap="round"
          opacity={opacity}
        />
      );
    }
    if (trit === 0) {
      return (
        <line
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          opacity={opacity}
        />
      );
    }
    const wedgeWidth = sw * 2.5;
    return (
      <polygon
        points={`${x1},${y1} ${x2 + px * wedgeWidth},${y2 + py * wedgeWidth} ${x2 - px * wedgeWidth},${y2 - py * wedgeWidth}`}
        fill={color}
        opacity={opacity}
      />
    );
  };

  const coverTrits = [coverTrit1, coverTrit2, coverTrit3];
  const secretTrits = [secretTrit1 ?? 0, secretTrit2 ?? 0, secretTrit3 ?? 0];

  return (
    <svg
      width={size}
      height={size + (showTrits || label ? 14 : 0)}
      className="inline-block"
    >
      {/* Secret bonds first (background, rotated 60°) */}
      {hasSecret && secretEnds.map((end, i) => (
        <g key={`secret-${i}`}>
          {renderBond(cx, cy, end.x, end.y, secretTrits[i], SECRET_COLORS, strokeWidth, 0.6)}
          <circle cx={end.x} cy={end.y} r={terminalRadius} fill="#4b5563" opacity={0.6} />
        </g>
      ))}

      {/* Cover bonds (foreground) */}
      {coverEnds.map((end, i) => (
        <g key={`cover-${i}`}>
          {renderBond(cx, cy, end.x, end.y, coverTrits[i], COVER_COLORS, strokeWidth)}
          <circle cx={end.x} cy={end.y} r={terminalRadius} fill="#6b7280" />
        </g>
      ))}

      {/* Central atom */}
      <circle
        cx={cx}
        cy={cy}
        r={atomRadius}
        fill="#1f2937"
        stroke="#9ca3af"
        strokeWidth="1"
      />

      {/* Label */}
      {(showTrits || label) && (
        <text
          x={cx}
          y={size + 10}
          textAnchor="middle"
          fontSize="9"
          fill="#9ca3af"
          fontFamily="monospace"
        >
          {label || `${TRIT_SYMBOLS[tritToIndex(coverTrit1)]}${TRIT_SYMBOLS[tritToIndex(coverTrit2)]}${TRIT_SYMBOLS[tritToIndex(coverTrit3)]}`}
        </text>
      )}
    </svg>
  );
}

/**
 * Stealth display - overlays cover and secret molecules with 60° rotation
 */
export function StealthDisplay({ coverTrits, secretTrits, coverChars, showLabels = true }: StealthDisplayProps) {
  // Group cover trits into triplets (3 trits per molecular symbol)
  const coverSymbols: { trit1: Trit; trit2: Trit; trit3: Trit; char?: string }[] = [];
  for (let i = 0; i < coverTrits.length; i += 3) {
    const charIndex = Math.floor(i / 6);
    const isFirstSymbolOfChar = i % 6 === 0;
    coverSymbols.push({
      trit1: coverTrits[i] ?? 0,
      trit2: coverTrits[i + 1] ?? 0,
      trit3: coverTrits[i + 2] ?? 0,
      char: isFirstSymbolOfChar ? coverChars[charIndex] : undefined,
    });
  }

  // Group secret trits into triplets
  const secretSymbols: { trit1: Trit; trit2: Trit; trit3: Trit }[] = [];
  for (let i = 0; i < secretTrits.length; i += 3) {
    secretSymbols.push({
      trit1: secretTrits[i] ?? 0,
      trit2: secretTrits[i + 1] ?? 0,
      trit3: secretTrits[i + 2] ?? 0,
    });
  }

  return (
    <div className="flex flex-wrap justify-center items-end gap-1">
      {coverSymbols.map((cover, i) => (
        <CombinedMolecularUnit
          key={i}
          coverTrit1={cover.trit1}
          coverTrit2={cover.trit2}
          coverTrit3={cover.trit3}
          secretTrit1={secretSymbols[i]?.trit1}
          secretTrit2={secretSymbols[i]?.trit2}
          secretTrit3={secretSymbols[i]?.trit3}
          size={50}
          label={showLabels ? cover.char : undefined}
          showTrits={false}
          hasSecret={i < secretSymbols.length}
        />
      ))}
      {/* Extra secret symbols if secret is longer than cover */}
      {secretSymbols.slice(coverSymbols.length).map((secret, i) => (
        <CombinedMolecularUnit
          key={`extra-${i}`}
          coverTrit1={0}
          coverTrit2={0}
          coverTrit3={0}
          secretTrit1={secret.trit1}
          secretTrit2={secret.trit2}
          secretTrit3={secret.trit3}
          size={50}
          showTrits={showLabels}
          hasSecret={true}
        />
      ))}
    </div>
  );
}

/**
 * Legend for stealth mode
 */
export function StealthLegend() {
  return (
    <div className="panel rounded-lg p-3 text-xs">
      <div className="space-y-3">
        <div>
          <div className="text-accent font-display uppercase tracking-[1.5px] text-[11px] mb-1">Cover Message (bright, 0° rotation)</div>
          <div className="space-y-1 text-text-muted ml-2">
            <div className="flex items-center gap-2">
              <svg width="20" height="8">
                <line x1="2" y1="4" x2="18" y2="4" stroke="#a855f7" strokeWidth="2" strokeDasharray="3,2" />
              </svg>
              <span>Dashed = <span className="text-purple-400">−1</span></span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="20" height="8">
                <line x1="2" y1="4" x2="18" y2="4" stroke="#e5e7eb" strokeWidth="2" />
              </svg>
              <span>Plain = <span className="text-gray-200">0</span></span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="20" height="8">
                <polygon points="2,4 18,1 18,7" fill="#22c55e" />
              </svg>
              <span>Wedge = <span className="text-green-400">+1</span></span>
            </div>
          </div>
        </div>
        <div>
          <div className="text-red-400 font-display uppercase tracking-[1.5px] text-[11px] mb-1">Secret Message (muted, 60° rotation)</div>
          <div className="text-text-muted ml-2">
            Same notation, rotated 60° and rendered behind cover bonds
          </div>
        </div>
        <div className="text-text-muted pt-2 border-t border-border-panel">
          Creates 6-pointed star pattern • Both use balanced ternary (6 trits/char)
        </div>
      </div>
    </div>
  );
}
