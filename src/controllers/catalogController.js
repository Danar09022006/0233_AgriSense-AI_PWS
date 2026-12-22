import { Op } from "sequelize";
import { DiseaseCatalog, User } from "../models/index.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { isValidUuid } from "../utils/validators.js";

function formatCatalogRow(entry) {
  const plain = typeof entry.toJSON === "function" ? entry.toJSON() : entry;
  return {
    id: plain.id,
    disease_name: plain.disease_name,
    host_plant: plain.host_plant,
    symptoms: plain.symptoms,
    treatment_guide: plain.treatment_guide,
    updated_by: plain.updated_by,
    updated_by_name: plain.editor?.name ?? null,
  };
}

export const getCatalog = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  const where = {};
  if (search) {
    where[Op.or] = [
      { disease_name: { [Op.iLike]: `%${search}%` } },
      { host_plant: { [Op.iLike]: `%${search}%` } },
      { symptoms: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const rows = await DiseaseCatalog.findAll({
    where,
    include: [{ model: User, as: "editor", attributes: ["id", "name"] }],
    order: [["disease_name", "ASC"]],
  });

  res.status(200).json({
    success: true,
    data: rows.map(formatCatalogRow),
  });
});

export const getCatalogById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid catalog UUID", 400);
  }

  const entry = await DiseaseCatalog.findByPk(id, {
    include: [{ model: User, as: "editor", attributes: ["id", "name"] }],
  });

  if (!entry) {
    throw new AppError("Catalog entry not found", 404);
  }

  res.status(200).json({
    success: true,
    data: formatCatalogRow(entry),
  });
});

export const createCatalogEntry = asyncHandler(async (req, res) => {
  const { disease_name, host_plant, symptoms, treatment_guide } = req.body ?? {};

  if (!disease_name || !host_plant || !symptoms || !treatment_guide) {
    throw new AppError("disease_name, host_plant, symptoms, and treatment_guide are required", 400);
  }

  const created = await DiseaseCatalog.create({
    disease_name: String(disease_name).trim(),
    host_plant: String(host_plant).trim(),
    symptoms: String(symptoms).trim(),
    treatment_guide: String(treatment_guide).trim(),
    updated_by: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: "Catalog entry created successfully",
    data: created,
  });
});

export const updateCatalogEntry = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid catalog UUID", 400);
  }

  const { disease_name, host_plant, symptoms, treatment_guide } = req.body ?? {};
  if (!disease_name || !host_plant || !symptoms || !treatment_guide) {
    throw new AppError("disease_name, host_plant, symptoms, and treatment_guide are required", 400);
  }

  const entry = await DiseaseCatalog.findByPk(id);
  if (!entry) {
    throw new AppError("Catalog entry not found", 404);
  }

  await entry.update({
    disease_name: String(disease_name).trim(),
    host_plant: String(host_plant).trim(),
    symptoms: String(symptoms).trim(),
    treatment_guide: String(treatment_guide).trim(),
    updated_by: req.user.id,
  });

  res.status(200).json({
    success: true,
    message: "Catalog entry updated successfully",
    data: entry,
  });
});

export const deleteCatalogEntry = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid catalog UUID", 400);
  }

  const deleted = await DiseaseCatalog.destroy({ where: { id } });
  if (!deleted) {
    throw new AppError("Catalog entry not found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Catalog entry deleted successfully",
  });
});
