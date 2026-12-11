import mongoose from "mongoose";
import AcademicResult from "../models/AcademicResult.js";
import User from "../models/user.js";
import cloudinary from "../config/cloudinary.js";

const semesters = new Set(["Semester 1", "Semester 2"]);

const requestError = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const isValidPeriod = (academicYear, semester) =>
  typeof academicYear === "string" &&
  /^\d{4}\/\d{4}$/.test(academicYear) &&
  semesters.has(semester);

const serializeResult = (result) => {
  const record =
    typeof result.toObject === "function" ? result.toObject() : result;
  const { publicId, ...safeRecord } = record;
  return { ...safeRecord, hasFile: Boolean(publicId) };
};

const uploadPdf = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "njala-lms/academic-results",
        resource_type: "raw",
        type: "authenticated",
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result?.public_id) {
          reject(new Error("The result PDF was not saved successfully."));
          return;
        }
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });

const removeUploadedPdf = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "raw",
      type: "authenticated",
    });
  } catch (error) {
    console.error("Could not remove the academic result PDF from storage.", error);
  }
};

const getStudent = async (studentId) => {
  if (typeof studentId !== "string" || !studentId.trim()) {
    throw requestError("Select a valid student.");
  }

  const identifier = studentId.trim();
  const student = await User.findOne({
    ...(mongoose.isValidObjectId(identifier)
      ? { _id: identifier }
      : { studentId: identifier }),
    role: "student",
    isActive: true,
  }).select("fullName studentId email programme");

  if (!student) {
    throw requestError("The selected student account was not found.", 404);
  }
  return student;
};

const normalizeCourses = (courses) => {
  if (!Array.isArray(courses) || courses.length < 1 || courses.length > 100) {
    throw requestError("Add at least one module and no more than 100 modules.");
  }

  const seenCourseIds = new Set();
  return courses.map((course) => {
    const id = typeof course?.id === "string" ? course.id.trim() : "";
    const name = typeof course?.name === "string" ? course.name.trim() : "";
    const grade = typeof course?.grade === "string" ? course.grade.trim() : "";
    const comment =
      typeof course?.comment === "string" ? course.comment.trim() : "";
    const rawMark = course?.mark;
    const mark =
      rawMark === "" || rawMark === null || rawMark === undefined
        ? null
        : Number(rawMark);

    if (!id || id.length > 40 || !name || name.length > 160) {
      throw requestError("Each module needs a valid code and name.");
    }
    if (seenCourseIds.has(id)) {
      throw requestError(`Module ${id} is listed more than once.`);
    }
    if (mark !== null && (!Number.isFinite(mark) || mark < 0 || mark > 100)) {
      throw requestError(`Enter a valid mark from 0 to 100 for module ${id}.`);
    }
    if (grade.length > 8) {
      throw requestError(`The grade for ${id} must be 8 characters or fewer.`);
    }
    if (comment.length > 500) {
      throw requestError(`The comment for ${id} must be 500 characters or fewer.`);
    }
    seenCourseIds.add(id);
    return { id, name, mark, grade, comment };
  });
};

const verifyPdf = (file) => {
  if (!file) throw requestError("Choose a result PDF to upload.");
  if (file.buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw requestError("The uploaded file is not a valid PDF.");
  }
};

export const listResultStudents = async (req, res, next) => {
  try {
    const students = await User.find({
      role: "student",
      isActive: true,
    })
      .select("fullName studentId email programme academicLevel")
      .sort({ fullName: 1 })
      .lean();

    return res.json({
      success: true,
      data: students.map((student) => ({
        id: String(student._id),
        studentId: student.studentId || "",
        name: student.fullName,
        email: student.email,
        programme: student.programme || "",
        academicLevel: student.academicLevel || "",
      })),
    });
  } catch (error) {
    return next(error);
  }
};

