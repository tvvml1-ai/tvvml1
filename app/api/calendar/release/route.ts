import { NextRequest, NextResponse } from 'next/server';

const CALENDAR_SERVICE_URL =
  process.env.CALENDAR_SERVICE_URL ?? 'http://localhost:8081';

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();

    const resp = await fetch(new URL('/calendar/release', CALENDAR_SERVICE_URL), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const body = await resp.text();

    return new NextResponse(body, {
      status: resp.status,
      headers: {
        'content-type': resp.headers.get('content-type') ?? 'application/json',
      },
    });
  } catch (err) {
    console.error('Calendar proxy POST /release failed', err);
    return NextResponse.json(
      { error: 'Upstream calendar service unavailable' },
      { status: 502 },
    );
  }
}
