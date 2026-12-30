#!/usr/bin/env bash
# `next build` downloads Google Fonts, and the download fails now and then. Build again, up to three times, only when that
# is what failed; any other error fails at once.
set -uo pipefail
log=$(mktemp)
for try in 1 2 3; do
  npm run build 2>&1 | tee "$log" && exit 0
  grep -q "next/internal/font/google\|Failed to fetch .* from Google Fonts" "$log" || exit 1
  [ "$try" = 3 ] || { echo "The Google Fonts download failed (build $try of 3). Trying again."; sleep $((try * ${RETRY_WAIT:-30})); }
done
exit 1
