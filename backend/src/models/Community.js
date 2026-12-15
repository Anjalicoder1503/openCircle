import mongoose from "mongoose";

const communitySchema = new mongoose.Schema(
  {
    name: {
      type: String,

      required: true,

      unique: true,

      lowercase: true,

      trim: true,

      match: /^[a-z0-9_]+$/,
    },

    displayName: {
      type: String,

      required: true,

      trim: true,
    },

    description: {
      type: String,

      default: "",

      trim: true,

      maxlength: 500,
    },

    icon: {
      type: String,

      default: "",
    },

    banner: {
      type: String,

      default: "",
    },

    creator: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,

        ref: "User",
      },
    ],

    moderators: [
      {
        type: mongoose.Schema.Types.ObjectId,

        ref: "User",
      },
    ],

    type: {
      type: String,

      enum: ["public", "private"],

      default: "public",
    },

    membersCount: {
      type: Number,

      default: 0,
    },

    rules: [
      {
        type: String,

        trim: true,
      },
    ],

    isActive: {
      type: Boolean,

      default: true,
    },
  },

  {
    timestamps: true,
  },
);

// Automatically update count

communitySchema.pre("save", function (next) {
  if (this.isModified("members")) {
    this.membersCount = this.members.length;
  }

  next();
});

export default mongoose.model("Community", communitySchema);
