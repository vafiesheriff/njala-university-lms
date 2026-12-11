import mongoose from "mongoose";
import AcademicResult from "../models/AcademicResult.js";
import Announcement from "../models/Announcement.js";
import Assignment from "../models/Assignment.js";
import Attendance from "../models/Attendances.js";
import Course from "../models/Course.js";
import Submission from "../models/Submission.js";
import User from "../models/user.js";

const academicLevels = new Set(["Year 1", "Year 2", "Year 3", "Year 4"]);
const semesters = new Set(["Semester 1", "Semester 2"]);
const audiences = new Set(["all", "students", "lecturers"]);

const getAverage = (result) => {
  if (!result) return null;
  if (Number.isFinite(result.average)) return Math.round(result.average);
  const marks = (result.courses || [])
    .map((course) => course.mark)
    .filter(Number.isFinite);
  if (marks.length === 0) return null;
  return Math.round(marks.reduce((sum, mark) => sum + mark, 0) / marks.length);
};

const getStanding = (average) => {
  if (average === null) return "New Student";
  if (average >= 80) return "Excellent";
  if (average >= 60) return "Good Standing";
  return "At Risk";
};

const serializeAnnouncement = (announcement) => ({
  id: String(announcement._id),
  title: announcement.title,
  message: announcement.message,
  audience: announcement.targetAudience,
  date: announcement.createdAt,
});

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      students,
      lecturers,
      courses,
      academicResults,
      attendanceSummary,
      assignmentPerformance,
      assignmentCount,
      submissionCount,
      announcements,
      recentAssignments,
      recentSubmissions,
    ] = await Promise.all([
      User.find({ role: "student" })
        .select("fullName studentId email programme academicLevel isActive createdAt")
        .sort({ fullName: 1 })
        .lean(),
      User.find({ role: "lecturer" })
        .select("fullName email department isActive")
        .sort({ fullName: 1 })
        .lean(),
      Course.find()
        .populate("lecturer", "fullName")
        .populate("students", "_id")
        .sort({ courseCode: 1 })
        .lean(),
      AcademicResult.find()
        .select("student average courses academicYear semester createdAt")
        .sort({ createdAt: -1 })
        .lean(),
      Attendance.aggregate([
        {
          $group: {
            _id: "$student",
            total: { $sum: 1 },
            averageParticipation: { $avg: "$participation" },
            attended: {
              $sum: {
                $cond: [{ $in: ["$status", ["present", "late", "excused"]] }, 1, 0],
              },
            },
          },
        },
      ]),
      Submission.aggregate([
        { $match: { marksObtained: { $ne: null } } },
        {
          $lookup: {
            from: Assignment.collection.name,
            localField: "assignment",
            foreignField: "_id",
            as: "assignmentDetails",
          },
        },
        { $unwind: "$assignmentDetails" },
        {
          $match: {
            "assignmentDetails.totalMarks": { $gt: 0 },
          },
        },
        {
          $group: {
            _id: "$student",
            average: {
              $avg: {
                $multiply: [
                  { $divide: ["$marksObtained", "$assignmentDetails.totalMarks"] },
                  100,
                ],
              },
            },
          },
        },
      ]),
      Assignment.countDocuments(),
      Submission.countDocuments(),
      Announcement.find({ isPublished: true })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Assignment.find()
        .populate("lecturer", "fullName")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Submission.find()
        .populate("student", "fullName")
        .populate("assignment", "title")
        .sort({ submittedAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const latestResultByStudent = new Map();
    for (const result of academicResults) {
      const studentId = String(result.student);
      if (!latestResultByStudent.has(studentId)) {
        latestResultByStudent.set(studentId, result);
      }
    }

    const attendanceByStudent = new Map(
      attendanceSummary.map((record) => [
        String(record._id),
        {
          attendance: Math.round((record.attended / record.total) * 100),
          participation: Math.round(record.averageParticipation || 0),
        },
      ])
    );
    const assignmentPerformanceByStudent = new Map(
      assignmentPerformance.map((record) => [
        String(record._id),
        Math.round(record.average),
      ])
    );
    const courseCountByLecturer = new Map();
    courses.forEach((course) => {
      const lecturerId = String(course.lecturer?._id || "");
      courseCountByLecturer.set(
        lecturerId,
        (courseCountByLecturer.get(lecturerId) || 0) + 1
      );
    });

    const dashboardStudents = students.map((student) => {
      const id = String(student._id);
      const average = getAverage(latestResultByStudent.get(id));
      const attendance = attendanceByStudent.get(id);
      return {
        id: student.studentId || id,
        recordId: id,
        name: student.fullName,
        email: student.email,
        course: student.programme || "",
        year: student.academicLevel || "",
        semester: latestResultByStudent.get(id)?.semester || "",
        attendance: attendance?.attendance ?? null,
        assignments: assignmentPerformanceByStudent.get(id) ?? null,
        participation: attendance?.participation ?? null,
        average,
        hasResult: average !== null,
        status: student.isActive === false ? "Inactive" : getStanding(average),
        active: student.isActive !== false,
        lastActive: student.createdAt,
      };
    });

    const dashboardLecturers = lecturers.map((lecturer) => ({
      id: String(lecturer._id),
      name: lecturer.fullName,
      email: lecturer.email,
      department: lecturer.department || "",
      courses: courseCountByLecturer.get(String(lecturer._id)) || 0,
      status: lecturer.isActive === false ? "Inactive" : "Active",
      active: lecturer.isActive !== false,
    }));

    const dashboardCourses = courses.map((course) => ({
      id: course.courseCode,
      recordId: String(course._id),
      code: course.courseCode,
      name: course.courseTitle,
      lecturer: course.lecturer?.fullName || "",
      lecturerId: course.lecturer ? String(course.lecturer._id) : "",
      students: (course.students || []).length,
      semester: course.semester,
      year: course.academicLevel,
      description: course.description,
      active: course.isPublished !== false,
    }));

    const activities = [
      ...recentAssignments.map((assignment) => ({
        id: `assignment-${assignment._id}`,
        user: assignment.lecturer?.fullName || "Lecturer",
        action: `Published assignment: ${assignment.title}`,
        time: assignment.createdAt,
        type: "Assignment",
      })),
      ...recentSubmissions.map((submission) => ({
        id: `submission-${submission._id}`,
        user: submission.student?.fullName || "Student",
        action: `Submitted ${submission.assignment?.title || "an assignment"}`,
        time: submission.submittedAt,
        type: "Submission",
      })),
      ...announcements.slice(0, 10).map((announcement) => ({
        id: `announcement-${announcement._id}`,
        user: "Administrator",
        action: `Published announcement: ${announcement.title}`,
        time: announcement.createdAt,
        type: "Announcements",
      })),
    ]
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 20)
      .map((activity) => ({
        ...activity,
        time: activity.time ? new Date(activity.time).toLocaleString() : "",
      }));

    return res.json({
      success: true,
      data: {
        students: dashboardStudents,
        lecturers: dashboardLecturers,
        courses: dashboardCourses,
        announcements: announcements.map(serializeAnnouncement),
        activities,
        metrics: {
          assignments: assignmentCount,
          submissions: submissionCount,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const updateAdminStudentStatus = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.studentId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid student ID.",
    });
  }
  if (typeof req.body.active !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "Provide a valid account status.",
    });
  }

  try {
    const student = await User.findOneAndUpdate(
      { _id: req.params.studentId, role: "student" },
      { isActive: req.body.active },
      { new: true, runValidators: true }
    ).select("fullName studentId isActive");
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student account not found.",
      });
    }
    return res.json({
      success: true,
      data: {
        student: {
          id: String(student._id),
          active: student.isActive,
          status: student.isActive ? "New Student" : "Inactive",
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const createAdminCourse = async (req, res, next) => {
  const {
    courseCode,
    courseTitle,
    description,
    academicLevel,
    semester,
    lecturerId,
  } = req.body;

  if (
    typeof courseCode !== "string" ||
    !/^[a-zA-Z0-9-]{2,20}$/.test(courseCode.trim()) ||
    typeof courseTitle !== "string" ||
    !courseTitle.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    !academicLevels.has(academicLevel) ||
    !semesters.has(semester) ||
    !mongoose.isValidObjectId(lecturerId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Complete the course details and select a valid lecturer.",
    });
  }

  try {
    const lecturer = await User.findOne({
      _id: lecturerId,
      role: "lecturer",
      isActive: true,
    }).select("_id");
    if (!lecturer) {
      return res.status(404).json({
        success: false,
        message: "The selected lecturer account was not found.",
      });
    }

    const course = await Course.create({
      courseCode: courseCode.trim().toUpperCase(),
      courseTitle: courseTitle.trim(),
      description: description.trim(),
      academicLevel,
      semester,
      lecturer: lecturer._id,
    });
    return res.status(201).json({
      success: true,
      message: "Course created successfully.",
      data: { course },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A course with this code already exists.",
      });
    }
    return next(error);
  }
};

export const createAdminAnnouncement = async (req, res, next) => {
  const { title, message, audience } = req.body;
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.trim().length > 160 ||
    typeof message !== "string" ||
    !message.trim() ||
    message.trim().length > 10000 ||
    !audiences.has(audience)
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a title, message, and valid announcement audience.",
    });
  }

  try {
    const announcement = await Announcement.create({
      title: title.trim(),
      message: message.trim(),
      author: req.user._id,
      targetAudience: audience,
    });
    return res.status(201).json({
      success: true,
      message: "Announcement published successfully.",
      data: { announcement: serializeAnnouncement(announcement.toObject()) },
    });
  } catch (error) {
    return next(error);
  }
};
