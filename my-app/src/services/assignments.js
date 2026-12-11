import { getApiData, uploadApiData } from "./apiClient";

export const listStudentAssignments = async () => {
  const assignments = await getApiData("/assignments");
  if (!Array.isArray(assignments)) {
    throw new Error("The assignments API returned an invalid data set.");
  }
  return assignments;
};

export const submitStudentAssignment = (assignmentId, file) => {
  const formData = new FormData();
  formData.append("file", file);

  return uploadApiData(
    `/assignments/${encodeURIComponent(assignmentId)}/submit`,
    formData
  );
};
