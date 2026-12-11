import { downloadApiFile, getApiData, getApiFile } from "./apiClient";

export const listLectureNotes = async ({ courseId } = {}) => {
  const query = new URLSearchParams();

  if (courseId) {
    query.set("courseId", courseId);
  }

  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : "";
  const lectureNotes = await getApiData(`/lecture-notes${suffix}`);

  if (!Array.isArray(lectureNotes)) {
    throw new Error("The lecture-notes API returned an invalid data set.");
  }

  return lectureNotes;
};

const lectureFilePath = (noteId, disposition) =>
  `/lecture-notes/${encodeURIComponent(noteId)}/file?disposition=${disposition}`;

export const getLectureNotePdf = (noteId) =>
  getApiFile(lectureFilePath(noteId, "inline"));

export const downloadLectureNoteFile = (note) =>
  downloadApiFile(
    lectureFilePath(note._id, "attachment"),
    note.fileName || "lecture-material"
  );
