import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  votePost,
  savePost,
  getSavedPosts,
} from "../controllers/postController.js";

import { protect, extractUserOptional } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL POSTS (optional auth for userVote/isSaved hydration)
router.get("/", extractUserOptional, getPosts);

// GET LOGGED IN USER SAVED POSTS
router.get("/saved/all", protect, getSavedPosts);

// GET SINGLE POST
router.get("/:id", extractUserOptional, getPostById);

// CREATE POST
router.post(
  "/",
  protect,
  (req, res, next) => {
    upload.single("media")(req, res, (err) => {
      if (err) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            message: "File too large. Maximum allowed size is 50 MB",
          });
        }
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  createPost
);

// UPDATE POST (OWNER OR ADMIN)
router.put(
  "/:id",
  protect,
  (req, res, next) => {
    upload.single("media")(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  updatePost
);

// DELETE POST (OWNER OR ADMIN)
router.delete("/:id", protect, deletePost);

// VOTE
router.post("/:id/vote", protect, votePost);

// SAVE
router.post("/:id/save", protect, savePost);

export default router;
