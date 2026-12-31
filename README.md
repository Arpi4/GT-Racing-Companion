# GT Racing Companion

Team, driver, event, and session management workspace across **Web (React)** and **Android (Kotlin + Jetpack Compose)**, backed by owner-scoped Firestore security rules.

[![Live Demo](https://img.shields.io/badge/LIVE-DEMO-blue)](https://gt-racing-companion-arpi4.vercel.app)
[![Android](https://img.shields.io/badge/ANDROID-v1.0.0-green)](https://github.com/Arpi4/GT-Racing-Companion/releases/tag/v1.0.0)
[![Monorepo](https://img.shields.io/badge/MONOREPO-ready-informational)](https://github.com/Arpi4/GT-Racing-Companion)

## Overview

Built as a multi-client companion to **Motorsport Telemetry Analyzer**, uniting race operations (drivers, crews, schedules, training logs) in one structure:

* **Web Client (`web/`):** Full-stack React workspace with authentication, validation, and unit/E2E test suites.
* **Android Client (`android/`):** Offline-first Jetpack Compose app with unit and instrumented UI tests.
* **Security Rules (`firebase/`):** Owner-based access enforcement (`ownerId == request.auth.uid`).

## Repository Structure

```text
gt-racing-companion/
├── web/          # React app + auth/API layer
├── android/      # Kotlin + Jetpack Compose app + tests
├── firebase/     # firestore.rules & firebase.json
└── docs/         # Architecture, data model, screenshots
```

## Quick Start

### Web Client
```bash
cd web
npm install
npm start
# Tests: npm test && npm run e2e
```

### Android Client
```bash
cd android
./gradlew assembleDebug
```
Előre fordított APK-k (`app-debug.apk`, `app-release.apk`): [v1.0.0 release](https://github.com/Arpi4/GT-Racing-Companion/releases/tag/v1.0.0)

## Author
**Árpád Zsolt Tóth** — [github.com/Arpi4](https://github.com/Arpi4)
