import Link from "next/link";

import { SbpSandboxPay } from "./sbp-sandbox-pay";

export default async function SbpPayPage({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const { paymentId } = await params;

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-6 py-16">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">SBP sandbox payment page</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          This page simulates the acquiring checkout and triggers the signed webhook.
        </p>
      </header>

      <SbpSandboxPay paymentId={paymentId} />

      <footer className="text-sm">
        <Link className="underline" href="/">
          Back to hotels
        </Link>
      </footer>
    </main>
  );
}
