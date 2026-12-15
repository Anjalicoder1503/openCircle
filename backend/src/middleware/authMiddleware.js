import jwt from "jsonwebtoken";
import User from "../models/User.js";

// JWT secret .env se hi lena hai.
// Agar secret missing hai to server ko clear error dena chahiye.
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in environment variables");
}

// ========================================
// PROTECT ROUTES
// ========================================

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check karo ki Authorization header hai ya nahi
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not authorized. Token missing",
      });
    }

    // "Bearer TOKEN" se sirf token nikalo
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Not authorized. Token missing",
      });
    }

    // Token verify karo
    const decoded = jwt.verify(token, JWT_SECRET);

    // Token ke andar user id se user find karo
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // Banned user protected features use nahi kar sakta
    if (user.isBanned) {
      return res.status(403).json({
        message: "Your account has been banned.",
      });
    }

    // User ko request ke andar save karo
    req.user = user;

    next();
  } catch (error) {
    console.error("AUTH ERROR:", error.message);

    // Token expire ho gaya
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Token expired. Please login again.",
      });
    }

    // Token invalid hai
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        message: "Invalid token. Please login again.",
      });
    }

    // Baaki authentication errors
    return res.status(401).json({
      message: "Authentication failed",
    });
  }
};

// ========================================
// ADMIN CHECK
// ========================================

export const requireAdmin = (req, res, next) => {
  // protect middleware pehle req.user set karega
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  // Admin role database se check hoga
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin authorization required",
    });
  }

  next();
};

// ========================================
// OPTIONAL USER
// ========================================
// Ye middleware un routes ke liye hai jahan
// login optional hai.

export const extractUserOptional = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Agar token nahi hai to bhi request continue hogi
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next();
    }

    // Token verify karo
    const decoded = jwt.verify(token, JWT_SECRET);

    // User find karo
    const user = await User.findById(decoded.id);

    // Valid aur non-banned user hai to request mein attach karo
    if (user && !user.isBanned) {
      req.user = user;
    }
  } catch (error) {
    // Optional authentication hai,
    // isliye invalid token par request ko block nahi karna.
    console.log("Optional auth ignored:", error.message);
  }

  next();
};