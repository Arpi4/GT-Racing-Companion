import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { readDb, writeDb } from "./db.js";

const DEFAULT_SECRET = "replace-this-in-production";
const TOKEN_EXPIRY = "8h";

export function getJwtSecret() {
  if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
    throw new Error("Production környezetben kötelező a JWT_SECRET beállítása.");
  }
  return process.env.JWT_SECRET || DEFAULT_SECRET;
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, role: user.role, displayName: user.displayName },
    getJwtSecret(),
    { expiresIn: TOKEN_EXPIRY }
  );
}

export async function ensureSeedUsers() {
  const db = await readDb();
  let changed = false;
  for (const user of db.users || []) {
    if (!user.passwordHash) {
      user.passwordHash = await bcrypt.hash(`${user.username}123`, 10);
      changed = true;
    }
  }
  if (changed) {
    await writeDb(db);
  }
}

export async function verifyPassword(user, plainPassword) {
  return bcrypt.compare(plainPassword, user.passwordHash);
}

export function authRequired(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ message: "Hiányzó token." });
  }

  try {
    req.auth = jwt.verify(token, getJwtSecret());
    return next();
  } catch {
    return res.status(401).json({ message: "Érvénytelen token." });
  }
}

export function hasRole(userRole, allowedRoles) {
  return allowedRoles.includes(userRole);
}
