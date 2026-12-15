import { Router } from "express";
import multer from "multer";
import path from "node:path";
import {
  createLecturerAssignment,
  createLecturerNote,
  deleteLecturerAssignment,
  deleteLecturerNote,
  getLecturerAttendance,
  getLecturerDashboard,
  gradeLecturerSubmission,
  saveLecturerAttendance,
} from "../controllers/lecturerController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
const allowedTypes = new Map([
  [".pdf", new Set(["application/pdf"])],
  [".doc", new Set(["application/msword"])],
  [
    ".docx",
    new Set([
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]),
  ],
  [".ppt", new Set(["application/vnd.ms-powerpoint"])],
  [
    ".pptx",
    new Set([
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ]),
  ],
]);
const fileFilter = (req, file, callback) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const allowedMimeTypes = allowedTypes.get(extension);
  if (!allowedMimeTypes?.has(file.mimetype)) {
    const error = new Error("Choose a valid PDF, DOC, DOCX, PPT, or PPTX file.");
    error.status = 400;
    callback(error);
    return;
  }
  callback(null, true);
};
const createUploadMiddleware = (maxFileSize) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxFileSize },
    fileFilter,
  });
const assignmentUpload = createUploadMiddleware(10 * 1024 * 1024);
const lectureNoteUpload = createUploadMiddleware(20 * 1024 * 1024);
const handleUploadError = (maxFileSizeMb) => (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? `The uploaded file must be ${maxFileSizeMb} MB or smaller.`
        : "Could not read the uploaded file.";
    return res.status(status).json({ success: false, message });
  }
  if (error) {
    return res.status(error.status || 400).json({
      success: false,
      message: error.message || "Invalid uploaded file.",
    });
  }
  return next();
};

router.use(requireAuth, requireRole("lecturer"));
router.get("/dashboard", getLecturerDashboard);
router.post(
  "/assignments",
  assignmentUpload.single("file"),
  handleUploadError(10),
  createLecturerAssignment
);
router.delete("/assignments/:assignmentId", deleteLecturerAssignment);
router.post(
  "/lecture-notes",
  lectureNoteUpload.single("file"),
  handleUploadError(20),
  createLecturerNote
);
router.delete("/lecture-notes/:noteId", deleteLecturerNote);
router.post("/submissions/:submissionId/grade", gradeLecturerSubmission);
router.get("/attendance", getLecturerAttendance);
router.post("/attendance", saveLecturerAttendance);

export default router;
