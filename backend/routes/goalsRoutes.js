import { Router } from "express";
import { createGoal, deleteGoal, listGoals, updateGoal } from "../controllers/goalsController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);
router.post("/", createGoal);
router.get("/", listGoals);
router.put("/:id", updateGoal);
router.delete("/:id", deleteGoal);

export default router;
