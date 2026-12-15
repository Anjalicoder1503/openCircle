import Otp from "../models/Otp.js";

const OTP_EXPIRY_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 30;

export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const saveOTP = async (email, purpose) => {
  const cleanEmail = email.toLowerCase().trim();

  const otp = generateOTP();

  const expiresAt = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  );

  const resendAfter = new Date(
    Date.now() + RESEND_COOLDOWN_SECONDS * 1000
  );

  await Otp.findOneAndUpdate(
    {
      email: cleanEmail,
      purpose,
    },
    {
      email: cleanEmail,
      purpose,
      otp,
      expiresAt,
      resendAfter,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  return otp;
};

export const canResendOTP = async (email, purpose) => {
  const cleanEmail = email.toLowerCase().trim();

  const record = await Otp.findOne({
    email: cleanEmail,
    purpose,
  });

  if (!record) {
    return {
      allowed: true,
    };
  }

  if (record.resendAfter && new Date() < record.resendAfter) {
    return {
      allowed: false,
      seconds: Math.ceil(
        (record.resendAfter.getTime() - Date.now()) / 1000
      ),
    };
  }

  return {
    allowed: true,
  };
};

export const verifyOTP = async (email, otp, purpose) => {
  const cleanEmail = email.toLowerCase().trim();
  const cleanOTP = String(otp).trim();

  const record = await Otp.findOne({
    email: cleanEmail,
    purpose,
  });

  if (!record) {
    return {
      success: false,
      message: "OTP not found or already used",
    };
  }

  if (!record.expiresAt || new Date() > record.expiresAt) {
    await record.deleteOne();

    return {
      success: false,
      message: "OTP expired",
    };
  }

  if (String(record.otp) !== cleanOTP) {
    return {
      success: false,
      message: "Invalid OTP",
    };
  }

  await record.deleteOne();

  return {
    success: true,
  };
};