import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    community: { type: String, required: true },
    author: { type: String, required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    image: { type: String, default: "" },
    link: { type: String, default: "" },
    flair: { type: String, default: "" },
    postType: { type: String, enum: ["text", "image", "link"], default: "text" },
    votes: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    userVotes: { type: Map, of: String, default: {} }, // userId -> "up" | "down"
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);
