
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import { timingSafeEqual } from "node:crypto";
import generateToken from "../utils/generateToken.js";
import normalizeRole from "../utils/normalizeRole.js";

// REGISTER STUDENT
export const registerStudent = async (req, res) => {
  try {
    const {
      fullName,
      studentId,
      email,
      phone,
      password,
      confirmPassword,
      programme,
      academicLevel,
    } = req.body;

    if (
      !fullName ||
      !studentId ||
      !email ||
      !phone ||
      !password ||
      !academicLevel
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { studentId: studentId.trim() },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or student ID already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      studentId,
      email: email.toLowerCase().trim(),
      phone,
      password: hashedPassword,
      programme: programme || "Public Health Nursing Specialty",
      academicLevel,
      role: "student",
    });

    return res.status(201).json({
      success: true,
      message: "Student account created successfully.",
      token: generateToken(user._id),
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        studentId: user.studentId,
        role: user.role,
        academicLevel: user.academicLevel,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register student.",
    });
  }
};

// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password, role: requestedRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (
      requestedRole !== undefined &&
      requestedRole !== null &&
      !normalizeRole(requestedRole)
    ) {
      return res.status(400).json({
        success: false,
        message: "Select a valid account type.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const userRole = normalizeRole(user.role);
    if (!userRole) {
      return res.status(403).json({
        success: false,
        message: "This account type is not supported. Contact your administrator.",
      });
    }

    if (requestedRole && normalizeRole(requestedRole) !== userRole) {
      return res.status(403).json({
        success: false,
        message: "The selected account type does not match this account.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    const token = generateToken(user._id);
    const isProduction = process.env.NODE_ENV === "production";
    res.cookie("auth_token", token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        studentId: user.studentId,
        role: userRole,
        academicLevel: user.academicLevel,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login.",
    });
  }
};

export const createStaffAccount = async (req, res, next) => {
  const { fullName, email, phone, password, role, department } = req.body;
  const staffRole = normalizeRole(role);

  if (!fullName?.trim() || !email?.trim() || !phone?.trim() || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email, phone, and password are required.",
    });
  }

  if (fullName.trim().length > 120 || phone.trim().length > 40) {
    return res.status(400).json({
      success: false,
      message: "Name or phone number exceeds the allowed length.",
    });
  }

  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({
      success: false,
      message: "Password must be between 8 and 128 characters.",
    });
  }

  if (!["lecturer", "admin"].includes(staffRole)) {
    return res.status(400).json({
      success: false,
      message: "Staff account type must be lecturer or administrator.",
    });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail })
      .select("_id")
      .lean();

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address already exists.",
      });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: await bcrypt.hash(password, 12),
      role: staffRole,
      department:
        typeof department === "string" && department.trim()
          ? department.trim().slice(0, 120)
          : undefined,
    });

    return res.status(201).json({
      success: true,
      message: `${staffRole === "admin" ? "Administrator" : "Lecturer"} account created successfully.`,
      data: {
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: staffRole,
          department: user.department,
        },
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address already exists.",
      });
    }
    return next(error);
  }
};

export const registerLecturer = async (req, res, next) => {
  const registrationCode = process.env.LECTURER_REGISTRATION_CODE?.trim();
  if (!registrationCode) {
    return res.status(503).json({
      success: false,
      message: "Lecturer registration is not configured. Contact your administrator.",
    });
  }

  const {
    fullName,
    email,
    phone,
    password,
    confirmPassword,
    department,
    registrationCode: suppliedCode,
  } = req.body;

  const suppliedCodeBuffer =
    typeof suppliedCode === "string"
      ? Buffer.from(suppliedCode.trim())
      : Buffer.alloc(0);
  const registrationCodeBuffer = Buffer.from(registrationCode);
  if (
    suppliedCodeBuffer.length !== registrationCodeBuffer.length ||
    !timingSafeEqual(suppliedCodeBuffer, registrationCodeBuffer)
  ) {
    return res.status(403).json({
      success: false,
      message: "The lecturer registration code is invalid.",
    });
  }

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    fullName.trim().length > 120 ||
    typeof email !== "string" ||
    typeof phone !== "string" ||
    !phone.trim() ||
    phone.trim().length > 40 ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid name, email, phone number, and password.",
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid email address.",
    });
  }

  try {
    const existingAccount = await User.exists({ email: normalizedEmail });
    if (existingAccount) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address already exists.",
      });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: await bcrypt.hash(password, 12),
      role: "lecturer",
      department:
        typeof department === "string" && department.trim()
          ? department.trim().slice(0, 120)
          : undefined,
    });

    return res.status(201).json({
      success: true,
      message: "Lecturer account created successfully. You can now sign in.",
      data: {
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          department: user.department,
        },
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address already exists.",
      });
    }
    return next(error);
  }
};

// GET LOGGED-IN USER
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile.",
    });
  }
};
