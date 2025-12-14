import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, test } from "node:test";

import { NextRequest } from "next/server";

import { AppError } from "../lib/errors";
import { register, login } from "../lib/authService";
import { resetDbForTests } from "../lib/db";
import { requireAuth } from "../lib/authRequest";
import { PUT as updateProfile } from "../app/api/profile/route";

beforeEach(async () => {
  process.env.JWT_SECRET = "test-secret";
  process.env.DB_FILE = path.join(tmpdir(), `db-${randomUUID()}.json`);
  await resetDbForTests();
});

test("register -> login works", async () => {
  const registered = await register({
    email: "user@example.com",
    phone: "+15555555555",
    password: "password123",
  });

  assert.equal(registered.user.email, "user@example.com");
  assert.equal(registered.user.role, "guest");
  assert.ok(registered.accessToken);
  assert.ok(registered.refreshToken);

  const loggedIn = await login({
    identifier: "user@example.com",
    password: "password123",
  });

  assert.equal(loggedIn.user.email, "user@example.com");
  assert.ok(loggedIn.accessToken);
  assert.ok(loggedIn.refreshToken);
});

test("invalid credentials are rejected", async () => {
  await register({
    email: "user@example.com",
    phone: null,
    password: "password123",
  });

  await assert.rejects(
    () => login({ identifier: "user@example.com", password: "wrong" }),
    (err) => err instanceof AppError && err.status === 401,
  );
});

test("protected access requires an access_token cookie", async () => {
  const registered = await register({
    email: "user@example.com",
    phone: null,
    password: "password123",
  });

  const reqUnauthed = new NextRequest("http://localhost/api/auth/me");
  await assert.rejects(
    () => requireAuth(reqUnauthed),
    (err) => err instanceof AppError && err.status === 401,
  );

  const reqAuthed = new NextRequest("http://localhost/api/auth/me", {
    headers: {
      cookie: `access_token=${registered.accessToken}`,
    },
  });

  const currentUser = await requireAuth(reqAuthed);
  assert.equal(currentUser.email, "user@example.com");
});

test("profile updates are authorized and persisted", async () => {
  const registered = await register({
    email: "user@example.com",
    phone: null,
    password: "password123",
  });

  const reqForbidden = new NextRequest("http://localhost/api/profile", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ firstName: "Ada" }),
  });

  const forbiddenRes = await updateProfile(reqForbidden);
  assert.equal(forbiddenRes.status, 401);

  const req = new NextRequest("http://localhost/api/profile", {
    method: "PUT",
    headers: {
      cookie: `access_token=${registered.accessToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      firstName: "Ada",
      lastName: "Lovelace",
      contactEmail: "ada@example.com",
      preferences: { newsletter: true },
      passportNumber: "123456789",
    }),
  });

  const res = await updateProfile(req);
  assert.equal(res.status, 200);

  const data = (await res.json()) as {
    profile: { firstName: string | null; lastName: string | null };
  };

  assert.equal(data.profile.firstName, "Ada");
  assert.equal(data.profile.lastName, "Lovelace");
});
