import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Community from "../models/Community.js";
import Report from "../models/Report.js";

// GET ADMIN DASHBOARD STATS
export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const totalComments = await Comment.countDocuments();
    const totalCommunities = await Community.countDocuments();
    const totalReports = await Report.countDocuments({ status: "pending" });

    res.json({
      totalUsers,
      totalPosts,
      totalComments,
      totalCommunities,
      totalReports,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET USERS LIST (Admin)
export const getUsers = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// TOGGLE BAN USER
export const toggleBanUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "admin") {
      return res.status(400).json({ message: "Cannot ban an admin user" });
    }

    user.isBanned = !user.isBanned;
    await user.save();

    res.json({
      message: `User ${user.isBanned ? "banned" : "unbanned"} successfully`,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        isBanned: user.isBanned,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE USER ROLE
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["user", "moderator", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role specified" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.role = role;
    await user.save();

    res.json({
      message: "User role updated successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE POST ADMIN
export const deletePostAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    res.json({ message: "Post deleted by admin" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE COMMENT ADMIN
export const deleteCommentAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const postId = comment.post;
    await comment.deleteOne();
    await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: -1 } });

    res.json({ message: "Comment deleted by admin" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL COMMENTS (Admin Moderation)
export const getCommentsAdmin = async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate("author", "username email avatar")
      .populate("post", "title")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL COMMUNITIES (Admin Moderation)
export const getCommunitiesAdmin = async (req, res) => {
  try {
    const communities = await Community.find()
      .populate("creator", "username email")
      .sort({ createdAt: -1 });

    res.json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE COMMUNITY ADMIN
export const deleteCommunityAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const community = await Community.findById(id);

    if (!community) {
      return res.status(404).json({ message: "Community not found" });
    }

    const posts = await Post.find({ community: community._id });
    const postIds = posts.map((p) => p._id);

    await Comment.deleteMany({ post: { $in: postIds } });
    await Post.deleteMany({ community: community._id });
    await community.deleteOne();

    res.json({ message: "Community deleted by admin" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
