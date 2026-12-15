import { Server } from "socket.io";
import Message from "../models/Message.js";
import User from "../models/User.js";

// Store active socket connections: userId -> socketId
const onlineUsers = new Map();

export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("⚡ New Socket Connection:", socket.id);

    // User joins with their userId
    socket.on("user_connected", (userId) => {
      if (userId) {
        onlineUsers.set(userId, socket.id);
        socket.userId = userId;
        io.emit("online_users", Array.from(onlineUsers.keys()));
        console.log(`👤 User connected: ${userId}`);
      }
    });

    // Join a specific room (e.g. 1-to-1 conversation room or Community room)
    socket.on("join_room", (roomId) => {
      socket.join(roomId);
      console.log(`🚪 Socket ${socket.id} joined room ${roomId}`);
    });

    // Handle sending a real-time message
    socket.on("send_message", async (data) => {
      try {
        const { senderId, senderUsername, senderAvatar, recipientId, communityName, chatType, content, roomId } = data;

        if (!content || !senderId) return;

        // Save message to MongoDB
        const newMessage = await Message.create({
          sender: senderId,
          senderUsername: senderUsername || "User",
          senderAvatar: senderAvatar || "",
          recipient: chatType === "direct" ? recipientId : null,
          communityName: chatType === "community" ? communityName : null,
          chatType: chatType || "direct",
          content,
        });

        // Broadcast message to room members
        io.to(roomId).emit("receive_message", newMessage);

        // If direct message, send notification to recipient socket if connected outside room
        if (chatType === "direct" && recipientId) {
          const recipientSocketId = onlineUsers.get(recipientId);
          if (recipientSocketId) {
            io.to(recipientSocketId).emit("new_message_notification", newMessage);
          }
        }
      } catch (error) {
        console.error("Socket send_message error:", error);
      }
    });

    // Typing indicators
    socket.on("typing", ({ roomId, username }) => {
      socket.to(roomId).emit("user_typing", { username });
    });

    socket.on("stop_typing", ({ roomId }) => {
      socket.to(roomId).emit("user_stop_typing");
    });

    // Disconnect handler
    socket.on("disconnect", () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit("online_users", Array.from(onlineUsers.keys()));
        console.log(`🔌 User disconnected: ${socket.userId}`);
      }
    });
  });

  return io;
};
