import fs from "node:fs/promises";
import path from "node:path";
import { seedData } from "./seedData.js";

function getDbFile() {
  if (process.env.DB_FILE) {
    return process.env.DB_FILE;
  }

  // Vercel serverless runtime has readonly project files.
  // Use /tmp as a writable fallback to avoid EROFS failures.
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    return "/tmp/gt-racing-db.json";
  }

  return path.resolve(process.cwd(), "backend/data/db.json");
}

function cloneSeedData() {
  return JSON.parse(JSON.stringify(seedData));
}

async function ensureDbDir() {
  const dir = path.dirname(getDbFile());
  await fs.mkdir(dir, { recursive: true });
}

async function ensureDbFile() {
  await ensureDbDir();
  try {
    await fs.access(getDbFile());
  } catch {
    await fs.writeFile(getDbFile(), JSON.stringify(cloneSeedData(), null, 2), "utf-8");
  }
}

export async function readDb() {
  await ensureDbFile();
  const content = await fs.readFile(getDbFile(), "utf-8");
  try {
    return JSON.parse(content);
  } catch {
    const fallback = cloneSeedData();
    await writeDb(fallback);
    return fallback;
  }
}

export async function writeDb(db) {
  await ensureDbDir();
  await fs.writeFile(getDbFile(), JSON.stringify(db, null, 2), "utf-8");
}

export function nextId(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}
