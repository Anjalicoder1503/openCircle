import Comment from "../models/Comment.js";
import Post from "../models/Post.js";

// GET COMMENTS FOR A POST
export const getCommentsByPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const comments = await Comment.find({ post: postId })
      .populate("author", "username avatar")
      .sort({ createdAt: -1 });

    const formatted = comments.map((c) => {
      const obj = c.toObject();
      let userVote = null;
      if (req.user && c.userVotes) {
        const userIdStr = (req.user.id || req.user._id).toString();
        userVote = c.userVotes.get
          ? c.userVotes.get(userIdStr)
          : c.userVotes[userIdStr] || null;
      }
      return {
        ...obj,
        id: c._id,
        userVote,
        author: c.author?.username || "anonymous",
        authorAvatar: c.author?.avatar || "",
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error("GET COMMENTS ERROR:", error);
    res.status(500).json({ message: "Failed to fetch comments" });
  }
};

// CREATE COMMENT
export const createComment = async (req, res) => {
  try {
    const { postId, content, parentComment } = req.body;
    const userId = req.user.id || req.user._id;

    if (!postId || !content || !content.trim()) {
      return res.status(400).json({ message: "Post ID and content required" });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const comment = await Comment.create({
      content: content.trim(),
      post: postId,
      author: userId,
      parentComment: parentComment || null,
      votes: 0,
      userVotes: {},
    });

    // Increment commentsCount on Post
    post.commentsCount = (post.commentsCount || 0) + 1;
    await post.save();

    const populated = await Comment.findById(comment._id).populate(
      "author",
      "username avatar"
    );

    const obj = populated.toObject();
    res.status(201).json({
      ...obj,
      id: populated._id,
      author: populated.author?.username || "anonymous",
      authorAvatar: populated.author?.avatar || "",
    });
  } catch (error) {
    console.error("CREATE COMMENT ERROR:", error);
    res.status(500).json({ message: error.message || "Failed to post comment" });
  }
};

// DELETE COMMENT (OWNER OR ADMIN)
export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id || req.user._id;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const isOwner = comment.author.toString() === userId.toString();
    const isAdmin = req.user?.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this comment" });
    }

    const postId = comment.post;
    await comment.deleteOne();

    // Decrement commentsCount on Post
    await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: -1 } });

    res.json({ message: "Comment deleted successfully", id });
  } catch (error) {
    console.error("DELETE COMMENT ERROR:", error);
    res.status(500).json({ message: error.message || "Failed to delete comment" });
  }
};

// VOTE COMMENT
export const voteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // 'up' or 'down'
    const userId = (req.user.id || req.user._id).toString();

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (!comment.userVotes) comment.userVotes = new Map();

    const oldVote = comment.userVotes.get(userId);

    if (type === "up") {
      if (oldVote === "up") {
        comment.votes--;
        comment.userVotes.delete(userId);
      } else if (oldVote === "down") {
        comment.votes += 2;
        comment.userVotes.set(userId, "up");
      } else {
        comment.votes++;
        comment.userVotes.set(userId, "up");
      }
    } else if (type === "down") {
      if (oldVote === "down") {
        comment.votes++;
        comment.userVotes.delete(userId);
      } else if (oldVote === "up") {
        comment.votes -= 2;
        comment.userVotes.set(userId, "down");
      } else {
        comment.votes--;
        comment.userVotes.set(userId, "down");
      }
    }

    await comment.save();

    const populated = await Comment.findById(comment._id).populate(
      "author",
      "username avatar"
    );

    const obj = populated.toObject();
    res.json({
      ...obj,
      id: populated._id,
      userVote: comment.userVotes.get(userId) || null,
      author: populated.author?.username || "anonymous",
      authorAvatar: populated.author?.avatar || "",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
