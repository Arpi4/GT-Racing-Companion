import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { createApp } from "./app.js";

let app;
let adminToken;
let userToken;
let tempDbFile;

async function loginAndGetToken(username, password) {
  const res = await request(app).post("/api/auth/login").send({ username, password });
  expect(res.statusCode).toBe(200);
  return res.body.token;
}

beforeEach(async () => {
  tempDbFile = path.join(os.tmpdir(), `gt-racing-db-${Date.now()}-${Math.random()}.json`);
  process.env.DB_FILE = tempDbFile;
  app = await createApp();
  adminToken = await loginAndGetToken("admin", "admin123");
  userToken = await loginAndGetToken("user", "user123");
});

afterEach(async () => {
  if (tempDbFile) {
    await fs.rm(tempDbFile, { force: true });
  }
});

describe("auth and role permissions", () => {
  test("public user registration works", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      username: "freshuser",
      displayName: "Fresh User",
      password: "freshpass123"
    });
    expect(registerRes.statusCode).toBe(201);
    expect(registerRes.body.username).toBe("freshuser");

    const loginRes = await request(app).post("/api/auth/login").send({
      username: "freshuser",
      password: "freshpass123"
    });
    expect(loginRes.statusCode).toBe(200);
  });

  test("registration validates required fields", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      username: "ab",
      displayName: "",
      password: "123"
    });
    expect(registerRes.statusCode).toBe(400);
  });

  test("guest cannot create new record", async () => {
    const res = await request(app).post("/api/drivers").send({ fullName: "Guest Driver" });
    expect(res.statusCode).toBe(401);
  });

  test("registered user can create but cannot delete", async () => {
    const createRes = await request(app)
      .post("/api/tracks")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Silverstone", location: "UK", lengthKm: 5.891 });
    expect(createRes.statusCode).toBe(201);

    const deleteRes = await request(app)
      .delete(`/api/tracks/${createRes.body.id}`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(deleteRes.statusCode).toBe(403);
  });

  test("admin can manage users", async () => {
    const createRes = await request(app)
      .post("/api/users/manage")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        username: "newuser",
        password: "newuser123",
        displayName: "Teszt Felhasználó",
        role: "user"
      });
    expect(createRes.statusCode).toBe(201);

    const usersRes = await request(app).get("/api/users/manage").set("Authorization", `Bearer ${adminToken}`);
    expect(usersRes.statusCode).toBe(200);
    expect(usersRes.body.some((u) => u.username === "newuser")).toBe(true);
  });

  test("user cannot list users", async () => {
    const usersRes = await request(app).get("/api/users/manage").set("Authorization", `Bearer ${userToken}`);
    expect(usersRes.statusCode).toBe(403);
  });

  test("public users endpoint is blocked", async () => {
    const usersRes = await request(app).get("/api/users");
    expect(usersRes.statusCode).toBe(403);
  });

  test("security headers are present", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("DENY");
    expect(res.headers["referrer-policy"]).toBe("no-referrer");
  });
});
