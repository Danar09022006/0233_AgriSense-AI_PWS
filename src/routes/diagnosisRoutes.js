import { Router } from "express";
import {
  getDiagnoses,
  getDiagnosisById,
  createDiagnosis,
  scanPlantDisease,
  updateDiagnosis,
  verifyDiagnosis,
  deleteDiagnosis,
} from "../controllers/diagnosisController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { uploadSingleImage } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/", getDiagnoses);
router.get("/:id", getDiagnosisById);
router.post("/", createDiagnosis);
router.post("/scan", uploadSingleImage, scanPlantDisease);
router.put("/:id", updateDiagnosis);
router.patch("/:id/verify", authorizeRoles("admin"), verifyDiagnosis);
router.delete("/:id", deleteDiagnosis);

export default router;
