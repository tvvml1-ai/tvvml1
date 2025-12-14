import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import { REFRESH_COOKIE_NAME, setAuthCookies } from "@/lib/cookies";
import { refreshSession } from "@/lib/authService";

export async function POST(req: NextRequest) {
  try {
    const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;
    if (!refreshToken) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Unauthorized" } },
        { status: 401 },
      );
    }

    const { user, accessToken, refreshToken: newRefreshToken } =
      await refreshSession(refreshToken);

    const res = NextResponse.json({ user });
    setAuthCookies(res, { accessToken, refreshToken: newRefreshToken });
    return res;
  } catch (error) {
    return jsonError(error);
  }
}
