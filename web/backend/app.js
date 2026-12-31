import express from "express";
import cors from "cors";
import { authRequired, ensureSeedUsers, hasRole, sanitizeUser, signToken, verifyPassword } from "./auth.js";
import { nextId, readDb, writeDb } from "./db.js";

const DATA_ENTITIES = ["drivers", "teams", "races", "tracks", "trainingLogs"];
const ALL_ENTITIES = [...DATA_ENTITIES, "users"];

const loginAttemptStore = new Map();
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;

function cleanOldLoginAttempts() {
  const now = Date.now();
  for (const [key, item] of loginAttemptStore.entries()) {
    if (now - item.firstAttempt > LOGIN_WINDOW_MS) {
      loginAttemptStore.delete(key);
    }
  }
}

function canWriteEntity(role, entity, action) {
  if (role === "admin") return true;
  if (role === "guest") return false;
  if (role === "user") {
    if (entity === "users") return false;
    return action === "create";
  }
  return false;
}

function withoutPasswordHashes(rows) {
  return rows.map((row) => sanitizeUser(row));
}

function createCorsOptions() {
  const rawAllowedOrigins = process.env.CORS_ORIGINS || "";
  const allowedOrigins = rawAllowedOrigins
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (allowedOrigins.length === 0) {
    return { origin: true };
  }

  return {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Tiltott CORS origin."));
    }
  };
}

function applySecurityHeaders(_req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
}

function validateRegistrationPayload(payload = {}) {
  const username = String(payload.username || "").trim();
  const displayName = String(payload.displayName || "").trim();
  const password = String(payload.password || "");

  if (!username || !displayName || !password) {
    return { ok: false, message: "Hiányzó mezők." };
  }
  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
    return { ok: false, message: "A felhasználónév 3-32 karakter és csak betű/szám/_/./- lehet." };
  }
  if (displayName.length < 2 || displayName.length > 80) {
    return { ok: false, message: "A megjelenített név 2-80 karakter legyen." };
  }
  if (password.length < 8) {
    return { ok: false, message: "A jelszó legalább 8 karakter legyen." };
  }
  return { ok: true, username, displayName, password };
}

