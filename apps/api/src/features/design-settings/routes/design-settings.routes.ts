
import { Router } from "express";

import { designSettingsController } from "../controllers/design-settings.controller";
import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public endpoint: published snapshot only.
router.get("/public", (req, res, next) =>
  designSettingsController.getPublishedSettings(req, res, next),
);

// Admin endpoints.
router.use(requireAdmin);

router.get("/", (req, res, next) =>
  designSettingsController.getAdminSettings(req, res, next),
);

router.put("/", verifyRequestOrigin, (req, res, next) =>
  designSettingsController.updateDraft(req, res, next),
);

router.post("/publish", verifyRequestOrigin, (req, res, next) =>
  designSettingsController.publish(req, res, next),
);

router.post("/unpublish", verifyRequestOrigin, (req, res, next) =>
  designSettingsController.unpublish(req, res, next),
);

export default router;
