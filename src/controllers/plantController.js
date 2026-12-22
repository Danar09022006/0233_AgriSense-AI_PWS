import { Op } from "sequelize";
import { Plant } from "../models/index.js";
import { storeUploadedImage } from "../services/storageService.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { isValidUuid } from "../utils/validators.js";

export const getPlants = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  const where = {};
  if (req.user.role !== "admin" || req.query.all !== "true") {
    where.user_id = req.user.id;
  }

  if (search) {
    where[Op.or] = [
      { plant_name: { [Op.iLike]: `%${search}%` } },
      { species: { [Op.iLike]: `%${search}%` } },
      { location: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const plants = await Plant.findAll({
    where,
    order: [["created_at", "DESC"]],
  });

  res.status(200).json({
    success: true,
    data: plants,
  });
});

export const getPlantById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid plant UUID", 400);
  }

  const where = req.user.role === "admin" ? { id } : { id, user_id: req.user.id };
  const plant = await Plant.findOne({ where });

  if (!plant) {
    throw new AppError("Plant not found", 404);
  }

  res.status(200).json({
    success: true,
    data: plant,
  });
});

export const createPlant = asyncHandler(async (req, res) => {
  const { plant_name, species, location, local_image_path } = req.body ?? {};

  if (!plant_name || typeof plant_name !== "string" || !plant_name.trim()) {
    throw new AppError("plant_name is required", 400);
  }
  if (!species || typeof species !== "string" || !species.trim()) {
    throw new AppError("species is required", 400);
  }
  if (!location || typeof location !== "string" || !location.trim()) {
    throw new AppError("location is required", 400);
  }

  let imagePath = local_image_path ? String(local_image_path).trim() : null;
  if (req.file) {
    const uploaded = await storeUploadedImage(req.file, req);
    imagePath = uploaded.url;
  }

  const plant = await Plant.create({
    user_id: req.user.id,
    plant_name: plant_name.trim(),
    species: species.trim(),
    location: location.trim(),
    local_image_path: imagePath,
  });

  res.status(201).json({
    success: true,
    message: "Plant created successfully",
    data: plant,
  });
});

export const updatePlant = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid plant UUID", 400);
  }

  const { plant_name, species, location, local_image_path } = req.body ?? {};
  if (!plant_name || !species || !location) {
    throw new AppError("plant_name, species, and location are required", 400);
  }

  const where = req.user.role === "admin" ? { id } : { id, user_id: req.user.id };
  const plant = await Plant.findOne({ where });
  if (!plant) {
    throw new AppError("Plant not found", 404);
  }

  let nextImagePath = plant.local_image_path;
  if (req.file) {
    const uploaded = await storeUploadedImage(req.file, req);
    nextImagePath = uploaded.url;
  } else if (local_image_path !== undefined) {
    nextImagePath = local_image_path ? String(local_image_path).trim() : null;
  }

  await plant.update({
    plant_name: String(plant_name).trim(),
    species: String(species).trim(),
    location: String(location).trim(),
    local_image_path: nextImagePath,
  });

  res.status(200).json({
    success: true,
    message: "Plant updated successfully",
    data: plant,
  });
});

export const uploadPlantImage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid plant UUID", 400);
  }
  if (!req.file) {
    throw new AppError('Image file (multipart field "image") is required', 400);
  }

  const where = req.user.role === "admin" ? { id } : { id, user_id: req.user.id };
  const plant = await Plant.findOne({ where });
  if (!plant) {
    throw new AppError("Plant not found", 404);
  }

  const uploaded = await storeUploadedImage(req.file, req);
  await plant.update({ local_image_path: uploaded.url });

  res.status(200).json({
    success: true,
    message: "Plant image uploaded successfully",
    data: {
      plant,
      file: uploaded,
    },
  });
});

export const deletePlant = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid plant UUID", 400);
  }

  const where = req.user.role === "admin" ? { id } : { id, user_id: req.user.id };
  const deleted = await Plant.destroy({ where });

  if (!deleted) {
    throw new AppError("Plant not found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Plant deleted successfully",
  });
});
