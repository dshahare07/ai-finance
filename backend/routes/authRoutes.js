import { Router } from "express";
import {
  deleteAccount,
  forgotPassword,
  login,
  me,
  register,
  updateProfile,
} from "../controllers/authController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.get("/me", authMiddleware, me);
router.put("/profile", authMiddleware, updateProfile);
router.delete("/profile", authMiddleware, deleteAccount);

export default router;
