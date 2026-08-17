# Multiplex Encoder

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/pjt222/multiplex)

Visual encoding using orthogonal data channels. Encode messages into geometric symbols where each visual property (shape, color, size, opacity, rotation) carries independent data.

## Key Insights

### Orthogonal Visual Channels

Visual properties are **independent data dimensions**. Just as a scatter plot can encode x-position, y-position, color, and size simultaneously, we can multiplex information across visual channels:

| Channel | Binary Values | Ternary Values |
|---------|--------------|----------------|
| Shape | Square / Line | — |
| Fill | Hollow / Solid | Wedge / Plain / Dash |
| Size | Small / Large | — |
| Alpha | Dim / Bright | — |
| Color | 4 Viridis steps | — |
| Angle | 0° / 45° / 90° / 135° | — |

This is the same concept as `aes()` layers in ggplot2 — each aesthetic maps to an independent data dimension.

### Balanced Ternary

Instead of binary (0, 1), balanced ternary uses three values: **{-1, 0, +1}**.

- More efficient: 6 trits encode 729 values (vs 6 bits = 64)
- Natural representation of signed values
- Historical: Used in the Soviet Setun computer (1958)

### Stereochemistry Notation

The ternary mode borrows from organic chemistry's stereochemical bond notation:

```
    ▲ Wedge (+1)     — Plain (0)     ╌╌ Dash (-1)
    toward viewer    in plane        away from viewer
```

Each symbol is a trigonal planar "molecule" with three bonds at 120° angles. The bond type encodes the trit value.

### Steganographic Overlay (Stealth Mode)

Hide a secret message within a visible cover message using spatial interleaving:

- **Cover message**: Y-shaped molecule at 0° rotation (bonds at 90°, 210°, 330°)
- **Secret message**: Same molecule rotated 60° (bonds at 150°, 270°, 30°)
- Result: 6-pointed star where cover and secret bonds alternate

The secret uses muted colors and sits behind the cover — visible only to those who know to look.

## Encoding Modes

| Mode | Bits/Symbol | Symbols/Char | Description |
|------|-------------|--------------|-------------|
| Full 8-bit | 8 | 1 | Maximum density, all channels |
| CJ Faithful | 2 | 4 | Shape + fill only (historical recreation) |
| Balanced Ternary | 3 trits | 2 | Molecular stereochemistry notation |
| Stealth | 6 trits | 2 | Cover + secret in overlaid molecules |

## Architecture

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Main encoder UI
│   ├── about/page.tsx     # Background info
│   ├── [id]/page.tsx      # Shareable message view
│   └── api/               # REST endpoints
│       ├── encode/        # POST: text → symbols
│       ├── decode/        # POST: symbols → text
│       ├── messages/      # Save/retrieve messages
│       └── render/        # Generate PNG/SVG
│
├── components/
│   ├── MultiplexEncoder.tsx    # Main UI
│   ├── Symbol.tsx              # Binary symbol renderer
│   ├── MolecularSymbol.tsx     # Ternary stereochemistry
│   ├── StealthDisplay.tsx      # Overlaid cover+secret
│   └── ...
│
└── lib/
    ├── encoding/          # Encode/decode logic
    │   ├── binary.ts      # 8-bit ASCII
    │   ├── ternary.ts     # Balanced ternary
    │   └── index.ts       # Unified API
    ├── constants.ts       # Colors, angles, modes
    ├── types.ts           # TypeScript interfaces
    └── db.ts              # File-based storage
```

## Quick Start

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Origin Story

- **Rendlesham Forest (1980)**: Binary message allegedly received during UFO incident — standard 8-bit ASCII
- **CJ Case (2015)**: Novel multiplex encoding using shape, fill, and line width as parallel channels

## Related Reading

- [Balanced Ternary](https://en.wikipedia.org/wiki/Balanced_ternary) — Soviet Setun computer
- [Steganography](https://en.wikipedia.org/wiki/Steganography) — Hiding messages in plain sight
- [ggplot2 Aesthetics](https://ggplot2.tidyverse.org/reference/aes.html) — Mapping data to visuals

## License

MIT

---

Built with Next.js, Tailwind CSS, and TypeScript.

Co-Authored-By: Claude <noreply@anthropic.com>
