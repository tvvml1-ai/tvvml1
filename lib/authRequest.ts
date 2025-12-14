import type { NextRequest } from "next/server";
import { AppError } from "@/lib/errors";
import { ACCESS_COOKIE_NAME } from "@/lib/cookies";
import { getCurrentUserFromAccessToken } from "@/lib/authService";

export async function requireAuth(req: NextRequest) {
  const token = req.cookies.get(ACCESS_COOKIE_NAME)?.value;
  if (!token) {
    throw new AppError(401, "UNAUTHORIZED", "Unauthorized");
  }

  return getCurrentUserFromAccessToken(token);
}
