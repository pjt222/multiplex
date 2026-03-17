import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About - Multiplex Encoder',
  description: 'Learn about visual encoding using orthogonal channels, balanced ternary, and the inspirations behind Multiplex Encoder.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen text-text-primary p-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-display uppercase tracking-[2px] text-accent glow-text">
            About Multiplex Encoder
          </h1>
          <p className="text-text-muted">
            Visual encoding using orthogonal data channels
          </p>
          <Link
            href="/"
            className="inline-block text-sm text-accent hover:text-accent/80 transition-colors"
          >
            ← Back to Encoder
          </Link>
        </div>

        {/* Core Concept */}
        <section className="panel rounded-lg p-4 space-y-3">
          <h2 className="text-lg font-display uppercase tracking-[1.5px] text-accent">The Core Idea</h2>
          <p className="text-text-primary text-sm leading-relaxed">
            Visual properties are <strong>orthogonal data channels</strong>. Just as a
            data visualization can encode multiple variables simultaneously using position,
            color, size, and shape, we can encode information in parallel across visual
            dimensions.
          </p>
          <p className="text-text-primary text-sm leading-relaxed">
            This is the same concept as <code className="text-accent">aes()</code> layers
            in ggplot2 — each aesthetic maps to an independent data dimension.
          </p>
        </section>

        {/* Origin Story */}
        <section className="panel rounded-lg p-4 space-y-3">
          <h2 className="text-lg font-display uppercase tracking-[1.5px] text-accent">Origin Story</h2>

          <div className="space-y-4 text-sm">
            <div className="border-l-2 border-viridis-purple pl-3">
              <h3 className="font-display uppercase tracking-wider text-viridis-purple">Rendlesham Forest, 1980</h3>
              <p className="text-text-primary mt-1">
                USAF Staff Sergeant Jim Penniston reported receiving a binary message
                during the famous Rendlesham Forest incident. The encoding was standard
                8-bit ASCII — each character represented as eight 0s and 1s.
              </p>
              <a
                href="https://en.wikipedia.org/wiki/Rendlesham_Forest_incident"
                target="_blank"
                rel="noopener noreferrer"
                className="text-viridis-purple hover:text-viridis-purple/80 text-xs mt-2 inline-block"
              >
                Wikipedia: Rendlesham Forest incident →
              </a>
            </div>

            <div className="border-l-2 border-viridis-teal pl-3">
              <h3 className="font-display uppercase tracking-wider text-viridis-teal">Georgia, 2015 (CJ)</h3>
              <p className="text-text-primary mt-1">
                A contact case featuring a novel encoding approach: instead of sequential
                binary, the message used <strong>multiplex encoding</strong> with shape,
                fill, and line width as parallel channels. Four distinct symbols
                (□ ■ │ ┃) each encode 2 bits, requiring only 4 symbols per ASCII character.
              </p>
            </div>
          </div>
        </section>

        {/* Encoding Modes */}
        <section className="panel rounded-lg p-4 space-y-3">
          <h2 className="text-lg font-display uppercase tracking-[1.5px] text-accent">Encoding Modes</h2>

          <div className="space-y-3 text-sm">
            <div className="bg-white/[0.04] border border-border-panel rounded p-3">
              <h3 className="font-display uppercase tracking-wider text-viridis-yellow">Full 8-bit</h3>
              <p className="text-text-primary mt-1">
                Maximum density: 8 bits per symbol using all six channels
                (shape, fill, size, alpha, color, angle). One symbol = one ASCII character.
              </p>
            </div>

            <div className="bg-white/[0.04] border border-border-panel rounded p-3">
              <h3 className="font-display uppercase tracking-wider text-viridis-teal">CJ Faithful</h3>
              <p className="text-text-primary mt-1">
                Recreation of the original CJ encoding: 2 bits per symbol using
                shape (square/line) and fill (hollow/solid). Four symbols per character.
              </p>
            </div>

            <div className="bg-white/[0.04] border border-border-panel rounded p-3">
              <h3 className="font-display uppercase tracking-wider text-viridis-green">Balanced Ternary</h3>
              <p className="text-text-primary mt-1">
                Uses base-3 with digits {'{-1, 0, +1}'} instead of binary. Three channels
                (fill, size, alpha) each encode one trit. Six trits per character
                (3⁶ = 729 {'>'} 128 ASCII values).
              </p>
              <a
                href="https://en.wikipedia.org/wiki/Balanced_ternary"
                target="_blank"
                rel="noopener noreferrer"
                className="text-viridis-green hover:text-viridis-green/80 text-xs mt-2 inline-block"
              >
                Wikipedia: Balanced ternary →
              </a>
            </div>

            <div className="bg-white/[0.04] border border-border-panel rounded p-3">
              <h3 className="font-display uppercase tracking-wider text-red-400">Stealth</h3>
              <p className="text-text-primary mt-1">
                Steganographic mode: a visible &quot;cover&quot; message (using shape, color, angle)
                hides a secret message in the ternary channels (fill, size, alpha).
                The secret is invisible to casual observers.
              </p>
            </div>
          </div>
        </section>

        {/* Technical Details */}
        <section className="panel rounded-lg p-4 space-y-3">
          <h2 className="text-lg font-display uppercase tracking-[1.5px] text-accent">Technical Details</h2>

          <div className="text-sm space-y-2">
            <div className="flex justify-between border-b border-border-panel pb-2">
              <span className="text-text-muted">Color Palette</span>
              <span className="text-text-primary">Viridis (colorblind-safe)</span>
            </div>
            <div className="flex justify-between border-b border-border-panel pb-2">
              <span className="text-text-muted">Rotation Angles</span>
              <span className="text-text-primary">0°, 45°, 90°, 135°</span>
            </div>
            <div className="flex justify-between border-b border-border-panel pb-2">
              <span className="text-text-muted">Ternary Trits/Char</span>
              <span className="text-text-primary">6 (3⁶ = 729)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Binary Bits/Char</span>
              <span className="text-text-primary">8 (2⁸ = 256)</span>
            </div>
          </div>
        </section>

        {/* Related Reading */}
        <section className="panel rounded-lg p-4 space-y-3">
          <h2 className="text-lg font-display uppercase tracking-[1.5px] text-accent">Related Reading</h2>

          <ul className="text-sm space-y-2">
            <li>
              <a
                href="https://en.wikipedia.org/wiki/Balanced_ternary"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent/80"
              >
                Balanced Ternary
              </a>
              <span className="text-text-muted"> — Number system used in the Soviet Setun computer (1958)</span>
            </li>
            <li>
              <a
                href="https://en.wikipedia.org/wiki/Steganography"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent/80"
              >
                Steganography
              </a>
              <span className="text-text-muted"> — The practice of hiding messages within other data</span>
            </li>
            <li>
              <a
                href="https://ggplot2.tidyverse.org/reference/aes.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent/80"
              >
                ggplot2 Aesthetics
              </a>
              <span className="text-text-muted"> — Mapping data to visual properties</span>
            </li>
            <li>
              <a
                href="https://en.wikipedia.org/wiki/Rendlesham_Forest_incident"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent/80"
              >
                Rendlesham Forest Incident
              </a>
              <span className="text-text-muted"> — 1980 UFO sighting with alleged binary message</span>
            </li>
            <li>
              <a
                href="https://ciechanow.ski/color-spaces/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent/80"
              >
                Color Spaces (Bartosz Ciechanowski)
              </a>
              <span className="text-text-muted"> — Interactive exploration of color perception</span>
            </li>
          </ul>
        </section>

        {/* Footer */}
        <div className="text-center text-xs text-text-muted pt-4">
          <p>Built with Next.js and Tailwind CSS</p>
          <p className="mt-1">
            <a
              href="https://github.com/pjt222"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-muted hover:text-accent transition-colors"
            >
              @pjt222
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
