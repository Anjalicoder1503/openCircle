import Report from "../models/Report.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";

// CREATE REPORT (Any logged in user)
export const createReport = async (req, res) => {
  try {
    const { targetType, targetId, reason } = req.body;
    const userId = req.user.id || req.user._id;

    if (!targetType || !targetId || !reason || !reason.trim()) {
      return res.status(400).json({ message: "Target type, target ID, and reason are required" });
    }

    if (!["post", "comment"].includes(targetType)) {
      return res.status(400).json({ message: "Target type must be post or comment" });
    }

    const report = await Report.create({
      reporter: userId,
      targetType,
      targetId,
      reason: reason.trim(),
      status: "pending",
    });

    res.status(201).json({
      message: "Report submitted successfully",
      report,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL REPORTS (Admin only)
export const getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("reporter", "username email")
      .sort({ createdAt: -1 });

    // Optionally populate target items if available
    const detailedReports = await Promise.all(
      reports.map(async (r) => {
        const obj = r.toObject();
        if (r.targetType === "post") {
          obj.targetContent = await Post.findById(r.targetId)
            .select("title description author")
            .populate("author", "username");
        } else if (r.targetType === "comment") {
          obj.targetContent = await Comment.findById(r.targetId)
            .select("content author")
            .populate("author", "username");
        }
        return obj;
      })
    );

    res.json(detailedReports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// RESOLVE OR DISMISS REPORT (Admin only)
export const resolveReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'resolved' or 'dismissed'

    if (!["resolved", "dismissed"].includes(status)) {
      return res.status(400).json({ message: "Status must be resolved or dismissed" });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    report.status = status;
    await report.save();

    res.json({
      message: `Report marked as ${status}`,
      report,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
