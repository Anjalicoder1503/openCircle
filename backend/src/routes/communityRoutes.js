import express from "express";
import Community from "../models/Community.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

let memoryCommunities = [
  {
    id: 1,
    name: "programming",
    displayName: "r/programming",
    description: "Computer Programming news, discussions, software architecture, and developer resources.",
    banner: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200",
    icon: "💻",
    membersCount: 15420,
    joined: false,
  },
  {
    id: 2,
    name: "gaming",
    displayName: "r/gaming",
    description: "A community for gamers, game announcements, reviews, and setup showcases.",
    banner: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1200",
    icon: "🎮",
    membersCount: 28900,
    joined: false,
  },
  {
    id: 3,
    name: "reactjs",
    displayName: "r/reactjs",
    description: "News, tutorials, open-source libraries, and discussions for React developers.",
    banner: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200",
    icon: "⚛️",
    membersCount: 9840,
    joined: false,
  },
  {
    id: 4,
    name: "webdev",
    displayName: "r/webdev",
    description: "Web development discussions, CSS tools, modern frontend & backend engineering.",
    banner: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200",
    icon: "🌐",
    membersCount: 18230,
    joined: false,
  },
];

// GET /api/communities
router.get("/", async (req, res) => {
  try {
    return res.json(memoryCommunities);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch communities" });
  }
});

// GET /api/communities/:name
router.get("/:name", async (req, res) => {
  try {
    const { name } = req.params;
    const comm = memoryCommunities.find(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    );
    if (comm) return res.json(comm);
    return res.status(404).json({ message: "Community not found" });
  } catch (error) {
    return res.status(500).json({ message: "Error fetching community" });
  }
});

// POST /api/communities (Create community)
router.post("/", protect, async (req, res) => {
  try {
    const { name, displayName, description, icon } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Community name is required" });
    }

    const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const existing = memoryCommunities.find((c) => c.name === cleanName);
    if (existing) {
      return res.status(400).json({ message: "Community already exists" });
    }

    const newComm = {
      id: Date.now(),
      name: cleanName,
      displayName: displayName || `r/${cleanName}`,
      description: description || "",
      banner: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200",
      icon: icon || "🎯",
      membersCount: 1,
      joined: true,
    };

    memoryCommunities.push(newComm);
    return res.status(201).json(newComm);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create community" });
  }
});

// POST /api/communities/:name/join (Toggle join/leave)
router.post("/:name/join", protect, async (req, res) => {
  try {
    const { name } = req.params;
    const comm = memoryCommunities.find(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    );
    if (comm) {
      comm.joined = !comm.joined;
      comm.membersCount += comm.joined ? 1 : -1;
      return res.json(comm);
    }
    return res.status(404).json({ message: "Community not found" });
  } catch (error) {
    return res.status(500).json({ message: "Action failed" });
  }
});

export default router;
