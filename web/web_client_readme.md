# GT Racing Companion — Web Client

Full-stack **React** workspace for managing drivers, teams, events, and training sessions, deployed on **Vercel**.

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-blue)](https://gt-racing-companion-arpi.vercel.app)
[![Monorepo](https://img.shields.io/badge/MONOREPO-Arpi4%2FGT--Racing--Companion-informational)](https://github.com/Arpi4/GT-Racing-Companion)

## Overview

Part of the **GT Racing Companion** monorepo, providing the browser-based interface and API layer for race operations:

* **Frontend & Backend:** React workspace with authentication, registration (`POST /api/auth/register`), and validation.
* **Testing:** Automated unit and end-to-end (E2E) test suites.
* **Deployment:** Hosted on Vercel with live demo access.

## Project Structure

```text
web/
├── src/          # React components, pages, auth/API layer
└── docs/         # Web-specific documentation (if applicable)
```

## Quick Start

```bash
cd web
npm install
npm start
# Tests: npm test && npm run e2e
```

### Demo Credentials

* **Guest:** `guest` / `guest123`
* **User:** `user` / `user123`

## Author
**Árpád Zsolt Tóth** — [github.com/Arpi4](https://github.com/Arpi4)