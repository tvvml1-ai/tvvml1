import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import type { FieldErrors } from "@/lib/errors";
import { assertNonEmptyString, assertPassword, throwIfFieldErrors } from "@/lib/validation";
import { confirmPasswordReset } from "@/lib/authService";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const errors: FieldErrors = {};
    assertNonEmptyString(body.token, "token", errors);
    assertPassword(body.newPassword, "newPassword", errors);
    throwIfFieldErrors(errors);

    await confirmPasswordReset({
      token: String(body.token),
      newPassword: String(body.newPassword),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
