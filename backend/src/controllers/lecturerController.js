import mongoose from "mongoose";
import Assignment from "../models/Assignment.js";
import Attendance from "../models/Attendances.js";
import Course from "../models/Course.js";
import LectureNote from "../models/LectureNote.js";
import Notification from "../models/Notification.js";
import Submission from "../models/Submission.js";
import User from "../models/user.js";
import cloudinary from "../config/cloudinary.js";

const uploadFile = (file, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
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

const removeUploadedFile = async (publicId) => {
  if (!publicId) return true;
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "raw",
    });
    return result.result === "ok" || result.result === "not found";
  } catch (error) {
    console.error("Could not remove a stored lecturer file.", error);
    return false;
  }
};

const findLecturerCourse = (courseId, lecturerId) =>
  Course.findOne({
    _id: courseId,
    lecturer: lecturerId,
    isPublished: true,
  });

export const getLecturerDashboard = async (req, res, next) => {
  try {
    const courses = await Course.find({
      lecturer: req.user._id,
      isPublished: true,
    })
      .populate("students", "fullName studentId")
      .sort({ courseCode: 1 })
      .lean();
    const assignments = await Assignment.find({ lecturer: req.user._id })
      .populate("course", "courseTitle courseCode semester academicLevel")
      .sort({ createdAt: -1 })
      .lean();
    const assignmentIds = assignments.map((assignment) => assignment._id);
    const submissions = assignmentIds.length
      ? await Submission.find({ assignment: { $in: assignmentIds } })
          .populate({
            path: "assignment",
            select: "title course totalMarks",
            populate: { path: "course", select: "courseCode courseTitle" },
          })
          .populate("student", "fullName studentId")
          .sort({ submittedAt: -1 })
          .lean()
      : [];
    const lectureNotes = await LectureNote.find({ lecturer: req.user._id })
      .populate("course", "courseTitle courseCode")
      .sort({ createdAt: -1 })
      .lean();

    const submissionCounts = new Map();
    for (const submission of submissions) {
      const assignmentId = String(submission.assignment?._id || "");
      submissionCounts.set(
        assignmentId,
        (submissionCounts.get(assignmentId) || 0) + 1
      );
    }

    return res.json({
      success: true,
      data: {
        courses,
        assignments: assignments.map((assignment) => ({
          ...assignment,
          submissionCount: submissionCounts.get(String(assignment._id)) || 0,
        })),
        submissions,
        lectureNotes,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const createLecturerAssignment = async (req, res, next) => {
  const { title, description, courseId, dueDate, totalMarks } = req.body;
  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    !mongoose.isValidObjectId(courseId) ||
    !req.file ||
    !Number.isFinite(Number(totalMarks)) ||
    Number(totalMarks) < 1 ||
    !dueDate ||
    Number.isNaN(new Date(dueDate).getTime())
  ) {
    return res.status(400).json({
      success: false,
      message: "Complete all assignment fields and select a valid file.",
    });
  }

  try {
    const course = await findLecturerCourse(courseId, req.user._id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "The selected course was not found in your courses.",
      });
    }

    const uploadedFile = await uploadFile(
      req.file,
      "njala-lms/assignments"
    );
    try {
      const assignment = await Assignment.create({
        title: title.trim(),
        description: description.trim(),
        course: course._id,
        lecturer: req.user._id,
        attachment: uploadedFile.secure_url,
        attachmentPublicId: uploadedFile.public_id,
        attachmentName: req.file.originalname,
        totalMarks: Number(totalMarks),
        dueDate: new Date(dueDate),
        academicLevel: course.academicLevel,
        status: "published",
      });

      return res.status(201).json({
        success: true,
        message: "Assignment published successfully.",
        data: { assignment },
      });
    } catch (error) {
      await removeUploadedFile(uploadedFile.public_id);
      throw error;
    }
  } catch (error) {
    return next(error);
  }
};

export const deleteLecturerAssignment = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.assignmentId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid assignment ID.",
    });
  }

  try {
    const assignment = await Assignment.findOne({
      _id: req.params.assignmentId,
      lecturer: req.user._id,
    });
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found in your published assignments.",
      });
    }

    const submissions = await Submission.find({
      assignment: assignment._id,
    })
      .select("publicId")
      .lean();

    await Submission.deleteMany({ assignment: assignment._id });
    await assignment.deleteOne();

    const filePublicIds = [
      assignment.attachmentPublicId,
      ...submissions.map((submission) => submission.publicId),
    ].filter(Boolean);
    const filesRemoved = await Promise.all(
      filePublicIds.map((publicId) => removeUploadedFile(publicId))
    );

    return res.json({
      success: true,
      message: "Assignment deleted and removed from student access.",
      ...(filesRemoved.every(Boolean)
        ? {}
        : {
            warning:
              "The assignment was removed, but one or more stored files could not be deleted.",
          }),
    });
  } catch (error) {
    return next(error);
  }
};

