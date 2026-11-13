#!/bin/bash
# Build script to produce Chrome and Firefox extension packages
# Usage: ./scripts/build.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
SRC_DIR="$PROJECT_DIR/src"
DIST_DIR="$PROJECT_DIR/dist"

# Clean previous builds
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR/chrome" "$DIST_DIR/firefox"

# ---- Chrome build ----
echo "Building Chrome extension..."
# Copy all source files
cp -r "$SRC_DIR"/* "$DIST_DIR/chrome/"
# Remove Firefox-specific manifest
rm -f "$DIST_DIR/chrome/manifest.firefox.json"
# Package as zip
cd "$DIST_DIR/chrome"
zip -r "$DIST_DIR/one-click-ticktick-chrome.zip" . -x "manifest.firefox.json"
echo "  -> dist/one-click-ticktick-chrome.zip"

# ---- Firefox build ----
echo "Building Firefox extension..."
# Copy all source files
cp -r "$SRC_DIR"/* "$DIST_DIR/firefox/"
# Replace manifest with Firefox version
rm "$DIST_DIR/firefox/manifest.json"
mv "$DIST_DIR/firefox/manifest.firefox.json" "$DIST_DIR/firefox/manifest.json"
# Package as zip
cd "$DIST_DIR/firefox"
zip -r "$DIST_DIR/one-click-ticktick-firefox.zip" . -x "manifest.firefox.json"
echo "  -> dist/one-click-ticktick-firefox.zip"

echo "Done! Builds are in dist/"
