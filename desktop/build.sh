#!/bin/sh
set -eu
cd "$(dirname "$0")"
out=${1:-./out}
mkdir -p "$out"
for target in linux/amd64 windows/amd64 darwin/arm64 darwin/amd64 linux/arm64; do
  os=${target%/*}
  arch=${target#*/}
  filename="Siphon-$os-$arch"
  case $os in windows) filename="$filename.exe";; esac
  CGO_ENABLED=0 GOOS=$os GOARCH=$arch go build -p 2 -ldflags="-s -w" -o "$out/$filename" .
  echo "$filename"
done
