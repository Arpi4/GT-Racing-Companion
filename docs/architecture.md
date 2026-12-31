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
