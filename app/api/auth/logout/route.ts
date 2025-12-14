import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import { clearAuthCookies, REFRESH_COOKIE_NAME } from "@/lib/cookies";
import { logout } from "@/lib/authService";

export async function POST(req: NextRequest) {
  try {
    const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value ?? null;
    await logout(refreshToken);

    const res = NextResponse.json({ ok: true });
    clearAuthCookies(res);
    return res;
  } catch (error) {
    return jsonError(error);
  }
}
