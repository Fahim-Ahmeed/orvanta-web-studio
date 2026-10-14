
import { Types } from "mongoose";

import { Session } from "../models/session.model";

interface CreateSessionInput {
  adminId: Types.ObjectId | string;
  tokenHash: string;
  expiresAt: Date;
  userAgent?: string;
  ipAddress?: string;
}

export async function createSession(input: CreateSessionInput) {
  return Session.create({
    admin: input.adminId,
    tokenHash: input.tokenHash,
    expiresAt: input.expiresAt,
    userAgent: input.userAgent?.slice(0, 500) ?? null,
    ipAddress: input.ipAddress?.slice(0, 100) ?? null,
  });
}

export async function findValidSessionByTokenHash(tokenHash: string) {
  return Session.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  }).select("+tokenHash");
}

export async function deleteSessionByTokenHash(tokenHash: string) {
  return Session.deleteOne({ tokenHash });
}

export async function deleteSessionsByAdminId(adminId: string) {
  return Session.deleteMany({ admin: adminId });
}

export async function updateSessionActivity(sessionId: string) {
  return Session.updateOne(
    { _id: sessionId, expiresAt: { $gt: new Date() } },
    { $set: { lastActivityAt: new Date() } },
  );
}