export const listAcademicResults = async (req, res, next) => {
  try {
    const results = await AcademicResult.find()
      .sort({ academicYear: -1, semester: 1, studentName: 1 })
      .lean();
    return res.json({
      success: true,
      data: results.map(serializeResult),
    });
  } catch (error) {
    return next(error);
  }
};

export const listStudentAcademicResults = async (req, res, next) => {
  try {
    const results = await AcademicResult.find({
      student: req.user._id,
      isPublished: true,
    })
      .sort({ academicYear: -1, semester: 1 })
      .lean();
    return res.json({
      success: true,
      data: results.map(serializeResult),
    });
  } catch (error) {
    return next(error);
  }
};

export const saveAcademicResult = async (req, res, next) => {
  try {
    const { student: studentId, academicYear, semester } = req.body;
    if (!isValidPeriod(academicYear, semester)) {
      throw requestError("Enter a valid academic year and semester.");
    }

    const student = await getStudent(studentId);
    const courses = normalizeCourses(req.body.courses);
    const signedBy =
      typeof req.body.signedBy === "string" ? req.body.signedBy.trim() : "";
    const signedTitle =
      typeof req.body.signedTitle === "string"
        ? req.body.signedTitle.trim()
        : "";
    if (!signedBy || signedBy.length > 120) {
      throw requestError("Enter the administrator's name for the signature.");
    }
    if (!signedTitle || signedTitle.length > 120) {
      throw requestError("Enter a signatory title of 120 characters or fewer.");
    }
    if (
      signedBy.toLowerCase() !==
      String(req.user.fullName || "").trim().toLowerCase()
    ) {
      throw requestError(
        "The signatory name must match the signed-in administrator.",
        403
      );
    }
    const numericMarks = courses
      .map((course) => course.mark)
      .filter((mark) => mark !== null);
    const average =
      numericMarks.length > 0
        ? Math.round(
            (numericMarks.reduce((sum, mark) => sum + mark, 0) /
              numericMarks.length) *
              100
          ) / 100
        : null;
    const filter = {
      student: student._id,
      academicYear,
      semester,
    };
    const existing = await AcademicResult.findOne(filter).select("publicId");
    const result = await AcademicResult.findOneAndUpdate(
      filter,
      {
        $set: {
          studentId: student.studentId || "",
          studentName: student.fullName,
          email: student.email,
          programme: student.programme || "",
          courses,
          average,
          signedBy,
          signedTitle,
          signedAt: new Date(),
          isPublished: false,
          publishedAt: null,
          publicId: "",
          fileName: "",
        },
        $setOnInsert: { createdBy: req.user._id },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    if (existing?.publicId) await removeUploadedPdf(existing.publicId);
    return res.json({
      success: true,
      message: "Academic result saved as an unpublished draft.",
      data: { result: serializeResult(result) },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A result already exists for this student and academic period.",
      });
    }
    return next(error);
  }
};

export const publishUploadedAcademicResult = async (req, res, next) => {
  let uploadedPdf;
  try {
    verifyPdf(req.file);
    const { student: studentId, academicYear, semester } = req.body;
    if (!isValidPeriod(academicYear, semester)) {
      throw requestError("Enter a valid academic year and semester.");
    }

    const student = await getStudent(studentId);
    const filter = {
      student: student._id,
      academicYear,
      semester,
    };
    const existing = await AcademicResult.findOne(filter);
    uploadedPdf = await uploadPdf(req.file);

    let result;
    if (existing) {
      const previousPublicId = existing.publicId;
      existing.studentId = student.studentId || "";
      existing.studentName = student.fullName;
      existing.email = student.email;
      existing.programme = student.programme || "";
      existing.publicId = uploadedPdf.public_id;
      existing.fileName = req.file.originalname;
      existing.isPublished = true;
      existing.publishedAt = new Date();
      result = await existing.save();
      if (previousPublicId) await removeUploadedPdf(previousPublicId);
    } else {
      result = await AcademicResult.create({
        ...filter,
        studentId: student.studentId || "",
        studentName: student.fullName,
        email: student.email,
        programme: student.programme || "",
        courses: [],
        average: null,
        publicId: uploadedPdf.public_id,
        fileName: req.file.originalname,
        isPublished: true,
        publishedAt: new Date(),
        createdBy: req.user._id,
      });
    }

    uploadedPdf = null;
    return res.status(201).json({
      success: true,
      message: "Academic result PDF published successfully.",
      data: { result: serializeResult(result) },
    });
  } catch (error) {
    if (uploadedPdf?.public_id) await removeUploadedPdf(uploadedPdf.public_id);
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A result already exists for this student and academic period.",
      });
    }
    return next(error);
  }
};

