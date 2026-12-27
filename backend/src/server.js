
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import http from "http";
import cors from "cors";

import { connectDB } from "./config/db.js";
import { initSocket } from "./config/socket.js";

import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

// ===============================
// SOCKET.IO
// ===============================

initSocket(server);

// ===============================
// MIDDLEWARES
// ===============================

const allowedOrigins = [
  "http://localhost:5173",
  "https://open-circle-pi.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

app.use(express.json());

// ===============================
// STATIC FILES
// ===============================

app.use("/uploads", express.static("uploads"));

// ===============================
// API ROUTES
// ===============================

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/communities", communityRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reports", reportRoutes);

// ===============================
// HEALTH CHECK
// ===============================

app.get("/", (req, res) => {
  res.json({
    message: "OpenCircle API running with Socket.IO support",
  });
});

// ===============================
// ERROR HANDLER
// ===============================

app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      message: "File is too large. Maximum allowed size is 50 MB.",
    });
  }

  return res.status(500).json({
    message: err.message || "Server error",
  });
});

// ===============================
// START SERVER
// ===============================

const startServer = async () => {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`OpenCircle Backend Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
