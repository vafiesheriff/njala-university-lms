import { Router } from "express";
import multer from "multer";
import path from "node:path";
import {
  listStudentAssignments,
  submitStudentAssignment,
} from "../controllers/assignmentController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
const allowedTypes = new Set([
  ".pdf",
  ".doc",
  ".docx",
]);
const allowedMimeTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedTypes.has(extension) || !allowedMimeTypes.has(file.mimetype)) {
      const error = new Error("Only PDF, DOC, or DOCX files are accepted.");
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
});

const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "The assignment file must be 80 MB or smaller."
        : "Could not read the uploaded assignment file.";
    return res.status(status).json({ success: false, message });
  }

  if (error) {
    return res.status(error.status || 400).json({
      success: false,
      message: error.message || "Invalid assignment file.",
    });
  }

  return next();
};

router.use(requireAuth, requireRole("student"));
router.get("/", listStudentAssignments);
router.post(
  "/:assignmentId/submit",
  upload.single("file"),
  handleUploadError,
  submitStudentAssignment
);

export default router;
