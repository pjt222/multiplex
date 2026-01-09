# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Multiplex is a Next.js full-stack application for visual encoding. It encodes text into visual symbols using multiple orthogonal visual channels (shape, fill, size, alpha, color, angle). Features shareable message links and REST API.

## Development Commands

```bash
npm install      # Install dependencies
npm run dev      # Start dev server at localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Architecture

### Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Main encoder UI
│   ├── not-found.tsx       # 404 page
│   ├── [id]/               # Shareable message view
│   │   ├── page.tsx        # Server component (fetches message)
│   │   └── SharedMessageView.tsx  # Client component
│   └── api/
│       ├── encode/route.ts     # POST: encode text → symbols
│       ├── decode/route.ts     # POST: symbols → text
│       ├── messages/route.ts   # POST: save, GET: list
│       ├── messages/[id]/route.ts  # GET/DELETE message
│       └── render/route.ts     # GET: generate SVG image
│
├── components/
│   ├── MultiplexEncoder.tsx    # Main UI component
│   ├── Symbol.tsx              # Individual symbol renderer (SVG)
│   ├── AnimationControls.tsx   # Play/pause/speed controls
│   ├── ModeSelector.tsx        # Mode buttons
│   ├── ChannelDisplay.tsx      # Channel visualization
│   ├── Legend.tsx              # Mode-specific legends
│   └── index.ts                # Barrel export
│
├── lib/
│   ├── encoding/
│   │   ├── ternary.ts      # Balanced ternary conversion
│   │   ├── binary.ts       # Binary encoding/parsing
│   │   └── index.ts        # Unified encode/decode API
│   ├── constants.ts        # COLORS, ANGLES, MODES, etc.
│   ├── types.ts            # TypeScript interfaces
│   ├── db.ts               # File-based message storage
│   └── render.ts           # Server-side SVG generation
│
└── styles/
    └── globals.css         # Tailwind imports
```

### Encoding Modes

| Mode | Bits/Symbol | Channels |
|------|-------------|----------|
| Full 8-bit | 8 | shape, fill, size, alpha, color, angle |
| CJ Faithful | 2 | shape, fill (squares/lines) |
| Ternary | ~4.75 | fill, size, alpha (balanced [-1,0,+1]) |
| Stealth | Mixed | cover (shape/color/angle) + hidden (fill/size/alpha) |

### Key Constants (`src/lib/constants.ts`)

```typescript
COLORS = {'00': '#7e4e90', '01': '#21918c', '10': '#5ec962', '11': '#fde725'}
ANGLES = {'00': 0, '01': 45, '10': 90, '11': 135}
TRITS_PER_CHAR = 6  // 3^6 = 729 > 128 for ASCII
```

### Data Flow

```
User input → encode() → SymbolData[] → Symbol components → SVG
                     ↓
              extractChannels() → Channels display
                     ↓
                decode() → Decoded text
```

## API Endpoints

- `POST /api/encode` - Encode text: `{ text, mode, secret? }` → `{ symbols, channels, decoded }`
- `POST /api/decode` - Decode symbols: `{ symbols, mode }` → `{ text, secret? }`
- `POST /api/messages` - Save message: `{ text, mode, secret? }` → `{ id, url }`
- `GET /api/messages` - List recent messages
- `GET /api/messages/[id]` - Get message by ID
- `DELETE /api/messages/[id]` - Delete message
- `GET /api/render?id=xxx` or `?text=X&mode=Y` - Generate SVG image

## Storage

Messages stored in `data/messages.json` (file-based, max 1000 entries). Structure:
```typescript
{ id: string, text: string, mode: EncodingMode, secret?: string, createdAt: string }
```

## Legacy Reference

Original single-file implementation preserved in `multiplex_viridis.jsx` for reference.
