import { jwtVerify, SignJWT } from "jose";
import type { Role } from "@/lib/db";

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

function getJwtSecret() {
  return process.env.JWT_SECRET ?? "dev-secret-change-me";
}

function getKey() {
  return new TextEncoder().encode(getJwtSecret());
}

export type AccessTokenPayload = {
  sub: string;
  role: Role;
  email: string;
};

export async function signAccessToken(payload: AccessTokenPayload) {
  const now = Math.floor(Date.now() / 1000);

  return new SignJWT({ role: payload.role, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt(now)
    .setExpirationTime(now + ACCESS_TOKEN_TTL_SECONDS)
    .sign(getKey());
}

export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, getKey());

  if (typeof payload.sub !== "string") {
    throw new Error("Invalid token");
  }

  const role = payload.role;
  const email = payload.email;

  if (role !== "guest" && role !== "admin") {
    throw new Error("Invalid token role");
  }

  if (typeof email !== "string") {
    throw new Error("Invalid token email");
  }

  return {
    userId: payload.sub,
    role,
    email,
  };
}

export function getAccessTokenTtlSeconds() {
  return ACCESS_TOKEN_TTL_SECONDS;
}
