
import { Admin } from "../models/admin.model";

export interface CreateAdminInput {
  email: string;
  passwordHash: string;
}

export async function findAdminByEmail(email: string) {
  return Admin.findOne({
    email: email.trim().toLowerCase(),
  }).select("+passwordHash");
}

export async function findExistingAdmin() {
  return Admin.findOne({}).select("_id email");
}

export async function createAdmin(input: CreateAdminInput) {
  return Admin.create({
    accountKey: "primary",
    email: input.email.trim().toLowerCase(),
    passwordHash: input.passwordHash,
    isActive: true,
  });
}

export async function updateLastLogin(adminId: string) {
  return Admin.findByIdAndUpdate(
    adminId,
    { $set: { lastLoginAt: new Date() } },
    { new: true },
  );
}
