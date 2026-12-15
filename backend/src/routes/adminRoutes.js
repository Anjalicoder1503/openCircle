import express from "express";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
import {
  getAdminStats,
  getUsers,
  toggleBanUser,
  updateUserRole,
  deletePostAdmin,
  deleteCommentAdmin,
  getCommentsAdmin,
  getCommunitiesAdmin,
  deleteCommunityAdmin,
} from "../controllers/adminController.js";

const router = express.Router();

// Protect all admin routes
router.use(protect);
router.use(requireAdmin);

router.get("/stats", getAdminStats);
router.get("/users", getUsers);
router.put("/users/:id/ban", toggleBanUser);
router.put("/users/:id/role", updateUserRole);
router.delete("/posts/:id", deletePostAdmin);
router.get("/comments", getCommentsAdmin);
router.delete("/comments/:id", deleteCommentAdmin);
router.get("/communities", getCommunitiesAdmin);
router.delete("/communities/:id", deleteCommunityAdmin);

export default router;
