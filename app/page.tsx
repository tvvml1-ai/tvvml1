import { CalendarWidget } from '../components/CalendarWidget';

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-6 font-sans dark:bg-black">
      <main className="flex w-full max-w-3xl flex-col items-center gap-8">
        <header className="w-full text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Room availability calendar
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            This widget loads availability through a same-origin proxy at{' '}
            <code className="rounded bg-zinc-100 px-1 py-0.5 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              /api/calendar
            </code>
            . Configure the upstream Java service via{' '}
            <code className="rounded bg-zinc-100 px-1 py-0.5 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              CALENDAR_SERVICE_URL
            </code>
            .
          </p>
        </header>

        <CalendarWidget hotelId={1} roomId={101} />
      </main>
    </div>
  );
}
