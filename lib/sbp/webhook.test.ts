import { describe, expect, it } from "vitest";

import { computeSbpSignature } from "./signature";
import { parseAndVerifySbpWebhook } from "./webhook";

describe("sbp webhook", () => {
  it("verifies signature and parses event", () => {
    const secret = "test-secret";
    const rawBody = JSON.stringify({
      eventId: "evt-1",
      type: "payment.succeeded",
      paymentId: "pay-1",
      occurredAt: new Date().toISOString(),
    });

    const signatureHeader = computeSbpSignature(secret, rawBody);

    const parsed = parseAndVerifySbpWebhook({ rawBody, signatureHeader, secret });
    expect(parsed.event.eventId).toBe("evt-1");
    expect(parsed.event.type).toBe("payment.succeeded");
    expect(parsed.event.paymentId).toBe("pay-1");
  });

  it("rejects invalid signature", () => {
    const secret = "test-secret";
    const rawBody = JSON.stringify({ eventId: "evt-1", type: "payment.failed" });

    expect(() =>
      parseAndVerifySbpWebhook({ rawBody, signatureHeader: "bad", secret })
    ).toThrow(/signature/i);
  });
});
