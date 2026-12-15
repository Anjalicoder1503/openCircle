import mongoose from "mongoose";

// Simple Message Schema for 1-to-1 and Community Chats
const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    senderUsername: {
      type: String,
      required: true,
    },
    senderAvatar: {
      type: String,
      default: "",
    },
    // For 1-to-1 Chat: recipient User ID
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    // For Community Chat: community name (e.g., 'technology')
    communityName: {
      type: String,
      default: null,
    },
    chatType: {
      type: String,
      enum: ["direct", "community"],
      required: true,
      default: "direct",
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Message", messageSchema);
