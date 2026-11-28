#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Node >= 23.6 required"; exit 1; }
command -v swiftc >/dev/null || { echo "swiftc required (xcode-select --install)"; exit 1; }
swiftc -O native/measure.swift -o native/measure
mkdir -p "$HOME/.local/bin"
ln -sf "$PWD/bin/cmux-tiler.ts" "$HOME/.local/bin/cmux-tiler"
echo "installed: $HOME/.local/bin/cmux-tiler"
echo "Grant Screen Recording permission to your terminal (System Settings > Privacy & Security)."
