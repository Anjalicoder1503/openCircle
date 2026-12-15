import Message from "../models/Message.js";
import User from "../models/User.js";

// Get chat messages for 1-to-1 or Community
export const getMessages = async (req, res) => {
  try {
    const { chatType, recipientId, communityName } = req.query;
    const currentUserId = req.user.id;

    let query = {};

    if (chatType === "direct") {
      query = {
        chatType: "direct",
        $or: [
          { sender: currentUserId, recipient: recipientId },
          { sender: recipientId, recipient: currentUserId },
        ],
      };
    } else if (chatType === "community") {
      query = {
        chatType: "community",
        communityName: communityName?.toLowerCase(),
      };
    }

    const messages = await Message.find(query).sort({ createdAt: 1 });

    res.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("getMessages error:", error);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
};

// Get list of users available for 1-to-1 chat
export const getChatUsers = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    // Exclude current logged in user
    const users = await User.find({ _id: { $ne: currentUserId } })
      .select("username avatar email karma bio")
      .sort({ username: 1 });

    res.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("getChatUsers error:", error);
    res.status(500).json({ message: "Failed to fetch chat users" });
  }
};
