
import mongoose from "mongoose";

const lectureNoteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    lecturer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    fileName: {
      type: String,
      default: "",
      trim: true,
    },

    publicId: {
      type: String,
      default: "",
    },

    fileType: {
      type: String,
      enum: ["PDF", "PPT", "PPTX", "DOC", "DOCX", "OTHER"],
      default: "PDF",
    },

    academicLevel: {
      type: String,
      enum: ["Year 1", "Year 2", "Year 3", "Year 4"],
      required: true,
    },

    topic: {
      type: String,
      default: "",
    },

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("LectureNote", lectureNoteSchema);
