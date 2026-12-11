import { Router } from "express";
import multer from "multer";
import path from "node:path";
import {
  downloadAcademicResultFile,
  listAcademicResults,
  listResultStudents,
  listStudentAcademicResults,
  publishGeneratedAcademicResult,
  publishUploadedAcademicResult,
  saveAcademicResult,
  withdrawAcademicResult,
} from "../controllers/academicResultController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (
      extension !== ".pdf" ||
      file.mimetype !== "application/pdf"
    ) {
      const error = new Error("Only PDF result files are accepted.");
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
    return res.status(status).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "The result PDF must be 10 MB or smaller."
          : "Could not read the result PDF.",
    });
  }
  if (error) {
    return res.status(error.status || 400).json({
      success: false,
      message: error.message || "Invalid result PDF.",
    });
  }
  return next();
};

router.use(requireAuth);
router.get("/students", requireRole("admin"), listResultStudents);
router.get("/me", requireRole("student"), listStudentAcademicResults);
router.get("/", requireRole("admin"), listAcademicResults);
router.get(
  "/:resultId/file",
  requireRole("admin", "student"),
  downloadAcademicResultFile
);
router.post("/", requireRole("admin"), saveAcademicResult);
router.post(
  "/upload",
  requireRole("admin"),
  upload.single("file"),
  handleUploadError,
  publishUploadedAcademicResult
);
router.post(
  "/:resultId/publish",
  requireRole("admin"),
  upload.single("file"),
  handleUploadError,
  publishGeneratedAcademicResult
);
router.post(
  "/:resultId/withdraw",
  requireRole("admin"),
  withdrawAcademicResult
);

export default router;
