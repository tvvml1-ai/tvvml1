import { createHmac, timingSafeEqual } from "crypto";

export function computeSbpSignature(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function verifySbpSignature(params: {
  secret: string;
  payload: string;
  signatureHeader: string | null;
}): boolean {
  if (!params.signatureHeader) return false;

  const expected = computeSbpSignature(params.secret, params.payload);
  const provided = params.signatureHeader.trim();

  try {
    return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(provided, "hex"));
  } catch {
    return false;
  }
}
