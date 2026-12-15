import "./config/loadEnv.js";
import express from "express";
import cookieParser from "cookie-parser";
import corsMiddleware from "./middleware/corsMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import academicResultRoutes from "./routes/academicResultRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import lectureNoteRoutes from "./routes/lectureNoteRoutes.js";
import lecturerRoutes from "./routes/lecturerRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const app = express();

app.use(corsMiddleware);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/results", academicResultRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/lecture-notes", lectureNoteRoutes);
app.use("/api/lecturer", lecturerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Njala University Nursing LMS API is running",
  });
});

app.use((error, req, res, next) => {
  console.error("API request failed.", error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  return res.status(status).json({
    success: false,
    message:
      status >= 500
        ? "An unexpected server error occurred."
        : error.message || "The request could not be completed.",
  });
});

export default app;