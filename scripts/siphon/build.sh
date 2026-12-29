#!/usr/bin/env bash
# From the repository root after installing the prerequisites in SIPHON.md.
set -euo pipefail
cd "$(dirname "$0")/../.."
: "${ANDROID_HOME:?Set ANDROID_HOME}"
: "${ANDROID_NDK_HOME:?Set ANDROID_NDK_HOME}"
export CI=1 EXPO_NO_TELEMETRY=1
npm ci --legacy-peer-deps --no-fund --no-audit
node scripts/build-filter-lists.js
node scripts/build-filter-resources.js
node scripts/siphon/verify.mjs
npx tsc --noEmit
(
  cd native/maglev-core
  export RUSTFLAGS="-C link-arg=-Wl,-z,max-page-size=16384"
  cargo ndk -t x86_64 -t arm64-v8a -t armeabi-v7a --platform 24 -o ../../modules/maglev-engine/android/src/main/jniLibs build --release --locked
)
npx expo prebuild --platform android --no-install
(cd android && ./gradlew --max-workers=3 :app:assembleRelease)
