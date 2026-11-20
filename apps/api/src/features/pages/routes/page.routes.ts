
import { Router } from "express";

import { pageController } from "../controllers/page.controller";
import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public route: published snapshot only.
router.get("/public/:slug", (req, res, next) =>
  pageController.getPublishedBySlug(req, res, next),
);

router.get("/public", (req, res, next) =>
  pageController.listPublishedForSitemap(req, res, next),
);

// All routes below require admin authentication.
router.use(requireAdmin);

router.get("/", (req, res, next) =>
  pageController.list(req, res, next),
);

router.get("/:id", (req, res, next) =>
  pageController.getById(req, res, next),
);

router.post("/", verifyRequestOrigin, (req, res, next) =>
  pageController.create(req, res, next),
);

router.put("/:id", verifyRequestOrigin, (req, res, next) =>
  pageController.updateDraft(req, res, next),
);

router.post("/:id/publish", verifyRequestOrigin, (req, res, next) =>
  pageController.publish(req, res, next),
);

router.post("/:id/unpublish", verifyRequestOrigin, (req, res, next) =>
  pageController.unpublish(req, res, next),
);

export default router;
