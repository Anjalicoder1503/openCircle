import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    content: { type: String, required: true },
    postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
    author: { type: String, required: true },
    authorAvatar: { type: String, default: "" },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null },
    votes: { type: Number, default: 0 },
    userVotes: { type: Map, of: String, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model("Comment", commentSchema);
