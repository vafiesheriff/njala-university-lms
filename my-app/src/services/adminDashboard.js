import { getApiData, patchApiData, postApiData } from "./apiClient";

export const getAdminDashboard = async () => {
  const dashboard = await getApiData("/admin/dashboard");
  if (
    !dashboard ||
    !Array.isArray(dashboard.students) ||
    !Array.isArray(dashboard.lecturers) ||
    !Array.isArray(dashboard.courses) ||
    !Array.isArray(dashboard.announcements) ||
    !Array.isArray(dashboard.activities) ||
    !dashboard.metrics
  ) {
    throw new Error("The administrator dashboard API returned invalid data.");
  }
  return dashboard;
};

export const createAdminStudent = (student) =>
  postApiData("/auth/register", {
    fullName: student.name,
    studentId: student.id,
    email: student.email,
    phone: student.phone,
    password: student.password,
    confirmPassword: student.password,
    programme: student.course,
    academicLevel: student.year,
  });

export const createAdminLecturer = (lecturer) =>
  postApiData("/auth/staff", {
    fullName: lecturer.name,
    email: lecturer.email,
    phone: lecturer.phone,
    password: lecturer.password,
    role: "lecturer",
    department: lecturer.department,
  });

export const createAdminCourse = (course) =>
  postApiData("/admin/courses", {
    courseCode: course.id,
    courseTitle: course.name,
    lecturerId: course.lecturer,
    description: course.description,
    academicLevel: course.year,
    semester: course.semester,
  });

export const updateAdminStudentStatus = (studentId, active) =>
  patchApiData(`/admin/students/${encodeURIComponent(studentId)}/status`, {
    active,
  });

export const createAdminAnnouncement = (announcement) =>
  postApiData("/admin/announcements", announcement);
