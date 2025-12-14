import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE_NAME } from "@/lib/cookies";

export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/profile")) {
    const access = req.cookies.get(ACCESS_COOKIE_NAME)?.value;
    if (!access) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/profile"],
};
