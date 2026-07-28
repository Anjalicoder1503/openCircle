import express from "express";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

let memoryComments = [
  {
    id: 101,
    postId: 1,
    author: "code_ninja",
    authorAvatar: "https://api.dicebear.com/7.x/bottts/svg?seed=ninja",
    content: "Context API + useReducer is awesome for local component trees, but for large scale state, modern stores are clean!",
    parentId: null,
    votes: 18,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 102,
    postId: 1,
    author: "web_wizard",
    authorAvatar: "https://api.dicebear.com/7.x/bottts/svg?seed=wizard",
    content: "Totally agree! Vite 8 HMR speed makes dev experience so fast.",
    parentId: 101,
    votes: 7,
    createdAt: new Date(Date.now() - 900000).toISOString(),
  },
];

// GET /api/comments/post/:postId
router.get("/post/:postId", async (req, res) => {
  try {
    const { postId } = req.params;
    const comments = memoryComments.filter(
      (c) => String(c.postId) === String(postId)
    );
    return res.json(comments);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch comments" });
  }
});

// POST /api/comments
router.post("/", protect, async (req, res) => {
  try {
    const { postId, content, parentId } = req.body;
    if (!postId || !content) {
      return res.status(400).json({ message: "Post ID and content required" });
    }

    const newComment = {
      id: Date.now(),
      postId,
      author: req.user.username,
      authorAvatar: "https://api.dicebear.com/7.x/bottts/svg?seed=" + req.user.username,
      content,
      parentId: parentId || null,
      votes: 1,
      createdAt: new Date().toISOString(),
    };

    memoryComments.push(newComment);
    return res.status(201).json(newComment);
  } catch (error) {
    return res.status(500).json({ message: "Failed to post comment" });
  }
});

export default router;
