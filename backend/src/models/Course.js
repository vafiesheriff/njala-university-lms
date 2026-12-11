
import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    courseTitle: {
      type: String,
      required: true,
      trim: true,
    },

    courseCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },

    description: {
      type: String,
      required: true,
    },

    programme: {
      type: String,
      default: "Public Health Nursing Specialty",
    },

    academicLevel: {
      type: String,
      enum: ["Year 1", "Year 2", "Year 3", "Year 4"],
      required: true,
    },

    semester: {
      type: String,
      enum: ["Semester 1", "Semester 2"],
      required: true,
    },

    lecturer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Course", courseSchema);
