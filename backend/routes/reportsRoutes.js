import { Router } from "express";
import {
  categoryReport,
  downloadPdf,
  exportCsv,
  monthlyReport,
  yearlyReport,
} from "../controllers/reportsController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);
router.get("/monthly", monthlyReport);
router.get("/yearly", yearlyReport);
router.get("/category", categoryReport);
router.get("/download-pdf", downloadPdf);
router.get("/export-csv", exportCsv);

export default router;
