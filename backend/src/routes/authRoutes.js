import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { body, validationResult } from "express-validator";
import User from "../models/user.js";
import {
  createStaffAccount,
  getMe,
  loginUser,
  registerLecturer,
} from "../controllers/authController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
const academicLevels = ["Year 1", "Year 2", "Year 3", "Year 4"];
const lecturerRegistrationLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many lecturer registration attempts. Try again later.",
  },
});

router.post("/login", loginUser);
router.post("/logout", (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";
  res.clearCookie("auth_token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });
  return res.status(200).json({
    success: true,
    message: "Signed out successfully.",
  });
});
router.post(
  "/register-lecturer",
  lecturerRegistrationLimit,
  registerLecturer
);
router.get("/me", requireAuth, getMe);
router.post(
  "/staff",
  requireAuth,
  requireRole("admin"),
  [
    body("fullName").isString().trim().notEmpty().isLength({ max: 120 }),
    body("email").isEmail().normalizeEmail(),
    body("phone").isString().trim().notEmpty().isLength({ max: 40 }),
    body("password").isString().isLength({ min: 8, max: 128 }),
    body("role").isIn(["lecturer", "lecture", "admin", "administrator"]),
    body("department").optional().isString().trim().isLength({ max: 120 }),
  ],
  (req, res, next) => {
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: validationErrors.array()[0].msg,
        errors: validationErrors.array(),
      });
    }
    return createStaffAccount(req, res, next);
  }
);

router.post(
  "/register",
  [
    body("fullName")
      .isString()
      .withMessage("Full name is required.")
      .bail()
      .trim()
      .notEmpty()
      .withMessage("Full name is required."),
    body("studentId")
      .isString()
      .withMessage("Student ID is required.")
      .bail()
      .trim()
      .notEmpty()
      .withMessage("Student ID is required."),
    body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
    body("phone")
      .isString()
      .withMessage("Phone number is required.")
      .bail()
      .trim()
      .notEmpty()
      .withMessage("Phone number is required."),
    body("programme")
      .optional()
      .isString()
      .withMessage("Programme must be text.")
      .bail()
      .trim()
      .isLength({ max: 120 })
      .withMessage("Programme must be 120 characters or fewer."),
    body("academicLevel")
      .isIn(academicLevels)
      .withMessage("Select a valid academic level."),
    body("password")
      .isString()
      .withMessage("Password is required.")
      .bail()
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters."),
  ],
  async (req, res, next) => {
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: validationErrors.array()[0].msg,
        errors: validationErrors.array(),
      });
    }

    const email = req.body.email.toLowerCase();
    const studentId = req.body.studentId.trim();

    try {
      const existingUser = await User.findOne({
        $or: [{ email }, { studentId }],
      })
        .select("email studentId")
        .lean();

      if (existingUser) {
        const duplicateField =
          existingUser.email === email ? "Email address" : "Student ID";
        return res.status(409).json({
          success: false,
          message: `${duplicateField} is already registered.`,
        });
      }

      const hashedPassword = await bcrypt.hash(req.body.password, 12);
      const user = await User.create({
        fullName: req.body.fullName.trim(),
        studentId,
        email,
        phone: req.body.phone.trim(),
        programme: req.body.programme?.trim() || undefined,
        academicLevel: req.body.academicLevel,
        password: hashedPassword,
        role: "student",
      });

      return res.status(201).json({
        success: true,
        message: "Student account created successfully.",
        data: {
          user: {
            id: user.id,
            fullName: user.fullName,
            studentId: user.studentId,
            email: user.email,
            phone: user.phone,
            programme: user.programme,
            academicLevel: user.academicLevel,
            role: user.role,
          },
        },
      });
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Email address or Student ID is already registered.",
        });
      }
      return next(error);
    }
  }
);

export default router;
