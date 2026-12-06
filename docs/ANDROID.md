# CAM Studio on Android (APK)

The Android app is the same web app in a [Capacitor](https://capacitorjs.com/) shell. It bundles the Vite build inside the APK, so it opens with no connection and needs no store account. Recordings and projects live in the app's own storage on the phone, exactly like the browser version.

## Get the APK (no computer needed)

1. On GitHub open **Actions → Android APK → Run workflow** (it also runs on pushes to `main` that change the app).
2. When the run turns green, open **Releases → "CAM Studio Android … (debug)"** (the `android-latest` pre-release) and download `CAM-Studio-debug.apk`. The same file is attached to the run as the `camstudio-android-apk` artifact (a zip).
3. Open the `.apk` on the phone. Android asks to allow installs from the browser or Files app: allow it once. Then tap Install.
4. First **Record** shows Android's microphone permission prompt. Allow it.

The repository is private, so the download needs you to be signed in to GitHub in that browser. `CAM-Studio-debug.apk.sha256` is published beside the APK if you want to verify the file.

## Updating

Each build gets a higher version code (the run number), and every build is signed with the same fixed key (`android/app/debug.keystore`). A newer APK therefore installs over the old one and keeps your projects and takes. **Do not uninstall to update**: uninstalling deletes everything stored inside the app. Export a CAMX backup (Bridge) before any uninstall.

## What is in the project

| Path | Purpose |
|---|---|
| `capacitor.config.ts` | App id `com.camleinad.camstudio`, name, web dir `dist`. The app id is permanent once installed. |
| `android/` | Generated Capacitor Android project, committed so builds are repeatable. `android/app/src/main/assets/public` is the synced web build and is git-ignored. |
| `android/app/src/main/AndroidManifest.xml` | Adds `RECORD_AUDIO` and `MODIFY_AUDIO_SETTINGS`, and turns Android auto-backup **off** so recordings are never copied to a Google account behind your back (the README promises no automatic audio uploads). |
| `android/app/debug.keystore` | Fixed debug signing key with the public password `android`. Fine for personal sideloading. **Never use it for Google Play.** |
| `scripts/render-android-assets.py` | Renders launcher icons and splash screens from `public/favicon.svg` and `public/icon-maskable.svg`. Run `npm run android:assets` after changing the mark. |
| `.github/workflows/android-apk.yml` | Builds, checks and publishes the APK. |
| `src/lib/offline.ts` (`isNativeShell`) | Keeps the service worker off inside the app, because the assets are already bundled and a surviving worker cache could keep showing the previous version after an update. |

Local build (needs JDK 21 and the Android SDK): `npm ci && npm run android:sync && cd android && ./gradlew assembleDebug`. The APK is `android/app/build/outputs/apk/debug/app-debug.apk`.

## Cloud sign-in in the app

The workflow reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from GitHub repository **variables** (Settings → Secrets and variables → Actions → Variables). Without them the APK builds with placeholder values and stays in local mode, like the browser build. Supabase Auth redirect URLs for the app origin (`https://localhost`) have not been configured or tested.

## Known limits (read before trusting it)

- **Recording stops when the app goes to the background or the screen locks.** `useSession` deliberately stops and commits a take when the page becomes hidden. The take is saved, but you cannot record with the screen off. A foreground-service recorder would be needed to change that; it is not built.
- Capture is still the WebView's `MediaRecorder` (Opus/WebM), not PCM. Real latency, Bluetooth-headset behavior and wired-earbud mic selection are unmeasured.
- Debug build: slower than a release build and not suitable for the Play Store. A signed release build (own keystore in repository secrets, Play App Signing) is not set up.
- Android only. There is no iOS project.

## Verification status

| Check | Status |
|---|---|
| Web build, typecheck, lint, unit tests | Run locally and in CI |
| `cap add android`, asset sync, manifest and Gradle edits | Run and compiled in CI |
| APK assembles | PASS: workflow run on commit a12f146 (version 0.1.0-beta.1, versionCode 2). Gradle built it; aapt2 shows package `com.camleinad.camstudio`, `RECORD_AUDIO`, bundled web app. Downloaded copy matches its SHA-256 and carries the committed debug certificate. |
| Installs and opens on a phone | **NOT RUN** |
| Microphone permission prompt and a real take on Android | **NOT RUN** |
| Update-over-install keeps data | **NOT RUN** (designed for by the fixed key and rising version code) |
