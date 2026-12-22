import multer from "multer";
import {
  ValidationError,
  UniqueConstraintError,
  ForeignKeyConstraintError,
  DatabaseError,
} from "sequelize";
import { AppError } from "../utils/errors.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // Multer file upload errors
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file exceeds maximum size limit of 5MB"
        : `File upload error: ${err.message}`;
    return res.status(400).json({
      success: false,
      message,
    });
  }

  // Malformed JSON payload
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
    });
  }

  // Sequelize ORM errors
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({
      success: false,
      message: "Data already exists (unique constraint violation)",
      details: err.errors?.map((e) => e.message),
    });
  }

  if (err instanceof ForeignKeyConstraintError) {
    return res.status(400).json({
      success: false,
      message: "Referenced resource does not exist (foreign key violation)",
    });
  }

  if (err instanceof ValidationError) {
    return res.status(400).json({
      success: false,
      message: err.errors?.[0]?.message || "Validation error",
      details: err.errors?.map((e) => e.message),
    });
  }

  if (err instanceof DatabaseError) {
    const pgCode = err.parent?.code || err.original?.code;
    if (pgCode === "22P02") {
      return res.status(400).json({
        success: false,
        message: "Invalid input syntax (check UUID or data format)",
      });
    }
  }

  // Fallback raw PostgreSQL error codes
  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "Data already exists (unique constraint violation)",
    });
  }
  if (err.code === "23503") {
    return res.status(400).json({
      success: false,
      message: "Referenced resource does not exist (foreign key violation)",
    });
  }
  if (err.code === "22P02") {
    return res.status(400).json({
      success: false,
      message: "Invalid input syntax (check UUID or data format)",
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
