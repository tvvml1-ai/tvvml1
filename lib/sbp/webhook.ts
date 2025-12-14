import { verifySbpSignature } from "./signature";

import type { SbpWebhookEvent, SbpWebhookEventType } from "../payments/paymentService";

export interface ParsedWebhook {
  event: SbpWebhookEvent;
}

export function parseAndVerifySbpWebhook(params: {
  rawBody: string;
  signatureHeader: string | null;
  secret: string;
}): ParsedWebhook {
  const ok = verifySbpSignature({
    secret: params.secret,
    payload: params.rawBody,
    signatureHeader: params.signatureHeader,
  });

  if (!ok) {
    throw new Error("Invalid SBP webhook signature");
  }

  const json = JSON.parse(params.rawBody) as {
    eventId: string;
    type: SbpWebhookEventType;
    paymentId?: string;
    sbpOrderId?: string;
    occurredAt?: string;
    [k: string]: unknown;
  };

  if (!json.eventId || !json.type) {
    throw new Error("Malformed SBP webhook payload");
  }

  const occurredAt = json.occurredAt ?? new Date().toISOString();

  const event: SbpWebhookEvent = {
    eventId: json.eventId,
    type: json.type,
    paymentId: json.paymentId,
    sbpOrderId: json.sbpOrderId,
    occurredAt,
    raw: json,
  };

  return { event };
}
