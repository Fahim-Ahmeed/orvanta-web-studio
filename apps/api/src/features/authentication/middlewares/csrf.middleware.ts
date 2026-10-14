
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { env } from "../../../config/env";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function verifyRequestOrigin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.get("origin");

  if (!origin || !env.ADMIN_ORIGINS.includes(origin)) {
    res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
    return;
  }

  next();
}
