import mongoose from "mongoose";

const communitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, lowercase: true, trim: true },
    displayName: { type: String, required: true },
    description: { type: String, default: "" },
    banner: { type: String, default: "" },
    icon: { type: String, default: "" },
    membersCount: { type: Number, default: 1 },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Community", communitySchema);