export const createLecturerNote = async (req, res, next) => {
  const { title, courseId } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Enter a lecture material title.",
    });
  }
  if (!mongoose.isValidObjectId(courseId)) {
    return res.status(400).json({
      success: false,
      message: "Select a valid course for this lecture material.",
    });
  }
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Choose a lecture file to upload.",
    });
  }

  try {
    const course = await findLecturerCourse(courseId, req.user._id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "The selected course was not found in your courses.",
      });
    }

    const uploadedFile = await uploadFile(
      req.file,
      "njala-lms/lecture-notes"
    );
    try {
      const extension = req.file.originalname.split(".").pop().toUpperCase();
      const fileType = ["PDF", "PPT", "PPTX", "DOC", "DOCX"].includes(
        extension
      )
        ? extension
        : "OTHER";
      const lectureNote = await LectureNote.create({
        title: title.trim(),
        course: course._id,
        lecturer: req.user._id,
        fileUrl: uploadedFile.secure_url,
        publicId: uploadedFile.public_id,
        fileName: req.file.originalname,
        fileType,
        academicLevel: course.academicLevel,
        isPublished: true,
      });

      try {
        const students = await User.find({
          role: "student",
          isActive: true,
          academicLevel: course.academicLevel,
        })
          .select("_id")
          .lean();

        if (students.length > 0) {
          await Notification.insertMany(
            students.map((student) => ({
              recipient: student._id,
              type: "lecture-note",
              title: "New lecture material",
              message: `${title.trim()} is now available for ${course.courseCode}.`,
              lectureNote: lectureNote._id,
              course: course._id,
            }))
          );
        }
      } catch (error) {
        try {
          await Notification.deleteMany({ lectureNote: lectureNote._id });
        } catch (cleanupError) {
          console.error("Could not remove partial lecture notifications.", cleanupError);
        }
        try {
          await lectureNote.deleteOne();
        } catch (cleanupError) {
          console.error("Could not remove lecture material after notification failure.", cleanupError);
        }
        try {
          await removeUploadedFile(uploadedFile.public_id);
        } catch (cleanupError) {
          console.error("Could not remove uploaded file after notification failure.", cleanupError);
        }
        throw error;
      }

      return res.status(201).json({
        success: true,
        message: "Lecture material published successfully.",
        data: { lectureNote },
      });
    } catch (error) {
      await removeUploadedFile(uploadedFile.public_id);
      throw error;
    }
  } catch (error) {
    return next(error);
  }
};

export const deleteLecturerNote = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.noteId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid lecture material ID.",
    });
  }

  try {
    const note = await LectureNote.findOne({
      _id: req.params.noteId,
      lecturer: req.user._id,
    });
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Lecture material not found in your uploads.",
      });
    }

    await Notification.deleteMany({ lectureNote: note._id });
    await note.deleteOne();
    const fileRemoved = await removeUploadedFile(note.publicId);
    return res.json({
      success: true,
      message: "Lecture material removed from the student dashboard.",
      ...(fileRemoved
        ? {}
        : {
            warning:
              "The material was removed from student access, but its stored file could not be deleted.",
          }),
    });
  } catch (error) {
    return next(error);
  }
};

