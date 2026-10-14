
import { Admin } from "../models/admin.model";
import {
  findAdminByEmail,
  updateLastLogin,
} from "../repositories/admin.repository";
import {
  createSession,
  deleteSessionByTokenHash,
  findValidSessionByTokenHash,
} from "../repositories/session.repository";
import {
  generateSessionToken,
  hashSessionToken,
} from "../utils/session-token";
import { verifyPassword } from "../utils/password";

const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

const SESSION_TOKEN_PATTERN = /^[a-f0-9]{64}$/i;

interface LoginInput {
  email: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}

export interface AuthenticatedAdmin {
  id: string;
  email: string;
}

export interface LoginResult {
  token: string;
  expiresAt: Date;
  admin: AuthenticatedAdmin;
}

function toAuthenticatedAdmin(admin: {
  _id: unknown;
  email: string;
}): AuthenticatedAdmin {
  return {
    id: String(admin._id),
    email: admin.email,
  };
}

function isValidSessionToken(token: string): boolean {
  return SESSION_TOKEN_PATTERN.test(token);
}

/**
 * Validates credentials and creates a server-side session.
 * The raw token must only be sent through the session cookie.
 */
export async function loginAdmin(
  input: LoginInput,
): Promise<LoginResult | null> {
  const email = input.email.trim().toLowerCase();

  const admin = await findAdminByEmail(email);

  if (!admin) {
    return null;
  }

  const passwordIsValid = await verifyPassword(
    input.password,
    admin.passwordHash,
  );

  if (!passwordIsValid || !admin.isActive) {
    return null;
  }

  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_MS,
  );

  await createSession({
    adminId: admin._id,
    tokenHash,
    expiresAt,
    userAgent: input.userAgent,
    ipAddress: input.ipAddress,
  });

  await updateLastLogin(admin._id.toString());

  return {
    token,
    expiresAt,
    admin: toAuthenticatedAdmin(admin),
  };
}

/**
 * Resolves a raw cookie token to an active admin session.
 * Expired sessions and inactive admins are rejected.
 */
export async function getAuthenticatedAdmin(
  token: string,
): Promise<AuthenticatedAdmin | null> {
  if (!isValidSessionToken(token)) {
    return null;
  }

  const tokenHash = hashSessionToken(token);

  const session = await findValidSessionByTokenHash(tokenHash);

  if (!session) {
    return null;
  }

  const admin = await Admin.findById(session.admin)
    .select("_id email isActive");

  if (!admin || !admin.isActive) {
    return null;
  }

  return toAuthenticatedAdmin(admin);
}

/**
 * Revokes the session associated with the supplied raw token.
 */
export async function logoutAdmin(
  token: string,
): Promise<void> {
  if (!isValidSessionToken(token)) {
    return;
  }

  await deleteSessionByTokenHash(hashSessionToken(token));
}
