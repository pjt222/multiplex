import React, { useState, useMemo, useEffect, useCallback } from 'react';

// Multiplex Visual Encoder - BALANCED TERNARY Edition
// Viridis colorblind-safe palette, rotating shapes with orientation marker

// Viridis palette (colorblind safe) - 4 colors for 2 bits
const COLORS = {
  '00': '#7e4e90',  // lighter purple (was too dark)
  '01': '#21918c',  // teal
  '10': '#5ec962',  // green
  '11': '#fde725',  // yellow
};

// Angles in degrees
const ANGLES = {
  '00': 0,
  '01': 45,
  '10': 90,
  '11': 135,
};

// Balanced ternary states: -1, 0, +1
const TRIT_SYMBOLS = ['−', '0', '+'];

// Visual mappings for balanced ternary
const FILLS = ['none', 'half', 'full'];
const SIZES = [0.3, 0.5, 0.7];
const ALPHAS = [0.3, 0.65, 1.0];

const MODES = {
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

// === BALANCED TERNARY CONVERSION ===

const decToBalancedTernary = (num, length) => {
  const trits = [];
  let n = num;
  
  for (let i = 0; i < length; i++) {
    // Fix JS negative modulo: ((n % 3) + 3) % 3 gives proper 0,1,2
    let rem = ((n % 3) + 3) % 3;
    n = Math.floor(n / 3);
    
    // Adjust for negative numbers
    if (n < 0 && rem !== 0) {
      n += 1;
    }
    
    if (rem === 2) {
      rem = -1;
      n += 1;
    }
    trits.unshift(rem);
  }
  return trits;
};

const balancedTernaryToDec = (trits) => {
  return trits.reduce((acc, trit, i) => {
    return acc + trit * Math.pow(3, trits.length - 1 - i);
  }, 0);
};

// 6 trits gives range -364 to +364, plenty for ASCII 0-127
const TRITS_PER_CHAR = 6;

const textToBalancedTernary = (text) => {
  const trits = [];
  for (const char of text) {
    const code = char.charCodeAt(0);  // ASCII 0-127, no shift needed
    const charTrits = decToBalancedTernary(code, TRITS_PER_CHAR);
    trits.push(...charTrits);
  }
  return trits;
};

const balancedTernaryToText = (trits) => {
  let result = '';
  for (let i = 0; i + TRITS_PER_CHAR <= trits.length; i += TRITS_PER_CHAR) {
    const charTrits = trits.slice(i, i + TRITS_PER_CHAR);
    const code = balancedTernaryToDec(charTrits);
    if (code >= 32 && code < 127) {
      result += String.fromCharCode(code);
    } else if (code > 0 && code < 32) {
      result += '?';  // Control char
    }
    // code === 0 is padding, skip
  }
  return result;
};

const tritToIndex = (trit) => trit + 1;

// === BINARY UTILITIES ===

const textToBits = (text) => {
  return Array.from(text).map(char => {
    const code = char.charCodeAt(0);
    return code.toString(2).padStart(8, '0');
  });
};

const bitsToChar = (bits) => {
  const code = parseInt(bits, 2);
  return code >= 32 && code < 127 ? String.fromCharCode(code) : '?';
};

// === SYMBOL PARSING ===

const parseBitsFull = (bits) => ({
  shape: bits[0],
  fill: bits[1],
  size: bits[2],
  alpha: bits[3],
  color: bits.slice(4, 6),
  angle: bits.slice(6, 8),
  raw: bits,
});

const parseBitsCJ = (bits) => ({
  shape: bits[0],
  fill: bits[1],
  size: '1',
  alpha: '1', 
  color: '00',
  angle: '00',
  raw: bits,
});

// === SYMBOL COMPONENT ===

const Symbol = ({ data, mode, size = 40, label = '', showTrits = true }) => {
  const cx = size / 2;
  const cy = size / 2;
  
  // Stealth mode: cover visible (shape/color/angle) + secret hidden (fill/size/alpha as ternary)
  if (mode === 'stealth') {
    const isCircle = data.shape === '1';
    const color = COLORS[data.color];
    const angle = ANGLES[data.angle];
    
    // Secret in ternary channels
    const fillIdx = tritToIndex(data.fillTrit);
    const sizeIdx = tritToIndex(data.sizeTrit);
    const alphaIdx = tritToIndex(data.alphaTrit);
    
    const baseSize = SIZES[sizeIdx] * size;
    const opacity = ALPHAS[alphaIdx];
    const fillType = FILLS[fillIdx];
    
    // Half-fill: darker version of the color
    const halfColor = color + '80'; // Add alpha to hex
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
          
          {/* Orientation marker */}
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
    const fillIdx = tritToIndex(data.fillTrit);
    const sizeIdx = tritToIndex(data.sizeTrit);
    const alphaIdx = tritToIndex(data.alphaTrit);
    
    const baseSize = SIZES[sizeIdx] * size;
    const opacity = ALPHAS[alphaIdx];
    const fillType = FILLS[fillIdx];
    
    const color = '#5ec962';
    const halfColor = '#21918c';
    
    return (
      <svg width={size} height={size + (showTrits ? 14 : 0)} className="inline-block">
        <rect
          x={cx - baseSize/2}
          y={cy - baseSize/2}
          width={baseSize}
          height={baseSize}
          fill={fillType === 'full' ? color : fillType === 'half' ? halfColor : 'none'}
          stroke={color}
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
  const isCircle = data.shape === '1';
  const isFilled = data.fill === '1';
  const isLarge = data.size === '1';
  const isBright = data.alpha === '1';
  const color = COLORS[data.color];
  const angle = ANGLES[data.angle];
  
  const baseSize = isLarge ? size * 0.65 : size * 0.4;
  const opacity = isBright ? 1 : 0.4;
  
  // Marker position (relative to shape center, before rotation)
  const markerOffset = baseSize / 2 - 3;
  
  // CJ mode - no rotation, simple shapes
  if (mode === 'cj') {
    const isLine = data.shape === '1';
    const lineWidth = isFilled ? 6 : 2;
    
    return (
      <svg width={size} height={size + (label ? 14 : 0)} className="inline-block">
        {isLine ? (
          <line
            x1={cx}
            y1={size * 0.15}
            x2={cx}
            y2={size * 0.85}
            stroke={isFilled ? '#5ec962' : '#21918c'}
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
            fill={isFilled ? '#5ec962' : 'none'}
            stroke="#5ec962"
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
      {/* Rotated group containing shape + marker */}
      <g transform={`rotate(${angle}, ${cx}, ${cy})`}>
        {/* Main shape */}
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
        
        {/* Orientation marker - small circle at "top" of shape */}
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
      
      {/* Label below (not rotated) */}
      {label && (
        <text x={cx} y={size + 10} textAnchor="middle" fontSize="9" fill="#666" fontFamily="monospace">
          {label}
        </text>
      )}
    </svg>
  );
};

const ChannelDisplay = ({ label, bits, color, isTernary = false }) => (
  <div className="flex items-center gap-2 text-xs font-mono">
    <span className="w-16 text-gray-400">{label}:</span>
    <span style={{ color }} className="break-all">
      {isTernary ? bits.map(t => TRIT_SYMBOLS[tritToIndex(t)]).join(' ') : bits}
    </span>
  </div>
);

// Color swatch for legend
const ColorSwatch = ({ color, label }) => (
  <div className="flex items-center gap-2">
    <div 
      className="w-4 h-4 rounded border border-gray-600" 
      style={{ backgroundColor: color }}
    />
    <span>{label}</span>
  </div>
);

// === MAIN COMPONENT ===

export default function MultiplexEncoder() {
  const [inputText, setInputText] = useState('HELLO WORLD');
  const [secretText, setSecretText] = useState('HI');
  const [mode, setMode] = useState('full');
  const [showLabels, setShowLabels] = useState(true);
  
  // Animation state
  const [animating, setAnimating] = useState(false);
  const [visibleCount, setVisibleCount] = useState(Infinity); // Infinity = show all
  const [speed, setSpeed] = useState(150); // ms per symbol
  
  // Capacity calculations
  const tritsPerSymbol = 3;
  const secretTritsNeeded = secretText.length * TRITS_PER_CHAR;
  const secretCapacity = inputText.length * tritsPerSymbol;
  const canFitSecret = secretCapacity >= secretTritsNeeded;
  const symbolsNeeded = Math.ceil((inputText.length * TRITS_PER_CHAR) / tritsPerSymbol);
  
  const encoded = useMemo(() => {
    if (mode === 'ternary') {
      const trits = textToBalancedTernary(inputText);
      while (trits.length % 3 !== 0) trits.push(0);
      
      const symbols = [];
      for (let i = 0; i < trits.length; i += 3) {
        symbols.push({
          fillTrit: trits[i],
          sizeTrit: trits[i + 1],
          alphaTrit: trits[i + 2],
          index: symbols.length,
        });
      }
      return symbols;
    }
    
    if (mode === 'stealth') {
      const mainBits = textToBits(inputText);
      const secretTrits = textToBalancedTernary(secretText);
      
      return mainBits.map((bits, i) => {
        const idx = i * 3;
        return {
          shape: bits[0],
          color: bits.slice(4, 6),
          angle: bits.slice(6, 8),
          fillTrit: secretTrits[idx] ?? 0,
          sizeTrit: secretTrits[idx + 1] ?? 0,
          alphaTrit: secretTrits[idx + 2] ?? 0,
          char: inputText[i],
          originalBits: bits,
        };
      });
    }
    
    if (mode === 'cj') {
      const bits = textToBits(inputText);
      const symbols = [];
      bits.forEach((charBits, charIndex) => {
        for (let i = 0; i < 8; i += 2) {
          symbols.push({
            ...parseBitsCJ(charBits.slice(i, i + 2)),
            char: i === 0 ? inputText[charIndex] : '',
            index: symbols.length,
          });
        }
      });
      return symbols;
    }
    
    const bits = textToBits(inputText);
    return bits.map((b, i) => ({
      ...parseBitsFull(b),
      char: inputText[i],
      index: i,
    }));
  }, [inputText, secretText, mode]);
  
  // Extract channels
  const channels = useMemo(() => {
    if (mode === 'ternary') {
      return {
        fill: encoded.map(e => e.fillTrit),
        size: encoded.map(e => e.sizeTrit),
        alpha: encoded.map(e => e.alphaTrit),
      };
    }
    if (mode === 'stealth') {
      return {
        shape: encoded.map(e => e.shape).join(''),
        fill: encoded.map(e => e.fillTrit),
        size: encoded.map(e => e.sizeTrit),
        alpha: encoded.map(e => e.alphaTrit),
        color: encoded.map(e => e.color).join(' '),
        angle: encoded.map(e => e.angle).join(' '),
      };
    }
    if (mode === 'cj') {
      return {
        shape: encoded.map(e => e.shape).join(''),
        fill: encoded.map(e => e.fill).join(''),
      };
    }
    return {
      shape: encoded.map(e => e.shape).join(''),
      fill: encoded.map(e => e.fill).join(''),
      size: encoded.map(e => e.size).join(''),
      alpha: encoded.map(e => e.alpha).join(''),
      color: encoded.map(e => e.color).join(' '),
      angle: encoded.map(e => e.angle).join(' '),
    };
  }, [encoded, mode]);
  
  // Decode main message
  const decoded = useMemo(() => {
    if (mode === 'ternary') {
      const trits = encoded.flatMap(e => [e.fillTrit, e.sizeTrit, e.alphaTrit]);
      return balancedTernaryToText(trits);
    }
    if (mode === 'stealth') return inputText;
    if (mode === 'cj') {
      let result = '';
      for (let i = 0; i < encoded.length; i += 4) {
        const bits = encoded.slice(i, i + 4).map(e => e.raw).join('');
        if (bits.length === 8) result += bitsToChar(bits);
      }
      return result;
    }
    return encoded.map(e => bitsToChar(e.raw)).join('');
  }, [encoded, mode, inputText]);
  
  // Decode secret
  const decodedSecret = useMemo(() => {
    if (mode !== 'stealth') return '';
    const trits = encoded.flatMap(e => [e.fillTrit, e.sizeTrit, e.alphaTrit]);
    return balancedTernaryToText(trits);
  }, [encoded, mode]);
  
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
  
  // Symbols to display (all if not animating, or slice if animating)
  const visibleSymbols = visibleCount === Infinity 
    ? encoded 
    : encoded.slice(0, visibleCount);
  
  const animationProgress = visibleCount === Infinity 
    ? 100 
    : Math.round((visibleCount / encoded.length) * 100);
  
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4">
      <div className="max-w-2xl mx-auto space-y-4">
        
        {/* Header */}
        <div className="text-center">
          <h1 className="text-lg font-bold text-green-400 font-mono">
            Multiplex Encoder
          </h1>
          <p className="text-xs text-gray-500">
            {MODES[mode].description}
          </p>
        </div>
        
        {/* Mode selector */}
        <div className="grid grid-cols-4 gap-1">
          {Object.entries(MODES).map(([key, m]) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={`py-2 px-1 rounded text-xs font-mono transition-all ${
                mode === key
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
        
        {/* Input */}
        <div className="space-y-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value.slice(0, 24))}
            placeholder="Enter message..."
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-green-400 font-mono text-sm focus:outline-none focus:border-green-500"
          />
          
          {mode === 'stealth' && (
            <>
              <input
                type="text"
                value={secretText}
                onChange={(e) => setSecretText(e.target.value.slice(0, 12))}
                placeholder="Secret message..."
                className={`w-full bg-gray-900 border rounded px-3 py-2 text-red-400 font-mono text-sm focus:outline-none ${
                  canFitSecret ? 'border-gray-700 focus:border-red-500' : 'border-red-600'
                }`}
              />
              <div className="text-xs text-gray-500">
                Capacity: {secretCapacity} trits, need {secretTritsNeeded} trits
                {!canFitSecret && (
                  <span className="text-red-400 ml-2">
                    (need {Math.ceil(secretTritsNeeded / 3)} cover chars)
                  </span>
                )}
              </div>
            </>
          )}
          
          {mode === 'ternary' && (
            <div className="text-xs text-gray-500">
              {inputText.length} chars × {TRITS_PER_CHAR} trits = {inputText.length * TRITS_PER_CHAR} trits → {symbolsNeeded} symbols
            </div>
          )}
        </div>
        
        {/* Animation controls */}
        <div className="bg-gray-900 rounded-lg p-3">
          <div className="flex items-center gap-3">
            {/* Play/Stop buttons */}
            <div className="flex gap-1">
              {!animating ? (
                <button
                  onClick={startAnimation}
                  className="px-3 py-1 bg-green-600 hover:bg-green-500 rounded text-xs font-mono"
                >
                  Play
                </button>
              ) : (
                <button
                  onClick={stopAnimation}
                  className="px-3 py-1 bg-yellow-600 hover:bg-yellow-500 rounded text-xs font-mono"
                >
                  Pause
                </button>
              )}
              <button
                onClick={resetAnimation}
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs font-mono"
              >
                Reset
              </button>
            </div>
            
            {/* Speed slider */}
            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs text-gray-500">Speed:</span>
              <input
                type="range"
                min="50"
                max="500"
                step="50"
                value={550 - speed}
                onChange={(e) => setSpeed(550 - parseInt(e.target.value))}
                className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs text-gray-400 w-12">{speed}ms</span>
            </div>
            
            {/* Progress */}
            <span className="text-xs text-gray-500">
              {visibleCount === Infinity ? encoded.length : visibleCount}/{encoded.length}
            </span>
          </div>
          
          {/* Progress bar */}
          <div className="mt-2 h-1 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-500 transition-all duration-100"
              style={{ width: `${animationProgress}%` }}
            />
          </div>
          
        </div>
        
        {/* Encoded visualization */}
        <div className="bg-gray-900 rounded-lg p-4 min-h-[120px]">
          <div className="flex flex-wrap justify-center gap-1">
            {visibleSymbols.map((data, i) => (
              <Symbol 
                key={i} 
                data={data} 
                mode={mode} 
                size={mode === 'cj' ? 28 : 40}
                label={showLabels && data.char ? data.char : ''}
                showTrits={showLabels}
              />
            ))}
          </div>
        </div>
        
        {/* Legend */}
        <div className="bg-gray-900 rounded-lg p-3 text-xs">
          {mode === 'stealth' ? (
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
          ) : mode === 'ternary' ? (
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
          ) : mode === 'cj' ? (
            <div className="grid grid-cols-2 gap-2 text-gray-400">
              <div>□ hollow square = 00</div>
              <div>■ filled square = 01</div>
              <div>│ thin line = 10</div>
              <div>┃ thick line = 11</div>
            </div>
          ) : (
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
                  <ColorSwatch color="#7e4e90" label="00" />
                  <ColorSwatch color="#21918c" label="01" />
                  <ColorSwatch color="#5ec962" label="10" />
                  <ColorSwatch color="#fde725" label="11" />
                </div>
              </div>
              <div>
                <div className="font-semibold">angle (2 bits): 0°, 45°, 90°, 135°</div>
                <div className="text-gray-500">White dot shows orientation</div>
              </div>
            </div>
          )}
        </div>
        
        {/* Channels */}
        <div className="bg-gray-900 rounded-lg p-3 space-y-1">
          <p className="text-xs text-gray-500 mb-2">Channels:</p>
          
          {mode === 'ternary' && (
            <>
              <ChannelDisplay label="fill" bits={channels.fill} color="#5ec962" isTernary />
              <ChannelDisplay label="size" bits={channels.size} color="#fde725" isTernary />
              <ChannelDisplay label="alpha" bits={channels.alpha} color="#21918c" isTernary />
            </>
          )}
          
          {mode === 'stealth' && (
            <>
              <ChannelDisplay label="shape" bits={channels.shape} color="#888" />
              <ChannelDisplay label="fill" bits={channels.fill} color="#ef4444" isTernary />
              <ChannelDisplay label="size" bits={channels.size} color="#ef4444" isTernary />
              <ChannelDisplay label="alpha" bits={channels.alpha} color="#ef4444" isTernary />
              <ChannelDisplay label="color" bits={channels.color} color="#888" />
              <ChannelDisplay label="angle" bits={channels.angle} color="#888" />
            </>
          )}
          
          {mode === 'cj' && (
            <>
              <ChannelDisplay label="shape" bits={channels.shape} color="#5ec962" />
              <ChannelDisplay label="fill" bits={channels.fill} color="#21918c" />
            </>
          )}
          
          {mode === 'full' && (
            <>
              <ChannelDisplay label="shape" bits={channels.shape} color="#f87171" />
              <ChannelDisplay label="fill" bits={channels.fill} color="#fb923c" />
              <ChannelDisplay label="size" bits={channels.size} color="#fde725" />
              <ChannelDisplay label="alpha" bits={channels.alpha} color="#5ec962" />
              <ChannelDisplay label="color" bits={channels.color} color="#21918c" />
              <ChannelDisplay label="angle" bits={channels.angle} color="#7e4e90" />
            </>
          )}
        </div>
        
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
        
        {/* Toggle */}
        <button
          onClick={() => setShowLabels(!showLabels)}
          className="w-full py-2 bg-gray-800 rounded text-xs text-gray-400"
        >
          {showLabels ? 'Hide' : 'Show'} labels
        </button>
        
      </div>
    </div>
  );
}
