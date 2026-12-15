import Community from "../models/Community.js";
import User from "../models/User.js";
import { uploadToCloudinary } from "../utils/uploadCloudinary.js";

// Helper to get User ID safely from JWT token object
const getUserId = (req) => req.user?.id || req.user?._id;

// =================================
// GET ALL COMMUNITIES
// =================================
export const getCommunities = async (req, res) => {
  try {
    const { search } = req.query;
    let filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const communities = await Community.find(filter)
      .sort({ createdAt: -1 })
      .populate("creator", "username avatar");

    res.status(200).json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =================================
// GET COMMUNITY BY NAME
// =================================
export const getCommunityByName = async (req, res) => {
  try {
    const community = await Community.findOne({
      name: req.params.name.toLowerCase(),
    }).populate("creator", "username avatar");

    if (!community) {
      return res.status(404).json({ message: "Community not found" });
    }

    res.status(200).json(community);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =================================
// CREATE COMMUNITY
// =================================
export const createCommunity = async (req, res) => {
  try {
    const { name, description, type } = req.body;
    const userId = getUserId(req);

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Community name is required" });
    }

    const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, "");

    const existing = await Community.findOne({ name: cleanName });

    if (existing) {
      return res.status(400).json({ message: "Community already exists" });
    }

    let icon = "";
    let banner = "";

    if (req.files?.icon) {
      icon = await uploadToCloudinary(req.files.icon[0]);
    }

    if (req.files?.banner) {
      banner = await uploadToCloudinary(req.files.banner[0]);
    }

    const community = await Community.create({
      name: cleanName,
      displayName: `r/${cleanName}`,
      description: description || "",
      type: type || "public",
      icon,
      banner,
      creator: userId,
      members: [userId],
      membersCount: 1,
    });

    // Update Creator's joinedCommunities
    await User.findByIdAndUpdate(userId, {
      $addToSet: { joinedCommunities: community._id },
    });

    res.status(201).json({
      message: "Community created successfully",
      community,
    });
  } catch (error) {
    console.error("CREATE COMMUNITY ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// =================================
// JOIN COMMUNITY
// =================================
export const joinCommunity = async (req, res) => {
  try {
    const userId = getUserId(req);
    const community = await Community.findOne({
      name: req.params.name.toLowerCase(),
    });

    if (!community) {
      return res.status(404).json({ message: "Community not found" });
    }

    const alreadyJoined = community.members.some(
      (member) => member.toString() === userId.toString()
    );

    if (alreadyJoined) {
      return res.status(400).json({ message: "Already joined" });
    }

    community.members.push(userId);
    community.membersCount = community.members.length;
    await community.save();

    // Update User document
    await User.findByIdAndUpdate(userId, {
      $addToSet: { joinedCommunities: community._id },
    });

    res.status(200).json({
      message: "Joined community",
      community,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =================================
// LEAVE COMMUNITY
// =================================
export const leaveCommunity = async (req, res) => {
  try {
    const userId = getUserId(req);
    const community = await Community.findOne({
      name: req.params.name.toLowerCase(),
    });

    if (!community) {
      return res.status(404).json({ message: "Community not found" });
    }

    if (community.creator.toString() === userId.toString()) {
      return res.status(400).json({ message: "Creator cannot leave community" });
    }

    community.members = community.members.filter(
      (member) => member.toString() !== userId.toString()
    );

    community.membersCount = community.members.length;
    await community.save();

    // Update User document
    await User.findByIdAndUpdate(userId, {
      $pull: { joinedCommunities: community._id },
    });

    res.status(200).json({
      message: "Left community",
      community,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
