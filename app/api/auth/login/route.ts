import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import { setAuthCookies } from "@/lib/cookies";
import { login } from "@/lib/authService";
import type { FieldErrors } from "@/lib/errors";
import { assertNonEmptyString, throwIfFieldErrors } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const errors: FieldErrors = {};
    assertNonEmptyString(body.identifier, "identifier", errors);
    assertNonEmptyString(body.password, "password", errors);
    throwIfFieldErrors(errors);

    const { user, accessToken, refreshToken } = await login({
      identifier: String(body.identifier),
      password: String(body.password),
    });

    const res = NextResponse.json({ user });
    setAuthCookies(res, { accessToken, refreshToken });
    return res;
  } catch (error) {
    return jsonError(error);
  }
}
