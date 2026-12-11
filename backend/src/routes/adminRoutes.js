import { Router } from "express";
import {
  createAdminAnnouncement,
  createAdminCourse,
  getAdminDashboard,
  updateAdminStudentStatus,
} from "../controllers/adminController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));
router.get("/dashboard", getAdminDashboard);
router.patch("/students/:studentId/status", updateAdminStudentStatus);
router.post("/courses", createAdminCourse);
router.post("/announcements", createAdminAnnouncement);

export default router;
