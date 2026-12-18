#!/bin/bash
set -euo pipefail
# Sign outside cloud-synced Documents folders that attach Finder metadata.
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
npm run build:key
electron-builder --mac dir --arm64 --publish never --config.directories.output="$stage"
app="$stage/mac-arm64/Voxa.app"
codesign --force --deep --sign - "$app"
codesign --verify --deep --strict "$app"
mkdir -p dist
ditto -c -k --keepParent "$app" dist/Voxa-Mac.zip
