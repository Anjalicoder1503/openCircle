// backend/routes/communityRoutes.js

import express from "express";

import {
  getCommunities,
  getCommunityByName,
  createCommunity,
  joinCommunity,
  leaveCommunity,
} from "../controllers/communityController.js";

import { protect } from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// ======================================
// GET ALL COMMUNITIES
// Public
// ======================================

router.get("/", getCommunities);

// ======================================
// CREATE COMMUNITY
// Private
// ======================================

router.post(
  "/",
  protect,

  upload.fields([
    {
      name: "icon",
      maxCount: 1,
    },

    {
      name: "banner",
      maxCount: 1,
    },
  ]),

  createCommunity,
);

// ======================================
// JOIN COMMUNITY
// Private
// ======================================

router.post("/:name/join", protect, joinCommunity);

// ======================================
// LEAVE COMMUNITY
// Private
// ======================================

router.post("/:name/leave", protect, leaveCommunity);

// ======================================
// GET COMMUNITY BY NAME
// Public
// Always keep LAST
// ======================================

router.get("/:name", getCommunityByName);

export default router;
