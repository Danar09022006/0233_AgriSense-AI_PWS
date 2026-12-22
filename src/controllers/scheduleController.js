import { Op } from "sequelize";
import { CareSchedule, Plant } from "../models/index.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { isValidUuid } from "../utils/validators.js";

function formatScheduleRow(schedule) {
  const plain = typeof schedule.toJSON === "function" ? schedule.toJSON() : schedule;
  const plant = plain.plant || {};
  return {
    id: plain.id,
    plant_id: plain.plant_id,
    plant_name: plant.plant_name ?? null,
    species: plant.species ?? null,
    action_type: plain.action_type,
    schedule_date: plain.schedule_date,
    is_completed: plain.is_completed,
    notes: plain.notes,
  };
}

export const getSchedules = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const plantId = typeof req.query.plant_id === "string" ? req.query.plant_id.trim() : "";
  const actionType = typeof req.query.action_type === "string" ? req.query.action_type.trim() : "";
  const isCompleted = req.query.is_completed;

  const where = {};
  const plantWhere = {};

  if (req.user.role !== "admin" || req.query.all !== "true") {
    plantWhere.user_id = req.user.id;
  }

  if (plantId) {
    if (!isValidUuid(plantId)) {
      throw new AppError("Invalid plant_id UUID", 400);
    }
    where.plant_id = plantId;
  }

  if (actionType) {
    where.action_type = { [Op.iLike]: actionType };
  }

  if (isCompleted === "true" || isCompleted === "false") {
    where.is_completed = isCompleted === "true";
  }

  if (search) {
    where[Op.or] = [
      { action_type: { [Op.iLike]: `%${search}%` } },
      { notes: { [Op.iLike]: `%${search}%` } },
      { "$plant.plant_name$": { [Op.iLike]: `%${search}%` } },
    ];
  }

  const rows = await CareSchedule.findAll({
    where,
    include: [
      {
        model: Plant,
        as: "plant",
        required: true,
        where: Object.keys(plantWhere).length > 0 ? plantWhere : undefined,
      },
    ],
    order: [
      ["is_completed", "ASC"],
      ["schedule_date", "ASC"],
    ],
  });

  res.status(200).json({
    success: true,
    data: rows.map(formatScheduleRow),
  });
});

export const getScheduleById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid schedule UUID", 400);
  }

  const schedule = await CareSchedule.findByPk(id, {
    include: [{ model: Plant, as: "plant", required: true }],
  });

  if (!schedule) {
    throw new AppError("Care schedule not found", 404);
  }
  if (req.user.role !== "admin" && schedule.plant.user_id !== req.user.id) {
    throw new AppError("Care schedule not found", 404);
  }

  res.status(200).json({
    success: true,
    data: formatScheduleRow(schedule),
  });
});

export const createSchedule = asyncHandler(async (req, res) => {
  const {
    plant_id: plantId,
    action_type: actionType,
    schedule_date: scheduleDate,
    is_completed: isCompleted = false,
    notes = null,
  } = req.body ?? {};

  if (!isValidUuid(plantId)) {
    throw new AppError("Valid plant_id UUID is required", 400);
  }
  if (!actionType || typeof actionType !== "string" || !actionType.trim()) {
    throw new AppError("action_type is required", 400);
  }
  if (
    !scheduleDate ||
    typeof scheduleDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(scheduleDate)
  ) {
    throw new AppError("schedule_date is required in YYYY-MM-DD format", 400);
  }

  const plantWhere =
    req.user.role === "admin" ? { id: plantId } : { id: plantId, user_id: req.user.id };
  const plant = await Plant.findOne({ where: plantWhere });
  if (!plant) {
    throw new AppError("Plant not found", 404);
  }

  const created = await CareSchedule.create({
    plant_id: plantId,
    action_type: actionType.trim(),
    schedule_date: scheduleDate,
    is_completed: Boolean(isCompleted),
    notes: notes !== null ? String(notes).trim() : null,
  });

  res.status(201).json({
    success: true,
    message: "Care schedule created successfully",
    data: {
      ...created.toJSON(),
      plant_name: plant.plant_name,
    },
  });
});

export const updateSchedule = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid schedule UUID", 400);
  }

  const {
    action_type: actionType,
    schedule_date: scheduleDate,
    is_completed: isCompleted,
    notes,
  } = req.body ?? {};

  if (
    actionType === undefined &&
    scheduleDate === undefined &&
    isCompleted === undefined &&
    notes === undefined
  ) {
    throw new AppError("At least one field must be provided for update", 400);
  }

  if (scheduleDate !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(scheduleDate))) {
    throw new AppError("schedule_date must be in YYYY-MM-DD format", 400);
  }

  const schedule = await CareSchedule.findByPk(id, {
    include: [{ model: Plant, as: "plant", required: true }],
  });

  if (!schedule || (req.user.role !== "admin" && schedule.plant.user_id !== req.user.id)) {
    throw new AppError("Care schedule not found", 404);
  }

  await schedule.update({
    action_type: actionType !== undefined ? String(actionType).trim() : schedule.action_type,
    schedule_date: scheduleDate !== undefined ? String(scheduleDate) : schedule.schedule_date,
    is_completed: isCompleted !== undefined ? Boolean(isCompleted) : schedule.is_completed,
    notes: notes !== undefined ? (notes !== null ? String(notes).trim() : null) : schedule.notes,
  });

  res.status(200).json({
    success: true,
    message: "Care schedule updated successfully",
    data: {
      id: schedule.id,
      plant_id: schedule.plant_id,
      action_type: schedule.action_type,
      schedule_date: schedule.schedule_date,
      is_completed: schedule.is_completed,
      notes: schedule.notes,
    },
  });
});

export const deleteSchedule = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid schedule UUID", 400);
  }

  const schedule = await CareSchedule.findByPk(id, {
    include: [{ model: Plant, as: "plant", required: true }],
  });

  if (!schedule || (req.user.role !== "admin" && schedule.plant.user_id !== req.user.id)) {
    throw new AppError("Care schedule not found", 404);
  }

  await schedule.destroy();

  res.status(200).json({
    success: true,
    message: "Care schedule deleted successfully",
  });
});
