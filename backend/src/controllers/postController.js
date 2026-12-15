import Post from "../models/Post.js";
import Community from "../models/Community.js";
import User from "../models/User.js";
import Comment from "../models/Comment.js";
import { uploadToCloudinary } from "../utils/uploadCloudinary.js";

// Helper to get User ID safely from JWT token object
const getUserId = (req) => req.user?.id || req.user?._id;

// Helper to format post with user-specific state
const formatPost = (postDoc, reqUser) => {
  const postObj = postDoc.toObject ? postDoc.toObject() : { ...postDoc };
  if (reqUser) {
    const userIdStr = (reqUser.id || reqUser._id).toString();
    const userVoteMap = postDoc.userVotes;
    let vote = null;
    if (userVoteMap && typeof userVoteMap.get === "function") {
      vote = userVoteMap.get(userIdStr) || null;
    } else if (userVoteMap && userVoteMap[userIdStr]) {
      vote = userVoteMap[userIdStr];
    }
    postObj.userVote = vote;
    postObj.isSaved = reqUser.savedPosts?.some(
      (id) => id.toString() === postObj._id.toString()
    ) || false;
  } else {
    postObj.userVote = null;
    postObj.isSaved = false;
  }
  return postObj;
};

// ===============================
// GET ALL POSTS (With Search & Pagination)
// ===============================
export const getPosts = async (req, res) => {
  try {
    const { community, search, page = 1, limit = 20 } = req.query;
    let filter = {};

    if (community) {
      const communityData = await Community.findOne({ name: community.toLowerCase() });
      if (communityData) {
        filter.community = communityData._id;
      } else {
        return res.json([]);
      }
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const posts = await Post.find(filter)
      .populate("author", "username avatar")
      .populate("community", "name icon")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const formattedPosts = posts.map((p) => formatPost(p, req.user));

    res.json(formattedPosts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// GET SINGLE POST
// ===============================
export const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "username avatar")
      .populate("community", "name icon");

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json(formatPost(post, req.user));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// CREATE POST
// ===============================
export const createPost = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { title, description, community, postType, link, flair } = req.body;

    if (!title || !community) {
      return res.status(400).json({ message: "Title and community required" });
    }

    const communityData = await Community.findOne({ name: community.toLowerCase() });

    if (!communityData) {
      return res.status(404).json({ message: "Community not found" });
    }

    let mediaUrl = "";
    if (req.file) {
      mediaUrl = await uploadToCloudinary(req.file);
    }

    const post = await Post.create({
      title,
      description: description || "",
      community: communityData._id,
      author: userId,
      postType: postType || "text",
      mediaUrl,
      link: link || "",
      flair: flair || "Discussion",
      votes: 0,
      userVotes: {},
    });

    // Increment User Karma
    await User.findByIdAndUpdate(userId, { $inc: { karma: 1 } });

    const populatedPost = await Post.findById(post._id)
      .populate("author", "username avatar")
      .populate("community", "name icon");

    res.status(201).json(formatPost(populatedPost, req.user));
  } catch (error) {
    console.error("CREATE POST ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// UPDATE POST (OWNER OR ADMIN)
// ===============================
export const updatePost = async (req, res) => {
  try {
    const userId = getUserId(req);
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const isOwner = post.author.toString() === userId.toString();
    const isAdmin = req.user?.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to edit this post" });
    }

    if (req.body.title !== undefined) post.title = req.body.title;
    if (req.body.description !== undefined) post.description = req.body.description;
    if (req.body.flair !== undefined) post.flair = req.body.flair;

    if (req.file) {
      post.mediaUrl = await uploadToCloudinary(req.file);
    } else if (req.body.mediaUrl !== undefined) {
      post.mediaUrl = req.body.mediaUrl;
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate("author", "username avatar")
      .populate("community", "name icon");

    res.json(formatPost(updatedPost, req.user));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// DELETE POST (OWNER OR ADMIN)
// ===============================
export const deletePost = async (req, res) => {
  try {
    const userId = getUserId(req);
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const isOwner = post.author.toString() === userId.toString();
    const isAdmin = req.user?.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this post" });
    }

    // Delete associated comments
    await Comment.deleteMany({ post: post._id });

    await post.deleteOne();

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// VOTE POST
// ===============================
export const votePost = async (req, res) => {
  try {
    const userId = getUserId(req).toString();
    const { type } = req.body;

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (!post.userVotes) {
      post.userVotes = new Map();
    }

    const oldVote = post.userVotes.get(userId);

    if (type === "up") {
      if (oldVote === "up") {
        post.votes--;
        post.userVotes.delete(userId);
      } else if (oldVote === "down") {
        post.votes += 2;
        post.userVotes.set(userId, "up");
      } else {
        post.votes++;
        post.userVotes.set(userId, "up");
      }
    }

    if (type === "down") {
      if (oldVote === "down") {
        post.votes++;
        post.userVotes.delete(userId);
      } else if (oldVote === "up") {
        post.votes -= 2;
        post.userVotes.set(userId, "down");
      } else {
        post.votes--;
        post.userVotes.set(userId, "down");
      }
    }

    await post.save();

    const populatedPost = await Post.findById(post._id)
      .populate("author", "username avatar")
      .populate("community", "name icon");

    res.json(formatPost(populatedPost, req.user));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// SAVE POST
// ===============================
export const savePost = async (req, res) => {
  try {
    const userId = getUserId(req);
    const postId = req.params.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const alreadySaved = user.savedPosts?.some(
      (id) => id.toString() === postId.toString()
    );

    if (alreadySaved) {
      user.savedPosts = user.savedPosts.filter(
        (id) => id.toString() !== postId.toString()
      );
    } else {
      user.savedPosts = user.savedPosts || [];
      user.savedPosts.push(postId);
    }

    await user.save();

    res.json({
      message: alreadySaved ? "Post unsaved" : "Post saved",
      saved: !alreadySaved,
      savedPosts: user.savedPosts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// GET SAVED POSTS FOR LOGGED IN USER
// ===============================
export const getSavedPosts = async (req, res) => {
  try {
    const userId = getUserId(req);
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const savedPosts = await Post.find({ _id: { $in: user.savedPosts || [] } })
      .populate("author", "username avatar")
      .populate("community", "name icon")
      .sort({ createdAt: -1 });

    const formattedPosts = savedPosts.map((p) => formatPost(p, req.user));

    res.json(formattedPosts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

