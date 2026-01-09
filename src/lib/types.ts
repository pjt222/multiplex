// Encoding modes
export type EncodingMode = 'full' | 'cj' | 'ternary' | 'stealth';

// Balanced ternary trit: -1, 0, or +1
export type Trit = -1 | 0 | 1;

// Binary symbol data (full and cj modes)
export interface BinarySymbolData {
  shape: string;
  fill: string;
  size: string;
  alpha: string;
  color: string;
  angle: string;
  raw: string;
  char?: string;
  index?: number;
}

// Ternary symbol data
export interface TernarySymbolData {
  fillTrit: Trit;
  sizeTrit: Trit;
  alphaTrit: Trit;
  index?: number;
}

// Stealth symbol data (combines binary cover with ternary hidden)
export interface StealthSymbolData {
  shape: string;
  color: string;
  angle: string;
  fillTrit: Trit;
  sizeTrit: Trit;
  alphaTrit: Trit;
  char?: string;
  originalBits?: string;
}

// Union type for all symbol data
export type SymbolData = BinarySymbolData | TernarySymbolData | StealthSymbolData;

// Channel data for display
export interface Channels {
  shape?: string;
  fill?: string | Trit[];
  size?: string | Trit[];
  alpha?: string | Trit[];
  color?: string;
  angle?: string;
}

// Mode configuration
export interface ModeConfig {
  name: string;
  description: string;
}

// Saved message structure
export interface SavedMessage {
  id: string;
  text: string;
  mode: EncodingMode;
  secret?: string;
  createdAt: string;
}

// API request/response types
export interface EncodeRequest {
  text: string;
  mode: EncodingMode;
  secret?: string;
}

export interface EncodeResponse {
  symbols: SymbolData[];
  channels: Channels;
  decoded: string;
  decodedSecret?: string;
}

export interface DecodeRequest {
  symbols: SymbolData[];
  mode: EncodingMode;
}

export interface DecodeResponse {
  text: string;
  secret?: string;
}

export interface SaveMessageRequest {
  text: string;
  mode: EncodingMode;
  secret?: string;
}

export interface SaveMessageResponse {
  id: string;
  url: string;
}
