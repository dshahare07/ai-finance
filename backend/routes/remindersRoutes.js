import { Router } from "express";
import {
  createReminder,
  deleteReminder,
  listReminders,
  updateReminder,
} from "../controllers/remindersController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);
router.post("/", createReminder);
router.get("/", listReminders);
router.put("/:id", updateReminder);
router.delete("/:id", deleteReminder);

export default router;
