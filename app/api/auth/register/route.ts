import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import { setAuthCookies } from "@/lib/cookies";
import { register } from "@/lib/authService";
import type { FieldErrors } from "@/lib/errors";
import {
  assertEmail,
  assertPassword,
  assertPhoneOptional,
  throwIfFieldErrors,
} from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const errors: FieldErrors = {};
    assertEmail(body.email, "email", errors);
    assertPhoneOptional(body.phone, "phone", errors);
    assertPassword(body.password, "password", errors);

    if (typeof body.confirmPassword === "string" && body.password !== body.confirmPassword) {
      errors.confirmPassword ??= [];
      errors.confirmPassword.push("Passwords do not match");
    }

    throwIfFieldErrors(errors);

    const { user, profile, accessToken, refreshToken } = await register({
      email: String(body.email),
      phone: body.phone ? String(body.phone) : null,
      password: String(body.password),
    });

    const res = NextResponse.json({ user, profile }, { status: 201 });
    setAuthCookies(res, { accessToken, refreshToken });
    return res;
  } catch (error) {
    return jsonError(error);
  }
}
