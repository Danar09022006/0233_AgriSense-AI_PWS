import { Router } from "express";
import { QueryTypes } from "sequelize";
import { sequelize } from "../models/index.js";
import env from "../config/env.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const rows = await sequelize.query("SELECT NOW() AS db_time", {
      type: QueryTypes.SELECT,
    });
    return res.status(200).json({
      success: true,
      status: "ok",
      service: "AgriSense AI REST API",
      orm: "Sequelize",
      database: "connected",
      db_name: env.db.name,
      db_time: rows[0]?.db_time,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      success: false,
      status: "error",
      service: "AgriSense AI REST API",
      orm: "Sequelize",
      database: "disconnected",
      db_name: env.db.name,
      message: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
