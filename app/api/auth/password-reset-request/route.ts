import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import type { FieldErrors } from "@/lib/errors";
import { assertEmail, throwIfFieldErrors } from "@/lib/validation";
import { requestPasswordReset } from "@/lib/authService";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const errors: FieldErrors = {};
    assertEmail(body.email, "email", errors);
    throwIfFieldErrors(errors);

    const result = await requestPasswordReset(String(body.email));

    return NextResponse.json({
      ok: true,
      token: process.env.NODE_ENV === "production" ? null : result.token,
    });
  } catch (error) {
    return jsonError(error);
  }
}
