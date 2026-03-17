# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Multiplex is a Next.js full-stack application for visual encoding. It encodes text into visual symbols using multiple orthogonal visual channels (shape, fill, size, alpha, color, angle). Features shareable message links, REST API, and a cyberpunk design system shared with sibling projects.

## Development Commands

```bash
npm install      # Install dependencies
npm run dev      # Start dev server at localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
npm run test     # Run vitest tests
npm run test:watch  # Run vitest in watch mode
```

## Architecture

### Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout with metadata + Google Fonts
│   ├── page.tsx            # Main encoder UI
│   ├── not-found.tsx       # 404 page
│   ├── about/page.tsx      # About page with encoding theory
│   ├── [id]/               # Shareable message view
│   │   ├── page.tsx        # Server component (fetches message)
│   │   └── SharedMessageView.tsx  # Client component
│   └── api/
│       ├── encode/route.ts     # POST: encode text → symbols
│       ├── decode/route.ts     # POST: symbols → text
│       ├── messages/route.ts   # POST: save message
│       ├── messages/[id]/route.ts  # GET message (secret stripped)
│       └── render/route.ts     # GET: generate SVG image
│
├── components/
│   ├── MultiplexEncoder.tsx    # Main UI component (debounced input)
│   ├── Symbol.tsx              # Individual symbol renderer (SVG)
│   ├── AnimationControls.tsx   # Play/pause/speed controls
│   ├── ModeSelector.tsx        # Mode buttons (role="tablist")
│   ├── ChannelDisplay.tsx      # Channel visualization
│   ├── Legend.tsx              # Mode-specific legends
│   ├── SymbolPicker.tsx        # Interactive CJ/ternary symbol picker
│   ├── MolecularSymbol.tsx     # Stereochemistry-style ternary display
│   ├── StealthDisplay.tsx      # Stealth mode molecular overlay
│   └── index.ts                # Barrel export
│
├── lib/
│   ├── encoding/
│   │   ├── ternary.ts      # Balanced ternary conversion
│   │   ├── binary.ts       # Binary encoding/parsing
│   │   ├── index.ts        # Unified encode/decode API + findNonAsciiChar
│   │   └── __tests__/      # Vitest encoding round-trip tests
│   ├── constants.ts        # COLORS, ANGLES, MODES, etc.
│   ├── types.ts            # TypeScript interfaces
│   ├── db.ts               # File-based message storage (atomic writes)
│   └── render.ts           # Server-side SVG generation
│
├── proxy.ts                # Rate limiting (Next.js 16 proxy, formerly middleware)
│
└── styles/
    └── globals.css         # Tailwind + CRT overlay + custom slider + glow utilities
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

All endpoints enforce:
- Text length cap: 10,000 characters
- Secret length cap: 10,000 characters
- ASCII-only validation (printable chars 32-126)
- Rate limiting: 60 requests/minute per IP
- Stealth capacity validation (secret must fit within cover)

Endpoints:
- `POST /api/encode` - Encode text: `{ text, mode, secret? }` → `{ symbols, channels, decoded }`
- `POST /api/decode` - Decode symbols: `{ symbols, mode }` → `{ text, secret? }` (validates symbol structure)
- `POST /api/messages` - Save message: `{ text, mode, secret? }` → `{ id, url }`
- `GET /api/messages/[id]` - Get message by ID (secret field stripped from response)
- `GET /api/render?id=xxx` or `?text=X&mode=Y` - Generate SVG image

## Storage

Messages stored in `data/messages.json` (file-based, max 1000 entries, atomic writes). Structure:
```typescript
{ id: string, text: string, mode: EncodingMode, secret?: string, createdAt: string }
```

## Design System

Uses a shared cyberpunk design system (same as agent-almanac/viz and triple-pendulum):
- Background: `#0a0a0f` (near-black)
- Panels: `rgba(12,12,20,0.88)` with `backdrop-filter: blur(12px)`
- Accent: `#00f0ff` (cyan) with glow effects
- Fonts: Orbitron (display), Share Tech Mono (body)
- CRT scanline overlay on body::after

## Security

- Security headers configured in `next.config.js` (CSP, X-Frame-Options, etc.)
- Rate limiting via `src/proxy.ts` (60 req/min per IP)
- Secret field never returned in GET responses
- Input validation on all endpoints (length, ASCII, mode, symbol structure)

## Legacy Reference

Original single-file implementation preserved in `multiplex_viridis.jsx` for reference.
