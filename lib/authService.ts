import { AppError } from "@/lib/errors";
import {
  createPasswordResetToken,
  createRefreshToken,
  createUser,
  findUserByEmailOrPhone,
  getPasswordResetTokenByHash,
  getRefreshTokenByHash,
  getUserByEmail,
  getUserById,
  markPasswordResetTokenUsed,
  revokeAllRefreshTokensForUser,
  revokeRefreshToken,
  updateUserPassword,
  type User,
} from "@/lib/db";
import { generateOpaqueToken, sha256Base64Url } from "@/lib/crypto";
import { hashPassword, verifyPassword } from "@/lib/password";
import { signAccessToken, verifyAccessToken } from "@/lib/jwt";

const REFRESH_TOKEN_TTL_DAYS = 30;
const PASSWORD_RESET_TTL_MINUTES = 30;

export function sanitizeUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function expiresInDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function expiresInMinutes(minutes: number) {
  const date = new Date();
  date.setMinutes(date.getMinutes() + minutes);
  return date.toISOString();
}

export async function register(params: {
  email: string;
  phone: string | null;
  password: string;
}) {
  const passwordHash = await hashPassword(params.password);

  try {
    const { user, profile } = await createUser({
      email: params.email,
      phone: params.phone,
      passwordHash,
      role: "guest",
    });

    const accessToken = await signAccessToken({
      sub: user.id,
      role: user.role,
      email: user.email,
    });

    const refreshToken = generateOpaqueToken();
    const refreshTokenHash = sha256Base64Url(refreshToken);

    const refreshTokenRecord = await createRefreshToken({
      userId: user.id,
      tokenHash: refreshTokenHash,
      expiresAt: expiresInDays(REFRESH_TOKEN_TTL_DAYS),
    });

    return {
      user: sanitizeUser(user),
      profile,
      accessToken,
      refreshToken,
      refreshTokenId: refreshTokenRecord.id,
    };
  } catch (error) {
    if (error instanceof Error && "field" in error) {
      const field = (error as { field: string }).field;
      throw new AppError(409, "CONFLICT", error.message, {
        fieldErrors: { [field]: [error.message] },
      });
    }
    throw error;
  }
}

export async function login(params: { identifier: string; password: string }) {
  const user = await findUserByEmailOrPhone(params.identifier);
  if (!user) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials");
  }

  const ok = await verifyPassword(params.password, user.passwordHash);
  if (!ok) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials");
  }

  const accessToken = await signAccessToken({
    sub: user.id,
    role: user.role,
    email: user.email,
  });

  const refreshToken = generateOpaqueToken();
  const refreshTokenHash = sha256Base64Url(refreshToken);

  const refreshTokenRecord = await createRefreshToken({
    userId: user.id,
    tokenHash: refreshTokenHash,
    expiresAt: expiresInDays(REFRESH_TOKEN_TTL_DAYS),
  });

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
    refreshTokenId: refreshTokenRecord.id,
  };
}

export async function refreshSession(refreshToken: string) {
  const refreshTokenHash = sha256Base64Url(refreshToken);
  const record = await getRefreshTokenByHash(refreshTokenHash);

  if (!record) {
    throw new AppError(401, "INVALID_REFRESH_TOKEN", "Invalid refresh token");
  }

  if (record.revokedAt) {
    throw new AppError(401, "REVOKED_REFRESH_TOKEN", "Refresh token revoked");
  }

  if (new Date(record.expiresAt).getTime() < Date.now()) {
    await revokeRefreshToken(record.id);
    throw new AppError(401, "EXPIRED_REFRESH_TOKEN", "Refresh token expired");
  }

  const user = await getUserById(record.userId);
  if (!user) {
    throw new AppError(401, "INVALID_REFRESH_TOKEN", "Invalid refresh token");
  }

  const accessToken = await signAccessToken({
    sub: user.id,
    role: user.role,
    email: user.email,
  });

  const newRefreshToken = generateOpaqueToken();
  const newRefreshTokenHash = sha256Base64Url(newRefreshToken);

  const newRecord = await createRefreshToken({
    userId: user.id,
    tokenHash: newRefreshTokenHash,
    expiresAt: expiresInDays(REFRESH_TOKEN_TTL_DAYS),
  });

  await revokeRefreshToken(record.id, newRecord.id);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken: newRefreshToken,
    refreshTokenId: newRecord.id,
  };
}

export async function logout(refreshToken: string | null) {
  if (!refreshToken) return;
  const refreshTokenHash = sha256Base64Url(refreshToken);
  const record = await getRefreshTokenByHash(refreshTokenHash);
  if (!record) return;
  await revokeRefreshToken(record.id);
}

export async function getCurrentUserFromAccessToken(accessToken: string) {
  try {
    const { userId } = await verifyAccessToken(accessToken);
    const user = await getUserById(userId);
    if (!user) {
      throw new AppError(401, "UNAUTHORIZED", "Unauthorized");
    }

    return sanitizeUser(user);
  } catch {
    throw new AppError(401, "UNAUTHORIZED", "Unauthorized");
  }
}

export async function requestPasswordReset(email: string) {
  const user = await getUserByEmail(email);

  // Do not leak existence
  if (!user) {
    return { ok: true as const, token: null as string | null };
  }

  const rawToken = generateOpaqueToken();
  const tokenHash = sha256Base64Url(rawToken);

  await createPasswordResetToken({
    userId: user.id,
    tokenHash,
    expiresAt: expiresInMinutes(PASSWORD_RESET_TTL_MINUTES),
  });

  return { ok: true as const, token: rawToken };
}

export async function confirmPasswordReset(params: {
  token: string;
  newPassword: string;
}) {
  const tokenHash = sha256Base64Url(params.token);
  const record = await getPasswordResetTokenByHash(tokenHash);

  if (!record || record.usedAt) {
    throw new AppError(400, "INVALID_RESET_TOKEN", "Invalid reset token");
  }

  if (new Date(record.expiresAt).getTime() < Date.now()) {
    throw new AppError(400, "EXPIRED_RESET_TOKEN", "Reset token expired");
  }

  const passwordHash = await hashPassword(params.newPassword);
  await revokeAllRefreshTokensForUser(record.userId);

  await updateUserPassword(record.userId, passwordHash);

  await markPasswordResetTokenUsed(record.id);

  return { ok: true as const };
}
