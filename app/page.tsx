import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-center gap-8 bg-white px-8 py-24 text-center shadow-sm dark:bg-black">
        <h1 className="text-3xl font-semibold tracking-tight">Auth + Profiles</h1>
        <p className="max-w-xl text-sm text-zinc-600 dark:text-zinc-300">
          Demo flows for registration, login, JWT (httpOnly cookies), refresh tokens, and
          profile CRUD.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
            href="/auth/register"
          >
            Register
          </Link>
          <Link
            className="rounded-md border px-4 py-2 text-sm font-medium"
            href="/auth/login"
          >
            Log in
          </Link>
          <Link
            className="rounded-md border px-4 py-2 text-sm font-medium"
            href="/profile"
          >
            Profile
          </Link>
        </div>

        <div className="max-w-xl rounded-md bg-zinc-50 p-4 text-left text-sm text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
          <p className="font-medium">Quick API:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>POST /api/auth/register</li>
            <li>POST /api/auth/login</li>
            <li>POST /api/auth/logout</li>
            <li>POST /api/auth/refresh</li>
            <li>GET /api/auth/me</li>
            <li>GET/PUT /api/profile</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
