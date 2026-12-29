# Siphon 1.1 by Fahad Mohammed

Siphon is distributed by gamesiteonline. See [Notices](NOTICES.md) for the GPL license and credits. Start with [help](docs/help.html) and [privacy](docs/privacy.html). The current Android application ID is `com.gamesiteonline.siphon`. Old module names, preference keys and native symbols remain stable for update compatibility. Use [desktop](desktop/) for the separate direct-file client.

## Android build

Use a fresh checkout on Linux with Node 24, JDK 17, Android platform 37.0, build-tools 37.0.0, CMake 3.22.1, NDK 27.1.12297006, Rust 1.100.0 with the three Android targets in the toolchain file, and cargo-ndk 4.1.2. Set JAVA_HOME, ANDROID_HOME and ANDROID_NDK_HOME. Run `bash scripts/siphon/build.sh`. The prebuild step generates the Android project. Network access is needed to obtain the locked dependencies and external filter data. The app's Android namespace differs from the unchanged internal JNI namespace.

The raw local build is for testing. The signing script requires zip and unzip. It strips incomplete 32-bit Intel libraries from the universal APK, realigns it and verifies that every advertised architecture has the app, engine and Python libraries. To sign for distribution, set SIPHON_KEYSTORE and SIPHON_PASSWORD_FILE to private paths outside this tree. Run `bash scripts/siphon/sign.sh input.apk output.apk` on the universal APK under android/app/build/outputs/apk/release. Keep an encrypted backup of the signing key and its password separately. Only distribute the signed APK, public certificate, corresponding source and notices. Future releases require the same signer and increasing version codes. The Siphon release key and its password are kept outside the source. The inherited Maglev CI test key is public and unrelated to Siphon signing. Siphon does not install Maglev releases.


For 1.1 changes, run `node scripts/test-siphon.mjs`, `node scripts/siphon/verify.mjs`, and `npx tsc --noEmit`. The older upstream tests also cover historical branding, copy, updater settings, release branches and icons that this distribution no longer uses. Never commit the release key or password.
