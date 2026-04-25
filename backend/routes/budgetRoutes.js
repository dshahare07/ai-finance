import { Router } from "express";
import { createBudget, deleteBudget, listBudgets, updateBudget } from "../controllers/budgetController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);
router.post("/", createBudget);
router.get("/", listBudgets);
router.put("/:id", updateBudget);
router.delete("/:id", deleteBudget);

export default router;
