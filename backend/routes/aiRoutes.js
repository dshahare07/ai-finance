import { Router } from "express";
import { assistant, listPredictions, predictExpense, whatIf } from "../controllers/aiController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);
router.post("/predict", predictExpense);
router.get("/predictions", listPredictions);
router.post("/assistant", assistant);
router.post("/what-if", whatIf);

export default router;
