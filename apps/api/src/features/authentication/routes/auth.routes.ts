
import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  loginController,
  logoutController,
  meController,
} from "../controllers/auth.controller";
import { requireAdmin } from "../middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../middlewares/csrf.middleware";

const router = Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

router.post(
  "/login",
  verifyRequestOrigin,
  loginRateLimiter,
  loginController,
);

router.post(
  "/logout",
  verifyRequestOrigin,
  requireAdmin,
  logoutController,
);

router.get(
  "/me",
  requireAdmin,
  meController,
);

export default router;
