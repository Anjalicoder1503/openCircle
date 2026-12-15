import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    // kis community me post hai
    community: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },

    // kis user ne post kiya
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // text/image/video/link
    postType: {
      type: String,
      enum: ["text", "image", "video", "link"],
      default: "text",
    },

    // Cloudinary URL
    mediaUrl: {
      type: String,
      default: "",
    },

    // future video thumbnail ke liye
    thumbnail: {
      type: String,
      default: "",
    },

    // agar link post hai
    link: {
      type: String,
      default: "",
    },

    // Discussion, Question etc.
    flair: {
      type: String,
      default: "Discussion",
    },

    // total votes
    votes: {
      type: Number,
      default: 0,
    },

    // comments count
    commentsCount: {
      type: Number,
      default: 0,
    },

    // userId : up/down
    userVotes: {
      type: Map,
      of: String,
      default: {},
    },

    // kis kis user ne save kiya
    savedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },

  {
    timestamps: true,
  },
);

export default mongoose.model("Post", postSchema);
