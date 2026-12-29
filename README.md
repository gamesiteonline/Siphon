<div align="center">
  <a href="https://gamesiteonline.github.io/Siphon/"><img alt="Siphon for Android showing the video quality picker, sample downloads and transfer stats" src="assets/readme/siphon-preview.gif" width="960"></a>
  <p><a href="https://github.com/gamesiteonline/Siphon/releases/download/v1.0.0/Siphon-v1.0.0.apk"><img src="assets/readme/siphon-download.svg" alt="Download the signed APK" width="252" height="54"></a><a href="https://gamesiteonline.github.io/Siphon/"><img src="assets/readme/siphon-website.svg" alt="Visit the website" width="126" height="54"></a><a href="https://github.com/gamesiteonline/Siphon/releases"><img src="assets/readme/siphon-releases.svg" alt="All releases" width="126" height="54"></a></p>
</div>

# Siphon for Android

Save videos, music, photos, direct links and torrents in one app. Siphon is a free, open-source Android download manager by **gamesiteonline**,No ads or Siphon account required.

## Get started

**Android 7.0 or later** · Version 1.0.0 · Package `com.gamesiteonline.siphon`

| APK | Best for | Size |
| --- | --- | ---: |
| [Universal](https://github.com/gamesiteonline/Siphon/releases/download/v1.0.0/Siphon-v1.0.0.apk) | Unsure which version to use | 98.1 MiB |
| [ARM64](https://github.com/gamesiteonline/Siphon/releases/download/v1.0.0/Siphon-v1.0.0-arm64-v8a.apk) | Most recent phones and tablets | 49.9 MiB |
| [ARMv7](https://github.com/gamesiteonline/Siphon/releases/download/v1.0.0/Siphon-v1.0.0-armeabi-v7a.apk) | Older 32-bit ARM devices | 46.8 MiB |
| [x86-64](https://github.com/gamesiteonline/Siphon/releases/download/v1.0.0/Siphon-v1.0.0-x86_64.apk) | 64-bit Intel and AMD Android devices | 50.5 MiB |

1. Download one APK and open it in Downloads. If Android asks, allow installation from that browser or file manager. You can turn the permission off again afterwards.
2. Share a link with Siphon or tap **+** on Transfers. For a Pinterest pin, choose **Photo**.
3. Pick the files or format you want and start the transfer. Files go to `Download/Siphon` by default.

The first release has passed build and signing checks. On-device testing and live site checks are still pending. See the [release notes](release-notes/siphon-1.0.0.md) for details.

## Inside Siphon

<img src="docs/assets/transfers.gif" alt="Animated preview of Siphon transfers with example files" align="right" width="212">

- **Video and audio** — Pick an available video quality or save audio as Opus, M4A or MP3. Siphon uses yt-dlp for supported sites.
- **Photos** — Save supported images from Pinterest, Instagram, X, Bluesky, Tumblr and Flickr. Some posts need a sign-in.
- **Browser** — Open a page and play media to detect supported video, HLS and DASH links.
- **Files and torrents** — Queue direct downloads, open magnet links, choose torrent files and manage seeding.
- **Transfers** — See progress, speeds and totals. Tap the jet next to SIPHON to launch it across the header. Android’s reduced motion setting disables this animation.

The preview uses example files and transfer speeds. Access depends on the source. Use Siphon for material you have permission to save. DRM-protected media and live streams are unsupported.

<br clear="right">

## Verify your download

Compare the APK's SHA-256 hash with [SHA256SUMS.txt](docs/assets/SHA256SUMS.txt). To verify the signer with the Android SDK build tools, run the following command.

```sh
apksigner verify --verbose --print-certs Siphon-v1.0.0.apk
```

The **signing certificate** SHA-256 fingerprint is `c8264ad01595249758e34d27009f6fdce078ac0cf6c545913677f81a924388f5`. The [public certificate](docs/assets/Siphon-signing.cer) is also available. Install updates from this repository using the same APK variant.

## Build and contribute

See [SIPHON.md](SIPHON.md) for the Android toolchain, build instructions and signing procedure. The app uses React Native, Expo, Kotlin and a Rust engine. The [GitHub Pages site](docs/) is static HTML, CSS and JavaScript. Preview it locally with `python3 -m http.server 8080 --directory docs`.

[Report a bug](https://github.com/gamesiteonline/Siphon/issues/new) with your Android version and steps to reproduce it. Remove private links, credentials and account data. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## Credits and license

Siphon is an independent fork of [Maglev by Kaos and contributors](https://github.com/Kaos599/Maglev/tree/de80a1dcf3865e2352f253a4783e006f95d6b5ea), distributed under [GPL-3.0](LICENSE). The [upstream README](README-Maglev.md), handbook, store listings and original website in `site/` describe Maglev. Siphon has its own package, releases and signing identity. Third-party software, fonts and icons retain their respective licenses.
