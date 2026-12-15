import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    otp: {
      type: String,
      required: true,
    },

    purpose: {
      type: String,
      enum: ["register", "forgot-password"],
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    resendAfter: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Automatically delete expired OTP
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// One OTP per email + purpose
otpSchema.index(
  {
    email: 1,
    purpose: 1,
  },
  {
    unique: true,
  },
);

export default mongoose.model("Otp", otpSchema);
