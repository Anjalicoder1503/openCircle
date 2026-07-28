import express from "express";
import Post from "../models/Post.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

let memoryPosts = [
  {
    id: 1,
    community: "programming",
    author: "john_doe",
    title: "Learning React Hooks & Context API in 2026",
    description: "React 19 brings exciting performance improvements. Let's discuss building scalable community apps!",
    votes: 142,
    commentsCount: 30,
    image: "https://picsum.photos/800/400?random=1",
    flair: "Discussion",
    userVotes: {},
    isSaved: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    community: "gaming",
    author: "alex_gamer",
    title: "What are your top 3 favorite multiplayer games of all time?",
    description: "Share your game lists and why you love playing them with friends.",
    votes: 89,
    commentsCount: 15,
    image: "https://picsum.photos/800/400?random=2",
    flair: "Question",
    userVotes: {},
    isSaved: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 3,
    community: "reactjs",
    author: "sarah_dev",
    title: "Vite 8 & Babel React Compiler integration walkthrough",
    description: "Step-by-step guide to modernizing your React frontend build tools.",
    votes: 210,
    commentsCount: 42,
    image: "",
    flair: "Tutorial",
    userVotes: {},
    isSaved: false,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

// GET /api/posts
router.get("/", async (req, res) => {
  try {
    const { community, search } = req.query;
    try {
      let filter = {};
      if (community) filter.community = community;
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }
      const posts = await Post.find(filter).sort({ createdAt: -1 });
      if (posts && posts.length > 0) {
        return res.json(posts);
      }
    } catch (err) {}

    // Memory fallback
    let filtered = [...memoryPosts];
    if (community) {
      filtered = filtered.filter(
        (p) => p.community.toLowerCase() === community.toLowerCase()
      );
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return res.json(filtered);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch posts" });
  }
});

// GET /api/posts/:id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    try {
      const post = await Post.findById(id);
      if (post) return res.json(post);
    } catch (err) {}

    const post = memoryPosts.find((p) => String(p.id) === String(id));
    if (post) return res.json(post);

    return res.status(404).json({ message: "Post not found" });
  } catch (error) {
    return res.status(500).json({ message: "Error loading post" });
  }
});

// POST /api/posts
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, community, image, flair, link } = req.body;

    if (!title || !community) {
      return res
        .status(400)
        .json({ message: "Title and community are required" });
    }

    try {
      const newPost = await Post.create({
        title,
        description: description || "",
        community,
        author: req.user.username,
        authorId: req.user.id,
        image: image || "",
        link: link || "",
        flair: flair || "",
        votes: 1,
      });
      return res.status(201).json(newPost);
    } catch (err) {}

    // Memory fallback
    const newMemPost = {
      id: Date.now(),
      title,
      description: description || "",
      community,
      author: req.user.username,
      image: image || "",
      link: link || "",
      flair: flair || "",
      votes: 1,
      commentsCount: 0,
      userVotes: { [req.user.username]: "up" },
      isSaved: false,
      createdAt: new Date().toISOString(),
    };
    memoryPosts.unshift(newMemPost);
    return res.status(201).json(newMemPost);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create post" });
  }
});

// POST /api/posts/:id/vote
router.post("/:id/vote", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // "up" or "down"
    const username = req.user.username;

    // Check memory array
    const post = memoryPosts.find((p) => String(p.id) === String(id));
    if (post) {
      const currentVote = post.userVotes[username];
      if (type === "up") {
        if (currentVote === "up") {
          post.votes -= 1;
          delete post.userVotes[username];
        } else if (currentVote === "down") {
          post.votes += 2;
          post.userVotes[username] = "up";
        } else {
          post.votes += 1;
          post.userVotes[username] = "up";
        }
      } else if (type === "down") {
        if (currentVote === "down") {
          post.votes += 1;
          delete post.userVotes[username];
        } else if (currentVote === "up") {
          post.votes -= 2;
          post.userVotes[username] = "down";
        } else {
          post.votes -= 1;
          post.userVotes[username] = "down";
        }
      }
      return res.json(post);
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: "Vote action failed" });
  }
});

export default router;