export async function createApp() {
  await ensureSeedUsers();

  const app = express();
  app.use(cors(createCorsOptions()));
  app.use(applySecurityHeaders);
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/auth/login", async (req, res) => {
    cleanOldLoginAttempts();

    const { username = "", password = "" } = req.body || {};
    const key = String(username).toLowerCase();
    const stats = loginAttemptStore.get(key);

    if (stats && stats.count >= MAX_LOGIN_ATTEMPTS) {
      return res.status(429).json({ message: "Túl sok sikertelen bejelentkezés. Próbáld később." });
    }

    const db = await readDb();
    const user = db.users.find((u) => u.username.toLowerCase() === key);
    const valid = user ? await verifyPassword(user, String(password)) : false;

    if (!valid || !user) {
      if (!stats) {
        loginAttemptStore.set(key, { count: 1, firstAttempt: Date.now() });
      } else {
        stats.count += 1;
      }
      return res.status(401).json({ message: "Hibás felhasználónév vagy jelszó." });
    }

    loginAttemptStore.delete(key);
    try {
      const token = signToken(user);
      return res.json({ token, user: sanitizeUser(user) });
    } catch {
      return res.status(500).json({ message: "Szerver konfigurációs hiba: hiányzó JWT_SECRET." });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    const validation = validateRegistrationPayload(req.body || {});
    if (!validation.ok) {
      return res.status(400).json({ message: validation.message });
    }

    const db = await readDb();
    if (db.users.some((u) => u.username.toLowerCase() === validation.username.toLowerCase())) {
      return res.status(409).json({ message: "Ez a felhasználónév már létezik." });
    }

    const passwordHash = await import("bcryptjs").then((m) => m.default.hash(validation.password, 10));
    const newUser = {
      id: nextId("u"),
      username: validation.username,
      displayName: validation.displayName,
      role: "user",
      passwordHash
    };
    db.users = [newUser, ...db.users];
    await writeDb(db);
    return res.status(201).json(sanitizeUser(newUser));
  });

  app.get("/api/auth/me", authRequired, async (req, res) => {
    const db = await readDb();
    const user = db.users.find((u) => u.id === req.auth.sub);
    if (!user) {
      return res.status(404).json({ message: "Felhasználó nem található." });
    }
    return res.json({ user: sanitizeUser(user) });
  });

  app.get("/api/users/manage", authRequired, async (req, res) => {
    if (!hasRole(req.auth.role, ["admin"])) {
      return res.status(403).json({ message: "Felhasználó lista csak admin számára érhető el." });
    }
    const db = await readDb();
    return res.json(withoutPasswordHashes(db.users || []));
  });

  app.get("/api/:entity", async (req, res) => {
    const { entity } = req.params;
    if (!ALL_ENTITIES.includes(entity)) {
      return res.status(404).json({ message: "Ismeretlen entitás." });
    }

    const db = await readDb();
    const rows = db[entity] || [];
    if (entity === "users") {
      return res.status(403).json({ message: "Felhasználó listát a /api/users/manage végponton kérj." });
    }
    return res.json(rows);
  });

  app.post("/api/:entity", authRequired, async (req, res) => {
    const { entity } = req.params;
    if (!ALL_ENTITIES.includes(entity)) {
      return res.status(404).json({ message: "Ismeretlen entitás." });
    }
    if (!canWriteEntity(req.auth.role, entity, "create")) {
      return res.status(403).json({ message: "Nincs jogosultság létrehozáshoz." });
    }

    const db = await readDb();
    const payload = req.body || {};
    const idPrefix = entity === "users" ? "u" : entity.slice(0, 2);

    const newRow = { id: payload.id || nextId(idPrefix), ...payload };
    if (entity === "users") {
      return res.status(400).json({ message: "Felhasználó létrehozásához használd a /api/users/manage végpontot." });
    }

    db[entity] = [newRow, ...(db[entity] || [])];
    await writeDb(db);
    return res.status(201).json(newRow);
  });

  app.put("/api/:entity/:id", authRequired, async (req, res) => {
    const { entity, id } = req.params;
    if (!ALL_ENTITIES.includes(entity)) {
      return res.status(404).json({ message: "Ismeretlen entitás." });
    }
    if (!canWriteEntity(req.auth.role, entity, "update")) {
      return res.status(403).json({ message: "Nincs jogosultság módosításhoz." });
    }

    const db = await readDb();
    const rows = db[entity] || [];
    const index = rows.findIndex((row) => row.id === id);
    if (index < 0) {
      return res.status(404).json({ message: "Rekord nem található." });
    }

    if (entity === "users") {
      return res.status(400).json({ message: "Felhasználó módosításához használd a /api/users/manage/:id végpontot." });
    }

    rows[index] = { ...rows[index], ...(req.body || {}) };
    db[entity] = rows;
    await writeDb(db);
    return res.json(rows[index]);
  });

  app.delete("/api/:entity/:id", authRequired, async (req, res) => {
    const { entity, id } = req.params;
    if (!ALL_ENTITIES.includes(entity)) {
      return res.status(404).json({ message: "Ismeretlen entitás." });
    }
    if (!canWriteEntity(req.auth.role, entity, "delete")) {
      return res.status(403).json({ message: "Nincs jogosultság törléshez." });
    }

    const db = await readDb();
    const rows = db[entity] || [];
    const nextRows = rows.filter((row) => row.id !== id);
    if (rows.length === nextRows.length) {
      return res.status(404).json({ message: "Rekord nem található." });
    }

    db[entity] = nextRows;
    await writeDb(db);
    return res.json({ ok: true });
  });

  app.post("/api/users/manage", authRequired, async (req, res) => {
    if (!hasRole(req.auth.role, ["admin"])) {
      return res.status(403).json({ message: "Csak admin vehet fel felhasználót." });
    }

    const { username, password, displayName, role } = req.body || {};
    if (!username || !password || !displayName || !role) {
      return res.status(400).json({ message: "Hiányzó mezők." });
    }
    if (!["guest", "user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Érvénytelen szerepkör." });
    }

    const db = await readDb();
    if (db.users.some((u) => u.username.toLowerCase() === String(username).toLowerCase())) {
      return res.status(409).json({ message: "Ez a felhasználónév már létezik." });
    }

    const passwordHash = await import("bcryptjs").then((m) => m.default.hash(String(password), 10));
    const newUser = {
      id: nextId("u"),
      username: String(username),
      displayName: String(displayName),
      role,
      passwordHash
    };

    db.users = [newUser, ...db.users];
    await writeDb(db);
    return res.status(201).json(sanitizeUser(newUser));
  });

  app.put("/api/users/manage/:id", authRequired, async (req, res) => {
    if (!hasRole(req.auth.role, ["admin"])) {
      return res.status(403).json({ message: "Csak admin módosíthat felhasználót." });
    }

    const { id } = req.params;
    const db = await readDb();
    const idx = db.users.findIndex((user) => user.id === id);
    if (idx < 0) {
      return res.status(404).json({ message: "Felhasználó nem található." });
    }

    const current = db.users[idx];
    const next = { ...current };
    if (typeof req.body?.username === "string") next.username = req.body.username;
    if (typeof req.body?.displayName === "string") next.displayName = req.body.displayName;
    if (typeof req.body?.role === "string" && ["guest", "user", "admin"].includes(req.body.role)) {
      next.role = req.body.role;
    }
    if (typeof req.body?.password === "string" && req.body.password.trim()) {
      next.passwordHash = await import("bcryptjs").then((m) => m.default.hash(req.body.password, 10));
    }

    db.users[idx] = next;
    await writeDb(db);
    return res.json(sanitizeUser(next));
  });

  app.delete("/api/users/manage/:id", authRequired, async (req, res) => {
    if (!hasRole(req.auth.role, ["admin"])) {
      return res.status(403).json({ message: "Csak admin törölhet felhasználót." });
    }

    const { id } = req.params;
    const db = await readDb();
    if (db.users.some((u) => u.id === id && u.username === "admin")) {
      return res.status(400).json({ message: "Az alap admin felhasználó nem törölhető." });
    }
    const nextUsers = db.users.filter((user) => user.id !== id);
    if (nextUsers.length === db.users.length) {
      return res.status(404).json({ message: "Felhasználó nem található." });
    }

    db.users = nextUsers;
    await writeDb(db);
    return res.json({ ok: true });
  });

  return app;
}
