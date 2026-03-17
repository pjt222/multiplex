#!/usr/bin/env bash
# Build a static export for GitHub Pages.
# Temporarily moves server-only files (API routes, proxy, dynamic routes) out
# of the way, runs the export build, then restores them.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
STASH_DIR="$PROJECT_DIR/.static-stash"

# Files/dirs that require a server runtime
SERVER_PATHS=(
  "src/app/api"
  "src/app/[id]"
  "src/proxy.ts"
)

cleanup() {
  echo "Restoring server files..."
  for rel in "${SERVER_PATHS[@]}"; do
    stashed="$STASH_DIR/$rel"
    target="$PROJECT_DIR/$rel"
    if [ -e "$stashed" ]; then
      mkdir -p "$(dirname "$target")"
      mv "$stashed" "$target"
    fi
  done
  rm -rf "$STASH_DIR"
}
trap cleanup EXIT

# Stash server-only files
echo "Stashing server-only files..."
for rel in "${SERVER_PATHS[@]}"; do
  src="$PROJECT_DIR/$rel"
  dest="$STASH_DIR/$rel"
  if [ -e "$src" ]; then
    mkdir -p "$(dirname "$dest")"
    mv "$src" "$dest"
  fi
done

# Clean previous build
rm -rf "$PROJECT_DIR/.next" "$PROJECT_DIR/out"

# Build with static export enabled
echo "Building static export..."
STATIC_EXPORT=true npx next build

echo "Static export complete → out/"
ls -la "$PROJECT_DIR/out/"
