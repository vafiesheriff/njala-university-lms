import mongoose from "mongoose";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import cloudinary from "../config/cloudinary.js";

const uploadSubmissionFile = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "njala-lms/assignment-submissions",
        resource_type: "raw",
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result?.secure_url || !result.public_id) {
          reject(new Error("The uploaded file was not saved successfully."));
          return;
        }
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });

export const listStudentAssignments = async (req, res, next) => {
  try {
    const assignments = await Assignment.find({
      status: "published",
      academicLevel: req.user.academicLevel,
    })
      .populate("course", "courseTitle courseCode")
      .sort({ dueDate: 1 })
      .lean();

    const assignmentIds = assignments.map((assignment) => assignment._id);
    const submissions = await Submission.find({
      student: req.user._id,
      assignment: { $in: assignmentIds },
    })
      .select("assignment status submittedAt")
      .lean();
    const submissionByAssignment = new Map(
      submissions.map((submission) => [
        String(submission.assignment),
        submission,
      ])
    );

    return res.json({
      success: true,
      data: assignments.map((assignment) => ({
        ...assignment,
        submission: submissionByAssignment.get(String(assignment._id)) || null,
      })),
    });
  } catch (error) {
    return next(error);
  }
};

export const submitStudentAssignment = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.assignmentId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid assignment ID.",
    });
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Choose a PDF, DOC, or DOCX file to submit.",
    });
  }

  let uploadedFile;
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.assignmentId,
      status: "published",
      academicLevel: req.user.academicLevel,
    })
      .select("_id dueDate")
      .lean();

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "This assignment is not available for your academic level.",
      });
    }

    const existingSubmission = await Submission.findOne({
      assignment: assignment._id,
      student: req.user._id,
    })
      .select("_id")
      .lean();

    if (existingSubmission) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted this assignment.",
      });
    }

    uploadedFile = await uploadSubmissionFile(req.file);
    const isLate = assignment.dueDate && new Date() > assignment.dueDate;
    const submission = await Submission.create({
      assignment: assignment._id,
      student: req.user._id,
      fileUrl: uploadedFile.secure_url,
      fileName: req.file.originalname,
      publicId: uploadedFile.public_id,
      answer: typeof req.body.answer === "string" ? req.body.answer.trim() : "",
      status: isLate ? "late" : "submitted",
    });

    return res.status(201).json({
      success: true,
      message: isLate
        ? "Assignment submitted after the deadline."
        : "Assignment submitted successfully.",
      data: {
        submission: {
          id: submission.id,
          assignment: submission.assignment,
          status: submission.status,
          submittedAt: submission.submittedAt,
        },
      },
    });
  } catch (error) {
    if (uploadedFile?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedFile.public_id, {
          resource_type: "raw",
        });
      } catch (cleanupError) {
        console.error("Could not remove the unlinked submission file.", cleanupError);
      }
    }

    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted this assignment.",
      });
    }
    return next(error);
  }
};
