#!/bin/bash
# Redesign preview: builds /preview/ (live app untouched). Extra modules: PREVIEW_MODS.
set -e; cd "$(dirname "$0")"; ES=/home/claude/tools/node_modules/.bin/esbuild
ORDER=$(grep '^ORDER=' build.sh | cut -d'"' -f2); PREVIEW_MODS="phasea artint rev3"
mkdir -p preview; : > /tmp/akari.prev.js; for n in pvguard $ORDER $PREVIEW_MODS; do printf '\n/* ==== %s ==== */\n' $n >> /tmp/akari.prev.js; cat src/$n.js >> /tmp/akari.prev.js; printf '\n;\n' >> /tmp/akari.prev.js; done
node --check /tmp/akari.prev.js; $ES /tmp/akari.prev.js --minify-whitespace --minify-syntax --target=es2020 --log-level=warning --outfile=preview/akari.js
V=$(date +%y%m%d%H%M); sed -E 's#<head>#<head><base href="/">#; s#src="akari\.js\?v=[0-9a-z]+"#src="/preview/akari.js?v='$V'"#; s#<title>([^<]*)</title>#<title>PREVIEW · \1</title>#' index.html > preview/index.html
cp src/splashaudio.js preview/splashaudio.js; sed -i 's#<script src="splash.js?v=[0-9a-z]*"></script>#&<script src="/preview/splashaudio.js?v='$V'"></script>#' preview/index.html
grep -q 'preview/akari.js' preview/index.html && echo "preview $V · $(wc -c < preview/akari.js) bytes"
