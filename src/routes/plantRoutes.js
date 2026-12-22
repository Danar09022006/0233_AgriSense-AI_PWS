import { Router } from "express";
import {
  getPlants,
  getPlantById,
  createPlant,
  updatePlant,
  uploadPlantImage,
  deletePlant,
} from "../controllers/plantController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { uploadSingleImage } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/", getPlants);
router.get("/:id", getPlantById);
router.post("/", uploadSingleImage, createPlant);
router.put("/:id", uploadSingleImage, updatePlant);
router.post("/:id/image", uploadSingleImage, uploadPlantImage);
router.delete("/:id", deletePlant);

export default router;
