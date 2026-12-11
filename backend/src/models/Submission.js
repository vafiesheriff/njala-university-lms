
import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },

    student: {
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

    answer: {
      type: String,
      default: "",
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },

    marksObtained: {
      type: Number,
      default: null,
      min: 0,
    },

    feedback: {
      type: String,
      default: "",
    },

    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    gradedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["submitted", "late", "graded", "returned"],
      default: "submitted",
    },
  },
  { timestamps: true }
);

submissionSchema.index(
  { assignment: 1, student: 1 },
  { unique: true }
);

export default mongoose.model("Submission", submissionSchema);
