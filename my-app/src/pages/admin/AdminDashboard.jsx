
import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  FileCheck,
  CalendarCheck,
  BarChart3,
  Activity,
  Bell,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Search,
  Download,
  Plus,
  AlertTriangle,
  TrendingUp,
  FileText,
  Megaphone,
  UserCog,
  Database,
  Globe,
  Save,
  Trash2,
  Send,
  Mail,
  Upload,
} from "lucide-react";
import {
  createAdminAnnouncement,
  createAdminCourse,
  createAdminLecturer,
  createAdminStudent,
  getAdminDashboard,
  updateAdminStudentStatus as updateAdminStudentStatusRequest,
} from "../../services/adminDashboard";
import {
  downloadResultPdf,
  listAcademicResults,
  listResultStudents,
  publishGeneratedAcademicResult as publishGeneratedAcademicResultRequest,
  publishUploadedResult,
  saveAcademicResult as saveAcademicResultRequest,
  withdrawPublishedResult as withdrawAcademicResultRequest,
} from "../../services/academicResults";

const navigation = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "students", label: "Student Management", icon: Users },
  { id: "lecturers", label: "Lecturer Management", icon: UserCog },
  { id: "courses", label: "Courses & Departments", icon: BookOpen },
  { id: "assignments", label: "Assignments Monitoring", icon: ClipboardList },
  { id: "grades", label: "Grades Management", icon: GraduationCap },
  { id: "results", label: "Academic Results", icon: FileCheck },
  { id: "attendance", label: "Attendance Monitoring", icon: CalendarCheck },
  { id: "reports", label: "Student Progress Reports", icon: BarChart3 },
  { id: "website", label: "Website Monitoring", icon: Globe },
  { id: "activities", label: "System Activity Logs", icon: Activity },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "settings", label: "System Settings", icon: Settings },
];

