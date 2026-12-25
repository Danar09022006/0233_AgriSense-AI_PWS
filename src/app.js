import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./docs/swagger.js";
import { LOCAL_UPLOAD_DIR } from "./services/storageService.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import plantRoutes from "./routes/plantRoutes.js";
import diagnosisRoutes from "./routes/diagnosisRoutes.js";
import scheduleRoutes from "./routes/scheduleRoutes.js";
import catalogRoutes from "./routes/catalogRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
        imgSrc: ["'self'", "data:", "blob:", "https:", "http:"],
        connectSrc: ["'self'", "https:", "http:"],
      },
    },
  }),
);
app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Static access for uploaded images in local / ephemeral storage
app.use("/uploads", express.static(LOCAL_UPLOAD_DIR));

// OpenAPI JSON & Swagger UI (CDN-backed assets for Vercel Serverless compatibility)
const SWAGGER_CDN_BASE = "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2";
app.get("/api-docs.json", (_req, res) => {
  res.status(200).json(swaggerSpec);
});
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "AgriSense AI — Swagger UI API Docs",
    customCssUrl: `${SWAGGER_CDN_BASE}/swagger-ui.min.css`,
    customJs: [
      `${SWAGGER_CDN_BASE}/swagger-ui-bundle.min.js`,
      `${SWAGGER_CDN_BASE}/swagger-ui-standalone-preset.min.js`,
    ],
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: "list",
    },
  }),
);

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "AgriSense AI RESTful Web Services",
    orm: "Sequelize",
    docs: "/api-docs",
    openapi: "/api-docs.json",
    health: "/api/health",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/plants", plantRoutes);
app.use("/api/diagnoses", diagnosisRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/catalog", catalogRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
