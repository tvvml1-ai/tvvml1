import { NextRequest, NextResponse } from 'next/server';

const CALENDAR_SERVICE_URL =
  process.env.CALENDAR_SERVICE_URL ?? 'http://localhost:8081';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ hotelId: string }> },
) {
  try {
    const { hotelId } = await params;
    const upstreamUrl = new URL(`/calendar/${hotelId}`, CALENDAR_SERVICE_URL);
    upstreamUrl.search = request.nextUrl.searchParams.toString();

    const resp = await fetch(upstreamUrl, {
      headers: {
        accept: 'application/json',
      },
      cache: 'no-store',
    });

    const body = await resp.text();

    return new NextResponse(body, {
      status: resp.status,
      headers: {
        'content-type': resp.headers.get('content-type') ?? 'application/json',
      },
    });
  } catch (err) {
    console.error('Calendar proxy GET failed', err);
    return NextResponse.json(
      { error: 'Upstream calendar service unavailable' },
      { status: 502 },
    );
  }
}