export const gradeLecturerSubmission = async (req, res, next) => {
  const { marks, feedback = "" } = req.body;
  if (
    !mongoose.isValidObjectId(req.params.submissionId) ||
    !Number.isFinite(Number(marks)) ||
    Number(marks) < 0 ||
    typeof feedback !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter valid marks and feedback.",
    });
  }

  try {
    const submission = await Submission.findById(req.params.submissionId)
      .populate("assignment", "lecturer totalMarks");
    if (!submission || !submission.assignment) {
      return res.status(404).json({
        success: false,
        message: "The submission was not found.",
      });
    }
    if (String(submission.assignment.lecturer) !== String(req.user._id)) {
      return res.status(404).json({
        success: false,
        message: "The submission was not found.",
      });
    }
    if (Number(marks) > submission.assignment.totalMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks cannot exceed ${submission.assignment.totalMarks}.`,
      });
    }

    submission.marksObtained = Number(marks);
    submission.feedback = feedback.trim();
    submission.gradedBy = req.user._id;
    submission.gradedAt = new Date();
    submission.status = "graded";
    await submission.save();

    return res.json({
      success: true,
      message: "Student grade saved.",
      data: { submission },
    });
  } catch (error) {
    return next(error);
  }
};

const parseClassDate = (date) => {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(new Date(`${date}T00:00:00.000Z`).getTime())
  ) {
    return null;
  }
  return new Date(`${date}T00:00:00.000Z`);
};

export const getLecturerAttendance = async (req, res, next) => {
  const { courseId, date } = req.query;
  const classDate = parseClassDate(date);
  if (!mongoose.isValidObjectId(courseId) || !classDate) {
    return res.status(400).json({
      success: false,
      message: "Select a valid course and class date.",
    });
  }

  try {
    const course = await findLecturerCourse(courseId, req.user._id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "The selected course was not found in your courses.",
      });
    }

    const records = await Attendance.find({
      lecturer: req.user._id,
      course: course._id,
      date: { $gte: classDate, $lt: new Date(classDate.getTime() + 86400000) },
    })
      .populate("student", "fullName studentId")
      .lean();

    return res.json({ success: true, data: records });
  } catch (error) {
    return next(error);
  }
};

export const saveLecturerAttendance = async (req, res, next) => {
  const { courseId, date, records } = req.body;
  const classDate = parseClassDate(date);
  if (
    !mongoose.isValidObjectId(courseId) ||
    !classDate ||
    !Array.isArray(records) ||
    records.length > 300
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a valid course, class date, and attendance register.",
    });
  }

  try {
    const course = await findLecturerCourse(courseId, req.user._id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "The selected course was not found in your courses.",
      });
    }

    const enrolledStudentIds = new Set(
      course.students.map((studentId) => String(studentId))
    );
    const operations = [];
    for (const record of records) {
      const studentId = String(record?.studentId || "");
      if (!mongoose.isValidObjectId(studentId) || !enrolledStudentIds.has(studentId)) {
        return res.status(400).json({
          success: false,
          message: "The register includes a student not enrolled in this course.",
        });
      }

      const updates = {};
      if (record.status !== undefined) {
        if (!["present", "absent", "late", "excused"].includes(record.status)) {
          return res.status(400).json({
            success: false,
            message: "Choose a valid attendance status.",
          });
        }
        updates.status = record.status;
      }
      if (record.participation !== undefined) {
        const score = Number(record.participation);
        if (!Number.isFinite(score) || score < 0 || score > 10) {
          return res.status(400).json({
            success: false,
            message: "Participation scores must be between 0 and 10.",
          });
        }
        updates.participation = score;
      }
      if (Object.keys(updates).length === 0) continue;

      updates.markedAt = new Date();
      operations.push({
        updateOne: {
          filter: {
            student: studentId,
            course: course._id,
            lecturer: req.user._id,
            date: classDate,
            session: "Regular Class",
          },
          update: {
            $set: updates,
            $setOnInsert: {
              student: studentId,
              course: course._id,
              lecturer: req.user._id,
              date: classDate,
              session: "Regular Class",
            },
          },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      await Attendance.bulkWrite(operations);
    }

    return res.json({
      success: true,
      message: "Class register saved successfully.",
    });
  } catch (error) {
    return next(error);
  }
};
