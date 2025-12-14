import { createHash, randomBytes } from "node:crypto";

export function generateOpaqueToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function sha256Base64Url(input: string) {
  return createHash("sha256").update(input).digest("base64url");
}
