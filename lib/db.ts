import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type Role = "guest" | "admin";

export type User = {
  id: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
};

export type UserProfile = {
  userId: string;
  firstName: string | null;
  lastName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  preferences: Record<string, unknown>;
  passportNumber: string | null;
  passportCountry: string | null;
  passportExpiry: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RefreshTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  createdAt: string;
  revokedAt: string | null;
  replacedByTokenId: string | null;
};

export type PasswordResetTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  createdAt: string;
  usedAt: string | null;
};

type DbData = {
  version: 1;
  users: User[];
  profiles: UserProfile[];
  refreshTokens: RefreshTokenRecord[];
  passwordResetTokens: PasswordResetTokenRecord[];
};

const DEFAULT_DB: DbData = {
  version: 1,
  users: [],
  profiles: [],
  refreshTokens: [],
  passwordResetTokens: [],
};

export class DbConflictError extends Error {
  readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}

export class DbNotFoundError extends Error {}

let cachedDb: DbData | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function dbFilePath() {
  return path.resolve(
    process.env.DB_FILE ?? path.join(process.cwd(), "data", "db.json"),
  );
}

async function ensureDbFile() {
  const filePath = dbFilePath();
  await mkdir(path.dirname(filePath), { recursive: true });

  try {
    await readFile(filePath, "utf8");
  } catch {
    await writeFile(filePath, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
  }
}

async function loadDb() {
  if (cachedDb) return cachedDb;

  await ensureDbFile();
  const filePath = dbFilePath();
  const raw = await readFile(filePath, "utf8");
  const data = JSON.parse(raw) as DbData;

  cachedDb = data;
  return data;
}

async function saveDb(db: DbData) {
  cachedDb = db;

  const filePath = dbFilePath();
  writeQueue = writeQueue.then(async () => {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(db, null, 2), "utf8");
  });

  await writeQueue;
}

function nowIso() {
  return new Date().toISOString();
}

export async function resetDbForTests() {
  cachedDb = null;
  await saveDb(structuredClone(DEFAULT_DB));
}

export async function getUserById(userId: string) {
  const db = await loadDb();
  return db.users.find((u) => u.id === userId) ?? null;
}

export async function getUserByEmail(email: string) {
  const db = await loadDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function getUserByPhone(phone: string) {
  const db = await loadDb();
  return (
    db.users.find((u) => (u.phone ?? "").replace(/\s+/g, "") === phone.replace(/\s+/g, "")) ??
    null
  );
}

export async function findUserByEmailOrPhone(identifier: string) {
  const byEmail = await getUserByEmail(identifier);
  if (byEmail) return byEmail;
  const byPhone = await getUserByPhone(identifier);
  if (byPhone) return byPhone;
  return null;
}

export async function createUser(input: {
  email: string;
  phone: string | null;
  passwordHash: string;
  role: Role;
}) {
  const db = await loadDb();

  const emailTaken = db.users.some(
    (u) => u.email.toLowerCase() === input.email.toLowerCase(),
  );
  if (emailTaken) {
    throw new DbConflictError("email", "Email already in use");
  }

  if (input.phone) {
    const phoneTaken = db.users.some(
      (u) => u.phone && u.phone.replace(/\s+/g, "") === input.phone!.replace(/\s+/g, ""),
    );
    if (phoneTaken) {
      throw new DbConflictError("phone", "Phone already in use");
    }
  }

  const user: User = {
    id: randomUUID(),
    email: input.email,
    phone: input.phone,
    passwordHash: input.passwordHash,
    role: input.role,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const profile: UserProfile = {
    userId: user.id,
    firstName: null,
    lastName: null,
    contactEmail: null,
    contactPhone: null,
    preferences: {},
    passportNumber: null,
    passportCountry: null,
    passportExpiry: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  db.users.push(user);
  db.profiles.push(profile);

  await saveDb(db);
  return { user, profile };
}

export async function updateUserPassword(userId: string, passwordHash: string) {
  const db = await loadDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new DbNotFoundError("User not found");

  user.passwordHash = passwordHash;
  user.updatedAt = nowIso();

  await saveDb(db);
  return user;
}

export async function getProfileByUserId(userId: string) {
  const db = await loadDb();
  return db.profiles.find((p) => p.userId === userId) ?? null;
}

export async function updateProfile(
  userId: string,
  patch: Partial<
    Pick<
      UserProfile,
      | "firstName"
      | "lastName"
      | "contactEmail"
      | "contactPhone"
      | "preferences"
      | "passportNumber"
      | "passportCountry"
      | "passportExpiry"
    >
  >,
) {
  const db = await loadDb();
  const profile = db.profiles.find((p) => p.userId === userId);
  if (!profile) throw new DbNotFoundError("Profile not found");

  Object.assign(profile, patch);
  profile.updatedAt = nowIso();

  await saveDb(db);
  return profile;
}

export async function createRefreshToken(input: {
  userId: string;
  tokenHash: string;
  expiresAt: string;
}) {
  const db = await loadDb();

  const record: RefreshTokenRecord = {
    id: randomUUID(),
    userId: input.userId,
    tokenHash: input.tokenHash,
    expiresAt: input.expiresAt,
    createdAt: nowIso(),
    revokedAt: null,
    replacedByTokenId: null,
  };

  db.refreshTokens.push(record);
  await saveDb(db);
  return record;
}

export async function getRefreshTokenByHash(tokenHash: string) {
  const db = await loadDb();
  return db.refreshTokens.find((t) => t.tokenHash === tokenHash) ?? null;
}

export async function revokeRefreshToken(tokenId: string, replacedByTokenId?: string) {
  const db = await loadDb();
  const token = db.refreshTokens.find((t) => t.id === tokenId);
  if (!token) return;

  token.revokedAt = nowIso();
  token.replacedByTokenId = replacedByTokenId ?? null;
  await saveDb(db);
}

export async function revokeAllRefreshTokensForUser(userId: string) {
  const db = await loadDb();

  const now = nowIso();
  for (const token of db.refreshTokens) {
    if (token.userId === userId && token.revokedAt == null) {
      token.revokedAt = now;
    }
  }

  await saveDb(db);
}

export async function createPasswordResetToken(input: {
  userId: string;
  tokenHash: string;
  expiresAt: string;
}) {
  const db = await loadDb();
  const record: PasswordResetTokenRecord = {
    id: randomUUID(),
    userId: input.userId,
    tokenHash: input.tokenHash,
    expiresAt: input.expiresAt,
    createdAt: nowIso(),
    usedAt: null,
  };

  db.passwordResetTokens.push(record);
  await saveDb(db);
  return record;
}

export async function getPasswordResetTokenByHash(tokenHash: string) {
  const db = await loadDb();
  return db.passwordResetTokens.find((t) => t.tokenHash === tokenHash) ?? null;
}

export async function markPasswordResetTokenUsed(tokenId: string) {
  const db = await loadDb();
  const token = db.passwordResetTokens.find((t) => t.id === tokenId);
  if (!token) return;

  token.usedAt = nowIso();
  await saveDb(db);
}
