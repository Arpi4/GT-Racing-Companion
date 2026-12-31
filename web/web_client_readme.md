# Webfejlesztési keretrendszerek — Projektmunka (Web Client)

> **Hallgató neve:** Tóth Árpád Zsolt  
> **Neptun kód:** CXX2OI  
> **Projekt téma:** GT Racing Companion — Pilóták, csapatok, versenyek és edzések kezelése  
> **Keretrendszer:** React  
> **Monorepó:** [Arpi4/GT-Racing-Companion](https://github.com/Arpi4/GT-Racing-Companion)

---

## 🚀 A projekt indítása (lokális futtatás)

```bash
git clone https://github.com/Arpi4/GT-Racing-Companion.git
cd GT-Racing-Companion/web
npm install
npm start
```

---

## 🌐 Publikus URL

> https://gt-racing-companion-arpi4.vercel.app

### Tesztek futtatása

```bash
npm test
npm run e2e
```

---

## 📁 Helye a monorepóban

```text
GT-Racing-Companion/
├── web/          # React kliens (ez a modul)
├── android/      # Kotlin + Jetpack Compose kliens
├── firebase/     # Firestore szabályok és konfiguráció
└── docs/         # Architektúra, adatmodell és kiegészítő dokumentáció
```

---

## 🔐 Alap bejelentkezési adatok (demó / helyi)

- Vendég: `guest` / `guest123`
- Felhasználó: `user` / `user123`
- Admin: `admin` / `admin123`

### Regisztráció

- A kezdőoldali oldalsávban a `Regisztráció` gombra kattintva publikus önregisztráció érhető el.
- A backend végpont: `POST /api/auth/register` (validáció + jelszó hash).