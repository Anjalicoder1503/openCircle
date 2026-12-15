import express from "express";

import {
  sendRegisterOTP,
  resendRegisterOTP,
  register,
  login,
  sendForgotPasswordOTP,
  resendForgotPasswordOTP,
  verifyResetOTP,
  resetPassword,
  getMe,
  updateProfile,
} from "../controllers/authControllers.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================
// REGISTER
// ==========================

// Send first OTP
router.post("/send-register-otp", sendRegisterOTP);

// Resend OTP
router.post("/resend-register-otp", resendRegisterOTP);

// Create account
router.post("/register", register);

// ==========================
// LOGIN
// ==========================

router.post("/login", login);

// ==========================
// FORGOT PASSWORD
// ==========================

// Send reset OTP
router.post("/forgot-password/send-otp", sendForgotPasswordOTP);

// Resend reset OTP
router.post("/forgot-password/resend-otp", resendForgotPasswordOTP);

// Verify reset OTP
router.post("/forgot-password/verify-otp", verifyResetOTP);

// Change password
router.post("/forgot-password/reset", resetPassword);

import upload from "../middleware/uploadMiddleware.js";

// ==========================
// USER
// ==========================

router.get("/me", protect, getMe);
router.put(
  "/profile",
  protect,
  (req, res, next) => {
    upload.single("avatar")(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  updateProfile
);

export default router;
