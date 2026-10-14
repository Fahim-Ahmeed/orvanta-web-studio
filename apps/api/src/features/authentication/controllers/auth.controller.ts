
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { env } from "../../../config/env";
import {
  getAuthenticatedAdmin,
  loginAdmin,
  logoutAdmin,
} from "../services/auth.service";

const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
  path: "/",
};

function getSessionToken(req: Request): string | undefined {
  const token = req.cookies?.[env.COOKIE_NAME];

  return typeof token === "string" ? token : undefined;
}

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      email.length > 254 ||
      password.length > 128
    ) {
      res.status(400).json({
        success: false,
        message: "Valid email and password are required.",
      });
      return;
    }

    const result = await loginAdmin({
      email,
      password,
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    });

    if (!result) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    res.cookie(env.COOKIE_NAME, result.token, {
      ...SESSION_COOKIE_OPTIONS,
      expires: result.expiresAt,
    });

    res.status(200).json({
      success: true,
      admin: result.admin,
    });
  } catch (error) {
    next(error);
  }
}

export async function logoutController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = getSessionToken(req);

    if (token) {
      await logoutAdmin(token);
    }

    res.clearCookie(
      env.COOKIE_NAME,
      SESSION_COOKIE_OPTIONS,
    );

    res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    next(error);
  }
}


export async function meController(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.authenticatedAdmin) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
    return;
  }

  res.status(200).json({
    success: true,
    admin: req.authenticatedAdmin,
  });
}

