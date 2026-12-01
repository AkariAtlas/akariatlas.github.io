#!/bin/bash
# Live build: the approved redesign (preview modules) without the preview sandbox (pvguard) → /akari.js
set -e; cd "$(dirname "$0")"; ES=/home/claude/tools/node_modules/.bin/esbuild
ORDER=$(grep '^ORDER=' build.sh | cut -d'"' -f2); MODS=$(grep '^ORDER=' build-preview.sh | grep -o 'PREVIEW_MODS="[^"]*"' | cut -d'"' -f2)
for n in splash errlog; do $ES src/$n.js --minify-whitespace --minify-syntax --target=es2020 --log-level=warning --outfile=$n.js; done
: > /tmp/akari.live.js; for n in $ORDER $MODS; do printf '\n/* ==== %s ==== */\n' $n >> /tmp/akari.live.js; cat src/$n.js >> /tmp/akari.live.js; printf '\n;\n' >> /tmp/akari.live.js; done
sed -i 's/function gmBanner() { return; /function gmBanner() { /' /tmp/akari.live.js
node --check /tmp/akari.live.js; $ES /tmp/akari.live.js --minify-whitespace --minify-syntax --target=es2020 --log-level=warning --outfile=akari.js; node --check akari.js
cp src/splashaudio.js src/splashscene.js .
V=$(date +%y%m%d%H%M); sed -i -E "s/\?v=[0-9a-z]+/?v=$V/g" index.html
grep -q 'splashscene.js' index.html || sed -i 's#<script src="splash.js?v=[0-9a-z]*"></script>#&<script src="splashscene.js?v='$V'"></script><script src="splashaudio.js?v='$V'"></script>#' index.html
sed -i -E "s/const C='[^']+'/const C='ak-$V'/" sw.js; grep -q "'./splashscene.js'" sw.js || sed -i "s#'./splash.js',#'./splash.js','./splashscene.js','./splashaudio.js',#" sw.js
echo "live $V · $(wc -c < akari.js) bytes"
