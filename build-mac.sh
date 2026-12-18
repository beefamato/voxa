#!/bin/bash
set -euo pipefail
# Sign outside cloud-synced Documents folders that attach Finder metadata.
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
clang -DTEST_MODIFIERS hotkey.c -framework ApplicationServices -o "$stage/test-modifiers"
"$stage/test-modifiers"
npm run build:key
electron-builder --mac dir --arm64 --publish never --config.directories.output="$stage"
app="$stage/mac-arm64/Voxa.app"
identity="${VOXA_SIGN_IDENTITY:-}"
if [[ -z "$identity" ]]; then
  identity=$(security find-identity -v -p codesigning | awk '/"Apple Development:/ {print $2; exit}')
fi
identity=${identity:--}
codesign --force --timestamp=none --sign "$identity" "$app/Contents/Resources/hotkey"
codesign --force --deep --timestamp=none --sign "$identity" "$app"
codesign --verify --deep --strict "$app"
mkdir -p dist
ditto -c -k --keepParent "$app" dist/Voxa-Mac.zip
