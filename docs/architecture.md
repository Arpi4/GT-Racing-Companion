# Architektúra

A **GT Racing Companion** egy monorepó, amely a *Motorsport Telemetry Analyzer* kiegészítőjeként fogja össze a csapat-, versenyző-, esemény- és session-kezelést webes és mobilplatformon.

## Rendszerdiagram

```mermaid
flowchart TD
    Web[Web Client<br/>React / Vite / Vercel] --> Auth[Authentication & Auth Guard]
    Android[Android Client<br/>Kotlin / Jetpack Compose] --> LocalStore[Offline-first / DataStore]
    Auth --> Firebase[Firebase / Firestore Rules]
    LocalStore -. szinkron / modell .-> Firebase
    Firebase --> Telemetry[Motorsport Telemetry Analyzer]
```

## Modulok

| Mappa | Technológia | Szerep |
| :--- | :--- | :--- |
| `web/` | React, Vite, JS/CSS | Böngészős felület, autentikáció, validáció, unit/E2E tesztek, Vercel deployment. |
| `android/` | Kotlin, Jetpack Compose, Gradle | Offline-first mobilkliens, szerepkör-alapú UI (`ADMIN` / `MEMBER`), DataStore perzisztencia, unit és Compose UI tesztek. |
| `firebase/` | Firestore Rules (`firestore.rules`, `firebase.json`) | Tulajdonosi alapú hozzáférés-vezérlés (`ownerId == request.auth.uid`). |
| `docs/` | Markdown, PNG | Architektúra, adatmodell és képernyőképek. |
