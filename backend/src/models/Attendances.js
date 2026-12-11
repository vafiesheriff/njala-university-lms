
import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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

    date: {
      type: Date,
      required: true,
    },

    session: {
      type: String,
      default: "Regular Class",
    },

    status: {
      type: String,
      enum: ["present", "absent", "late", "excused"],
      default: "present",
    },

    participation: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    remarks: {
      type: String,
      default: "",
    },

    markedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

attendanceSchema.index(
  { student: 1, course: 1, date: 1, session: 1 },
  { unique: true }
);

export default mongoose.model("Attendance", attendanceSchema);
