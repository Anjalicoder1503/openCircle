import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";

import {
  saveOTP,
  verifyOTP,
  canResendOTP,
} from "../services/otpService.js";

import { uploadToCloudinary } from "../utils/uploadCloudinary.js";
import { sendOtpEmail } from "../utils/sendEmail.js";

// ==========================
// JWT SECRET
// ==========================

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from environment variables");
}

// ==========================
// HELPERS
// ==========================

const normalizeEmail = (email) => {
  return String(email || "")
    .trim()
    .toLowerCase();
};

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

const getUserResponse = (user) => ({
  id: user._id,
  _id: user._id,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  karma: user.karma,
  role: user.role,
  bio: user.bio,
  isVerified: user.isVerified,
  isBanned: user.isBanned,
  joinedCommunities: user.joinedCommunities || [],
  savedPosts: user.savedPosts || [],
});

// ==========================
// SEND REGISTER OTP
// ==========================

export const sendRegisterOTP = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const resendCheck = await canResendOTP(email, "register");

    if (!resendCheck.allowed) {
      return res.status(429).json({
        message: `Please wait ${resendCheck.seconds}s before requesting another OTP`,
      });
    }

    const otp = await saveOTP(email, "register");

    await sendOtpEmail(email, otp);

    return res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("SEND REGISTER OTP ERROR:", error);

    return res.status(500).json({
      message: "Failed to send registration OTP",
    });
  }
};

// ==========================
// RESEND REGISTER OTP
// ==========================

export const resendRegisterOTP = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const resendCheck = await canResendOTP(email, "register");

    if (!resendCheck.allowed) {
      return res.status(429).json({
        message: `Please wait ${resendCheck.seconds}s before requesting another OTP`,
      });
    }

    const otp = await saveOTP(email, "register");

    await sendOtpEmail(email, otp);

    return res.json({
      success: true,
      message: "OTP resent successfully",
    });
  } catch (error) {
    console.error("RESEND REGISTER OTP ERROR:", error);

    return res.status(500).json({
      message: "Failed to resend registration OTP",
    });
  }
};

// ==========================
// REGISTER
// ==========================

export const register = async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const otp = String(req.body.otp || "").trim();

    if (!username || !email || !password || !otp) {
      return res.status(400).json({
        message: "Username, email, password and OTP are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({
          message: "Email already registered",
        });
      }

      return res.status(400).json({
        message: "Username already exists",
      });
    }

    const otpResult = await verifyOTP(email, otp, "register");

    if (!otpResult.success) {
      return res.status(400).json({
        message: otpResult.message,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Role is NOT assigned here.
    // Admin/moderator roles should be managed manually in MongoDB.
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      isVerified: true,
      joinedCommunities: [],
      savedPosts: [],
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      user: getUserResponse(user),
      token,
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Username or email already exists",
      });
    }

    return res.status(500).json({
      message: "Registration failed",
    });
  }
};

// ==========================
// LOGIN
// ==========================

export const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (user.isBanned) {
      return res.status(403).json({
        message: "Your account has been banned.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user);

    return res.json({
      success: true,
      user: getUserResponse(user),
      token,
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
};

// ==========================
// SEND FORGOT PASSWORD OTP
// ==========================

export const sendForgotPasswordOTP = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });

    // Do not expose account existence.
    if (!user) {
      return res.json({
        success: true,
        message: "If the account exists, an OTP has been sent",
      });
    }

    const resendCheck = await canResendOTP(
      email,
      "forgot-password"
    );

    if (!resendCheck.allowed) {
      return res.status(429).json({
        message: `Please wait ${resendCheck.seconds}s before requesting another OTP`,
      });
    }

    const otp = await saveOTP(email, "forgot-password");

    await sendOtpEmail(email, otp);

    return res.json({
      success: true,
      message: "Reset OTP sent successfully",
    });
  } catch (error) {
    console.error("SEND FORGOT OTP ERROR:", error);

    return res.status(500).json({
      message: "Failed to send reset OTP",
    });
  }
};

// ==========================
// RESEND FORGOT PASSWORD OTP
// ==========================

export const resendForgotPasswordOTP = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.json({
        success: true,
        message: "If the account exists, an OTP has been sent",
      });
    }

    const resendCheck = await canResendOTP(
      email,
      "forgot-password"
    );

    if (!resendCheck.allowed) {
      return res.status(429).json({
        message: `Please wait ${resendCheck.seconds}s before requesting another OTP`,
      });
    }

    const otp = await saveOTP(email, "forgot-password");

    await sendOtpEmail(email, otp);

    return res.json({
      success: true,
      message: "Reset OTP resent successfully",
    });
  } catch (error) {
    console.error("RESEND FORGOT OTP ERROR:", error);

    return res.status(500).json({
      message: "Failed to resend reset OTP",
    });
  }
};

// ==========================
// VERIFY RESET OTP
// ==========================

export const verifyResetOTP = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = String(req.body.otp || "").trim();

    if (!email || !otp) {
      return res.status(400).json({
        message: "Email and OTP are required",
      });
    }

    const result = await verifyOTP(
      email,
      otp,
      "forgot-password"
    );

    if (!result.success) {
      return res.status(400).json({
        message: result.message,
      });
    }

    return res.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("VERIFY RESET OTP ERROR:", error);

    return res.status(500).json({
      message: "OTP verification failed",
    });
  }
};

// ==========================
// RESET PASSWORD
// ==========================

export const resetPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and new password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.password = await bcrypt.hash(password, 10);

    await user.save();

    return res.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);

    return res.status(500).json({
      message: "Password reset failed",
    });
  }
};

// ==========================
// CURRENT USER
// ==========================

export const getMe = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("GET ME ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch user profile",
    });
  }
};

// ==========================
// UPDATE PROFILE
// ==========================

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const { avatar, bio } = req.body;

    if (req.file) {
      const uploadedUrl = await uploadToCloudinary(req.file);
      user.avatar = uploadedUrl;
    } else if (
      avatar !== undefined &&
      typeof avatar === "string" &&
      avatar.trim() !== ""
    ) {
      user.avatar = avatar.trim();
    }

    if (bio !== undefined) {
      user.bio = String(bio).trim();
    }

    await user.save();

    return res.json({
      success: true,
      user: getUserResponse(user),
    });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);

    return res.status(500).json({
      message: "Profile update failed",
    });
  }
};