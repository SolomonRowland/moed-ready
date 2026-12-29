#!/usr/bin/env bash
# Runs every check against a local copy of the app in demo mode. Needs Node and Playwright (npm i playwright).
# Usage: bash tests/run.sh          (from the repository root)
cd "$(dirname "$0")/.." || exit 1
python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
mkdir -p tests/out && cd tests/out || exit 1
FAIL=0
run() { echo "== $*"; OUT=$(env "${@:2}" node "../$1" 2>&1); echo "$OUT" | tail -n 25; if echo "$OUT" | grep -Eq "^FAIL |errors [1-9]|errs [1-9]|Error:|errors \[[^]]"; then FAIL=1; echo "!! problem in $1"; fi; }
for t in smoke event flows duplicates types giving policies access numbers input money-input help accessibility; do run "$t.js" W=390; done
for t in back restore csp; do run "$t.js" W=390; done
for w in 390 1440; do for t in nav settings plus; do run "$t.js" "W=$w"; done; done
for w in 320 390 768 1440; do run crawl.js "W=$w" NOSHEETS=1; done
[ "$FAIL" = 0 ] && echo "ALL CHECKS PASSED" || { echo "SOME CHECKS FAILED"; exit 1; }
