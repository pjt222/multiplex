'use client';

import type { Trit } from '@/lib/types';
import { TRIT_SYMBOLS } from '@/lib/constants';
import { tritToIndex } from '@/lib/encoding';

interface MolecularSymbolProps {
  trit1: Trit;  // Top bond
  trit2: Trit;  // Bottom-left bond
  trit3: Trit;  // Bottom-right bond
  size?: number;
  showLabels?: boolean;
}

// Bond colors for each trit value
const BOND_COLORS = {
  '-1': '#7e4e90',  // Purple - dashed (away)
  '0': '#9ca3af',   // Gray - plain line (in plane)
  '1': '#5ec962',   // Green - wedge (toward)
};

/**
 * Renders a bond with wedge/plain/dash stereochemistry notation
 * - Wedge (solid triangle): toward viewer (+1)
 * - Plain line: in plane (0)
 * - Dashed line: away from viewer (-1)
 */
function Bond({
  x1, y1, x2, y2,
  trit,
  strokeWidth = 2
}: {
  x1: number; y1: number;
  x2: number; y2: number;
  trit: Trit;
  strokeWidth?: number;
}) {
  const color = BOND_COLORS[trit.toString() as keyof typeof BOND_COLORS];

  // Calculate direction and perpendicular
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  const px = -dy / len; // Perpendicular x
  const py = dx / len;  // Perpendicular y

  if (trit === -1) {
    // Dashed bond: away from viewer
    return (
      <line
        x1={x1} y1={y1}
        x2={x2} y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray="3,2"
      />
    );
  }

  if (trit === 0) {
    // Plain bond: in plane
    return (
      <line
        x1={x1} y1={y1}
        x2={x2} y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    );
  }

  // Wedge bond: toward viewer (solid triangle)
  const wedgeWidth = 5;
  return (
    <polygon
      points={`
        ${x1},${y1}
        ${x2 + px * wedgeWidth},${y2 + py * wedgeWidth}
        ${x2 - px * wedgeWidth},${y2 - py * wedgeWidth}
      `}
      fill={color}
    />
  );
}

export function MolecularSymbol({
  trit1, trit2, trit3,
  size = 50,
  showLabels = true
}: MolecularSymbolProps) {
  const cx = size / 2;
  const cy = size / 2;
  const bondLength = size * 0.38;
  const atomRadius = 4;

  // Equilateral triangle geometry - 120° between each bond
  // Bond 1: 90° (straight up)
  // Bond 2: 210° (down-left)
  // Bond 3: 330° (down-right)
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

  const labelOffset = 8;

  return (
    <svg
      width={size}
      height={size + (showLabels ? 16 : 0)}
      className="inline-block"
    >
      {/* Bonds */}
      <Bond x1={cx} y1={cy} x2={top.x} y2={top.y} trit={trit1} />
      <Bond x1={cx} y1={cy} x2={bottomLeft.x} y2={bottomLeft.y} trit={trit2} />
      <Bond x1={cx} y1={cy} x2={bottomRight.x} y2={bottomRight.y} trit={trit3} />

      {/* Central atom */}
      <circle
        cx={cx}
        cy={cy}
        r={atomRadius}
        fill="#1f2937"
        stroke="#9ca3af"
        strokeWidth="1.5"
      />

      {/* Terminal atoms (optional, smaller) */}
      <circle cx={top.x} cy={top.y} r={2.5} fill="#6b7280" />
      <circle cx={bottomLeft.x} cy={bottomLeft.y} r={2.5} fill="#6b7280" />
      <circle cx={bottomRight.x} cy={bottomRight.y} r={2.5} fill="#6b7280" />

      {/* Trit labels below */}
      {showLabels && (
        <text
          x={cx}
          y={size + 12}
          textAnchor="middle"
          fontSize="10"
          fontFamily="monospace"
          fill="#6b7280"
        >
          {TRIT_SYMBOLS[tritToIndex(trit1)]}
          {TRIT_SYMBOLS[tritToIndex(trit2)]}
          {TRIT_SYMBOLS[tritToIndex(trit3)]}
        </text>
      )}
    </svg>
  );
}

/**
 * Legend component explaining the stereochemistry notation
 */
export function MolecularLegend() {
  return (
    <div className="panel rounded-lg p-3 text-xs">
      <div className="text-accent font-display uppercase tracking-[1.5px] text-[11px] mb-2">Stereochemistry Notation</div>
      <div className="space-y-2 text-text-muted">
        <div className="flex items-center gap-3">
          <svg width="30" height="12">
            <line x1="2" y1="6" x2="28" y2="6" stroke="#7e4e90" strokeWidth="2" strokeLinecap="round" strokeDasharray="3,2" />
          </svg>
          <span>Dashed (away) = <span className="text-purple-400">−1</span></span>
        </div>
        <div className="flex items-center gap-3">
          <svg width="30" height="12">
            <line x1="2" y1="6" x2="28" y2="6" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span>Plain (in plane) = <span className="text-gray-300">0</span></span>
        </div>
        <div className="flex items-center gap-3">
          <svg width="30" height="12">
            <polygon points="2,6 28,1 28,11" fill="#5ec962" />
          </svg>
          <span>Wedge (toward) = <span className="text-green-400">+1</span></span>
        </div>
        <div className="text-text-muted mt-2 pt-2 border-t border-border-panel">
          Reading order: Top → Bottom-left → Bottom-right
        </div>
      </div>
    </div>
  );
}
