'use client';

import type { EncodingMode } from '@/lib/types';
import { COLORS } from '@/lib/constants';

interface ColorSwatchProps {
  color: string;
  label: string;
}

function ColorSwatch({ color, label }: ColorSwatchProps) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="w-4 h-4 rounded border border-gray-600"
        style={{ backgroundColor: color }}
      />
      <span>{label}</span>
    </div>
  );
}

interface LegendProps {
  mode: EncodingMode;
}

export function Legend({ mode }: LegendProps) {
  if (mode === 'stealth') {
    return (
      <div className="bg-gray-900 rounded-lg p-3 text-xs">
        <div className="space-y-3 text-gray-400">
          <div>
            <div className="text-gray-300 font-semibold mb-1">Cover (visible):</div>
            <div className="grid grid-cols-3 gap-2 ml-2">
              <div>shape: □/○</div>
              <div>color: 4 colors</div>
              <div>angle: rotation</div>
            </div>
          </div>
          <div>
            <div className="text-red-400 font-semibold mb-1">Hidden (ternary):</div>
            <div className="grid grid-cols-3 gap-2 ml-2">
              <div>
                <div className="text-red-300">fill</div>
                <div>−: empty</div>
                <div>0: half</div>
                <div>+: solid</div>
              </div>
              <div>
                <div className="text-red-300">size</div>
                <div>−: small</div>
                <div>0: medium</div>
                <div>+: large</div>
              </div>
              <div>
                <div className="text-red-300">alpha</div>
                <div>−: dim</div>
                <div>0: medium</div>
                <div>+: bright</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'ternary') {
    return (
      <div className="bg-gray-900 rounded-lg p-3 text-xs">
        <div className="space-y-2 text-gray-400">
          <div className="text-green-400 font-semibold">Balanced ternary [-1, 0, +1]:</div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <div className="font-semibold text-green-300">fill</div>
              <div>−: empty</div>
              <div>0: half</div>
              <div>+: solid</div>
            </div>
            <div>
              <div className="font-semibold text-green-300">size</div>
              <div>−: small</div>
              <div>0: medium</div>
              <div>+: large</div>
            </div>
            <div>
              <div className="font-semibold text-green-300">alpha</div>
              <div>−: dim</div>
              <div>0: medium</div>
              <div>+: bright</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'cj') {
    return (
      <div className="bg-gray-900 rounded-lg p-3 text-xs">
        <div className="grid grid-cols-2 gap-2 text-gray-400">
          <div>□ hollow square = 00</div>
          <div>■ filled square = 01</div>
          <div>│ thin line = 10</div>
          <div>┃ thick line = 11</div>
        </div>
      </div>
    );
  }

  // Full mode
  return (
    <div className="bg-gray-900 rounded-lg p-3 text-xs">
      <div className="space-y-3 text-gray-400">
        <div className="grid grid-cols-2 gap-2">
          <div>shape: □=0 ○=1</div>
          <div>fill: hollow=0 solid=1</div>
          <div>size: small=0 large=1</div>
          <div>alpha: dim=0 bright=1</div>
        </div>
        <div>
          <div className="font-semibold mb-1">color (viridis, 2 bits):</div>
          <div className="grid grid-cols-4 gap-2">
            <ColorSwatch color={COLORS['00']} label="00" />
            <ColorSwatch color={COLORS['01']} label="01" />
            <ColorSwatch color={COLORS['10']} label="10" />
            <ColorSwatch color={COLORS['11']} label="11" />
          </div>
        </div>
        <div>
          <div className="font-semibold">angle (2 bits): 0°, 45°, 90°, 135°</div>
          <div className="text-gray-500">White dot shows orientation</div>
        </div>
      </div>
    </div>
  );
}
