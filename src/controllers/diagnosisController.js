import { Op } from "sequelize";
import { AiDiagnosis, Plant, User } from "../models/index.js";
import { analyzePlantDisease } from "../services/geminiService.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { isValidUuid, parseBase64Image } from "../utils/validators.js";

const AI_DISCLAIMER =
  "Hasil diagnosa AI dan rekomendasi penanganan bersifat saran awal. Periksa kembali label dosis produk pertanian atau konsultasikan dengan pakar agronomi sebelum aplikasi.";

function formatDiagnosisRow(diag) {
  const plain = typeof diag.toJSON === "function" ? diag.toJSON() : diag;
  const plant = plain.plant || {};
  const owner = plant.owner || {};
  return {
    id: plain.id,
    plant_id: plain.plant_id,
    plant_name: plant.plant_name ?? null,
    species: plant.species ?? null,
    user_id: plant.user_id ?? null,
    owner_name: owner.name ?? null,
    disease_name: plain.disease_name,
    confidence_score: plain.confidence_score,
    symptoms: plain.symptoms,
    treatment_recommendation: plain.treatment_recommendation,
    is_verified_by_expert: plain.is_verified_by_expert,
    expert_notes: plain.expert_notes,
    scan_date: plain.scan_date,
  };
}

export const getDiagnoses = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const plantId = typeof req.query.plant_id === "string" ? req.query.plant_id.trim() : "";
  const verified = req.query.verified;

  const where = {};
  const plantWhere = {};

  if (req.user.role !== "admin") {
    plantWhere.user_id = req.user.id;
  }

  if (plantId) {
    if (!isValidUuid(plantId)) {
      throw new AppError("Invalid plant_id UUID", 400);
    }
    where.plant_id = plantId;
  }

  if (verified === "true" || verified === "false") {
    where.is_verified_by_expert = verified === "true";
  }

  if (search) {
    where[Op.or] = [
      { disease_name: { [Op.iLike]: `%${search}%` } },
      { symptoms: { [Op.iLike]: `%${search}%` } },
      { "$plant.plant_name$": { [Op.iLike]: `%${search}%` } },
    ];
  }

  const rows = await AiDiagnosis.findAll({
    where,
    include: [
      {
        model: Plant,
        as: "plant",
        required: true,
        where: Object.keys(plantWhere).length > 0 ? plantWhere : undefined,
        include: [
          {
            model: User,
            as: "owner",
            attributes: ["id", "name"],
          },
        ],
      },
    ],
    order: [["scan_date", "DESC"]],
  });

  res.status(200).json({
    success: true,
    disclaimer: AI_DISCLAIMER,
    data: rows.map(formatDiagnosisRow),
  });
});

export const getDiagnosisById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid diagnosis UUID", 400);
  }

  const diagnosis = await AiDiagnosis.findByPk(id, {
    include: [
      {
        model: Plant,
        as: "plant",
        required: true,
        include: [{ model: User, as: "owner", attributes: ["id", "name"] }],
      },
    ],
  });

  if (!diagnosis) {
    throw new AppError("Diagnosis not found", 404);
  }

  if (req.user.role !== "admin" && diagnosis.plant.user_id !== req.user.id) {
    throw new AppError("Forbidden: you do not own this diagnosis", 403);
  }

  res.status(200).json({
    success: true,
    disclaimer: AI_DISCLAIMER,
    data: formatDiagnosisRow(diagnosis),
  });
});

export const createDiagnosis = asyncHandler(async (req, res) => {
  const {
    plant_id: plantId,
    disease_name: diseaseName,
    confidence_score: confidenceScore = 100,
    symptoms,
    treatment_recommendation: treatmentRecommendation,
  } = req.body ?? {};

  if (!isValidUuid(plantId)) {
    throw new AppError("Valid plant_id UUID is required", 400);
  }
  if (!diseaseName || !symptoms || !treatmentRecommendation) {
    throw new AppError("disease_name, symptoms, and treatment_recommendation are required", 400);
  }

  const numericScore = Number(confidenceScore);
  if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 100) {
    throw new AppError("confidence_score must be a number between 0 and 100", 400);
  }

  const plant = await Plant.findByPk(plantId);
  if (!plant) {
    throw new AppError("Plant not found", 404);
  }
  if (req.user.role !== "admin" && plant.user_id !== req.user.id) {
    throw new AppError("Forbidden: you do not own this plant", 403);
  }

  const created = await AiDiagnosis.create({
    plant_id: plant.id,
    disease_name: String(diseaseName).trim(),
    confidence_score: numericScore,
    symptoms: String(symptoms).trim(),
    treatment_recommendation: String(treatmentRecommendation).trim(),
    is_verified_by_expert: false,
  });

  res.status(201).json({
    success: true,
    message: "Diagnosis created successfully",
    disclaimer: AI_DISCLAIMER,
    data: {
      ...created.toJSON(),
      plant_name: plant.plant_name,
      species: plant.species,
    },
  });
});

