
import { Router } from "express";

import {
  createStatisticsController,
  deleteStatisticsController,
  getPublicStatisticsController,
  getStatisticsByIdController,
  getStatisticsController,
  updateStatisticsController,
} from "../controllers/statistics.controller";

import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public route: published statistics only.
router.get("/public", getPublicStatisticsController);

// Admin routes.
router.get("/", requireAdmin, getStatisticsController);

router.get(
  "/:id",
  requireAdmin,
  getStatisticsByIdController,
);

router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createStatisticsController,
);

router.put(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  updateStatisticsController,
);

router.delete(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  deleteStatisticsController,
);

export default router;
