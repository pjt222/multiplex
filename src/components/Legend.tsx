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
        className="w-4 h-4 rounded border border-border-panel"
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
      <div className="panel rounded-lg p-3 text-xs">
        <div className="space-y-3 text-text-muted">
          <div>
            <div className="text-text-primary font-display uppercase tracking-[1.5px] text-[11px] mb-1">Cover (visible)</div>
            <div className="grid grid-cols-3 gap-2 ml-2">
              <div>shape: □/○</div>
              <div>color: 4 colors</div>
              <div>angle: rotation</div>
            </div>
          </div>
          <div>
            <div className="text-red-400 font-display uppercase tracking-[1.5px] text-[11px] mb-1">Hidden (ternary)</div>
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
      <div className="panel rounded-lg p-3 text-xs">
        <div className="space-y-2 text-text-muted">
          <div className="text-accent font-display uppercase tracking-[1.5px] text-[11px]">Balanced ternary [-1, 0, +1]</div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <div className="font-semibold text-viridis-green">fill</div>
              <div>−: empty</div>
              <div>0: half</div>
              <div>+: solid</div>
            </div>
            <div>
              <div className="font-semibold text-viridis-green">size</div>
              <div>−: small</div>
              <div>0: medium</div>
              <div>+: large</div>
            </div>
            <div>
              <div className="font-semibold text-viridis-green">alpha</div>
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
      <div className="panel rounded-lg p-3 text-xs">
        <div className="grid grid-cols-2 gap-2 text-text-muted">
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
    <div className="panel rounded-lg p-3 text-xs">
      <div className="space-y-3 text-text-muted">
        <div className="grid grid-cols-2 gap-2">
          <div>shape: □=0 ○=1</div>
          <div>fill: hollow=0 solid=1</div>
          <div>size: small=0 large=1</div>
          <div>alpha: dim=0 bright=1</div>
        </div>
        <div>
          <div className="font-display uppercase tracking-[1.5px] text-[11px] text-text-primary mb-1">Color (viridis, 2 bits)</div>
          <div className="grid grid-cols-4 gap-2">
            <ColorSwatch color={COLORS['00']} label="00" />
            <ColorSwatch color={COLORS['01']} label="01" />
            <ColorSwatch color={COLORS['10']} label="10" />
            <ColorSwatch color={COLORS['11']} label="11" />
          </div>
        </div>
        <div>
          <div className="font-display uppercase tracking-[1.5px] text-[11px] text-text-primary">Angle (2 bits): 0°, 45°, 90°, 135°</div>
          <div className="text-text-muted">White dot shows orientation</div>
        </div>
      </div>
    </div>
  );
}