export const scanPlantDisease = asyncHandler(async (req, res) => {
  const {
    plant_id: plantId,
    image_base64: imageBase64,
    image,
    mime_type: mimeType,
  } = req.body ?? {};

  if (!isValidUuid(plantId)) {
    throw new AppError("Valid plant_id UUID is required", 400);
  }

  let parsedImage = null;
  if (req.file && req.file.buffer) {
    parsedImage = {
      data: req.file.buffer.toString("base64"),
      mimeType: req.file.mimetype || "image/jpeg",
    };
  } else {
    parsedImage = parseBase64Image(imageBase64 || image, mimeType || "image/jpeg");
  }

  if (!parsedImage) {
    throw new AppError(
      'Image is required (provide image_base64 in JSON or upload file field "image" in multipart/form-data)',
      400,
    );
  }

  const plant = await Plant.findByPk(plantId);
  if (!plant) {
    throw new AppError("Plant not found", 404);
  }
  if (req.user.role !== "admin" && plant.user_id !== req.user.id) {
    throw new AppError("Forbidden: you do not own this plant", 403);
  }

  const aiResult = await analyzePlantDisease({
    base64Image: parsedImage.data,
    mimeType: parsedImage.mimeType,
    plantName: plant.plant_name,
    species: plant.species,
  });

  const created = await AiDiagnosis.create({
    plant_id: plant.id,
    disease_name: aiResult.disease_name,
    confidence_score: aiResult.confidence_score,
    symptoms: aiResult.symptoms,
    treatment_recommendation: aiResult.treatment_recommendation,
    is_verified_by_expert: false,
  });

  res.status(201).json({
    success: true,
    message: "Plant disease scan completed and saved",
    disclaimer: AI_DISCLAIMER,
    data: {
      ...created.toJSON(),
      plant_name: plant.plant_name,
      species: plant.species,
    },
  });
});

export const updateDiagnosis = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid diagnosis UUID", 400);
  }

  const diagnosis = await AiDiagnosis.findByPk(id, {
    include: [{ model: Plant, as: "plant", required: true }],
  });

  if (!diagnosis) {
    throw new AppError("Diagnosis not found", 404);
  }
  if (req.user.role !== "admin" && diagnosis.plant.user_id !== req.user.id) {
    throw new AppError("Forbidden: you do not own this diagnosis", 403);
  }

  const {
    disease_name: diseaseName,
    confidence_score: confidenceScore,
    symptoms,
    treatment_recommendation: treatmentRecommendation,
    is_verified_by_expert: isVerified,
    expert_notes: expertNotes,
  } = req.body ?? {};

  const updates = {};
  if (diseaseName !== undefined) updates.disease_name = String(diseaseName).trim();
  if (symptoms !== undefined) updates.symptoms = String(symptoms).trim();
  if (treatmentRecommendation !== undefined) {
    updates.treatment_recommendation = String(treatmentRecommendation).trim();
  }
  if (confidenceScore !== undefined) {
    const num = Number(confidenceScore);
    if (!Number.isFinite(num) || num < 0 || num > 100) {
      throw new AppError("confidence_score must be between 0 and 100", 400);
    }
    updates.confidence_score = num;
  }

  if (req.user.role === "admin") {
    if (isVerified !== undefined) updates.is_verified_by_expert = Boolean(isVerified);
    if (expertNotes !== undefined) {
      updates.expert_notes = expertNotes !== null ? String(expertNotes).trim() : null;
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError("At least one valid field is required for update", 400);
  }

  await diagnosis.update(updates);

  res.status(200).json({
    success: true,
    message: "Diagnosis updated successfully",
    data: diagnosis,
  });
});

export const verifyDiagnosis = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid diagnosis UUID", 400);
  }

  const { is_verified_by_expert: isVerified = true, expert_notes: expertNotes = null } =
    req.body ?? {};

  const diagnosis = await AiDiagnosis.findByPk(id);
  if (!diagnosis) {
    throw new AppError("Diagnosis not found", 404);
  }

  await diagnosis.update({
    is_verified_by_expert: Boolean(isVerified),
    expert_notes: expertNotes !== null ? String(expertNotes).trim() : null,
  });

  res.status(200).json({
    success: true,
    message: "Diagnosis verification updated",
    data: diagnosis,
  });
});

export const deleteDiagnosis = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid diagnosis UUID", 400);
  }

  const diagnosis = await AiDiagnosis.findByPk(id, {
    include: [{ model: Plant, as: "plant", required: true }],
  });

  if (!diagnosis) {
    throw new AppError("Diagnosis not found", 404);
  }
  if (req.user.role !== "admin" && diagnosis.plant.user_id !== req.user.id) {
    throw new AppError("Diagnosis not found", 404);
  }

  await diagnosis.destroy();

  res.status(200).json({
    success: true,
    message: "Diagnosis deleted successfully",
  });
});
