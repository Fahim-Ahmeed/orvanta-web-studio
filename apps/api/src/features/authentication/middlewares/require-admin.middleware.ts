
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { env } from "../../../config/env";
import { getAuthenticatedAdmin } from "../services/auth.service";

declare global {
  namespace Express {
    interface Request {
      authenticatedAdmin?: {
        id: string;
        email: string;
      };
    }
  }
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[env.COOKIE_NAME];

    if (typeof token !== "string" || token.length === 0) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const admin = await getAuthenticatedAdmin(token);

    if (!admin) {
      res.clearCookie(env.COOKIE_NAME, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        path: "/",
      });

      res.status(401).json({
        success: false,
        message: "Session is invalid or expired.",
      });
      return;
    }

    req.authenticatedAdmin = admin;
    next();
  } catch (error) {
    next(error);
  }
}