const downloadAcademicResultPdf = async (result) => {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 18;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.setTextColor(23, 62, 120);
  pdf.text("NJALA UNIVERSITY", margin, 22);
  pdf.setFontSize(10);
  pdf.setTextColor(80, 90, 105);
  pdf.text("School of Nursing and Midwifery | Public Health Nursing", margin, 29);
  pdf.setDrawColor(215, 224, 236);
  pdf.line(margin, 35, pageWidth - margin, 35);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.setTextColor(25, 35, 50);
  pdf.text("ACADEMIC RESULT STATEMENT", margin, 48);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(65, 75, 90);
  pdf.text(`Academic year: ${result.academicYear}`, margin, 59);
  pdf.text(`Semester: ${result.semester}`, margin, 67);
  pdf.text(`Student: ${result.studentName}`, margin, 75);
  pdf.text(`Student ID: ${result.studentId}`, margin, 83);
  pdf.text(`Programme: ${result.programme}`, margin, 91);
  pdf.text(`Email: ${result.email}`, margin, 99);

  const tableTop = 111;
  pdf.setFillColor(239, 244, 250);
  pdf.rect(margin, tableTop - 7, pageWidth - margin * 2, 11, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(40, 55, 75);
  pdf.text("Course", margin + 2, tableTop);
  pdf.text("Code", margin + 91, tableTop);
  pdf.text("Mark / 100", margin + 125, tableTop);
  pdf.text("Grade", margin + 158, tableTop);

  let y = tableTop + 10;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(45, 55, 70);
  result.courses.forEach((course) => {
    const courseName = pdf.splitTextToSize(course.name, 83);
    const rowHeight = Math.max(9, courseName.length * 5);
    if (y + rowHeight > 250) {
      pdf.addPage();
      y = 24;
    }
    pdf.text(courseName, margin + 2, y);
    pdf.text(course.id, margin + 91, y);
    pdf.text(
      course.mark === "" || course.mark == null ? "-" : String(course.mark),
      margin + 128,
      y
    );
    pdf.text(course.grade || "-", margin + 160, y);
    y += rowHeight;
    pdf.setDrawColor(230, 234, 240);
    pdf.line(margin, y - 3, pageWidth - margin, y - 3);

    if (course.comment) {
      const commentLines = pdf.splitTextToSize(
        course.comment,
        pageWidth - margin * 2 - 22
      );
      if (y + 5 > 265) {
        pdf.addPage();
        y = 24;
      }
      pdf.setFont("helvetica", "bold");
      pdf.text("Comment:", margin + 3, y);
      pdf.setFont("helvetica", "normal");
      commentLines.forEach((line) => {
        if (y + 5 > 270) {
          pdf.addPage();
          y = 24;
        }
        pdf.text(line, margin + 22, y);
        y += 5;
      });
      y += 2;
    }
  });

  y += 6;
  if (y > 255) {
    pdf.addPage();
    y = 30;
  }
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(25, 35, 50);
  pdf.text(
    `Mean mark: ${result.average === null ? "Not available" : `${result.average}%`}`,
    margin,
    y
  );
  y += 22;
  if (y > 245) {
    pdf.addPage();
    y = 30;
  }
  pdf.setDrawColor(95, 105, 120);
  pdf.line(margin, y, margin + 65, y);
  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(9);
  pdf.setTextColor(65, 75, 90);
  pdf.text(result.signedBy || "Not signed", margin, y + 6);
  pdf.setFont("helvetica", "normal");
  pdf.text(result.signedTitle || "Administrator", margin, y + 12);
  pdf.text("Authorized Academic Signatory", margin, y + 18);
  pdf.text(
    result.signedAt
      ? `Signed ${new Date(result.signedAt).toLocaleDateString()}`
      : `Generated ${new Date(result.createdAt).toLocaleDateString()}`,
    pageWidth - margin,
    y + 6,
    { align: "right" }
  );

  return pdf.output("blob");
};

const AdminDashboard = () => {
  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [students, setStudents] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [activities, setActivities] = useState([]);
  const [dashboardMetrics, setDashboardMetrics] = useState({
    assignments: 0,
    submissions: 0,
  });
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const [announcements, setAnnouncements] = useState([]);
  const [announcement, setAnnouncement] = useState({
    title: "",
    message: "",
    audience: "all",
  });

  const [notice, setNotice] = useState("");
  const [academicResults, setAcademicResults] = useState([]);
  const [publishedResults, setPublishedResults] = useState([]);
  const [resultStudents, setResultStudents] = useState([]);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [resultPdf, setResultPdf] = useState(null);
  const [resultStudentId, setResultStudentId] = useState("");
  const [courseMarksByStudentYear, setCourseMarksByStudentYear] = useState({});
  const [signatureName, setSignatureName] = useState("");
  const [signatureTitle, setSignatureTitle] = useState("");

  const [semester, setSemester] = useState("Semester 1");
  const [academicYear, setAcademicYear] = useState("2026/2027");

  const [studentForm, setStudentForm] = useState({
    name: "",
    email: "",
    id: "",
    phone: "",
    password: "",
    course: "Public Health Nursing",
    year: "Year 1",
  });

  const [lecturerForm, setLecturerForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    department: "Public Health Nursing",
  });

  const [courseForm, setCourseForm] = useState({
    id: "",
    name: "",
    lecturer: "",
    description: "",
    year: "Year 1",
    semester: "Semester 1",
  });

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const refreshAcademicResults = async () => {
    const results = await listAcademicResults();
    setAcademicResults(results);
    setPublishedResults(results.filter((result) => result.isPublished));
    return results;
  };

  const refreshResultStudents = async () => {
    const studentsList = await listResultStudents();
    setResultStudents(studentsList);
    setResultStudentId((current) =>
      studentsList.some((student) => student.id === current)
        ? current
        : (studentsList[0]?.id || "")
    );
  };

  const refreshAdminDashboard = useCallback(async () => {
    const dashboard = await getAdminDashboard();
    setStudents(dashboard.students);
    setLecturers(dashboard.lecturers);
    setCourses(dashboard.courses);
    setActivities(dashboard.activities);
    setAnnouncements(dashboard.announcements);
    setDashboardMetrics(dashboard.metrics);
    setDashboardError("");
    return dashboard;
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(refreshAdminDashboard)
      .catch((error) => {
        console.error("Could not load administrator dashboard.", error);
        if (active) {
          setDashboardError(
            error.message || "Could not load administrator dashboard."
          );
        }
      })
      .finally(() => {
        if (active) setDashboardLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshAdminDashboard]);

  useEffect(() => {
    let active = true;
    Promise.all([listAcademicResults(), listResultStudents()])
      .then(([results, studentsList]) => {
        if (!active) return;
        setAcademicResults(results);
        setPublishedResults(results.filter((result) => result.isPublished));
        setResultStudents(studentsList);
        setResultStudentId((current) => current || studentsList[0]?.id || "");
      })
      .catch((error) => {
        console.error("Could not load published academic results.", error);
        if (active) showNotice(error.message || "Could not load academic results.");
      })
      .finally(() => {
        if (active) setResultsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.id} ${student.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredLecturers = lecturers.filter((lecturer) =>
    `${lecturer.name} ${lecturer.id} ${lecturer.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalStudents = students.length;
  const totalLecturers = lecturers.length;
  const totalCourses = courses.length;
  const atRiskStudents = students.filter(
    (student) => student.status === "At Risk"
  ).length;
  const studentsWithAttendance = students.filter(
    (student) => student.attendance !== null
  );
  const averageAttendance = studentsWithAttendance.length
    ? Math.round(
        studentsWithAttendance.reduce(
          (sum, student) => sum + student.attendance,
          0
        ) / studentsWithAttendance.length
      )
    : null;

  const averagePerformance =
    students.some((student) => student.hasResult)
      ? Math.round(
          students
            .filter((student) => student.hasResult)
            .reduce((sum, student) => sum + student.average, 0) /
            students.filter((student) => student.hasResult).length
        )
      : 0;

  const pageTitles = {
    overview: "Administrator Dashboard",
    students: "Student Management",
    lecturers: "Lecturer Management",
    courses: "Courses & Departments",
    assignments: "Assignments Monitoring",
    grades: "Grades Management",
    results: "Academic Results",
    attendance: "Attendance Monitoring",
    reports: "Student Progress Reports",
    website: "Website Monitoring",
    activities: "System Activity Logs",
    announcements: "Announcements",
    settings: "System Settings",
  };

  const updateStudentStatus = async (student, active) => {
    if (student.active === active) return;

    try {
      await updateAdminStudentStatusRequest(student.recordId, active);
      await refreshAdminDashboard();
      await refreshResultStudents();
      showNotice(`Student account ${active ? "activated" : "deactivated"}.`);
    } catch (error) {
      showNotice(error.message || "Could not update student account status.");
    }
  };

  const addStudent = async (e) => {
    e.preventDefault();

    if (studentForm.password.length < 8) {
      showNotice("Student passwords must be at least 8 characters.");
      return;
    }

    try {
      await createAdminStudent(studentForm);
      await refreshAdminDashboard();
      await refreshResultStudents();
      setStudentForm({
        name: "",
        email: "",
        id: "",
        phone: "",
        password: "",
        course: "Public Health Nursing",
        year: "Year 1",
      });
      showNotice("Student account created successfully.");
    } catch (error) {
      showNotice(error.message || "Could not create the student account.");
    }
  };

  const addLecturer = async (e) => {
    e.preventDefault();

    if (lecturerForm.password.length < 8) {
      showNotice("Lecturer passwords must be at least 8 characters.");
      return;
    }

    try {
      await createAdminLecturer(lecturerForm);
      await refreshAdminDashboard();
      setLecturerForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        department: "Public Health Nursing",
      });
      showNotice("Lecturer account created successfully.");
    } catch (error) {
      showNotice(error.message || "Could not create the lecturer account.");
    }
  };

  const addCourse = async (e) => {
    e.preventDefault();

    if (!courseForm.lecturer) {
      showNotice("Select a lecturer for this course.");
      return;
    }

    try {
      await createAdminCourse(courseForm);
      await refreshAdminDashboard();
      setCourseForm({
        id: "",
        name: "",
        lecturer: "",
        description: "",
        year: "Year 1",
        semester: "Semester 1",
      });
      showNotice("Course created successfully.");
    } catch (error) {
      showNotice(error.message || "Could not create the course.");
    }
  };

  const manageStudentResults = (student) => {
    const resultStudent = resultStudents.find(
      (item) => item.studentId === student.id
    );
    if (!resultStudent) {
      showNotice("No matching student account is available for result management.");
      return;
    }
    setResultStudentId(resultStudent.id);
    setActivePage("results");
  };

  const updateResultModule = (
    resultKey,
    moduleKey,
    currentModules,
    field,
    value
  ) => {
    setCourseMarksByStudentYear((previous) => {
      const modules = previous[resultKey] || currentModules;
      return {
        ...previous,
        [resultKey]: {
          ...modules,
          [moduleKey]: {
            ...modules[moduleKey],
            [field]: value,
          },
        },
      };
    });
  };

  const addResultModule = (resultKey, currentModules) => {
    setCourseMarksByStudentYear((previous) => {
      const modules = previous[resultKey] || currentModules;
      let suffix = Object.keys(modules).length + 1;
      let moduleKey = `custom-module-${suffix}`;
      while (Object.prototype.hasOwnProperty.call(modules, moduleKey)) {
        suffix += 1;
        moduleKey = `custom-module-${suffix}`;
      }

      return {
        ...previous,
        [resultKey]: {
          ...modules,
          [moduleKey]: { id: "", name: "", mark: "", grade: "", comment: "" },
        },
      };
    });
  };

  const removeResultModule = (resultKey, currentModules, moduleKey) => {
    setCourseMarksByStudentYear((previous) => {
      const modules = { ...(previous[resultKey] || currentModules) };
      delete modules[moduleKey];
      return { ...previous, [resultKey]: modules };
    });
  };

  const saveAcademicResult = async (publishToStudent = false) => {
    const student = resultStudents.find((item) => item.id === resultStudentId);
    if (!student) {
      showNotice("Select a student before creating a result.");
      return;
    }
    if (!/^\d{4}\/\d{4}$/.test(academicYear)) {
      showNotice("Enter the academic year in YYYY/YYYY format.");
      return;
    }

    const resultKey = `${student.id}-${academicYear}-${semester}`;
    const savedResult = academicResults.find(
      (item) =>
        String(item.student) === student.id &&
        item.academicYear === academicYear &&
        item.semester === semester
    );
    const savedMarks = savedResult
      ? Object.fromEntries(
          savedResult.courses.map((course) => [
            course.id,
            {
              id: course.id,
              name: course.name,
              mark: course.mark == null ? "" : String(course.mark),
              grade: course.grade,
              comment: course.comment || "",
            },
          ])
        )
      : {};
    const marks = courseMarksByStudentYear[resultKey] || savedMarks;
    const resultCourses = [];
    for (const entry of Object.values(marks)) {
      const id = String(entry.id ?? "").trim();
      const name = String(entry.name ?? "").trim();
      const markText = String(entry.mark ?? "").trim();
      const grade = String(entry.grade ?? "").trim();
      const comment = String(entry.comment ?? "").trim();
      if (!id && !name && !markText && !grade && !comment) continue;

      if (!id || !name) {
        showNotice("Enter a module code and name for each result row.");
        return;
      }
      if (!markText && !grade) {
        showNotice(`Enter a mark or grade for ${id}.`);
        return;
      }
      if (comment.length > 500) {
        showNotice(`The comment for ${id} must be 500 characters or fewer.`);
        return;
      }

      const mark = markText ? Number(markText) : "";
      if (markText && (!Number.isFinite(mark) || mark < 0 || mark > 100)) {
        showNotice(`Enter a valid mark from 0 to 100 for ${id}.`);
        return;
      }

      resultCourses.push({ id, name, mark, grade, comment });
    }

    if (resultCourses.length === 0) {
      showNotice("Enter a mark or grade for at least one module.");
      return;
    }
    const signedBy = signatureName.trim() || savedResult?.signedBy || "";
    const signedTitle = signatureTitle.trim() || savedResult?.signedTitle || "";
    if (!signedBy || !signedTitle) {
      showNotice("Enter the administrator name and title for the signature.");
      return;
    }

    try {
      const savedResult = await saveAcademicResultRequest({
        student: student.id,
        academicYear,
        semester,
        courses: resultCourses,
        signedBy,
        signedTitle,
      });
      if (publishToStudent) {
        if (!savedResult?._id) {
          throw new Error("The saved result could not be found for publishing.");
        }
        const pdf = await downloadAcademicResultPdf(savedResult);
        const fileName = `academic-result-${student.studentId || student.id}-${academicYear.replace("/", "-")}.pdf`;
        const pdfFile = new File([pdf], fileName, { type: "application/pdf" });
        const response = await publishGeneratedAcademicResultRequest(
          savedResult._id,
          pdfFile
        );
        await refreshAcademicResults();
        await refreshAdminDashboard();
        showNotice(
          response.message ||
            `Generated result published to ${student.name}'s student portal.`
        );
        return;
      }

      await refreshAcademicResults();
      await refreshAdminDashboard();
      showNotice(`Academic result saved as a draft for ${student.name}.`);
    } catch (error) {
      console.error("Academic result save failed.", error);
      showNotice(error.message || "Could not save this academic result.");
    }
  };

  const handleDownloadAcademicResult = async (result) => {
    try {
      const file = await downloadAcademicResultPdf(result);
      await downloadResultPdf({
        file,
        fileName: `academic-result-${result.studentId}-${result.academicYear.replace("/", "-")}.pdf`,
      });
    } catch (error) {
      console.error("Academic result PDF generation failed.", error);
      showNotice(error.message || "Could not generate the PDF. Please try again.");
    }
  };

  const publishResultPdf = async (event) => {
    event.preventDefault();
    const student = resultStudents.find((item) => item.id === resultStudentId);

    if (!student || !resultPdf) {
      showNotice("Select a student and a PDF file before publishing.");
      return;
    }
    if (!/^\d{4}\/\d{4}$/.test(academicYear)) {
      showNotice("Enter the academic year in YYYY/YYYY format.");
      return;
    }

    try {
      const signature = new TextDecoder().decode(
        await resultPdf.slice(0, 5).arrayBuffer()
      );
      if (signature !== "%PDF-") {
        showNotice("The selected file is not a valid PDF.");
        return;
      }

      const response = await publishUploadedResult(
        { student: student.id, academicYear, semester },
        resultPdf
      );
      await refreshAcademicResults();
      await refreshAdminDashboard();
      setResultPdf(null);
      event.target.reset();
      showNotice(
        response.message || `Result PDF published for ${student.name}.`
      );
    } catch (error) {
      console.error("Academic result PDF publishing failed.", error);
      showNotice(error.message || "Could not publish this result PDF.");
    }
  };

  const publishGeneratedAcademicResult = async (result) => {
    try {
      const file = await downloadAcademicResultPdf(result);
      const fileName = `academic-result-${result.studentId}-${result.academicYear.replace("/", "-")}.pdf`;
      const pdfFile = new File([file], fileName, { type: "application/pdf" });
      const response = await publishGeneratedAcademicResultRequest(
        result._id,
        pdfFile
      );
      await refreshAcademicResults();
      await refreshAdminDashboard();
      showNotice(
        response.message || `Result PDF published for ${result.studentName}.`
      );
    } catch (error) {
      console.error("Generated academic result publishing failed.", error);
      showNotice(error.message || "Could not publish the result PDF.");
    }
  };

  const withdrawPublishedResult = async (publication) => {
    try {
      const response = await withdrawAcademicResultRequest(publication._id);
      await refreshAcademicResults();
      await refreshAdminDashboard();
      showNotice(
        response.message || `Result withdrawn for ${publication.studentName}.`
      );
    } catch (error) {
      console.error("Academic result PDF withdrawal failed.", error);
      showNotice(error.message || "Could not withdraw this result PDF.");
    }
  };

  const handleDownloadPublishedResult = async (publication) => {
    try {
      await downloadResultPdf(publication);
    } catch (error) {
      console.error("Could not download published academic result.", error);
      showNotice(error.message || "Could not download this result PDF.");
    }
  };

  const publishAnnouncement = async (e) => {
    e.preventDefault();

    try {
      const response = await createAdminAnnouncement(announcement);
      await refreshAdminDashboard();
      setAnnouncement({ title: "", message: "", audience: "all" });
      showNotice(response.message || "Announcement published.");
    } catch (error) {
      showNotice(error.message || "Could not publish announcement.");
    }
  };

  const exportStudents = () => {
    const headings = [
      "Student ID",
      "Name",
      "Email",
      "Course",
      "Year",
      "Attendance",
      "Assignments",
      "Participation",
      "Average",
      "Status",
    ];

    const rows = students.map((student) => [
      student.id,
      student.name,
      student.email,
      student.course,
      student.year,
      student.attendance,
      student.assignments,
      student.participation,
      student.average,
      student.status,
    ]);

    const csv = [headings, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "njala-student-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
            {value}
          </h3>
          {subtitle && (
            <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  );

  const Badge = ({ children }) => {
    const styles = {
      Excellent: "bg-green-100 text-green-700",
      "Good Standing": "bg-blue-100 text-blue-700",
      "At Risk": "bg-red-100 text-red-700",
      Active: "bg-green-100 text-green-700",
      Inactive: "bg-slate-100 text-slate-600",
      "New Student": "bg-purple-100 text-purple-700",
    };

    return (
      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          styles[children] || "bg-slate-100 text-slate-700"
        }`}
      >
        {children}
      </span>
    );
  };

  const SectionHeader = ({ title, description, action }) => (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );

  const SearchBox = ({ placeholder = "Search records..." }) => (
    <div className="relative w-full sm:max-w-sm">
      <Search
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-800"
      />
    </div>
  );

  // DASHBOARD OVERVIEW
  const Overview = () => (
    <>
      <div className="mb-7 rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-7 text-white">
        <p className="text-sm text-blue-200">
          Njala University | School of Nursing and Midwifery
        </p>
        <h2 className="mt-2 text-2xl font-extrabold">
          Welcome to the Administration Portal
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
          Monitor institutional academic activities, manage users, review
          student progress and maintain the university learning platform.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={() => setActivePage("reports")}
            className="rounded-xl bg-yellow-500 px-5 py-3 text-sm font-bold text-blue-950 hover:bg-yellow-400"
          >
            View Student Reports
          </button>
          <button
            onClick={() => setActivePage("students")}
            className="rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            Manage Students
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Registered Students"
          value={totalStudents}
          icon={Users}
          color="bg-blue-100 text-blue-800"
          subtitle="Live student accounts"
        />
        <StatCard
          title="Lecturers"
          value={totalLecturers}
          icon={GraduationCap}
          color="bg-purple-100 text-purple-800"
        />
        <StatCard
          title="Academic Courses"
          value={totalCourses}
          icon={BookOpen}
          color="bg-green-100 text-green-800"
        />
        <StatCard
          title="Students At Risk"
          value={atRiskStudents}
          icon={AlertTriangle}
          color="bg-red-100 text-red-700"
          subtitle="Require academic attention"
        />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Average Performance"
          value={`${averagePerformance}%`}
          icon={TrendingUp}
          color="bg-yellow-100 text-yellow-800"
        />
        <StatCard
          title="Published Results"
          value={publishedResults.length}
          icon={FileCheck}
          color="bg-indigo-100 text-indigo-800"
        />
        <StatCard
          title="Announcements"
          value={announcements.length}
          icon={Megaphone}
          color="bg-orange-100 text-orange-800"
        />
        <StatCard
          title="System Activities"
          value={activities.length}
          icon={Activity}
          color="bg-slate-100 text-slate-800"
        />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-5 font-bold text-slate-900">
            Student Academic Standing
          </h3>

          {[
            {
              label: "Excellent",
              count: students.filter((s) => s.status === "Excellent").length,
              color: "bg-green-500",
            },
            {
              label: "Good Standing",
              count: students.filter((s) => s.status === "Good Standing")
                .length,
              color: "bg-blue-500",
            },
            {
              label: "At Risk",
              count: atRiskStudents,
              color: "bg-red-500",
            },
          ].map((item) => (
            <div key={item.label} className="mb-5">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  {item.label}
                </span>
                <strong>{item.count}</strong>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{
                    width: `${
                      students.length
                        ? (item.count / students.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Recent Activities</h3>
            <button
              onClick={() => setActivePage("activities")}
              className="text-sm font-semibold text-blue-800"
            >
              View all
            </button>
          </div>

          <div className="space-y-5">
            {activities.slice(0, 5).map((activity) => (
              <div key={activity.id} className="flex gap-3">
                <div className="rounded-lg bg-blue-50 p-2 text-blue-800">
                  <Activity size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {activity.user}
                  </p>
                  <p className="text-sm text-slate-600">{activity.action}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-5">
        <div className="flex items-center gap-3">
          <AlertTriangle className="text-red-600" />
          <h3 className="font-bold text-red-900">
            Students Requiring Academic Attention
          </h3>
        </div>
        <div className="mt-4 space-y-3">
          {students
            .filter((student) => student.status === "At Risk")
            .map((student) => (
              <div
                key={student.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4"
              >
                <div>
                  <p className="font-semibold text-slate-800">
                    {student.name}
                  </p>
                  <p className="text-xs text-slate-500">{student.id}</p>
                </div>
                <p className="text-sm font-bold text-red-700">
                  Average: {student.average == null ? "Not available" : `${student.average}%`}
                </p>
                <button
                  onClick={() => {
                    setSelectedStudent(student);
                    setActivePage("reports");
                  }}
                  className="text-sm font-semibold text-blue-800"
                >
                  View progress
                </button>
              </div>
            ))}
        </div>
      </div>
    </>
  );

  // STUDENT MANAGEMENT
  const Students = () => (
    <>
      <SectionHeader
        title="Student Management"
        description="Register, search and monitor student accounts."
        action={
          <button
            onClick={exportStudents}
            className="flex items-center gap-2 rounded-xl bg-blue-950 px-4 py-3 text-sm font-semibold text-white"
          >
            <Download size={17} />
            Export CSV
          </button>
        }
      />

      <form
        onSubmit={addStudent}
        className="mb-6 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h3 className="mb-4 font-bold">Register New Student</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <input
            required
            placeholder="Student full name"
            value={studentForm.name}
            onChange={(e) =>
              setStudentForm({ ...studentForm, name: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            required
            placeholder="Student ID"
            value={studentForm.id}
            onChange={(e) =>
              setStudentForm({ ...studentForm, id: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email address"
            value={studentForm.email}
            onChange={(e) =>
              setStudentForm({ ...studentForm, email: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            required
            placeholder="Phone number"
            value={studentForm.phone}
            onChange={(e) =>
              setStudentForm({ ...studentForm, phone: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            required
            type="password"
            minLength="8"
            autoComplete="new-password"
            placeholder="Temporary password (8+ characters)"
            value={studentForm.password}
            onChange={(e) =>
              setStudentForm({ ...studentForm, password: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <select
            value={studentForm.year}
            onChange={(e) =>
              setStudentForm({ ...studentForm, year: e.target.value })
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            {["Year 1", "Year 2", "Year 3", "Year 4"].map((year) => (
              <option key={year}>{year}</option>
            ))}
          </select>
          <input
            value={studentForm.course}
            onChange={(e) =>
              setStudentForm({ ...studentForm, course: e.target.value })
            }
            placeholder="Programme or department"
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} />
            Add Student
          </button>
        </div>
      </form>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBox placeholder="Search name, student ID or email..." />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Student ID</th>
              <th className="p-4">Programme</th>
              <th className="p-4">Year</th>
              <th className="p-4">Average</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id} className="border-t border-slate-100">
                <td className="p-4">
                  <p className="font-semibold text-slate-800">
                    {student.name}
                  </p>
                  <p className="text-xs text-slate-500">{student.email}</p>
                </td>
                <td className="p-4">{student.id}</td>
                <td className="p-4">{student.course}</td>
                <td className="p-4">{student.year}</td>
                <td className="p-4 font-bold">
                  {student.average == null ? "—" : `${student.average}%`}
                </td>
                <td className="p-4">
                  <Badge>{student.status}</Badge>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => {
                      setSelectedStudent(student);
                      setActivePage("reports");
                    }}
                    className="font-semibold text-blue-800"
                  >
                    View profile
                  </button>
                  <select
                    value={student.active ? "active" : "inactive"}
                    onChange={(event) =>
                      updateStudentStatus(
                        student,
                        event.target.value === "active"
                      )
                    }
                    aria-label={`Set ${student.name}'s account status`}
                    className={`ml-3 rounded-lg border px-2 py-1 font-semibold ${
                      student.active
                        ? "border-green-200 bg-green-50 text-green-800"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  // LECTURER MANAGEMENT
  const Lecturers = () => (
    <>
      <SectionHeader
        title="Lecturer Management"
        description="Manage lecturer accounts and teaching assignments."
      />

      <form
        onSubmit={addLecturer}
        className="mb-6 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h3 className="mb-4 font-bold">Register Lecturer</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <input
            required
            placeholder="Lecturer name"
            value={lecturerForm.name}
            onChange={(e) =>
              setLecturerForm({ ...lecturerForm, name: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Lecturer email"
            value={lecturerForm.email}
            onChange={(e) =>
              setLecturerForm({ ...lecturerForm, email: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            required
            placeholder="Phone number"
            value={lecturerForm.phone}
            onChange={(e) =>
              setLecturerForm({ ...lecturerForm, phone: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            required
            type="password"
            minLength="8"
            autoComplete="new-password"
            placeholder="Temporary password (8+ characters)"
            value={lecturerForm.password}
            onChange={(e) =>
              setLecturerForm({ ...lecturerForm, password: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            placeholder="Department"
            value={lecturerForm.department}
            onChange={(e) =>
              setLecturerForm({ ...lecturerForm, department: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white"
          >
            Add Lecturer
          </button>
        </div>
      </form>

      <div className="mb-5">
        <SearchBox placeholder="Search lecturer..." />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4">Lecturer</th>
              <th className="p-4">Account</th>
              <th className="p-4">Department</th>
              <th className="p-4">Courses</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredLecturers.map((lecturer) => (
              <tr key={lecturer.id} className="border-t border-slate-100">
                <td className="p-4">
                  <p className="font-semibold">{lecturer.name}</p>
                  <p className="text-xs text-slate-500">{lecturer.email}</p>
                </td>
                <td className="p-4">{lecturer.id.slice(-8).toUpperCase()}</td>
                <td className="p-4">{lecturer.department}</td>
                <td className="p-4">{lecturer.courses}</td>
                <td className="p-4">
                  <Badge>{lecturer.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  // COURSE MANAGEMENT
  const Courses = () => (
    <>
      <SectionHeader
        title="Courses and Departments"
        description="Create courses and assign lecturers."
      />

      <form
        onSubmit={addCourse}
        className="mb-6 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h3 className="mb-4 font-bold">Create Academic Course</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <input
            required
            placeholder="Course code"
            value={courseForm.id}
            onChange={(e) =>
              setCourseForm({ ...courseForm, id: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <input
            required
            placeholder="Course name"
            value={courseForm.name}
            onChange={(e) =>
              setCourseForm({ ...courseForm, name: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <select
            value={courseForm.lecturer}
            onChange={(e) =>
              setCourseForm({ ...courseForm, lecturer: e.target.value })
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="">Assign lecturer</option>
            {lecturers.filter((lecturer) => lecturer.active).map((lecturer) => (
              <option key={lecturer.id} value={lecturer.id}>
                {lecturer.name}
              </option>
            ))}
          </select>
          <select
            value={courseForm.semester}
            onChange={(e) =>
              setCourseForm({ ...courseForm, semester: e.target.value })
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option>Semester 1</option>
            <option>Semester 2</option>
          </select>
          <select
            value={courseForm.year}
            onChange={(e) =>
              setCourseForm({ ...courseForm, year: e.target.value })
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            {["Year 1", "Year 2", "Year 3", "Year 4"].map((year) => (
              <option key={year}>{year}</option>
            ))}
          </select>
          <textarea
            required
            placeholder="Course description"
            value={courseForm.description}
            onChange={(e) =>
              setCourseForm({ ...courseForm, description: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white"
          >
            Create Course
          </button>
        </div>
      </form>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <div
            key={course.id}
            className="rounded-2xl border border-slate-200 bg-white p-6"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-900">
              <BookOpen size={24} />
            </div>
            <h3 className="font-bold text-slate-900">{course.name}</h3>
            <p className="mt-1 text-sm text-slate-500">{course.id}</p>
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <p>Lecturer: <strong>{course.lecturer || "Unassigned"}</strong></p>
              <p>Students enrolled: <strong>{course.students}</strong></p>
              <p>Academic level: <strong>{course.year}</strong></p>
              <p>Semester: <strong>{course.semester}</strong></p>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ASSIGNMENT MONITORING
  const Assignments = () => (
    <>
      <SectionHeader
        title="Assignment Monitoring"
        description="Monitor assignment publication, submissions and deadlines."
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard title="Courses" value={courses.length} icon={BookOpen} color="bg-blue-100 text-blue-800" />
        <StatCard title="Assignments" value={dashboardMetrics.assignments} icon={ClipboardList} color="bg-purple-100 text-purple-800" />
        <StatCard title="Submissions" value={dashboardMetrics.submissions} icon={FileText} color="bg-green-100 text-green-800" />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 font-bold">Lecturer Assignment Oversight</h3>
        <button
          onClick={() =>
            refreshAdminDashboard()
              .then(() => showNotice("Assignment monitoring data refreshed."))
              .catch((error) =>
                showNotice(error.message || "Could not refresh dashboard data.")
              )
          }
          className="mt-4 rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Refresh Monitoring Data
        </button>
      </div>
    </>
  );

  // GRADE MONITORING
  const Grades = () => (
    <>
      <SectionHeader
        title="Academic Grades Monitoring"
        description="Monitor lecturer grade submission and publication."
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard title="Students" value={totalStudents} icon={Users} color="bg-blue-100 text-blue-800" />
        <StatCard title="Average Performance" value={`${averagePerformance}%`} icon={TrendingUp} color="bg-green-100 text-green-800" />
        <StatCard title="Students At Risk" value={atRiskStudents} icon={AlertTriangle} color="bg-red-100 text-red-700" />
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Semester</th>
              <th className="p-4">Average</th>
              <th className="p-4">Academic Standing</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-t border-slate-100">
                <td className="p-4">
                  <p className="font-semibold">{student.name}</p>
                  <p className="text-xs text-slate-500">{student.id}</p>
                </td>
                <td className="p-4">{student.semester}</td>
                <td className="p-4 font-bold">
                  {student.average == null ? "—" : `${student.average}%`}
                </td>
                <td className="p-4"><Badge>{student.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  const Results = () => {
    const resultKey = `${resultStudentId}-${academicYear}-${semester}`;
    const savedResult = academicResults.find(
      (item) =>
        String(item.student) === resultStudentId &&
        item.academicYear === academicYear &&
        item.semester === semester
    );
    const savedMarks = savedResult
      ? Object.fromEntries(
          savedResult.courses.map((course) => [
            course.id,
            {
              id: course.id,
              name: course.name,
              mark: course.mark == null ? "" : String(course.mark),
              grade: course.grade,
              comment: course.comment || "",
            },
          ])
        )
      : {};
    const courseMarks = courseMarksByStudentYear[resultKey] || savedMarks;
    const moduleEntries = Object.entries(courseMarks);
    const selectedStudentRecord = resultStudents.find(
      (student) => student.id === resultStudentId
    );
    const canEmailStudent =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(selectedStudentRecord?.email || "");

    return (
      <>
        <SectionHeader
          title="Publish Academic Results"
          description="Upload an official result PDF or create a report with custom modules, grades, comments, and the authenticated administrator's signature."
        />

        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Saved results remain drafts until published. Use “Save &amp; Publish to
          Student Portal” to generate the PDF and make it available to the
          selected student’s account. This does not send an email.
          {resultsLoading && " Loading existing results..."}
        </div>

        <form
          onSubmit={publishResultPdf}
          className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h3 className="text-lg font-bold text-slate-900">Publish a result PDF</h3>
          <p className="mt-1 text-sm text-slate-500">
            Upload an official PDF and select the student who should receive it.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">
              Student
              <select
                value={resultStudentId}
                onChange={(event) => setResultStudentId(event.target.value)}
                required
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal"
              >
                {resultStudents.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} — {student.studentId || "No student ID"}
                  </option>
                ))}
                {!resultStudents.length && (
                  <option value="">No active student accounts found</option>
                )}
              </select>
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Academic year
              <input
                value={academicYear}
                onChange={(event) => setAcademicYear(event.target.value)}
                placeholder="2026/2027"
                pattern="\d{4}/\d{4}"
                required
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal"
              />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Semester
              <select
                value={semester}
                onChange={(event) => setSemester(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal"
              >
                <option>Semester 1</option>
                <option>Semester 2</option>
              </select>
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Result PDF
              <input
                type="file"
                accept="application/pdf,.pdf"
                required
                onChange={(event) => setResultPdf(event.target.files?.[0] || null)}
                className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-2 font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-800"
              />
              <span className="mt-1 block text-xs font-normal text-slate-500">
                PDF only, up to 10 MB.
              </span>
            </label>
          </div>
          <button
            type="submit"
            disabled={resultsLoading || !resultStudents.length || !resultPdf}
            className="mt-5 flex items-center gap-2 rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Upload size={17} />
            Publish PDF
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-semibold text-slate-700">
              Student
              <select
                value={resultStudentId}
                onChange={(event) => setResultStudentId(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal"
              >
                {resultStudents.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} — {student.studentId || "No student ID"}
                  </option>
                ))}
                {!resultStudents.length && (
                  <option value="">No active student accounts found</option>
                )}
              </select>
            </label>

            <label className="text-sm font-semibold text-slate-700">
              Academic year
              <input
                value={academicYear}
                onChange={(event) => setAcademicYear(event.target.value)}
                placeholder="2026/2027"
                pattern="\d{4}/\d{4}"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal"
              />
            </label>

            <div className="text-sm font-semibold text-slate-700">
              Student email
              <p className="mt-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 font-normal text-slate-600">
                {selectedStudentRecord?.email || "No email address on file"}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">
              Administrator signature name
              <input
                required
                maxLength={120}
                value={signatureName || savedResult?.signedBy || ""}
                onChange={(event) => setSignatureName(event.target.value)}
                placeholder="Type your administrator account name"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal"
              />
              <span className="mt-1 block text-xs font-normal text-slate-500">
                Must match the name on your administrator account.
              </span>
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Signatory title
              <input
                required
                maxLength={120}
                value={signatureTitle || savedResult?.signedTitle || ""}
                onChange={(event) => setSignatureTitle(event.target.value)}
                placeholder="Administrator"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal"
              />
            </label>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Module</th>
                  <th className="p-4">Module code</th>
                  <th className="p-4">Mark / 100</th>
                  <th className="p-4">Grade</th>
                  <th className="p-4">Comment</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {moduleEntries.length === 0 ? (
                  <tr className="border-t border-slate-100">
                    <td colSpan={6} className="p-5 text-center text-slate-500">
                      No modules added to this result yet.
                    </td>
                  </tr>
                ) : moduleEntries.map(([moduleKey, entry]) => {
                  return (
                    <tr key={moduleKey} className="border-t border-slate-100">
                      <td className="p-4">
                        <input
                          required
                          maxLength={160}
                          value={entry.name || ""}
                          onChange={(event) =>
                            updateResultModule(
                              resultKey,
                              moduleKey,
                              courseMarks,
                              "name",
                              event.target.value
                            )
                          }
                          aria-label="Module name"
                          placeholder="Module name"
                          className="w-52 rounded-lg border border-slate-200 px-3 py-2"
                        />
                      </td>
                      <td className="p-4">
                        <input
                          required
                          maxLength={40}
                          value={entry.id || ""}
                          onChange={(event) =>
                            updateResultModule(
                              resultKey,
                              moduleKey,
                              courseMarks,
                              "id",
                              event.target.value
                            )
                          }
                          aria-label="Module code"
                          placeholder="Module code"
                          className="w-32 rounded-lg border border-slate-200 px-3 py-2"
                        />
                      </td>
                      <td className="p-4">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={entry.mark ?? ""}
                          onChange={(event) =>
                            updateResultModule(
                              resultKey,
                              moduleKey,
                              courseMarks,
                              "mark",
                              event.target.value
                            )
                          }
                          aria-label={`${entry.name || "Module"} mark`}
                          placeholder="—"
                          className="w-28 rounded-lg border border-slate-200 px-3 py-2"
                        />
                      </td>
                      <td className="p-4">
                        <input
                          value={entry.grade || ""}
                          onChange={(event) =>
                            updateResultModule(
                              resultKey,
                              moduleKey,
                              courseMarks,
                              "grade",
                              event.target.value
                            )
                          }
                          aria-label={`${entry.name || "Module"} grade`}
                          placeholder="Optional"
                          maxLength={8}
                          className="w-28 rounded-lg border border-slate-200 px-3 py-2"
                        />
                      </td>
                      <td className="p-4">
                        <textarea
                          rows={2}
                          maxLength={500}
                          value={entry.comment || ""}
                          onChange={(event) =>
                            updateResultModule(
                              resultKey,
                              moduleKey,
                              courseMarks,
                              "comment",
                              event.target.value
                            )
                          }
                          aria-label={`${entry.name || "Module"} comment`}
                          placeholder="Feedback for this module"
                          className="w-64 rounded-lg border border-slate-200 px-3 py-2"
                        />
                      </td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() =>
                            removeResultModule(
                              resultKey,
                              courseMarks,
                              moduleKey
                            )
                          }
                          aria-label={`Remove ${entry.name || "module"}`}
                          className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={() => addResultModule(resultKey, courseMarks)}
            className="mt-4 flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-50"
          >
            <Plus size={16} />
            Add module
          </button>
          <p className="mt-3 text-xs text-slate-500">
            Add the modules for this student, then enter marks, grades, and
            module comments. The mean is calculated from numeric marks only.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={saveAcademicResult}
              disabled={resultsLoading || !resultStudents.length}
              className="flex items-center gap-2 rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {savedResult ? "Update result" : "Create result"}
            </button>
            <button
              type="button"
              onClick={() => saveAcademicResult(true)}
              disabled={resultsLoading || !resultStudents.length}
              className="flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={17} />
              Save &amp; Publish to Student Portal
            </button>
            {savedResult && (
              <button
                type="button"
                onClick={() => handleDownloadAcademicResult(savedResult)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Download size={17} />
                Download PDF
              </button>
            )}
            <button
              type="button"
              disabled
              title={
                canEmailStudent
                  ? "Email notifications are not configured."
                  : "Add a valid student email address before enabling email delivery."
              }
              className="flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-400"
            >
              <Mail size={17} />
              Email delivery unavailable
            </button>
          </div>
        </div>

        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-4 text-lg font-bold text-slate-900">
            Created academic results
          </h3>
          {resultsLoading ? (
            <p role="status" className="text-sm text-slate-500">
              Loading academic results...
            </p>
          ) : academicResults.length === 0 ? (
            <p className="text-sm text-slate-500">
              No academic results have been created.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-3">Student</th>
                    <th className="p-3">Academic year</th>
                    <th className="p-3">Semester</th>
                    <th className="p-3">Courses</th>
                    <th className="p-3">Mean mark</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {academicResults.map((result) => (
                    <tr key={result._id} className="border-t border-slate-100">
                      <td className="p-3">
                        <p className="font-semibold text-slate-800">{result.studentName}</p>
                        <p className="text-xs text-slate-500">{result.studentId}</p>
                      </td>
                      <td className="p-3">{result.academicYear}</td>
                      <td className="p-3">{result.semester}</td>
                      <td className="p-3">{result.courses.length}</td>
                      <td className="p-3">{result.average === null ? "—" : `${result.average}%`}</td>
                      <td className="p-3">{result.email || "Missing"}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          {result.courses.length > 0 ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDownloadAcademicResult(result)}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <Download size={15} />
                                PDF
                              </button>
                              <button
                                type="button"
                                onClick={() => publishGeneratedAcademicResult(result)}
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-800 hover:bg-blue-100"
                              >
                                <Upload size={15} />
                                {result.isPublished ? "Republish" : "Publish"}
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-500">
                              Official PDF only
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-4 text-lg font-bold text-slate-900">
            Published result PDFs
          </h3>
          {publishedResults.length === 0 ? (
            <p className="text-sm text-slate-500">No result PDFs have been published.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-3">Student</th>
                    <th className="p-3">Academic period</th>
                    <th className="p-3">PDF</th>
                    <th className="p-3">Published</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {publishedResults.map((publication) => (
                    <tr key={publication._id} className="border-t border-slate-100">
                      <td className="p-3">
                        <p className="font-semibold text-slate-800">{publication.studentName}</p>
                        <p className="text-xs text-slate-500">{publication.studentId}</p>
                      </td>
                      <td className="p-3">
                        {publication.semester} · {publication.academicYear}
                      </td>
                      <td className="p-3">{publication.fileName}</td>
                      <td className="p-3">
                        {new Date(publication.publishedAt).toLocaleDateString()}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleDownloadPublishedResult(publication)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Download size={15} />
                            PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => withdrawPublishedResult(publication)}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-700 hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                            Withdraw
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </>
    );
  };

  // ATTENDANCE MONITORING
  const Attendance = () => (
    <>
      <SectionHeader
        title="Attendance Monitoring"
        description="Monitor attendance trends and identify students with poor attendance."
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard title="Student Records" value={totalStudents} icon={Users} color="bg-blue-100 text-blue-800" />
        <StatCard
          title="Average Attendance"
          value={averageAttendance === null ? "—" : `${averageAttendance}%`}
          icon={CalendarCheck}
          color="bg-green-100 text-green-800"
        />
        <StatCard
          title="Low Attendance"
          value={
            students.filter(
              (student) =>
                student.attendance !== null && student.attendance < 75
            ).length
          }
          icon={AlertTriangle}
          color="bg-red-100 text-red-700"
        />
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Student ID</th>
              <th className="p-4">Attendance</th>
              <th className="p-4">Monitoring Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-t border-slate-100">
                <td className="p-4 font-semibold">{student.name}</td>
                <td className="p-4">{student.id}</td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full ${
                          student.attendance !== null && student.attendance < 75
                            ? "bg-red-500"
                            : "bg-green-500"
                        }`}
                        style={{
                          width: `${student.attendance ?? 0}%`,
                        }}
                      />
                    </div>
                    <strong>
                      {student.attendance === null
                        ? "No records"
                        : `${student.attendance}%`}
                    </strong>
                  </div>
                </td>
                <td className="p-4">
                  {student.attendance === null ? (
                    <span className="text-slate-500">No records</span>
                  ) : student.attendance < 75 ? (
                    <span className="font-semibold text-red-700">Needs attention</span>
                  ) : (
                    <span className="font-semibold text-green-700">Satisfactory</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  // STUDENT PROGRESS REPORTS
  const Reports = () => {
    const student = selectedStudent || students[0];

    return (
      <>
        <SectionHeader
          title="Individual Student Progress Reports"
          description="Review, prepare and publish academic progress reports."
          action={
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <option>Semester 1</option>
              <option>Semester 2</option>
            </select>
          }
        />

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
          <label className="mb-2 block text-sm font-semibold">
            Select Student
          </label>
          <select
            value={student?.id || ""}
            onChange={(e) => {
              const selected = students.find((s) => s.id === e.target.value);
              setSelectedStudent(selected || null);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3"
          >
            {students.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} — {item.id}
              </option>
            ))}
          </select>
        </div>

        {student && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  Njala University
                </p>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                  Student Academic Progress Report
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  School of Nursing and Midwifery
                </p>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-900">
                <GraduationCap size={30} />
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Student Name</p>
                <p className="mt-1 font-bold">{student.name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Student ID</p>
                <p className="mt-1 font-bold">{student.id}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Programme</p>
                <p className="mt-1 font-bold">{student.course}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Academic Year</p>
                <p className="mt-1 font-bold">{academicYear}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Level</p>
                <p className="mt-1 font-bold">{student.year}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Semester</p>
                <p className="mt-1 font-bold">{semester}</p>
              </div>
            </div>

            <h4 className="mb-4 mt-8 font-bold text-slate-900">
              Academic Performance
            </h4>

            {[
              { label: "Attendance", value: student.attendance },
              { label: "Assignment Performance", value: student.assignments },
              { label: "Class Participation", value: student.participation },
              { label: "Overall Average", value: student.average },
            ].map((item) => (
              <div key={item.label} className="mb-5">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-600">{item.label}</span>
                  <strong>
                    {item.value === null ? "Not available" : `${item.value}%`}
                  </strong>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      item.value === null
                        ? "bg-slate-300"
                        : item.value < 50
                        ? "bg-red-500"
                        : item.value < 75
                          ? "bg-yellow-500"
                          : "bg-green-500"
                    }`}
                    style={{ width: `${item.value ?? 0}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="mt-7 rounded-xl bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-700">
                Academic Standing
              </p>
              <div className="mt-2">
                <Badge>{student.status}</Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {!student.hasResult
                  ? "No academic results have been recorded for this student yet."
                  : student.average < 50
                  ? "This student requires urgent academic support. The department should review attendance, coursework and assessment performance."
                  : student.average < 75
                    ? "The student should continue improving academic performance. Monitor coursework, attendance and participation."
                    : "The student is demonstrating satisfactory academic progress. Continue maintaining good academic performance."}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => manageStudentResults(student)}
                className="flex items-center gap-2 rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white"
              >
                <Send size={17} />
                Manage Academic Results
              </button>

              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700"
              >
                <Download size={17} />
                Print / Save PDF
              </button>
            </div>
          </div>
        )}

        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="mb-4 font-bold">Published Academic Results</h3>
          {publishedResults.length === 0 ? (
            <p className="text-sm text-slate-500">
              No academic results have been published yet.
            </p>
          ) : (
            publishedResults.map((report) => (
              <div
                key={report._id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0"
              >
                <div>
                  <p className="font-semibold">{report.studentName}</p>
                  <p className="text-xs text-slate-500">
                    {report.studentId} • {report.semester} • {report.academicYear}
                  </p>
                </div>
                <Badge>Published</Badge>
              </div>
            ))
          )}
        </div>
      </>
    );
  };

  // WEBSITE MONITORING
  const Website = () => (
    <>
      <SectionHeader
        title="Website and LMS Monitoring"
        description="Monitor system health, usage and operational activity."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Registered Users" value={totalStudents + totalLecturers} icon={Users} color="bg-blue-100 text-blue-800" />
        <StatCard title="Courses" value={totalCourses} icon={BookOpen} color="bg-purple-100 text-purple-800" />
        <StatCard title="Active Announcements" value={announcements.length} icon={Megaphone} color="bg-yellow-100 text-yellow-800" />
        <StatCard title="Activity Records" value={activities.length} icon={Activity} color="bg-green-100 text-green-800" />
      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-700">
              <Globe size={24} />
            </div>
            <div>
              <h3 className="font-bold">Website Availability</h3>
              <p className="text-xs text-slate-500">Monitoring integration required</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-600">
            Connect a health-check service to monitor website availability,
            API response time and database connectivity.
          </p>
          <p className="mt-4 text-sm font-semibold text-yellow-700">
            Status: Not connected to live monitoring
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <Database size={24} />
            </div>
            <div>
              <h3 className="font-bold">Database Monitoring</h3>
              <p className="text-xs text-slate-500">MongoDB integration required</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-600">
            Monitor database connection, storage usage, backup status and
            database errors.
          </p>
          <p className="mt-4 text-sm font-semibold text-yellow-700">
            Status: Not connected to live monitoring
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="font-bold">Security Monitoring</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Track failed login attempts, suspicious account activity,
            unauthorized access attempts and administrator actions.
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-blue-800">
            <ShieldCheck size={18} />
            Security monitoring integration required
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="font-bold">File Storage Monitoring</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Monitor uploaded assignments, lecture notes, student submissions,
            storage capacity and backup history.
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-blue-800">
            <FileText size={18} />
            File storage integration required
          </div>
        </div>
      </div>
    </>
  );

  // ACTIVITY LOGS
  const Activities = () => (
    <>
      <SectionHeader
        title="System Activity Logs"
        description="Recent assignment, submission and announcement records."
      />

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Activity</th>
              <th className="p-4">Category</th>
              <th className="p-4">Date / Time</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="p-4 font-semibold">{item.user}</td>
                <td className="p-4">{item.action}</td>
                <td className="p-4">{item.type}</td>
                <td className="p-4 text-slate-500">{item.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  // ANNOUNCEMENTS
  const Announcements = () => (
    <>
      <SectionHeader
        title="University Announcements"
        description="Publish important messages to students and lecturers."
      />

      <form
        onSubmit={publishAnnouncement}
        className="rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold">Title</label>
            <input
              required
              value={announcement.title}
              onChange={(e) =>
                setAnnouncement({ ...announcement, title: e.target.value })
              }
              placeholder="Announcement title"
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Message</label>
            <textarea
              required
              rows="5"
              value={announcement.message}
              onChange={(e) =>
                setAnnouncement({ ...announcement, message: e.target.value })
              }
              placeholder="Write announcement..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Audience
            </label>
            <select
              value={announcement.audience}
              onChange={(e) =>
                setAnnouncement({ ...announcement, audience: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              <option value="all">All Users</option>
              <option value="students">Students</option>
              <option value="lecturers">Lecturers</option>
            </select>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-blue-950 px-6 py-3 font-semibold text-white"
          >
            <Send size={18} />
            Publish Announcement
          </button>
        </div>
      </form>

      <div className="mt-7 space-y-4">
        {announcements.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold">{item.title}</h3>
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                {item.audience === "all"
                  ? "All Users"
                  : item.audience === "lecturers"
                    ? "Lecturers"
                    : "Students"}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {item.message}
            </p>
            <p className="mt-3 text-xs text-slate-400">{item.date}</p>
          </div>
        ))}
      </div>
    </>
  );

  // SYSTEM SETTINGS
  const SettingsPage = () => (
    <>
      <SectionHeader
        title="LMS System Settings"
        description="Configure academic periods and system administration policies."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <CalendarCheck className="text-blue-800" size={24} />
            <h3 className="font-bold">Academic Configuration</h3>
          </div>

          <label className="mb-2 block text-sm font-semibold">
            Academic Year
          </label>
          <input
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="mb-4 w-full rounded-xl border border-slate-200 px-4 py-3"
          />

          <label className="mb-2 block text-sm font-semibold">
            Active Semester
          </label>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3"
          >
            <option>Semester 1</option>
            <option>Semester 2</option>
          </select>

          <button
            onClick={() => {
              showNotice(
                "Academic configuration is not persisted by the backend yet."
              );
            }}
            className="mt-5 flex items-center gap-2 rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white"
          >
            <Save size={17} />
            Save Settings
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <ShieldCheck className="text-green-700" size={24} />
            <h3 className="font-bold">Security and Access Control</h3>
          </div>
          <div className="space-y-4 text-sm text-slate-600">
            <p>Require secure passwords for all user accounts.</p>
            <p>Protect administrator pages with role-based permissions.</p>
            <p>Record important actions in permanent audit logs.</p>
            <p>Use secure file access and validate uploaded documents.</p>
            <p>Back up the database regularly and test restoration.</p>
          </div>
          <div className="mt-5 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-800">
            These are recommended security policies. They must be enforced
            by the backend, not just by dashboard controls.
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <h3 className="font-bold">System Backup and Recovery</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Configure automated MongoDB backups, secure backup storage,
            retention policies and restoration testing.
          </p>
          <p className="mt-3 text-sm font-semibold text-yellow-700">
            Backup integration is not connected.
          </p>
        </div>
      </div>
    </>
  );

  const pageRenderers = {
    overview: Overview,
    students: Students,
    lecturers: Lecturers,
    courses: Courses,
    assignments: Assignments,
    grades: Grades,
    results: Results,
    attendance: Attendance,
    reports: Reports,
    website: Website,
    activities: Activities,
    announcements: Announcements,
    settings: SettingsPage,
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* MOBILE SIDEBAR OVERLAY */}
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
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <img
              src="/images/njala-logo.jpg"
              alt="Njala University Logo"
              className="h-11 w-11 rounded-full bg-white object-contain p-1"
            />
            <div>
              <h1 className="text-sm font-extrabold">NJALA UNIVERSITY</h1>
              <p className="text-[10px] text-blue-200">ADMINISTRATOR PORTAL</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="rounded-xl bg-white/10 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500 text-blue-950">
                <ShieldCheck size={22} />
              </div>
              <div>
                <p className="text-sm font-bold">System Administrator</p>
                <p className="text-xs text-blue-200">Full Administration</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-blue-300">
            Administration Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setSearch("");
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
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
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 hover:bg-red-500/10"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="min-h-screen lg:ml-72">

        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {pageTitles[activePage]}
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Njala University Learning Management System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setActivePage("announcements")}
              className="relative rounded-xl bg-slate-100 p-3 text-slate-600 hover:bg-slate-200"
              aria-label="Announcements"
            >
              <Bell size={19} />
              {announcements.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">
                  {announcements.length}
                </span>
              )}
            </button>

            <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800">
                  Administrator
                </p>
                <p className="text-xs text-slate-500">System Manager</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-900">
                A
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="p-4 sm:p-7">
          {notice && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
            >
              {notice}
            </div>
          )}

          {dashboardError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <p>{dashboardError}</p>
              <button
                onClick={() => {
                  setDashboardLoading(true);
                  Promise.resolve()
                    .then(refreshAdminDashboard)
                    .catch((error) =>
                      setDashboardError(
                        error.message || "Could not load administrator dashboard."
                      )
                    )
                    .finally(() => setDashboardLoading(false));
                }}
                className="mt-3 rounded-lg bg-blue-950 px-4 py-2 font-semibold text-white"
              >
                Try again
              </button>
            </div>
          )}
          {dashboardLoading ? (
            <div className="rounded-xl bg-white p-8 text-center text-slate-600">
              Loading administrator dashboard...
            </div>
          ) : !dashboardError ? (
            pageRenderers[activePage]()
          ) : null}
        </main>

        <footer className="border-t border-slate-200 bg-white px-7 py-5 text-center text-xs text-slate-500">
          © 2026 Njala University | School of Nursing and Midwifery
        </footer>
      </div>
    </div>
  );
};

export default AdminDashboard;