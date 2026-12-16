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
