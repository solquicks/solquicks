#!/usr/bin/env bash
# Builds vendor/privy.js, the Privy login SDK that launch.html (launch.js) loads when a
# creator has no wallet of their own.
#
# Why a committed bundle and not a <script> tag: Privy ships @privy-io/js-sdk-core
# on npm only — there is no CDN build — and this site has no build step, so the
# bundle is produced here and checked in. Nothing on the deploy path runs npm.
#
# Why pinned: this file ends up holding somebody's keys. It changes when we
# change it, never because an upstream release landed overnight.
set -euo pipefail

VERSION=0.77.0
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cd "$WORK"
npm init -y >/dev/null
npm install --silent "@privy-io/js-sdk-core@$VERSION" esbuild

# Every SDK.x that js/app.js and launch.js call must be exported here. The
# browser tests stub the SDK, so a missing export only shows up live: it broke
# email and phone sign-in until 2026-12-07. test/privy-bundle.test.mjs checks it.
cat > entry.mjs <<'JS'
export {default as Privy, LocalStorage, getUserEmbeddedSolanaWallet, getEntropyDetailsFromUser} from '@privy-io/js-sdk-core';
JS

npx esbuild entry.mjs \
  --bundle --format=iife --global-name=PrivySDK \
  --minify --target=es2020 \
  --outfile="$ROOT/public/vendor/privy.js"

printf '%s\n' "built public/vendor/privy.js from @privy-io/js-sdk-core@$VERSION"
wc -c < "$ROOT/public/vendor/privy.js" | awk '{printf "  %.0f KB\n", $1/1024}'
