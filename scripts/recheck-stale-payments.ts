import { createFileStore, defaultDbFilePath } from "../lib/storage/fileStore";
import { recheckStalePayments } from "../lib/payments/paymentService";

async function main() {
  const store = createFileStore(defaultDbFilePath());
  const { expiredPaymentIds } = await recheckStalePayments({
    store,
    maxPendingAgeMs: 15 * 60 * 1000,
  });

  process.stdout.write(`Expired payments: ${expiredPaymentIds.length}\n`);
  for (const id of expiredPaymentIds) {
    process.stdout.write(`- ${id}\n`);
  }
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
