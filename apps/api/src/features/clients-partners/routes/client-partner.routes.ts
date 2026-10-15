import { Router } from "express";

import {
  createClientPartnerController,
  deleteClientPartnerController,
  getClientPartnerByIdController,
  getClientPartnersController,
  getPublicClientPartnerByIdController,
  getPublicClientPartnersController,
  updateClientPartnerController,
} from "../controllers/client-partner.controller";

import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public routes: published records only.
router.get("/public", getPublicClientPartnersController);
router.get("/public/:id", getPublicClientPartnerByIdController);

// Admin routes.
router.get("/", requireAdmin, getClientPartnersController);
router.get("/:id", requireAdmin, getClientPartnerByIdController);

router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createClientPartnerController,
);

router.put(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  updateClientPartnerController,
);

router.delete(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  deleteClientPartnerController,
);

export default router;
