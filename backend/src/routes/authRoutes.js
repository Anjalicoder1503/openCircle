import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "opencircle_super_secret_jwt_key_2026";

// In-memory fallback arrays
const memoryUsers = [];
const otpStore = new Map(); // email -> { otp, expiresAt }

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id || user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// @route   POST /api/auth/send-otp
router.post("/send-otp", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    // Generate 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

    otpStore.set(email.toLowerCase(), { otp, expiresAt });

    console.log(`[OTP SENT] Email: ${email} | Code: ${otp}`);

    return res.json({
      success: true,
      message: `OTP sent successfully to ${email}`,
      // Returned for testing/demo convenience
      demoOtp: otp,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to send OTP" });
  }
});

// @route   POST /api/auth/verify-otp
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP code are required" });
    }

    const record = otpStore.get(email.toLowerCase());
    if (!record) {
      return res.status(400).json({ message: "No OTP sent to this email. Please request a new OTP." });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(email.toLowerCase());
      return res.status(400).json({ message: "OTP has expired. Please request a new OTP." });
    }

    if (record.otp !== otp.trim()) {
      return res.status(400).json({ message: "Invalid OTP code. Please check and try again." });
    }

    // OTP verified successfully
    otpStore.delete(email.toLowerCase());
    return res.json({ success: true, message: "OTP verified successfully!" });
  } catch (error) {
    return res.status(500).json({ message: "OTP verification failed" });
  }
});

// @route   POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    try {
      const existingUser = await User.findOne({
        $or: [{ email }, { username }],
      });
      if (existingUser) {
        return res
          .status(400)
          .json({ message: "User with this email or username already exists" });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        username,
        email,
        password: hashedPassword,
      });

      const token = generateToken(user);
      return res.status(201).json({
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          karma: user.karma,
          bio: user.bio,
        },
        token,
      });
    } catch (dbErr) {
      // Memory fallback if Mongoose fails to connect
      const existingMem = memoryUsers.find(
        (u) => u.email === email || u.username === username
      );
      if (existingMem) {
        return res
          .status(400)
          .json({ message: "User with this email or username already exists" });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const memUser = {
        id: "mem_" + Date.now(),
        username,
        email,
        password: hashedPassword,
        avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=" + username,
        karma: 1,
        bio: "Hello, I am using OpenCircle!",
        joinedCommunities: ["programming", "gaming"],
        savedPosts: [],
      };
      memoryUsers.push(memUser);

      const token = generateToken(memUser);
      return res.status(201).json({
        user: {
          id: memUser.id,
          username: memUser.username,
          email: memUser.email,
          avatar: memUser.avatar,
          karma: memUser.karma,
          bio: memUser.bio,
        },
        token,
      });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || "Registration failed" });
  }
});

// @route   POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    try {
      const user = await User.findOne({ email });
      if (user) {
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return res.status(400).json({ message: "Invalid email or password" });
        }
        const token = generateToken(user);
        return res.json({
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            karma: user.karma,
            bio: user.bio,
          },
          token,
        });
      }
    } catch (dbErr) {}

    // Memory check
    const memUser = memoryUsers.find((u) => u.email === email);
    if (!memUser) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, memUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = generateToken(memUser);
    return res.json({
      user: {
        id: memUser.id,
        username: memUser.username,
        email: memUser.email,
        avatar: memUser.avatar,
        karma: memUser.karma,
        bio: memUser.bio,
      },
      token,
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed" });
  }
});

// @route   GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  try {
    try {
      const user = await User.findById(req.user.id).select("-password");
      if (user) return res.json({ user });
    } catch (dbErr) {}

    const memUser = memoryUsers.find((u) => u.id === req.user.id);
    if (memUser) {
      const { password, ...userData } = memUser;
      return res.json({ user: userData });
    }

    return res.json({
      user: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=" + req.user.username,
        karma: 1,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch user" });
  }
});

export default router;
