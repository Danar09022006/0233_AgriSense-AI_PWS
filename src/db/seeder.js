import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import {
  sequelize,
  User,
  Plant,
  AiDiagnosis,
  CareSchedule,
  DiseaseCatalog,
} from "../models/index.js";
import { initDatabase } from "./initDb.js";

const __filename = fileURLToPath(import.meta.url);
