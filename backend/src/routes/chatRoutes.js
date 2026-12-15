import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getMessages, getChatUsers } from "../controllers/chatController.js";

const router = express.Router();

router.get("/messages", protect, getMessages);
router.get("/users", protect, getChatUsers);

export default router;
