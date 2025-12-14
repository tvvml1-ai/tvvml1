'use client';

import { useEffect, useMemo, useState } from 'react';

type RoomAvailability = {
  roomId: number;
  heldDates: string[];
  bookedDates: string[];
};

type MonthlyAvailabilityResponse = {
  hotelId: number;
  month: string;
  rooms: RoomAvailability[];
};

function pad2(n: number) {
  return n.toString().padStart(2, '0');
}

function toYearMonth(date: Date) {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}`;
}

function toIsoDateUTC(year: number, monthIndex: number, day: number) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function CalendarWidget({
  hotelId,
  roomId,
}: {
  hotelId: number;
  roomId: number;
}) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  });
  const [blockedDates, setBlockedDates] = useState<Set<string>>(new Set());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const resp = await fetch(
          `/api/calendar/${hotelId}?roomId=${roomId}&month=${toYearMonth(month)}`,
          { cache: 'no-store' },
        );

        const data = (await resp.json()) as MonthlyAvailabilityResponse | {
          error: string;
        };

        if (!resp.ok) {
          const message = 'error' in data ? data.error : 'Failed to load calendar';
          throw new Error(message);
        }

        const room = (data as MonthlyAvailabilityResponse).rooms.find(
          (r) => r.roomId === roomId,
        );

        const next = new Set<string>();
        for (const d of room?.heldDates ?? []) next.add(d);
        for (const d of room?.bookedDates ?? []) next.add(d);

        if (!cancelled) {
          setBlockedDates(next);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load calendar');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [hotelId, roomId, month, refreshToken]);

  const grid = useMemo(() => {
    const year = month.getUTCFullYear();
    const monthIndex = month.getUTCMonth();
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const firstDayOfWeek = new Date(
      Date.UTC(year, monthIndex, 1),
    ).getUTCDay();

    const cells: Array<{ label: string; isoDate: string | null }> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ label: '', isoDate: null });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ label: String(day), isoDate: toIsoDateUTC(year, monthIndex, day) });
    }

    return cells;
  }, [month]);

  const monthLabel = useMemo(() => {
    return month.toLocaleString(undefined, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }, [month]);

  return (
    <section className="w-full max-w-xl rounded-lg border border-zinc-200 bg-white p-6 text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-black dark:text-zinc-50">
      <header className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">Room</div>
          <div className="text-lg font-semibold">{roomId}</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded border border-zinc-200 px-2 py-1 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-950"
            onClick={() =>
              setMonth(
                (m) => new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() - 1, 1)),
              )
            }
          >
            Prev
          </button>
          <div className="min-w-40 text-center text-sm font-medium">{monthLabel}</div>
          <button
            type="button"
            className="rounded border border-zinc-200 px-2 py-1 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-950"
            onClick={() =>
              setMonth(
                (m) => new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1)),
              )
            }
          >
            Next
          </button>
          <button
            type="button"
            className="rounded border border-zinc-200 px-2 py-1 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-950"
            onClick={() => setRefreshToken((t) => t + 1)}
          >
            Reload
          </button>
        </div>
      </header>

      <div className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
        {loading ? 'Loading…' : error ? `Error: ${error}` : 'Select an available date.'}
      </div>

      <div className="mt-4 grid grid-cols-7 gap-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            {d}
          </div>
        ))}

        {grid.map((cell, idx) => {
          if (!cell.isoDate) {
            return <div key={`empty-${idx}`} />;
          }

          const blocked = blockedDates.has(cell.isoDate);
          const selected = selectedDate === cell.isoDate;

          return (
            <button
              key={cell.isoDate}
              type="button"
              disabled={blocked}
              onClick={() => setSelectedDate(cell.isoDate)}
              className={
                'rounded p-2 text-center text-sm ' +
                (blocked
                  ? 'cursor-not-allowed bg-zinc-100 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-600'
                  : selected
                    ? 'bg-blue-600 text-white'
                    : 'border border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-950')
              }
              aria-label={cell.isoDate}
            >
              {cell.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded bg-zinc-100 dark:bg-zinc-900" />
            <span className="text-zinc-500 dark:text-zinc-400">Blocked</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded bg-blue-600" />
            <span className="text-zinc-500 dark:text-zinc-400">Selected</span>
          </div>
        </div>

        <div className="text-zinc-500 dark:text-zinc-400">
          {selectedDate ? `Selected: ${selectedDate}` : 'No date selected'}
        </div>
      </div>
    </section>
  );
}
