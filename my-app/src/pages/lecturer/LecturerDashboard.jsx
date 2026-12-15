
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createLecturerAssignment,
  createLecturerNote,
  deleteLecturerAssignment,
  deleteLecturerNote,
  getLecturerAttendance,
  getLecturerDashboard,
  gradeLecturerSubmission,
  saveLecturerAttendance,
} from "../../services/lecturer";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  ClipboardList,
  Inbox,
  GraduationCap,
  CalendarCheck,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  Plus,
  Download,
  Upload,
  CheckCircle,
  Clock,
  User,
  Save,
  Trash2,
} from "lucide-react";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "courses", label: "My Courses", icon: BookOpen },
  { id: "materials", label: "Lecture Materials", icon: FileText },
  { id: "assignments", label: "Assignments", icon: ClipboardList },
  { id: "submissions", label: "Submissions & Grading", icon: Inbox },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "participation", label: "Class Participation", icon: Users },
  { id: "reports", label: "Student Reports", icon: BarChart3 },
];

const LecturerDashboard = () => {
  const { section } = useParams();
  const navigate = useNavigate();
  const activeSection = section === "dashboard" ? "overview" : section;
  const activePage = navigation.some((item) => item.id === activeSection)
    ? activeSection
    : "overview";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");

  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [students, setStudents] = useState([]);

  const [attendance, setAttendance] = useState({});
  const [participation, setParticipation] = useState({});

  const [assignmentForm, setAssignmentForm] = useState({
    title: "",
    course: "",
    description: "",
    deadline: "",
    totalMarks: 20,
    file: null,
  });

  const [materialForm, setMaterialForm] = useState({
    title: "",
    course: "",
    file: null,
  });

  const [gradeForm, setGradeForm] = useState({});
  const [materialList, setMaterialList] = useState([]);
  const [uploadingMaterial, setUploadingMaterial] = useState(false);
  const [deletingMaterialId, setDeletingMaterialId] = useState("");
  const [deletingAssignmentId, setDeletingAssignmentId] = useState("");

  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const showNotice = useCallback((message, type = "success") => {
    setNotice(message);
    setNoticeType(type);
    window.setTimeout(() => setNotice(""), 3500);
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const dashboard = await getLecturerDashboard();
      const nextCourses = dashboard.courses.map((course) => ({
        id: course._id,
        code: course.courseCode,
        name: course.courseTitle,
        semester: course.semester,
        academicLevel: course.academicLevel,
        students: (course.students || []).map((student) => ({
          id: student._id,
          studentId: student.studentId || student._id,
          name: student.fullName,
          course: course._id,
        })),
      }));
      const courseById = new Map(
        nextCourses.map((course) => [course.id, course])
      );
      const nextAssignments = dashboard.assignments.map((assignment) => ({
        id: assignment._id,
        title: assignment.title,
        course: assignment.course?.courseCode || "Unknown course",
        courseId: assignment.course?._id,
        deadline: assignment.dueDate
          ? new Date(assignment.dueDate).toLocaleString()
          : "",
        totalMarks: assignment.totalMarks,
        description: assignment.description,
        fileName: assignment.attachmentName || "",
        fileUrl: assignment.attachment,
        submissions: assignment.submissionCount || 0,
        status:
          assignment.status.charAt(0).toUpperCase() +
          assignment.status.slice(1),
      }));
      const nextSubmissions = dashboard.submissions
        .filter((submission) => submission.assignment && submission.student)
        .map((submission) => ({
          id: submission._id,
          assignmentId: submission.assignment._id,
          studentId:
            submission.student.studentId || submission.student._id,
          student: submission.student.fullName,
          assignment: submission.assignment.title,
          course: submission.assignment.course?._id || "",
          courseCode: submission.assignment.course?.courseCode || "",
          fileName: submission.fileName || "Submitted file",
          fileUrl: submission.fileUrl,
          submittedAt: submission.submittedAt
            ? new Date(submission.submittedAt).toLocaleString()
            : "",
          status:
            submission.status === "graded"
              ? "Graded"
              : submission.status === "late"
                ? "Late"
                : "Submitted",
          marks: submission.marksObtained ?? "",
          feedback: submission.feedback || "",
        }));
      const nextMaterials = dashboard.lectureNotes.map((note) => ({
        id: note._id,
        title: note.title,
        course: note.course?.courseCode || "Unknown course",
        fileName: note.fileName || "",
        fileUrl: note.fileUrl,
      }));

      setCourses(nextCourses);
      setStudents(nextCourses.flatMap((course) => course.students));
      setAssignments(nextAssignments);
      setSubmissions(nextSubmissions);
      setMaterialList(nextMaterials);
      setSelectedCourse((current) =>
        courseById.has(current) ? current : (nextCourses[0]?.id || "")
      );
      setAssignmentForm((current) => ({
        ...current,
        course: courseById.has(current.course)
          ? current.course
          : (nextCourses[0]?.id || ""),
      }));
      setMaterialForm((current) => ({
        ...current,
        course: courseById.has(current.course)
          ? current.course
          : (nextCourses[0]?.id || ""),
      }));
      setLoadError("");
    } catch (error) {
      setLoadError(error.message || "Could not load lecturer dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadDashboard, 0);
    return () => window.clearTimeout(timer);
  }, [loadDashboard]);

  useEffect(() => {
    if (!selectedCourse || !attendanceDate) return undefined;
    let active = true;
    getLecturerAttendance({ courseId: selectedCourse, date: attendanceDate })
      .then((records) => {
        if (!active) return;
        const nextAttendance = {};
        const nextParticipation = {};
        records.forEach((record) => {
          const studentId = record.student?._id || record.student;
          if (!studentId) return;
          const attendanceKey = `${selectedCourse}-${attendanceDate}-${studentId}`;
          const participationKey = `${selectedCourse}-${studentId}`;
          nextAttendance[attendanceKey] =
            record.status.charAt(0).toUpperCase() + record.status.slice(1);
          if (record.participation !== undefined) {
            nextParticipation[participationKey] = String(record.participation);
          }
        });
        setAttendance(nextAttendance);
        setParticipation(nextParticipation);
      })
      .catch((error) =>
        showNotice(error.message || "Could not load class attendance.", "error")
      );
    return () => {
      active = false;
    };
  }, [selectedCourse, attendanceDate, showNotice]);

  useEffect(() => {
    if (!section || !navigation.some((item) => item.id === activeSection)) {
      navigate("/lecturer/dashboard", { replace: true });
    }
  }, [activeSection, navigate, section]);

  const goToPage = (page) => {
    setSearch("");
    navigate(page === "overview" ? "/lecturer/dashboard" : `/lecturer/${page}`);
  };

  const filteredStudents = students.filter(
    (student) =>
      student.course === selectedCourse &&
      student.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredSubmissions = submissions.filter(
    (submission) =>
      submission.course === selectedCourse &&
      submission.student.toLowerCase().includes(search.toLowerCase())
  );

  const totalStudents = courses.reduce(
    (total, course) => total + course.students.length,
    0
  );

  const totalSubmissions = submissions.length;
  const gradedSubmissions = submissions.filter(
    (submission) => submission.status === "Graded"
  ).length;

  const presentCount = filteredStudents.filter(
    (student) =>
      attendance[
        `${selectedCourse}-${attendanceDate}-${student.id}`
      ] === "Present"
  ).length;

  // CREATE ASSIGNMENT
  const handleCreateAssignment = async (e) => {
    e.preventDefault();

    if (!assignmentForm.file) {
      showNotice("Please select an assignment document.");
      return;
    }

    const form = e.currentTarget;
    try {
      await createLecturerAssignment(assignmentForm);
      setAssignmentForm({
        title: "",
        course: courses[0]?.id || "",
        description: "",
        deadline: "",
        totalMarks: 20,
        file: null,
      });
      form.reset();
      await loadDashboard();
      showNotice("Assignment published successfully.");
    } catch (error) {
      showNotice(error.message || "Could not publish the assignment.", "error");
    }
  };

  // UPLOAD LECTURE MATERIAL
  const handleUploadMaterial = async (e) => {
    e.preventDefault();
    if (uploadingMaterial) return;

    if (!materialForm.title.trim()) {
      showNotice("Enter a lecture material title.", "error");
      return;
    }

    if (!materialForm.course) {
      showNotice(
        courses.length
          ? "Select a course before uploading lecture material."
          : "No courses are assigned to your lecturer account. Contact an administrator.",
        "error"
      );
      return;
    }

    if (!materialForm.file) {
      showNotice("Please select a lecture material file.", "error");
      return;
    }

    const form = e.currentTarget;
    setUploadingMaterial(true);
    try {
      await createLecturerNote(materialForm);
      setMaterialForm({
        title: "",
        course: courses[0]?.id || "",
        file: null,
      });
      form.reset();
      await loadDashboard();
      showNotice("Lecture material published successfully.");
    } catch (error) {
      showNotice(error.message || "Could not upload lecture material.", "error");
    } finally {
      setUploadingMaterial(false);
    }
  };

  const handleDeleteMaterial = async (material) => {
    if (
      !window.confirm(
        `Delete "${material.title}"? It will be removed from student access.`
      )
    ) {
      return;
    }

    setDeletingMaterialId(material.id);
    try {
      const response = await deleteLecturerNote(material.id);
      await loadDashboard();
      showNotice(
        response.warning
          ? `${response.message} ${response.warning}`
          : response.message
      );
    } catch (error) {
      showNotice(error.message || "Could not delete the lecture material.", "error");
    } finally {
      setDeletingMaterialId("");
    }
  };

  const handleDeleteAssignment = async (assignment) => {
    if (
      !window.confirm(
        `Delete "${assignment.title}"? It will be removed from student access, and all student submissions for it will be deleted.`
      )
    ) {
      return;
    }

    setDeletingAssignmentId(assignment.id);
    try {
      const response = await deleteLecturerAssignment(assignment.id);
      await loadDashboard();
      showNotice(
        response.warning
          ? `${response.message} ${response.warning}`
          : response.message
      );
    } catch (error) {
      showNotice(error.message || "Could not delete the assignment.", "error");
    } finally {
      setDeletingAssignmentId("");
    }
  };

  // SAVE STUDENT GRADE
  const handleGrade = async (submissionId) => {
    const grade = gradeForm[submissionId];

    if (!grade || grade.marks === "") {
      showNotice("Enter the student's marks.");
      return;
    }

    const submission = submissions.find(
      (item) => item.id === submissionId
    );

    const assignment = assignments.find(
      (item) => item.id === submission?.assignmentId
    );

    const maximum = assignment?.totalMarks || 100;
    const marks = Number(grade.marks);

    if (!Number.isFinite(marks) || marks < 0 || marks > maximum) {
      showNotice(`Marks must be between 0 and ${maximum}.`);
      return;
    }

    try {
      await gradeLecturerSubmission(submissionId, {
        marks,
        feedback: grade.feedback || "",
      });
      await loadDashboard();
      showNotice("Student grade saved.");
    } catch (error) {
      showNotice(error.message || "Could not save the student grade.", "error");
    }
  };

  // RECORD ATTENDANCE
  const handleAttendance = (studentId, status) => {
    const key = `${selectedCourse}-${attendanceDate}-${studentId}`;

    setAttendance((previous) => ({
      ...previous,
      [key]: status,
    }));
  };

  // RECORD CLASS PARTICIPATION
  const handleParticipation = (studentId, value) => {
    const key = `${selectedCourse}-${studentId}`;

    setParticipation((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const getAttendance = (studentId) => {
    const key = `${selectedCourse}-${attendanceDate}-${studentId}`;
    return attendance[key] || "Not marked";
  };

  const getParticipation = (studentId) => {
    const key = `${selectedCourse}-${studentId}`;
    return participation[key] ?? "";
  };

  const saveClassRegister = async (includeAttendance, includeParticipation) => {
    const records = students
      .filter((student) => student.course === selectedCourse)
      .map((student) => {
        const record = { studentId: student.id };
        const status = getAttendance(student.id);
        const score = getParticipation(student.id);
        if (includeAttendance && status !== "Not marked") {
          record.status = status.toLowerCase();
        }
        if (includeParticipation && score !== "") {
          record.participation = Number(score);
        }
        return record;
      })
      .filter((record) => record.status || record.participation !== undefined);
    try {
      await saveLecturerAttendance({
        courseId: selectedCourse,
        date: attendanceDate,
        records,
      });
      await loadDashboard();
      showNotice("Class register saved successfully.");
    } catch (error) {
      showNotice(error.message || "Could not save the class register.", "error");
    }
  };

  const downloadFile = (fileUrl) => {
    if (!fileUrl) {
      showNotice("The file is not available.", "error");
      return;
    }
    window.open(fileUrl, "_blank", "noopener,noreferrer");
  };

  const pageTitle = {
    overview: "Lecturer Dashboard",
    courses: "My Courses",
    materials: "Lecture Materials",
    assignments: "Assignment Management",
    submissions: "Student Submissions & Grading",
    attendance: "Attendance Management",
    participation: "Class Participation",
    reports: "Student Performance Reports",
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
            {value}
          </h3>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  );

  const StatusBadge = ({ status }) => {
    const styles = {
      Submitted: "bg-blue-100 text-blue-700",
      Graded: "bg-green-100 text-green-700",
      Present: "bg-green-100 text-green-700",
      Absent: "bg-red-100 text-red-700",
      Late: "bg-yellow-100 text-yellow-800",
      Excused: "bg-purple-100 text-purple-700",
      Published: "bg-green-100 text-green-700",
      "Not marked": "bg-slate-100 text-slate-600",
    };

    return (
      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          styles[status] || "bg-slate-100 text-slate-600"
        }`}
      >
        {status}
      </span>
    );
  };

  const CourseSelector = () => (
    <select
      value={selectedCourse}
      onChange={(e) => setSelectedCourse(e.target.value)}
      className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-800"
    >
      {courses.map((course) => (
        <option key={course.id} value={course.id}>
          {course.code} - {course.name}
        </option>
      ))}
    </select>
  );

  const SectionHeader = ({ title, description, action }) => (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );

  // OVERVIEW
  const Overview = () => (
    <>
      <div className="mb-7 rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-7 text-white">
        <p className="text-sm text-blue-200">School of Nursing and Midwifery</p>
        <h2 className="mt-2 text-2xl font-extrabold">
          Welcome to your Lecturer Portal
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
          Manage your courses, upload assignments, review student submissions,
          record attendance and monitor academic performance.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned Courses"
          value={courses.length}
          icon={BookOpen}
          color="bg-blue-100 text-blue-800"
        />
        <StatCard
          title="Enrolled Students"
          value={totalStudents}
          icon={Users}
          color="bg-purple-100 text-purple-700"
        />
        <StatCard
          title="Submissions Received"
          value={totalSubmissions}
          icon={Inbox}
          color="bg-green-100 text-green-700"
        />
        <StatCard
          title="Submissions Graded"
          value={gradedSubmissions}
          icon={GraduationCap}
          color="bg-yellow-100 text-yellow-700"
        />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">My Courses</h3>
            <button
              onClick={() => goToPage("courses")}
              className="text-sm font-semibold text-blue-800"
            >
              View all
            </button>
          </div>

          <div className="space-y-4">
            {courses.map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-4"
              >
                <div>
                  <p className="font-bold text-slate-800">{course.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {course.code} • {course.semester}
                  </p>
                </div>
                <span className="text-sm font-bold text-blue-900">
                  {course.students.length} students
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-5 font-bold text-slate-900">
            Recent Submissions
          </h3>

          <div className="space-y-4">
            {submissions.slice(0, 4).map((submission) => (
              <div
                key={submission.id}
                className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 last:border-0"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {submission.student}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {submission.assignment}
                  </p>
                </div>
                <StatusBadge status={submission.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  // COURSES
  const Courses = () => (
    <>
      <SectionHeader
        title="My Assigned Courses"
        description="Courses assigned to you by the administrator."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <div
            key={course.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-900">
              <BookOpen size={25} />
            </div>
            <h3 className="font-bold text-slate-900">{course.name}</h3>
            <p className="mt-2 text-sm text-slate-500">{course.code}</p>
            <div className="mt-5 flex justify-between border-t border-slate-100 pt-4 text-sm">
              <span className="text-slate-500">Enrolled students</span>
              <strong>{course.students.length}</strong>
            </div>
            <div className="mt-3 flex justify-between text-sm">
              <span className="text-slate-500">Semester</span>
              <strong>{course.semester}</strong>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ASSIGNMENTS
  const Assignments = () => (
    <>
      <SectionHeader
        title="Create New Assignment"
        description="Publish assignments for students enrolled in your courses."
      />

      <form
        onSubmit={handleCreateAssignment}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Assignment Title
            </label>
            <input
              required
              value={assignmentForm.title}
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  title: e.target.value,
                })
              }
              placeholder="Enter assignment title"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-800"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Select Course
            </label>
            <select
              value={assignmentForm.course}
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  course: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Submission Deadline
            </label>
            <input
              type="datetime-local"
              required
              value={assignmentForm.deadline}
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  deadline: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Total Marks
            </label>
            <input
              type="number"
              min="1"
              required
              value={assignmentForm.totalMarks}
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  totalMarks: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold">
              Assignment Instructions
            </label>
            <textarea
              required
              rows="4"
              value={assignmentForm.description}
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  description: e.target.value,
                })
              }
              placeholder="Write assignment instructions..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-800"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold">
              Upload Assignment Document
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              required
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  file: e.target.files?.[0] || null,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
            />
            <p className="mt-2 text-xs text-slate-500">
              Supported formats: PDF, DOC and DOCX.
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="mt-6 flex items-center gap-2 rounded-xl bg-blue-950 px-6 py-3 font-semibold text-white transition hover:bg-blue-800"
        >
          <Plus size={18} />
          Publish Assignment
        </button>
      </form>

      <SectionHeader
        title="Published Assignments"
        description="Assignments currently available on the lecturer portal."
      />

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-4">Assignment</th>
              <th className="p-4">Course</th>
              <th className="p-4">Deadline</th>
              <th className="p-4">Marks</th>
              <th className="p-4">Submissions</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment) => (
              <tr key={assignment.id} className="border-t border-slate-100">
                <td className="p-4 font-semibold text-slate-800">
                  {assignment.title}
                  <p className="mt-1 text-xs font-normal text-slate-500">
                    {assignment.fileName}
                  </p>
                </td>
                <td className="p-4">{assignment.course}</td>
                <td className="p-4">{assignment.deadline}</td>
                <td className="p-4">{assignment.totalMarks}</td>
                <td className="p-4">{assignment.submissions}</td>
                <td className="p-4">
                  <StatusBadge status={assignment.status} />
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => handleDeleteAssignment(assignment)}
                    disabled={deletingAssignmentId === assignment.id}
                    aria-label={`Delete ${assignment.title}`}
                    title="Delete assignment"
                    className="rounded-lg p-2 text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  // SUBMISSIONS AND GRADING
  const Submissions = () => (
    <>
      <SectionHeader
        title="Student Submissions"
        description="Review student assignments and award marks."
        action={<CourseSelector />}
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Submissions"
          value={filteredSubmissions.length}
          icon={Inbox}
          color="bg-blue-100 text-blue-800"
        />
        <StatCard
          title="Awaiting Grading"
          value={
            filteredSubmissions.filter((item) => item.status !== "Graded")
              .length
          }
          icon={Clock}
          color="bg-yellow-100 text-yellow-700"
        />
        <StatCard
          title="Graded"
          value={
            filteredSubmissions.filter((item) => item.status === "Graded")
              .length
          }
          icon={CheckCircle}
          color="bg-green-100 text-green-700"
        />
      </div>

      <div className="mb-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student name..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-800"
        />
      </div>

      <div className="space-y-5">
        {filteredSubmissions.map((submission) => {
          const assignment = assignments.find(
            (item) => item.id === submission.assignmentId
          );

          const maximum = assignment?.totalMarks || 100;

          return (
            <div
              key={submission.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">
                    {submission.student}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {submission.studentId} • {submission.courseCode}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {submission.assignment}
                  </p>
                </div>
                <StatusBadge status={submission.status} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <FileText className="text-blue-800" />
                  <div>
                    <p className="text-sm font-semibold">
                      {submission.fileName}
                    </p>
                    <p className="text-xs text-slate-500">
                      Submitted: {submission.submittedAt}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => downloadFile(submission.fileUrl)}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-blue-900"
                >
                  <Download size={16} />
                  Download
                </button>
              </div>

              {submission.status === "Graded" ? (
                <div className="mt-4 rounded-xl bg-green-50 p-4">
                  <p className="font-bold text-green-800">
                    Grade: {submission.marks} / {maximum}
                  </p>
                  <p className="mt-1 text-sm text-green-700">
                    Feedback: {submission.feedback || "No feedback provided."}
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Marks (out of {maximum})
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={maximum}
                      value={gradeForm[submission.id]?.marks ?? ""}
                      onChange={(e) =>
                        setGradeForm((previous) => ({
                          ...previous,
                          [submission.id]: {
                            ...previous[submission.id],
                            marks: e.target.value,
                          },
                        }))
                      }
                      placeholder="Enter marks"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-800"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold">
                      Lecturer Feedback
                    </label>
                    <input
                      value={gradeForm[submission.id]?.feedback ?? ""}
                      onChange={(e) =>
                        setGradeForm((previous) => ({
                          ...previous,
                          [submission.id]: {
                            ...previous[submission.id],
                            feedback: e.target.value,
                          },
                        }))
                      }
                      placeholder="Write feedback for the student"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-800"
                    />
                  </div>

                  <button
                    onClick={() => handleGrade(submission.id)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-5 py-3 font-semibold text-white hover:bg-blue-800 md:col-span-3"
                  >
                    <Save size={17} />
                    Save Grade
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filteredSubmissions.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center text-slate-500">
            No submissions found for this course.
          </div>
        )}
      </div>
    </>
  );

  // ATTENDANCE
  const Attendance = () => (
    <>
      <SectionHeader
        title="Class Attendance Register"
        description="Record attendance for each student in your class."
        action={<CourseSelector />}
      />

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <label className="mb-2 block text-sm font-semibold">
          Class Date
        </label>
        <input
          type="date"
          value={attendanceDate}
          onChange={(e) => setAttendanceDate(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-3"
        />

        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <span className="text-green-700">
            Present: {presentCount}
          </span>
          <span className="text-slate-500">
            Class register: {students.filter((s) => s.course === selectedCourse).length}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-4">Student ID</th>
              <th className="p-4">Student Name</th>
              <th className="p-4">Current Status</th>
              <th className="p-4">Record Attendance</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id} className="border-t border-slate-100">
                <td className="p-4">{student.studentId}</td>
                <td className="p-4 font-semibold">{student.name}</td>
                <td className="p-4">
                  <StatusBadge status={getAttendance(student.id)} />
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-2">
                    {["Present", "Absent", "Late", "Excused"].map(
                      (status) => (
                        <button
                          key={status}
                          onClick={() =>
                            handleAttendance(student.id, status)
                          }
                          className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                            getAttendance(student.id) === status
                              ? "bg-blue-950 text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-blue-100"
                          }`}
                        >
                          {status}
                        </button>
                      )
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={() => saveClassRegister(true, false)}
        className="mt-5 flex items-center gap-2 rounded-xl bg-blue-950 px-6 py-3 font-semibold text-white"
      >
        <Save size={18} />
        Save Attendance Register
      </button>
    </>
  );

  // PARTICIPATION
  const Participation = () => (
    <>
      <SectionHeader
        title="Class Participation Assessment"
        description="Record each student's classroom participation score."
        action={<CourseSelector />}
      />

      <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
        Record participation marks according to your department's approved
        assessment criteria. The example below uses a score out of 10.
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-4">Student ID</th>
              <th className="p-4">Student Name</th>
              <th className="p-4">Participation / 10</th>
              <th className="p-4">Assessment</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id} className="border-t border-slate-100">
                <td className="p-4">{student.studentId}</td>
                <td className="p-4 font-semibold">{student.name}</td>
                <td className="p-4">
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={getParticipation(student.id)}
                    onChange={(e) =>
                      handleParticipation(student.id, e.target.value)
                    }
                    className="w-24 rounded-lg border border-slate-200 px-3 py-2 outline-none"
                  />
                </td>
                <td className="p-4">
                  {getParticipation(student.id) === "" ? (
                    <StatusBadge status="Not marked" />
                  ) : (
                    <StatusBadge status="Graded" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={() => saveClassRegister(false, true)}
        className="mt-5 flex items-center gap-2 rounded-xl bg-blue-950 px-6 py-3 font-semibold text-white"
      >
        <Save size={18} />
        Save Participation
      </button>
    </>
  );

  // LECTURE MATERIALS
  const Materials = () => (
    <>
      <SectionHeader
        title="Upload Lecture Materials"
        description="Publish lecture notes and learning resources for students."
      />

      <form
        onSubmit={handleUploadMaterial}
        className="mb-7 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Material Title
            </label>
            <input
              required
              value={materialForm.title}
              onChange={(e) =>
                setMaterialForm({
                  ...materialForm,
                  title: e.target.value,
                })
              }
              placeholder="Enter lecture title"
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Select Course
            </label>
            <select
              required
              value={materialForm.course}
              onChange={(e) =>
                setMaterialForm({
                  ...materialForm,
                  course: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              <option value="">
                {courses.length ? "Select a course" : "No courses assigned"}
              </option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold">
              Select Lecture File
            </label>
            <input
              type="file"
              required
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              onChange={(e) =>
                setMaterialForm({
                  ...materialForm,
                  file: e.target.files?.[0] || null,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3"
            />
            <p className="mt-2 text-sm text-slate-500">
              PDF, DOC, DOCX, PPT, or PPTX. Maximum file size: 20 MB.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={uploadingMaterial}
          className="mt-5 flex items-center gap-2 rounded-xl bg-blue-950 px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Upload size={18} />
          {uploadingMaterial ? "Uploading..." : "Upload Material"}
        </button>
      </form>

      <div className="space-y-3">
        {materialList.map((material) => (
          <div
            key={material.id}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <p className="font-semibold">{material.title}</p>
              <p className="mt-1 text-xs text-slate-500">
                {material.course} • {material.fileName}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={material.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm font-semibold text-blue-900"
              >
                <Download size={16} />
                View file
              </a>
              <button
                type="button"
                onClick={() => handleDeleteMaterial(material)}
                disabled={deletingMaterialId === material.id}
                aria-label={`Delete ${material.title}`}
                className="rounded-lg p-2 text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // REPORTS
  const Reports = () => (
    <>
      <SectionHeader
        title="Student Performance Reports"
        description="Monitor submission and assessment activity."
        action={<CourseSelector />}
      />

      <div className="grid gap-5 md:grid-cols-3">
        <StatCard
          title="Students in Course"
          value={students.filter((s) => s.course === selectedCourse).length}
          icon={Users}
          color="bg-blue-100 text-blue-800"
        />
        <StatCard
          title="Submissions"
          value={filteredSubmissions.length}
          icon={FileText}
          color="bg-purple-100 text-purple-800"
        />
        <StatCard
          title="Graded"
          value={
            filteredSubmissions.filter((s) => s.status === "Graded").length
          }
          icon={CheckCircle}
          color="bg-green-100 text-green-800"
        />
      </div>

      <div className="mt-7 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Assignment</th>
              <th className="p-4">Grade</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubmissions.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="p-4">{item.student}</td>
                <td className="p-4">{item.assignment}</td>
                <td className="p-4">
                  {item.status === "Graded" ? item.marks : "Pending"}
                </td>
                <td className="p-4">
                  <StatusBadge status={item.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  const pageRenderers = {
    overview: Overview,
    courses: Courses,
    materials: Materials,
    assignments: Assignments,
    submissions: Submissions,
    attendance: Attendance,
    participation: Participation,
    reports: Reports,
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-blue-950 text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/njala-logo.jpg"
              alt="Njala University"
              className="h-11 w-11 rounded-full bg-white object-contain p-1"
            />
            <div>
              <h1 className="text-sm font-extrabold tracking-wide">
                NJALA UNIVERSITY
              </h1>
              <p className="text-[10px] text-blue-200">
                LECTURER PORTAL
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            aria-label="Close navigation"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-6">
          <div className="rounded-xl bg-white/10 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500 text-blue-950">
                <User size={21} />
              </div>
              <div>
                <p className="text-sm font-bold">Lecturer Account</p>
                <p className="text-xs text-blue-200">Public Health Nursing</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 pb-5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-blue-300">
            Teaching Management
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  goToPage(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  active
                    ? "bg-yellow-500 text-blue-950 shadow-lg"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => goToPage("overview")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-blue-100 hover:bg-white/10"
          >
            <Settings size={19} />
            Settings
          </button>

          <button
            onClick={() => navigate("/login")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 hover:bg-red-500/10"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="min-h-screen lg:ml-72">

        {/* TOP NAVIGATION */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {pageTitle[activePage]}
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                School of Nursing and Midwifery
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              className="relative rounded-xl bg-slate-100 p-3 text-slate-600 hover:bg-slate-200"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800">
                  Lecturer Account
                </p>
                <p className="text-xs text-slate-500">Lecturer</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-900">
                L
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="p-4 sm:p-7">
          {notice && (
            <div
              role={noticeType === "error" ? "alert" : "status"}
              className={`mb-5 rounded-xl border p-4 text-sm font-medium ${
                noticeType === "error"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-green-200 bg-green-50 text-green-800"
              }`}
            >
              {notice}
            </div>
          )}

          {loading ? (
            <div className="rounded-xl bg-white p-8 text-center text-slate-600">
              Loading lecturer dashboard...
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800"
            >
              <p>{loadError}</p>
              <button
                onClick={() => {
                  setLoading(true);
                  loadDashboard();
                }}
                className="mt-4 rounded-lg bg-blue-950 px-4 py-2 font-semibold text-white"
              >
                Try again
              </button>
            </div>
          ) : (
            pageRenderers[activePage]()
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-7 py-5 text-center text-xs text-slate-500">
          © 2026 Njala University | School of Nursing and Midwifery
        </footer>
      </div>
    </div>
  );
};

export default LecturerDashboard;
