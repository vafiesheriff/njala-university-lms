import {
  downloadApiFile,
  getApiFile,
  getApiData,
  postApiData,
  uploadApiData,
} from "./apiClient";

const requireArray = (value, message) => {
  if (!Array.isArray(value)) {
    throw new Error(message);
  }
  return value;
};

export const listAcademicResults = async () =>
  requireArray(
    await getApiData("/results"),
    "The results API returned invalid data."
  );

export const listResultStudents = async () =>
  requireArray(
    await getApiData("/results/students"),
    "The students API returned invalid data."
  );

export const listPublishedResults = async () =>
  requireArray(
    await getApiData("/results/me"),
    "The results API returned invalid data."
  );

export const saveAcademicResult = async (result) => {
  const response = await postApiData("/results", result);
  return response.data?.result;
};

export const publishUploadedResult = (resultDetails, file) => {
  const formData = new FormData();
  formData.append("student", resultDetails.student || resultDetails.studentId);
  formData.append("academicYear", resultDetails.academicYear);
  formData.append("semester", resultDetails.semester);
  formData.append("file", file);
  return uploadApiData("/results/upload", formData);
};

export const publishGeneratedAcademicResult = (resultId, file) => {
  const formData = new FormData();
  formData.append("file", file);
  return uploadApiData(
    `/results/${encodeURIComponent(resultId)}/publish`,
    formData
  );
};

export const withdrawPublishedResult = (resultId) =>
  postApiData(`/results/${encodeURIComponent(resultId)}/withdraw`, {});

export const downloadResultPdf = async (result) => {
  if (result?.file instanceof Blob) {
    const url = URL.createObjectURL(result.file);
    const link = document.createElement("a");
    link.href = url;
    link.download = result.fileName || "academic-result.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  if (result?._id && result.hasFile) {
    await downloadApiFile(
      `/results/${encodeURIComponent(result._id)}/file`,
      result.fileName
    );
    return;
  }

  throw new Error("The result PDF file is missing.");
};

export const getResultPdf = (resultId) =>
  getApiFile(
    `/results/${encodeURIComponent(resultId)}/file?disposition=inline`
  );

export const savePublishedResult = (publication) => {
  const sourceResultId = publication.sourceResultId;
  const file =
    publication.file instanceof File
      ? publication.file
      : new File([publication.file], publication.fileName || "academic-result.pdf", {
          type: publication.file?.type || "application/pdf",
        });

  if (sourceResultId && /^[\da-f]{24}$/i.test(sourceResultId)) {
    return publishGeneratedAcademicResult(sourceResultId, file);
  }
  return publishUploadedResult(publication, file);
};

export const deletePublishedResult = withdrawPublishedResult;
