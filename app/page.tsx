import Link from "next/link";

const HOTELS = [
  { id: "hotel-1", name: "Central Hotel" },
  { id: "hotel-2", name: "Riverside Inn" },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Hotel booking demo</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          This project demonstrates an SBP payment flow with a secure webhook and booking
          confirmation.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Hotels</h2>
        <ul className="space-y-2">
          {HOTELS.map((hotel) => (
            <li key={hotel.id}>
              <Link
                className="block rounded border border-zinc-200 bg-white px-4 py-3 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-black dark:hover:bg-zinc-900"
                href={`/hotels/${hotel.id}`}
              >
                <div className="font-medium">{hotel.name}</div>
                <div className="text-sm text-zinc-600 dark:text-zinc-400">Open details</div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <footer className="text-xs text-zinc-500">SBP sandbox is available at /sbp/pay/[paymentId]</footer>
    </main>
  );
}
