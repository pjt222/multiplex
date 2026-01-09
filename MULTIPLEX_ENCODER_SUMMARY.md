# Multiplex Visual Encoder

## Origin Story
Inspired by UFO contact encoding systems:
- **Rendlesham 1980 (Penniston):** Standard binary (0/1) → ASCII
- **Georgia 2015 (CJ):** Multiplex encoding using shape × fill × linewidth as parallel channels

Core insight: Visual properties are orthogonal data channels — same concept as `aes()` layers in ggplot2.

---

## Current Implementation

### Modes

| Mode | Channels | Encoding | Bits/Symbol |
|------|----------|----------|-------------|
| **Full 8-bit** | shape, fill, size, alpha, color, angle | Binary | 8 |
| **CJ Faithful** | shape, fill (squares/lines) | Binary | 2 |
| **Ternary** | fill, size, alpha | Balanced [-1,0,+1] | ~4.75 |
| **Stealth** | Cover: shape/color/angle; Hidden: fill/size/alpha | Binary + Ternary | Mixed |

### Visual Design
- **Colors:** Viridis colorblind-safe palette
  - `00`: #7e4e90 (purple)
  - `01`: #21918c (teal)
  - `10`: #5ec962 (green)
  - `11`: #fde725 (yellow)
- **Angles:** 0°, 45°, 90°, 135° — shape rotates with white orientation marker
- **Ternary symbols:** −, 0, + displayed below each symbol

### Balanced Ternary System
```javascript
// 6 trits per ASCII character (3^6 = 729 > 128)
// No shifting needed — direct ASCII code encoding
// JS negative modulo fix: ((n % 3) + 3) % 3
// Trit to visual index: tritToIndex(trit) = trit + 1  // -1,0,1 → 0,1,2
```

### Features Implemented
- ✅ Four encoding modes with live switching
- ✅ Animation: Play/Pause/Reset with speed slider (50-500ms)
- ✅ Progress bar and symbol counter
- ✅ Stealth mode: visible cover message with hidden ternary secret
- ✅ Label toggle (character labels + trit indicators)
- ✅ Responsive legend per mode

### Features Removed
- ❌ Export SVG/PNG (mobile browser compatibility issues)

---

## Continuation Point

### Next Feature: Decoder Mode

**Goal:** Paste trit/binary symbols → decode to text

**UI Design:**
```
┌─────────────────────────────┐
│ [Encode] [Decode]  ← tabs   │
├─────────────────────────────┤
│ Format: [Ternary ▼]         │
│ ┌─────────────────────────┐ │
│ │ −0+ +−0 0+− +00 ...     │ │ ← textarea
│ └─────────────────────────┘ │
│ Status: ✓ Valid (12 trits)  │
├─────────────────────────────┤
│ [□][□][□][□]...  ← preview  │
├─────────────────────────────┤
│ Decoded: HELLO              │
└─────────────────────────────┘
```

**Implementation Steps:**
1. Add state: `decodeMode: boolean`, `rawInput: string`, `inputFormat: 'ternary' | 'binary'`
2. Create parser functions:
   ```javascript
   parseTritString(input)    // "−0+ +−0" → [[-1,0,1], [1,-1,0]]
   parseBinaryString(input)  // "01001000" → ["01001000"]
   ```
3. Add Encode/Decode tab toggle in UI
4. In decode mode: show textarea, parse on change, validate
5. Generate symbols from parsed data, render preview
6. Run decode logic, show result
7. Highlight parse errors inline

**Edge Cases:**
- Invalid characters → highlight error position
- Incomplete triplets → warning, decode partial
- Empty input → placeholder message

### Future Features (Backlog)
1. **Error Correction:** Repetition (3x) with majority voting
2. **Export:** Revisit with different approach (clipboard, share API)

---

## Technical Notes

### File Structure
Single React component (~880 lines): `/home/claude/multiplex_viridis.jsx`

### Key Dependencies
```javascript
import React, { useState, useMemo, useEffect, useCallback } from 'react';
```

### State Overview
```javascript
const [inputText, setInputText] = useState('HELLO WORLD');
const [secretText, setSecretText] = useState('HI');
const [mode, setMode] = useState('full');
const [showLabels, setShowLabels] = useState(true);
const [animating, setAnimating] = useState(false);
const [visibleCount, setVisibleCount] = useState(Infinity);
const [speed, setSpeed] = useState(150);
```

### Component Hierarchy
```
MultiplexEncoder (main)
├── Mode selector (4 buttons)
├── Input fields (main + secret for stealth)
├── Animation controls (play/pause/reset + slider)
├── Symbol grid (visibleSymbols.map → Symbol)
├── Legend (mode-specific)
├── Channels display
├── Decoded output
└── Label toggle button
```

---

## Testing Checklist
- [ ] Full 8-bit: "HELLO" encodes/decodes correctly
- [ ] CJ mode: 4 symbols per character
- [ ] Ternary: balanced trits display correctly
- [ ] Stealth: "HELLO WORLD" cover with "HI" secret decodes both
- [ ] Animation: plays through all symbols, respects speed
- [ ] Whitespace: space character encodes/decodes (was a bug, fixed)
- [ ] Mode switching: resets animation, preserves text

---

## Related Research
- Rendlesham binary: Standard 8-bit ASCII, controversial authenticity
- CJ multiplex: 4 symbols (□ ■ │ ┃), novel encoding not seen in literature
- Balanced ternary: Used in Soviet Setun computer (1958), mathematically elegant
