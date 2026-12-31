# GT Racing Companion — Android Client

Offline-first **Kotlin + Jetpack Compose** application for managing drivers, teams, events, and training sessions, backed by owner-scoped **Firestore** security rules.

[![Android](https://img.shields.io/badge/ANDROID-v1.0.0-green)](https://github.com/Arpi4/GT-Racing-Companion/releases/tag/v1.0.0)
[![Monorepo](https://img.shields.io/badge/MONOREPO-Arpi4%2FGT--Racing--Companion-informational)](https://github.com/Arpi4/GT-Racing-Companion)

## Overview

Part of the **GT Racing Companion** monorepo, providing the native mobile client for race operations:

* **UI & Persistence:** Jetpack Compose interface with DataStore-backed local auth state and role-based views (`ADMIN` / `MEMBER`).
* **Security:** Input validation (`InputSecurity`) and owner-scoped Firestore rules (`firebase/firestore.rules`).
* **Testing:** Unit tests and instrumented Compose UI tests.

## Project Structure

```text
android/
├── app/src/main/java/com/arpitoth/gtracingcompanion/
│   ├── data/            # DataStore, repository, auth, input security
│   ├── ui/              # Compose screens, navigation, components, theme
│   └── MainActivity.kt  # App entry point
├── app/src/test/        # Unit tests (e.g., InputSecurityTest)
└── app/src/androidTest/ # Instrumented/Compose UI tests (e.g., AuthScreenTest)
```

## Quick Start

### Prerequisites
* Android Studio (latest stable)
* JDK 17 or 21
* Android SDK Platform 36 (API 26+)

### Build & Run
```bash
cd android
./gradlew assembleDebug
./gradlew installDebug
```

Pre-built APKs (`app-debug.apk`, `app-release.apk`): [v1.0.0 release](https://github.com/Arpi4/GT-Racing-Companion/releases/tag/v1.0.0)

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

## Author
**Árpád Zsolt Tóth** — [github.com/Arpi4](https://github.com/Arpi4)