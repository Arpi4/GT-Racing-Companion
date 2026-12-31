# GT Racing Companion

Team, driver, event, and session management workspace across **Web (React)** and **Android (Kotlin + Jetpack Compose)**, backed by owner-scoped Firestore security rules.

[![Web Demo](https://img.shields.io/badge/Live_Demo-black?style=for-the-badge)](https://gt-racing-companion-arpi.vercel.app)
[![Android](https://img.shields.io/badge/Android-blue?style=for-the-badge)](#android-client)
[![Architecture](https://img.shields.io/badge/Monorepo-orange?style=for-the-badge)](#repository-structure)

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
Pre-built APK packages are published under **Releases** (when available).

## Author
**Árpád Zsolt Tóth** — [github.com/Arpi4](https://github.com/Arpi4)
