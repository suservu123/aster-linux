#!/bin/sh
# Packs the built plugin as aster-linux.zip, the layout Decky's "Install from ZIP" expects.
set -e
cd "$(dirname "$0")"
stage=$(mktemp -d)
mkdir -p "$stage/aster-linux/dist"
cp main.py plugin.json package.json README.md README.vi.md LICENSE LICENSE-decky-trailer-hero LICENSE-Anime4K LICENSE-GoogleSans LICENSE-FluxArc CREDITS-models.txt "$stage/aster-linux/"
cp dist/index.js models/*.json player.html "$stage/aster-linux/dist/"
sed -i.bak "/^\/\/# sourceMappingURL=/d" "$stage/aster-linux/dist/index.js" && rm "$stage/aster-linux/dist/index.js.bak"
# The film plays on GitHub only, so its address stays out of the ZIP.
for f in README.md README.vi.md; do sed -i.bak "/^https:.*user-attachments/d" "$stage/aster-linux/$f" && rm "$stage/aster-linux/$f.bak"; done
rm -f aster-linux.zip
(cd "$stage" && zip -qrX plugin.zip aster-linux)
mv "$stage/plugin.zip" aster-linux.zip
unzip -l aster-linux.zip
