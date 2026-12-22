import { Router } from "express";
import {
  getUsers,
  getCurrentUser,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/me", getCurrentUser);
router.get("/", authorizeRoles("admin"), getUsers);
router.get("/:id", getUserById);
router.post("/", authorizeRoles("admin"), createUser);
router.put("/:id", updateUser);
router.delete("/:id", authorizeRoles("admin"), deleteUser);

export default router;
