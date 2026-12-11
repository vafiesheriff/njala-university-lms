import {
  deleteApiData,
  getApiData,
  postApiData,
  uploadApiData,
} from "./apiClient";

export const getLecturerDashboard = async () => {
  const dashboard = await getApiData("/lecturer/dashboard");
  if (
    !dashboard ||
    !Array.isArray(dashboard.courses) ||
    !Array.isArray(dashboard.assignments) ||
    !Array.isArray(dashboard.submissions) ||
    !Array.isArray(dashboard.lectureNotes)
  ) {
    throw new Error("The lecturer dashboard API returned invalid data.");
  }
  return dashboard;
};

export const createLecturerAssignment = (assignment) => {
  const formData = new FormData();
  formData.append("title", assignment.title);
  formData.append("description", assignment.description);
  formData.append("courseId", assignment.course);
  formData.append("dueDate", assignment.deadline);
  formData.append("totalMarks", String(assignment.totalMarks));
  formData.append("file", assignment.file);
  return uploadApiData("/lecturer/assignments", formData);
};

export const deleteLecturerAssignment = (assignmentId) =>
  deleteApiData(
    `/lecturer/assignments/${encodeURIComponent(assignmentId)}`
  );

export const createLecturerNote = (material) => {
  const formData = new FormData();
  formData.append("title", material.title);
  formData.append("courseId", material.course);
  formData.append("file", material.file);
  return uploadApiData("/lecturer/lecture-notes", formData);
};

export const deleteLecturerNote = (noteId) =>
  deleteApiData(`/lecturer/lecture-notes/${encodeURIComponent(noteId)}`);

export const gradeLecturerSubmission = (submissionId, grade) =>
  postApiData(
    `/lecturer/submissions/${encodeURIComponent(submissionId)}/grade`,
    grade
  );

export const getLecturerAttendance = async ({ courseId, date }) => {
  const query = new URLSearchParams({ courseId, date });
  const records = await getApiData(`/lecturer/attendance?${query}`);
  if (!Array.isArray(records)) {
    throw new Error("The attendance API returned invalid data.");
  }
  return records;
};

export const saveLecturerAttendance = (register) =>
  postApiData("/lecturer/attendance", register);
