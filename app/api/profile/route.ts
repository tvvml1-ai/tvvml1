import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/authRequest";
import { getProfileByUserId, updateProfile } from "@/lib/db";
import type { FieldErrors } from "@/lib/errors";
import { assertEmail, assertPhoneOptional, throwIfFieldErrors } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const profile = await getProfileByUserId(user.id);
    return NextResponse.json({ profile });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const errors: FieldErrors = {};

    if (body.contactEmail != null && body.contactEmail !== "") {
      assertEmail(body.contactEmail, "contactEmail", errors);
    }

    assertPhoneOptional(body.contactPhone, "contactPhone", errors);

    if (body.preferences != null && typeof body.preferences !== "object") {
      errors.preferences ??= [];
      errors.preferences.push("Invalid preferences");
    }

    throwIfFieldErrors(errors);

    const patch: Parameters<typeof updateProfile>[1] = {
      firstName:
        body.firstName == null || body.firstName === "" ? null : String(body.firstName),
      lastName:
        body.lastName == null || body.lastName === "" ? null : String(body.lastName),
      contactEmail:
        body.contactEmail == null || body.contactEmail === "" ? null : String(body.contactEmail),
      contactPhone:
        body.contactPhone == null || body.contactPhone === "" ? null : String(body.contactPhone),
      passportNumber:
        body.passportNumber == null || body.passportNumber === ""
          ? null
          : String(body.passportNumber),
      passportCountry:
        body.passportCountry == null || body.passportCountry === ""
          ? null
          : String(body.passportCountry),
      passportExpiry:
        body.passportExpiry == null || body.passportExpiry === ""
          ? null
          : String(body.passportExpiry),
    };

    if (body.preferences !== undefined) {
      patch.preferences = body.preferences as Record<string, unknown>;
    }

    const profile = await updateProfile(user.id, patch);

    return NextResponse.json({ profile });
  } catch (error) {
    return jsonError(error);
  }
}
