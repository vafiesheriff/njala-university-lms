import { Router } from "express";
import Notification from "../models/Notification.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireRole("student"));

router.get("/", async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id,
    })
      .populate("course", "courseCode courseTitle")
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    return res.json({ success: true, data: notifications });
  } catch (error) {
    return next(error);
  }
});

router.patch("/read", async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { recipient: req.user._id, readAt: null },
      { $set: { readAt: new Date() } }
    );

    return res.json({
      success: true,
      data: { updatedCount: result.modifiedCount },
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
