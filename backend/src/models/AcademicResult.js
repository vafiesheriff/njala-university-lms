import mongoose from "mongoose";

const academicResultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studentId: {
      type: String,
      default: "",
      trim: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    programme: {
      type: String,
      default: "",
      trim: true,
    },
    academicYear: {
      type: String,
      required: true,
      match: /^\d{4}\/\d{4}$/,
    },
    semester: {
      type: String,
      enum: ["Semester 1", "Semester 2"],
      required: true,
    },
    courses: [
      {
        id: { type: String, required: true, trim: true },
        name: { type: String, required: true, trim: true },
        mark: { type: Number, min: 0, max: 100, default: null },
        grade: { type: String, default: "", trim: true, maxlength: 8 },
        comment: { type: String, default: "", trim: true, maxlength: 500 },
      },
    ],
    signedBy: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    signedTitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    signedAt: {
      type: Date,
      default: null,
    },
    average: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    publicId: {
      type: String,
      default: "",
    },
    fileName: {
      type: String,
      default: "",
      trim: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

academicResultSchema.index(
  { student: 1, academicYear: 1, semester: 1 },
  { unique: true }
);

export default mongoose.model("AcademicResult", academicResultSchema);
