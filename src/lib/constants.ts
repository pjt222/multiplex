import type { ModeConfig } from './types';

// Viridis palette (colorblind safe) - 4 colors for 2 bits
export const COLORS: Record<string, string> = {
  '00': '#7e4e90', // lighter purple
  '01': '#21918c', // teal
  '10': '#5ec962', // green
  '11': '#fde725', // yellow
};

// Angles in degrees
export const ANGLES: Record<string, number> = {
  '00': 0,
  '01': 45,
  '10': 90,
  '11': 135,
};

// Balanced ternary symbols for display
export const TRIT_SYMBOLS = ['−', '0', '+'] as const;

// Visual mappings for balanced ternary
export const FILLS = ['none', 'half', 'full'] as const;
export const SIZES = [0.3, 0.5, 0.7] as const;
export const ALPHAS = [0.3, 0.65, 1.0] as const;

// Encoding mode configurations
export const MODES: Record<string, ModeConfig> = {
  full: {
    name: 'Full 8-bit',
    description: '8 bits/symbol • binary',
  },
  cj: {
    name: 'CJ Faithful',
    description: '2 bits/symbol • shape + fill',
  },
  ternary: {
    name: 'Ternary',
    description: '3 trits/symbol • balanced [-1,0,+1]',
  },
  stealth: {
    name: 'Stealth',
    description: 'Ternary hidden in cover message',
  },
};

// Number of trits per ASCII character (3^6 = 729 > 128)
export const TRITS_PER_CHAR = 6;

// Default colors for specific modes
export const TERNARY_COLOR = '#5ec962';
export const TERNARY_HALF_COLOR = '#21918c';
export const CJ_FILLED_COLOR = '#5ec962';
export const CJ_HOLLOW_COLOR = '#21918c';
