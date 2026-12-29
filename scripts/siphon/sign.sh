#!/usr/bin/env bash
# Re-sign the locally built APK with the owner's private release certificate.
set -euo pipefail
: "${ANDROID_HOME:?Set ANDROID_HOME}"
: "${SIPHON_KEYSTORE:?Point SIPHON_KEYSTORE to the private PKCS12 file}"
: "${SIPHON_PASSWORD_FILE:?Point SIPHON_PASSWORD_FILE to the password file}"
tools="$ANDROID_HOME/build-tools/37.0.0"
input="${1:?Pass input APK}"
output="${2:?Pass output APK}"
test "$input" != "$output"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
# Some Android libraries ship 32-bit x86 binaries even though the app and engine
# only build for ARM, ARM64 and x86-64. Avoid advertising an unusable ABI.
unzip -Z1 "$input" > "$work/entries"
if grep -q '^lib/x86/' "$work/entries"; then
  cp "$input" "$work/filtered.apk"
  zip -qd "$work/filtered.apk" 'lib/x86/*'
  "$tools/zipalign" -P 16 4 "$work/filtered.apk" "$work/aligned.apk"
  input="$work/aligned.apk"
fi
unzip -Z1 "$input" > "$work/entries"
abis=$(awk -F/ '$1 == "lib" {print $2}' "$work/entries" | sort -u)
test -n "$abis"
for abi in $abis; do
  for lib in libmaglev_core libappmodules libpython libpython.zip; do
    grep -Fxq "lib/$abi/$lib.so" "$work/entries" || {
      echo "Missing $lib.so for $abi" >&2
      exit 1
    }
  done
done
"$tools/apksigner" sign --ks "$SIPHON_KEYSTORE" --ks-key-alias siphon \
  --ks-pass "file:$SIPHON_PASSWORD_FILE" --v1-signing-enabled true --v2-signing-enabled true \
  --v3-signing-enabled true --v4-signing-enabled false --out "$output" "$input"
"$tools/apksigner" verify --verbose --print-certs "$output"
"$tools/zipalign" -c -P 16 4 "$output"
"$tools/aapt" dump badging "$output" | grep -E '^package:|^application-label:|^native-code:|^sdkVersion:'