export const publishGeneratedAcademicResult = async (req, res, next) => {
  let uploadedPdf;
  try {
    verifyPdf(req.file);
    if (!mongoose.isValidObjectId(req.params.resultId)) {
      throw requestError("Invalid academic result ID.");
    }

    const result = await AcademicResult.findById(req.params.resultId);
    if (!result) {
      throw requestError("Academic result not found.", 404);
    }

    const activeStudent = await User.exists({
      _id: result.student,
      role: "student",
      isActive: true,
    });
    if (!activeStudent) {
      throw requestError(
        "Results can only be published to an active student account.",
        409
      );
    }

    uploadedPdf = await uploadPdf(req.file);
    const previousPublicId = result.publicId;
    result.publicId = uploadedPdf.public_id;
    result.fileName = req.file.originalname;
    result.isPublished = true;
    result.publishedAt = new Date();
    await result.save();

    if (previousPublicId) await removeUploadedPdf(previousPublicId);
    uploadedPdf = null;
    return res.json({
      success: true,
      message: "Academic result published successfully.",
      data: { result: serializeResult(result) },
    });
  } catch (error) {
    if (uploadedPdf?.public_id) await removeUploadedPdf(uploadedPdf.public_id);
    return next(error);
  }
};

export const withdrawAcademicResult = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.resultId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid academic result ID.",
    });
  }

  try {
    const result = await AcademicResult.findByIdAndUpdate(
      req.params.resultId,
      { isPublished: false, publishedAt: null },
      { new: true, runValidators: true }
    );
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Academic result not found.",
      });
    }
    return res.json({
      success: true,
      message: "Academic result withdrawn from the student portal.",
      data: { result: serializeResult(result) },
    });
  } catch (error) {
    return next(error);
  }
};

export const downloadAcademicResultFile = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.resultId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid academic result ID.",
    });
  }

  const disposition = req.query.disposition || "attachment";
  if (!["inline", "attachment"].includes(disposition)) {
    return res.status(400).json({
      success: false,
      message: "Invalid academic result file disposition.",
    });
  }

  try {
    const result = await AcademicResult.findById(req.params.resultId).lean();
    const canAccess =
      result &&
      result.publicId &&
      (req.authRole === "admin" ||
        (req.authRole === "student" &&
          result.isPublished &&
          String(result.student) === String(req.user._id)));
    if (!canAccess) {
      return res.status(404).json({
        success: false,
        message: "Academic result file not found.",
      });
    }

    const signedUrl = cloudinary.utils.private_download_url(
      result.publicId,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 60,
        attachment: disposition === "attachment",
      }
    );
    const fileResponse = await fetch(signedUrl);
    if (!fileResponse.ok) {
      throw requestError("Could not retrieve the academic result PDF.", 502);
    }

    const fileBuffer = Buffer.from(await fileResponse.arrayBuffer());
    const safeFileName = String(result.fileName || "academic-result.pdf").replace(
      /[\r\n"]/g,
      "_"
    );
    res.set("Cache-Control", "no-store");
    res.type("application/pdf");
    if (disposition === "attachment") {
      res.attachment(safeFileName);
    } else {
      res.set(
        "Content-Disposition",
        `inline; filename="${safeFileName.replace(/["\\]/g, "_")}"`
      );
    }
    return res.send(fileBuffer);
  } catch (error) {
    return next(error);
  }
};
