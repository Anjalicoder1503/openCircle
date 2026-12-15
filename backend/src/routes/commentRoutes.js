import express from "express";
import { protect, extractUserOptional } from "../middleware/authMiddleware.js";
import {
  getCommentsByPost,
  createComment,
  deleteComment,
  voteComment,
} from "../controllers/commentController.js";

const router = express.Router();

// GET comments for a post
router.get("/post/:postId", extractUserOptional, getCommentsByPost);

// CREATE comment
router.post("/", protect, createComment);

// DELETE comment
router.delete("/:id", protect, deleteComment);

// VOTE comment
router.post("/:id/vote", protect, voteComment);

export default router;
