import { Router } from "express";
import {
  getCatalog,
  getCatalogById,
  createCatalogEntry,
  updateCatalogEntry,
  deleteCatalogEntry,
} from "../controllers/catalogController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/", getCatalog);
router.get("/:id", getCatalogById);
router.post("/", authorizeRoles("admin"), createCatalogEntry);
router.put("/:id", authorizeRoles("admin"), updateCatalogEntry);
router.delete("/:id", authorizeRoles("admin"), deleteCatalogEntry);

export default router;
