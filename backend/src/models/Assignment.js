
import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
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

    attachment: {
      type: String,
      default: "",
    },

    attachmentPublicId: {
      type: String,
      default: "",
    },

    attachmentName: {
      type: String,
      default: "",
      trim: true,
    },

    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    academicLevel: {
      type: String,
      enum: ["Year 1", "Year 2", "Year 3", "Year 4"],
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Assignment", assignmentSchema);
