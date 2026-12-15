import express from "express";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
import {
  createReport,
  getReports,
  resolveReport,
} from "../controllers/reportController.js";

const router = express.Router();

// Submit report
router.post("/", protect, createReport);

// Admin report management
router.get("/", protect, requireAdmin, getReports);
router.put("/:id", protect, requireAdmin, resolveReport);

export default router;
