import { Router } from "express";
import {
  createTransaction,
  deleteTransaction,
  getSubscriptions,
  getTransaction,
  importTransactions,
  listTransactions,
  mockReceiptScan,
  parseVoiceExpense,
  updateTransaction,
} from "../controllers/transactionsController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);
router.get("/subscriptions", getSubscriptions);
router.post("/import-csv", importTransactions);
router.post("/receipt-scan", mockReceiptScan);
router.post("/voice-parse", parseVoiceExpense);
router.post("/", createTransaction);
router.get("/", listTransactions);
router.get("/:id", getTransaction);
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

export default router;
