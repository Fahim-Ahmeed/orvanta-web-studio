
import { connectDatabase } from "../config/database";
import { env } from "../config/env";
import {
  createAdmin,
  findExistingAdmin,
} from "../features/authentication/repositories/admin.repository";
import { hashPassword } from "../features/authentication/utils/password";
import { Admin } from "../features/authentication/models/admin.model";

async function bootstrapAdmin(): Promise<void> {
  try {
    await connectDatabase();

    // Ensure unique indexes exist before creating the first admin.
    await Admin.createIndexes();

    const existingAdmin = await findExistingAdmin();

    if (existingAdmin) {
      console.log(
        "An admin account already exists. No new admin was created.",
      );
      return;
    }

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("ADMIN_EMAIL must be a valid email address.");
    }

    if (
      !password ||
      password.length < 16 ||
      password.length > 128
    ) {
      throw new Error(
        "ADMIN_PASSWORD must be between 16 and 128 characters.",
      );
    }

    const passwordHash = await hashPassword(password);

    await createAdmin({
      email,
      passwordHash,
    });

    console.log("Initial admin account created successfully.");
  } finally {
    await import("mongoose").then(({ default: mongoose }) =>
      mongoose.disconnect(),
    );
  }
}

void bootstrapAdmin().catch((error: unknown) => {
  if (
    error instanceof Error &&
    "code" in error &&
    error.code === 11000
  ) {
    console.error(
      "An admin account already exists, or a unique index conflict occurred.",
    );
  } else {
    console.error(
      "Admin bootstrap failed:",
      error instanceof Error ? error.message : "Unknown error",
    );
  }

  process.exitCode = 1;
});
