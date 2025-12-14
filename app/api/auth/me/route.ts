import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/authRequest";
import { getProfileByUserId } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const profile = await getProfileByUserId(user.id);

    return NextResponse.json({ user, profile });
  } catch (error) {
    return jsonError(error);
  }
}
