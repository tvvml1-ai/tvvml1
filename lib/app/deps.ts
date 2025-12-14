import { createDefaultSbpGateway } from "@/lib/sbp/gateway";
import { createFileStore, defaultDbFilePath } from "@/lib/storage/fileStore";

export function createAppStore() {
  return createFileStore(defaultDbFilePath());
}

export function createAppSbpGateway() {
  return createDefaultSbpGateway();
}

export function getSbpWebhookSecret() {
  return process.env.SBP_WEBHOOK_SECRET ?? "dev-secret";
}
