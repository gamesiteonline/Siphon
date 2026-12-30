<div align="center">
  <a href="https://gamesiteonline.github.io/Siphon/"><img src="docs/assets/cover.png" alt="Siphon download desk, interactive transfer demo on the website" width="960"></a>
  <p><a href="https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/Siphon-v1.1.0.apk"><img src="assets/readme/siphon-download.svg" alt="Download the signed APK" width="252" height="54"></a><a href="https://gamesiteonline.github.io/Siphon/"><img src="assets/readme/siphon-website.svg" alt="Visit the website" width="126" height="54"></a><a href="https://github.com/gamesiteonline/Siphon/releases"><img src="assets/readme/siphon-releases.svg" alt="All releases" width="126" height="54"></a></p>
</div>

# Siphon 1.1

A free, open-source download manager by **Fahad Mohammed** at **gamesiteonline**. No ads or Siphon account required.

[Watch the 29-second demo](https://gamesiteonline.github.io/Siphon/docs/assets/Siphon-110.mp4) · [Privacy policy](https://gamesiteonline.github.io/Siphon/docs/privacy.html) · [Help and installation](https://gamesiteonline.github.io/Siphon/docs/help.html) · [Checksums](https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/SHA256SUMS.txt)

## Pick your platform

| Platform | Get Siphon | What it does |
| --- | --- | --- |
| Android 7+ | [Universal APK](https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/Siphon-v1.1.0.apk) · [Other architectures](https://gamesiteonline.github.io/Siphon/#platforms) | Media, direct files, torrents and browser |
| Windows x64 | [EXE](https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/Siphon-windows-amd64.exe) | Direct files, local browser interface and CLI |
| macOS | [Apple silicon](https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/Siphon-darwin-arm64) · [Intel](https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/Siphon-darwin-amd64) | Direct files, local browser interface and CLI |
| Linux | [x86-64](https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/Siphon-linux-amd64) · [ARM64](https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/Siphon-linux-arm64) | Direct files, local browser interface and CLI |
| Docker | [Linux x86-64 image](https://github.com/gamesiteonline/Siphon/releases/download/v1.1.0/Siphon-docker-amd64.tar.gz) | Single download per command |
| iPhone & iPad | [Open in Safari](https://gamesiteonline.github.io/Siphon/docs/save.html) | Web helper for HTTPS file links |

The desktop previews are unsigned and have no Apple notarization. See [desktop instructions](desktop/) for local builds and Docker. No native iOS package is published.

## On Android

1. Install one signed APK. Updating Siphon keeps the package `com.gamesiteonline.siphon`.
2. Share a link or tap **+ New**. Choose a format and folder. For a Pinterest pin select **Photo**.
3. Use the browser to find supported media, including HLS and DASH. Check your transfers or open Download/Siphon in Files.

Supported sources include YouTube, Instagram, X, Reddit, TikTok and additional sites via yt-dlp. Access depends on site restrictions and available formats. Only download material you have permission to save. Live and DRM-protected content are unsupported.

### Direct file speed

The Android add screen can choose 16 parts for a resumable direct file of at least 128 MiB when the range probe confirms support, the network is unmetered and there is no manual setting. A user-selected count takes priority. The separate [desktop benchmark](desktop/#build-and-tests) measures a local per-connection limit. Real speed varies.

## Development

[Android build](SIPHON.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [GPL-3.0](LICENSE) · [Credits and third-party notices](NOTICES.md)

Serve the website locally with `python3 -m http.server 8080 --directory docs`. Sample transfers on the page are illustrations.
