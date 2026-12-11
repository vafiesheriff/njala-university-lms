import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";
import LectureNote from "../models/LectureNote.js";

const router = Router();
const academicLevels = ["Year 1", "Year 2", "Year 3", "Year 4"];

router.use(requireAuth, requireRole("student"));

router.get("/", async (req, res) => {
  const { courseId } = req.query;
  const academicLevel = req.user.academicLevel;
  if (!academicLevels.includes(academicLevel)) {
    return res.status(409).json({
      success: false,
      message: "Your account needs a valid academic level to view lecture materials.",
    });
  }

  const filter = { isPublished: true, academicLevel };
  if (courseId !== undefined) {
    if (
      typeof courseId !== "string" ||
      !mongoose.isValidObjectId(courseId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    filter.course = courseId;
  }

  const lectureNotes = await LectureNote.find(filter)
    .populate("course", "courseTitle courseCode academicLevel")
    .populate("lecturer", "fullName")
    .sort({ createdAt: -1 })
    .lean();

  return res.json({ success: true, data: lectureNotes });
});

router.get("/:noteId/file", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.noteId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid lecture material ID.",
    });
  }

  if (!academicLevels.includes(req.user.academicLevel)) {
    return res.status(409).json({
      success: false,
      message: "Your account needs a valid academic level to view lecture materials.",
    });
  }

  const disposition = req.query.disposition || "attachment";
  if (!["inline", "attachment"].includes(disposition)) {
    return res.status(400).json({
      success: false,
      message: "Invalid lecture file disposition.",
    });
  }

  const note = await LectureNote.findOne({
    _id: req.params.noteId,
    isPublished: true,
    academicLevel: req.user.academicLevel,
  }).lean();
  if (!note) {
    return res.status(404).json({
      success: false,
      message: "Lecture material not found.",
    });
  }

  let sourceUrl;
  try {
    sourceUrl = new URL(note.fileUrl);
  } catch {
    return res.status(502).json({
      success: false,
      message: "The lecture file URL is invalid.",
    });
  }
  if (
    sourceUrl.protocol !== "https:" ||
    sourceUrl.hostname !== "res.cloudinary.com"
  ) {
    return res.status(502).json({
      success: false,
      message: "The lecture file is not available from approved storage.",
    });
  }

  const fileResponse = await fetch(sourceUrl);
  if (!fileResponse.ok) {
    return res.status(502).json({
      success: false,
      message: "Could not retrieve the uploaded lecture file.",
    });
  }

  const fileBuffer = Buffer.from(await fileResponse.arrayBuffer());
  if (
    note.fileType === "PDF" &&
    fileBuffer.subarray(0, 5).toString("ascii") !== "%PDF-"
  ) {
    return res.status(502).json({
      success: false,
      message: "The uploaded lecture file is not a valid PDF.",
    });
  }

  const safeFileName = String(note.fileName || "lecture-material")
    .replace(/[\r\n"\\]/g, "_")
    .slice(0, 180);
  const canViewInline = disposition === "inline" && note.fileType === "PDF";
  const contentTypes = {
    PDF: "application/pdf",
    PPT: "application/vnd.ms-powerpoint",
    PPTX: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    DOC: "application/msword",
    DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  };

  res.set("Cache-Control", "no-store");
  res.set("X-Content-Type-Options", "nosniff");
  if (canViewInline) {
    res.set("Content-Disposition", `inline; filename="${safeFileName}"`);
  } else {
    res.attachment(safeFileName);
  }
  res.type(contentTypes[note.fileType] || "application/octet-stream");
  return res.send(fileBuffer);
});

export default router;
