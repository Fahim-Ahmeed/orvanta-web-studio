
import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "./middleware/error.middleware";
import { env } from "./config/env";
import { connectDatabase } from "./config/database";
import {
  receiveWhatsAppWebhookController,
  verifyWhatsAppWebhookController,
} from "./features/contact-inquiries/controllers/whatsapp-webhook.controller";
import authRoutes from "./features/authentication/routes/auth.routes";
import projectRoutes from "./features/projects/routes/project.routes";
import mediaRoutes from "./features/media/routes/media.routes";
import aboutRoutes from "./features/about/routes/about.routes";
import skillRoutes from "./features/skills/routes/skill.routes";
import experienceRoutes from "./features/experience/routes/experience.routes";
import serviceRoutes from "./features/services/routes/service.routes";
import testimonialRoutes from "./features/testimonials/routes/testimonial.routes";
import clientPartnerRoutes from "./features/clients-partners/routes/client-partner.routes";
import statisticsRoutes from "./features/statistics/routes/statistics.routes";
import workProcessRoutes from "./features/work-process/routes/work-process.routes";
import faqRoutes from "./features/faqs/routes/faq.routes";
import pageRoutes from "./features/pages/routes/page.routes";
import designSettingsRoutes from "./features/design-settings/routes/design-settings.routes";
import contactInquiryRoutes from "./features/contact-inquiries/routes/contact-inquiry.routes";
const app = express();

app.disable("x-powered-by");

const allowedOrigins = [
  ...env.ADMIN_ORIGINS,
  ...env.CUSTOMER_ORIGINS,
];

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header are not browser CORS requests.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      // Do not grant CORS access to unapproved origins.
      callback(null, false);
    },
    credentials: true,
  }),
);
app.get(
  "/api/whatsapp/webhook",
  verifyWhatsAppWebhookController
);

app.post(
  "/api/whatsapp/webhook",
  express.raw({
    type: "application/json",
    limit: "1mb",
  }),
  receiveWhatsAppWebhookController
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", async (_req, res) => {
  const timestamp = new Date().toISOString();

  try {
    if (
      mongoose.connection.readyState !== 1 ||
      !mongoose.connection.db
    ) {
      throw new Error("MongoDB is not connected.");
    }

    await mongoose.connection.db.admin().ping();

    res.status(200).json({
      success: true,
      message: "Orvanta API is running",
      services: {
        api: "healthy",
        database: "healthy",
      },
      timestamp,
    });
  } catch {
    res.status(503).json({
      success: false,
      message:
        "Orvanta API is running, but the database is unavailable.",
      services: {
        api: "healthy",
        database: "unavailable",
      },
      timestamp,
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/about", aboutRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/clients-partners", clientPartnerRoutes);
app.use("/api/statistics", statisticsRoutes);
app.use("/api/work-process", workProcessRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/pages", pageRoutes);
app.use("/api/design-settings", designSettingsRoutes);
app.use("/api/contact-inquiries", contactInquiryRoutes);

app.use(errorMiddleware);

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.log(
        `Orvanta API running at http://localhost:${env.PORT}`,
      );
    });
  } catch (error) {
    console.error(
      "Failed to start Orvanta API:",
      error instanceof Error ? error.message : "Unknown error",
    );
    process.exit(1);
  }
}

void startServer();
