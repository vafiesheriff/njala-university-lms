
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    studentId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["student", "lecturer", "admin"],
      default: "student",
    },

    programme: {
      type: String,
      default: "Public Health Nursing Specialty",
    },

    academicLevel: {
      type: String,
      enum: ["Year 1", "Year 2", "Year 3", "Year 4"],
      required: function () {
        return this.role === "student";
      },
    },

    profileImage: {
      type: String,
      default: "",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    department: {
      type: String,
      default: "School of Nursing and Midwifery",
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
