
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {LayoutDashboard,BookOpen,ClipboardCheck,Sparkles,BarChart3,UserRound,Bell,LogOut,
  Menu,
  X,
  Clock3,
  ArrowUpRight,
  ChevronRight,
  GraduationCap,
  Download,
  Eye,
  Camera,
  Save,
} from "lucide-react";
import {
  downloadResultPdf,
  getResultPdf,
  listPublishedResults,
} from "../../services/academicResults";
import { logoutUser } from "../../services/auth";
import {
  listStudentAssignments,
  submitStudentAssignment,
} from "../../services/assignments";
import {
  downloadLectureNoteFile,
  getLectureNotePdf,
  listLectureNotes,
} from "../../services/lectureNotes";
import {
  listNotifications,
  markNotificationsRead,
} from "../../services/notifications";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My Modules", icon: BookOpen },
  { label: "Assignments", icon: ClipboardCheck },
  { label: "AI Assistant", icon: Sparkles },
  { label: "Academic Results", icon: BarChart3 },
  { label: "My Profile", icon: UserRound },
];

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [signedInUser, setSignedInUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });
  const [profileForm, setProfileForm] = useState(() => ({
    name: signedInUser?.name || signedInUser?.fullName || "",
    studentId: signedInUser?.studentId || "",
    email: signedInUser?.email || "",
    level: signedInUser?.level || "",
    profilePicture: signedInUser?.profilePicture || "",
  }));

  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState({});
  const [submitted, setSubmitted] = useState({});
  const [assignmentSubmitting, setAssignmentSubmitting] = useState({});
  const [assignments, setAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [assignmentsError, setAssignmentsError] = useState("");
  const [semester, setSemester] = useState("All Semesters");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I am your AI Study Assistant. Ask me questions about nursing, public health, epidemiology, research methods and your academic modules.",
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [publishedResults, setPublishedResults] = useState([]);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [resultsError, setResultsError] = useState("");
  const [lectureNotes, setLectureNotes] = useState([]);
  const [lectureNotesLoading, setLectureNotesLoading] = useState(true);
  const [lectureNotesError, setLectureNotesError] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notificationsError, setNotificationsError] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [pdfPreview, setPdfPreview] = useState(null);
  const [pdfPreviewLoading, setPdfPreviewLoading] = useState(false);

  useEffect(() => {
    if (!pdfPreview?.url) return undefined;
    return () => URL.revokeObjectURL(pdfPreview.url);
  }, [pdfPreview?.url]);

  useEffect(() => {
    let active = true;

    listStudentAssignments()
      .then((items) => {
        if (active) setAssignments(items);
      })
      .catch((error) => {
        console.error("Could not load student assignments.", error);
        if (active) {
          setAssignmentsError(
            error.message || "Could not load assignments from the server."
          );
        }
      })
      .finally(() => {
        if (active) setAssignmentsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadNotifications = async () => {
      try {
        const items = await listNotifications();
        if (active) {
          setNotifications(items);
          setNotificationsError("");
        }
      } catch (error) {
        console.error("Could not load student notifications.", error);
        if (active) {
          setNotificationsError(
            error.message || "Could not load your notifications."
          );
        }
      }
    };

    loadNotifications();
    const refreshInterval = window.setInterval(loadNotifications, 60_000);

    return () => {
      active = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadLectureNotes = async () => {
      try {
        const notes = await listLectureNotes();
        if (active) {
          setLectureNotes(notes);
          setLectureNotesError("");
        }
      } catch (error) {
        console.error("Could not load published lecture notes.", error);
        if (active) {
          setLectureNotesError(
            error.message || "Could not load lecture materials from the server."
          );
        }
      } finally {
        if (active) setLectureNotesLoading(false);
      }
    };

    loadLectureNotes();
    const refreshInterval = window.setInterval(loadLectureNotes, 60_000);

    return () => {
      active = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  useEffect(() => {
    let active = true;
    listPublishedResults()
      .then((results) => {
        if (!active) return;
        setPublishedResults(results);
      })
      .catch((error) => {
        console.error("Could not load published academic results.", error);
        if (active) {
          setResultsError(
            error.message || "Could not load your published academic results."
          );
        }
      })
      .finally(() => {
        if (active) setResultsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const student = {
    name:
      signedInUser?.name ||
      signedInUser?.fullName ||
      "Njala University Student",
    studentId: signedInUser?.studentId || "Your Student ID",
    email: signedInUser?.email || "",
    programme: signedInUser?.programme || "Public Health Nursing",
    level: signedInUser?.level || "Your Academic Level",
    profilePicture: signedInUser?.profilePicture || "",
  };

  const openPdfPreview = async (title, loadPdf) => {
    setPdfPreviewLoading(true);
    setNotice("");
    try {
      const pdf = await loadPdf();
      if (pdf.type !== "application/pdf") {
        throw new Error("The requested file is not a viewable PDF.");
      }
      setPdfPreview({ title, url: URL.createObjectURL(pdf) });
    } catch (error) {
      console.error("Could not open PDF preview.", error);
      setNotice(error.message || "Could not open this PDF.");
    } finally {
      setPdfPreviewLoading(false);
    }
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((current) => ({ ...current, [name]: value }));
  };

  const handleProfilePictureChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setNotice("Choose a JPG, PNG, or WebP profile picture.");
      event.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      setNotice("Profile pictures must be 1 MB or smaller.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setNotice("Could not read the selected profile picture.");
        return;
      }

      setProfileForm((current) => ({
        ...current,
        profilePicture: reader.result,
      }));
      setNotice("");
    };
    reader.onerror = () => {
      console.error("Could not read the selected profile picture.", reader.error);
      setNotice("Could not read the selected profile picture. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = (event) => {
    event.preventDefault();

    const name = profileForm.name.trim();
    const email = profileForm.email.trim();
    if (!name || !email) {
      setNotice("Enter your name and email address before saving your profile.");
      return;
    }

    const updatedUser = {
      ...signedInUser,
      role: signedInUser?.role || "student",
      name,
      studentId: profileForm.studentId.trim(),
      email,
      level: profileForm.level,
      profilePicture: profileForm.profilePicture,
    };

    try {
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setSignedInUser(updatedUser);
      setNotice("Your profile has been saved.");
    } catch (error) {
      console.error("Could not save the student profile.", error);
      setNotice(
        "Could not save your profile in this browser. Try a smaller picture."
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Could not clear the server session.", error);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleNotificationsClick = async () => {
    const opening = !notificationsOpen;
    setNotificationsOpen(opening);
    if (!opening || !notifications.some((item) => !item.readAt)) return;

    try {
      await markNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((item) => ({ ...item, readAt: item.readAt || readAt }))
      );
    } catch (error) {
      console.error("Could not mark notifications as read.", error);
      setNotificationsError(
        error.message || "Could not mark notifications as read."
      );
    }
  };

  // Select assignment document
  const handleFileChange = (assignmentId, file) => {
    setSelectedFiles((previous) => ({
      ...previous,
      [assignmentId]: file,
    }));
  };

  // Submit assignment to backend
  const handleAssignmentSubmit = async (assignmentId) => {
    const file = selectedFiles[assignmentId];

    if (!file) {
      setNotice("Please select your completed assignment first.");
      return;
    }

    setAssignmentSubmitting((previous) => ({
      ...previous,
      [assignmentId]: true,
    }));
    try {
      const response = await submitStudentAssignment(assignmentId, file);
      const submissionStatus =
        response.data?.submission?.status || "submitted";

      setSubmitted((previous) => ({
        ...previous,
        [assignmentId]: submissionStatus,
      }));
      setAssignments((previous) =>
        previous.map((assignment) =>
          assignment._id === assignmentId
            ? {
                ...assignment,
                submission: { status: submissionStatus },
              }
            : assignment
        )
      );
      setSelectedFiles((previous) => {
        const next = { ...previous };
        delete next[assignmentId];
        return next;
      });
      setNotice(response.message || "Assignment submitted successfully.");
    } catch (error) {
      console.error("Assignment submission failed.", error);
      setNotice(error.message || "Could not submit the assignment.");
    } finally {
      setAssignmentSubmitting((previous) => ({
        ...previous,
        [assignmentId]: false,
      }));
    }
  };

  // AI Study Assistant
  const handleAskAI = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    const userQuestion = question.trim();

    setMessages((previous) => [
      ...previous,
      { role: "user", content: userQuestion },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          question: userQuestion,
          subject: "Public Health Nursing",
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to contact the AI assistant.");
      }

      const data = await response.json();

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.answer || "No answer was returned.",
        },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "I cannot connect to the AI service right now. Please try again later.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const selectedSemester =
    {
      "First Semester": "Semester 1",
      "Second Semester": "Semester 2",
    }[semester] || semester;
  const filteredResults =
    semester === "All Semesters"
      ? publishedResults
      : publishedResults.filter((result) => result.semester === selectedSemester);
  const filteredPublishedResults = filteredResults.filter(
    (result) => result.hasFile
  );
  const resultPeriodCount = new Set(
    publishedResults.map(
      (result) => `${result.semester}-${result.academicYear}`
    )
  ).size;
  const submittedAssignmentCount = assignments.filter(
    (assignment) =>
      submitted[assignment._id] || assignment.submission?.status
  ).length;

  const renderContent = () => {
    switch (activePage) {
      case "My Modules":
        return (
          <section>
            <h2 className="mb-2 text-2xl font-bold text-gray-900">
              My Learning Modules
            </h2>
            <p className="mb-6 text-gray-500">
              Download lecture notes and learning materials uploaded by your lecturers.
            </p>

            {lectureNotesLoading ? (
              <p role="status" className="rounded-xl border bg-white p-6 text-slate-600">
                Loading lecture materials...
              </p>
            ) : lectureNotesError ? (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
                {lectureNotesError}
              </p>
            ) : lectureNotes.length === 0 ? (
              <p className="rounded-xl border bg-white p-6 text-slate-600">
                No published lecture materials are available for your level yet.
              </p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {lectureNotes.map((note) => (
                  <article
                    key={note._id}
                    className="rounded-xl border bg-white p-5 shadow-sm"
                  >
                    <div className="mb-4 flex justify-between gap-3">
                      <span className="rounded-lg bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800">
                        {note.fileType}
                      </span>
                      <span className="text-sm text-gray-400">
                        {note.academicLevel}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                      {note.title}
                    </h3>
                    {note.topic && (
                      <p className="mt-1 text-sm text-slate-600">{note.topic}</p>
                    )}
                    <p className="mt-2 text-sm text-gray-500">
                      {note.course?.courseCode} · {note.course?.courseTitle}
                    </p>
                    <p className="mt-2 text-sm text-gray-500">
                      Uploaded by: {note.lecturer?.fullName || "Lecturer"}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {note.fileType === "PDF" && (
                        <button
                          type="button"
                          disabled={pdfPreviewLoading}
                          onClick={() =>
                            openPdfPreview(note.title, () =>
                              getLectureNotePdf(note._id)
                            )
                          }
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-3 font-semibold text-blue-900 hover:bg-blue-50 disabled:opacity-50"
                        >
                          <Eye size={17} />
                          View PDF
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await downloadLectureNoteFile(note);
                          } catch (error) {
                            console.error("Could not download lecture material.", error);
                            setNotice(
                              error.message || "Could not download this lecture material."
                            );
                          }
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-3 font-semibold text-white hover:bg-blue-800"
                      >
                        <Download size={17} />
                        Download {note.fileType === "PDF" ? "PDF" : "File"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );

      case "Assignments":
        return (
          <section>
            <h2 className="mb-2 text-2xl font-bold text-gray-900">
              My Assignments
            </h2>
            <p className="mb-6 text-gray-500">
              Download questions, complete your work and submit before the deadline.
            </p>

            {assignmentsLoading ? (
              <p role="status" className="rounded-xl border bg-white p-6 text-slate-600">
                Loading assignments...
              </p>
            ) : assignmentsError ? (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
                {assignmentsError}
              </p>
            ) : assignments.length === 0 ? (
              <p className="rounded-xl border bg-white p-6 text-slate-600">
                No published assignments are available for your academic level yet.
              </p>
            ) : (
              <div className="space-y-5">
                {assignments.map((assignment) => {
                  const assignmentId = assignment._id;
                  const submissionStatus =
                    submitted[assignmentId] || assignment.submission?.status;
                  const deadline = new Date(assignment.dueDate);
                  const deadlineText = Number.isNaN(deadline.getTime())
                    ? "Not specified"
                    : deadline.toLocaleDateString();
                  const statusText =
                    submissionStatus === "late"
                      ? "Submitted late"
                      : submissionStatus
                        ? "Submitted"
                        : "Pending";
                  const isSubmitting = Boolean(
                    assignmentSubmitting[assignmentId]
                  );

                  return (
                    <div
                      key={assignmentId}
                      className="rounded-xl border bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            {assignment.title}
                          </h3>
                          <p className="mt-1 text-sm text-gray-500">
                            {assignment.course?.courseTitle ||
                              assignment.course?.courseCode ||
                              "Course"}
                          </p>
                          {assignment.description && (
                            <p className="mt-2 text-sm text-gray-600">
                              {assignment.description}
                            </p>
                          )}
                          <p className="mt-2 text-sm text-red-600">
                            Deadline: {deadlineText}
                          </p>
                        </div>

                        <span
                          className={`h-fit rounded-full px-3 py-1 text-sm ${
                            submissionStatus
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {statusText}
                        </span>
                      </div>

                      {assignment.attachment && (
                        <a
                          href={assignment.attachment}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 inline-block rounded-lg border border-blue-800 px-4 py-2 font-semibold text-blue-800 hover:bg-blue-50"
                        >
                          Download Assignment
                        </a>
                      )}

                      <div className="mt-5 border-t pt-5">
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Upload Completed Assignment
                        </label>
                        <p className="mb-2 text-xs text-gray-500">
                          PDF, DOC, or DOCX, up to 10 MB.
                        </p>

                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          disabled={Boolean(submissionStatus) || isSubmitting}
                          onChange={(e) =>
                            handleFileChange(
                              assignmentId,
                              e.target.files?.[0]
                            )
                          }
                          className="block w-full rounded-lg border p-3 text-sm disabled:bg-gray-100"
                        />

                        {selectedFiles[assignmentId] && (
                          <p className="mt-2 text-sm text-green-700">
                            Selected: {selectedFiles[assignmentId].name}
                          </p>
                        )}

                        <button
                          onClick={() =>
                            handleAssignmentSubmit(assignmentId)
                          }
                          disabled={Boolean(submissionStatus) || isSubmitting}
                          className="mt-4 rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                          {isSubmitting
                            ? "Submitting..."
                            : submissionStatus
                              ? "Assignment Submitted"
                              : "Submit Assignment"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );

      case "AI Assistant":
        return (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">
              AI Study Assistant
            </h2>

            <p className="mb-5 mt-2 text-gray-500">
              Ask questions and get explanations to support your learning.
            </p>

            <div className="flex h-[480px] flex-col rounded-xl border bg-white shadow-sm">
              <div className="border-b bg-blue-950 p-4 text-white">
                <h3 className="font-bold">Njala AI Learning Assistant</h3>
                <p className="text-xs text-blue-200">
                  Public Health Nursing Study Support
                </p>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      msg.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] whitespace-pre-wrap rounded-xl p-3 text-sm ${
                        msg.role === "user"
                          ? "bg-blue-900 text-white"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {loading && (
                  <p className="text-sm text-gray-500">
                    AI is preparing your answer...
                  </p>
                )}
              </div>

              <form
                onSubmit={handleAskAI}
                className="flex gap-2 border-t p-4"
              >
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask your nursing question..."
                  className="min-w-0 flex-1 rounded-lg border p-3 outline-none focus:border-blue-700"
                />

                <button
                  disabled={loading}
                  className="rounded-lg bg-blue-900 px-5 font-semibold text-white disabled:bg-gray-400"
                >
                  Ask
                </button>
              </form>
            </div>

            <p className="mt-3 text-xs text-gray-500">
              AI answers are for learning support. Verify important clinical
              information using approved lecture materials and clinical guidelines.
            </p>
          </section>
        );

      case "Academic Results":
        return (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">
              Academic Results
            </h2>

            <p className="mb-6 mt-2 text-gray-500">
              View your official academic grades published by the administrator.
            </p>

            <div className="mb-7 rounded-xl border border-blue-100 bg-white p-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">
                Official result PDFs
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Official files published to your student account.
              </p>
              {resultsLoading ? (
                <p role="status" className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  Loading your published results...
                </p>
              ) : resultsError ? (
                <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {resultsError}
                </p>
              ) : filteredPublishedResults.length === 0 ? (
                <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  No published PDFs found for this semester.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {filteredPublishedResults.map((result) => (
                    <li
                      key={result._id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">
                          {result.semester} · {result.academicYear}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">{result.fileName}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={pdfPreviewLoading}
                          onClick={() =>
                            openPdfPreview(
                              `${result.semester} · ${result.academicYear}`,
                              () => getResultPdf(result._id)
                            )
                          }
                          className="inline-flex w-fit items-center gap-2 rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-900 hover:bg-blue-50 disabled:opacity-50"
                        >
                          <Eye size={16} />
                          View PDF
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await downloadResultPdf(result);
                            } catch (error) {
                              console.error("Could not download academic result PDF.", error);
                              setNotice(
                                error.message || "Could not download this result PDF."
                              );
                            }
                          }}
                          className="inline-flex w-fit items-center gap-2 rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900"
                        >
                          <Download size={16} />
                          Download PDF
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mb-6 max-w-xs">
              <label className="mb-2 block text-sm font-semibold">
                Filter by Semester
              </label>

              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full rounded-lg border bg-white p-3"
              >
                <option>All Semesters</option>
                <option>First Semester</option>
                <option>Second Semester</option>
                <option>Semester 1</option>
                <option>Semester 2</option>
              </select>
            </div>

            <div className="space-y-6">
              {resultsLoading ? (
                <p role="status" className="rounded-xl border bg-white p-6 text-slate-600">
                  Loading your academic results...
                </p>
              ) : resultsError ? (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
                  {resultsError}
                </p>
              ) : filteredResults.length === 0 ? (
                <p className="rounded-xl border bg-white p-6 text-slate-600">
                  No published academic results are available for this semester.
                </p>
              ) : filteredResults.map((result) => (
                <div
                  key={result._id}
                  className="overflow-hidden rounded-xl border bg-white shadow-sm"
                >
                  <div className="bg-blue-950 p-4 text-white">
                    <h3 className="font-bold">{result.semester}</h3>
                    <p className="text-sm text-blue-200">
                      Academic Year: {result.academicYear}
                    </p>
                    {result.average != null && (
                      <p className="mt-1 text-sm text-blue-100">
                        Mean mark: {result.average}%
                      </p>
                    )}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-4">Course</th>
                          <th className="p-4">Score</th>
                          <th className="p-4">Grade</th>
                          <th className="p-4">Comment</th>
                        </tr>
                      </thead>

                      <tbody>
                        {result.courses.length === 0 ? (
                          <tr className="border-t">
                            <td className="p-4 text-slate-500" colSpan={4}>
                              No course-grade breakdown is available for this PDF result.
                            </td>
                          </tr>
                        ) : (
                          result.courses.map((course) => (
                            <tr key={course.id} className="border-t">
                              <td className="p-4 font-medium">
                                {course.name}
                              </td>
                              <td className="p-4">
                                {course.mark == null ? "-" : `${course.mark}%`}
                              </td>
                              <td className="p-4 font-bold text-blue-800">
                                {course.grade || "-"}
                              </td>
                              <td className="p-4 text-slate-600">
                                {course.comment || "-"}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-200 p-4">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Authorized academic signatory
                      </p>
                      <p className="mt-1 font-semibold italic text-slate-900">
                        {result.signedBy || "Not available"}
                      </p>
                      <p className="text-sm text-slate-600">
                        {result.signedTitle || "Administrator"}
                      </p>
                    </div>
                    {result.signedAt && (
                      <p className="text-xs text-slate-500">
                        Signed {new Date(result.signedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-5 text-xs text-gray-500">
              Only academic results published to your account are shown here.
            </p>
          </section>
        );

      case "My Profile":
        return (
          <section>
            <h2 className="mb-2 text-2xl font-bold">My Student Profile</h2>
            <p className="mb-6 text-sm text-slate-500">
              Update your contact and academic details, and upload a profile picture.
            </p>

            <form
              onSubmit={handleProfileSave}
              className="max-w-3xl rounded-xl border bg-white p-6 shadow-sm"
            >
              <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-center">
                {profileForm.profilePicture ? (
                  <img
                    src={profileForm.profilePicture}
                    alt="Profile preview"
                    className="h-24 w-24 rounded-full border object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-900">
                    {profileForm.name.trim()
                      ? profileForm.name
                          .trim()
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((part) => part[0].toUpperCase())
                          .join("")
                      : "NU"}
                  </div>
                )}
                <div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <Camera size={17} />
                    Upload picture
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProfilePictureChange}
                      className="sr-only"
                    />
                  </label>
                  <p className="mt-2 text-xs text-slate-500">
                    JPG, PNG, or WebP; maximum size 1 MB.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Full name
                  <input
                    name="name"
                    value={profileForm.name}
                    onChange={handleProfileChange}
                    autoComplete="name"
                    required
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Student ID
                  <input
                    name="studentId"
                    value={profileForm.studentId}
                    onChange={handleProfileChange}
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Email address
                  <input
                    type="email"
                    name="email"
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    autoComplete="email"
                    required
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Academic level
                  <select
                    name="level"
                    value={profileForm.level}
                    onChange={handleProfileChange}
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Select academic level</option>
                    <option value="Year 1">Year 1</option>
                    <option value="Year 2">Year 2</option>
                    <option value="Year 3">Year 3</option>
                    <option value="Year 4">Year 4</option>
                  </select>
                </label>

                <div className="text-sm font-medium text-slate-700 sm:col-span-2">
                  Programme
                  <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-600">
                    {student.programme}
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-950 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900"
              >
                <Save size={17} />
                Save profile
              </button>
            </form>
          </section>
        );

      default:
        return (
          <section className="space-y-6">
            <div className="overflow-hidden rounded-2xl bg-[#11366f] px-6 py-7 text-white shadow-[0_16px_40px_-20px_rgba(17,54,111,0.55)] md:px-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-200">Wednesday, 9 December 2026</p>
                  <h2 className="mt-2 text-2xl font-bold md:text-3xl">
                    Welcome back, {student.name}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                    Continue your learning journey and stay up to date with your academic activities.
                  </p>
                </div>
                <button
                  onClick={() => setActivePage("My Modules")}
                  className="flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#11366f] shadow-sm transition hover:-translate-y-0.5"
                >
                  Continue learning
                  <ArrowUpRight size={17} />
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Learning modules", value: lectureNotes.length, note: "Published resources", icon: BookOpen, color: "bg-blue-50 text-blue-700" },
                { label: "Assignments", value: assignments.length, note: "Active tasks", icon: ClipboardCheck, color: "bg-amber-50 text-amber-700" },
                { label: "Submissions", value: submittedAssignmentCount, note: "Completed work", icon: GraduationCap, color: "bg-emerald-50 text-emerald-700" },
                { label: "Semesters", value: resultPeriodCount, note: "Published result sections", icon: BarChart3, color: "bg-violet-50 text-violet-700" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.25)]">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">{item.label}</p>
                        <p className="mt-3 text-3xl font-bold text-slate-900">{item.value}</p>
                      </div>
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                        <Icon size={20} />
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-slate-400">{item.note}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.25)] md:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Recent modules</h3>
                    <p className="mt-1 text-sm text-slate-500">Pick up where you left off</p>
                  </div>
                  <button onClick={() => setActivePage("My Modules")} className="text-sm font-bold text-blue-700 hover:text-blue-900">
                    View all
                  </button>
                </div>
                <div className="space-y-3">
                  {lectureNotes.slice(0, 3).map((note) => (
                    <button
                      key={note._id}
                      onClick={() => setActivePage("My Modules")}
                      className="group flex w-full items-center gap-4 rounded-xl border border-slate-100 p-3 text-left transition hover:border-blue-100 hover:bg-blue-50/40"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf3fb] text-[#11366f]">
                        <BookOpen size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-800">{note.title}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {note.course?.courseCode || note.academicLevel} · Lecture notes
                        </p>
                      </div>
                      <ChevronRight size={18} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-700" />
                    </button>
                  ))}
                  {lectureNotes.length === 0 && !lectureNotesLoading && (
                    <p className="text-sm text-slate-500">
                      {lectureNotesError || "No published lecture materials yet."}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.25)] md:p-6">
                <div className="mb-5">
                  <h3 className="text-lg font-bold text-slate-900">Upcoming work</h3>
                  <p className="mt-1 text-sm text-slate-500">Assignment deadlines</p>
                </div>
                <div className="space-y-4">
                  {assignments.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      {assignmentsLoading
                        ? "Loading assignments..."
                        : assignmentsError || "No upcoming assignments."}
                    </p>
                  ) : (
                    assignments.map((assignment) => {
                      const deadline = new Date(assignment.dueDate);
                      const validDeadline = !Number.isNaN(deadline.getTime());

                      return (
                        <button
                          key={assignment._id}
                          onClick={() => setActivePage("Assignments")}
                          className="flex w-full items-start gap-3 rounded-xl border-b border-slate-100 pb-4 text-left last:border-0"
                        >
                          <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-red-50 text-red-700">
                            <span className="text-xs font-bold">
                              {validDeadline
                                ? deadline
                                    .toLocaleString("en", { month: "short" })
                                    .toUpperCase()
                                : "DUE"}
                            </span>
                            <span className="text-sm font-bold">
                              {validDeadline ? deadline.getDate() : "-"}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-sm font-bold text-slate-800">
                              {assignment.title}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                              <Clock3 size={12} /> Due{" "}
                              {validDeadline
                                ? deadline.toLocaleDateString()
                                : "date unavailable"}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => setActivePage("AI Assistant")}
              className="group flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-[#173e78] to-[#24579f] px-6 py-5 text-left text-white shadow-[0_16px_40px_-20px_rgba(23,62,120,0.65)]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                  <Sparkles size={21} />
                </div>
                <div>
                  <p className="font-bold">Need help studying?</p>
                  <p className="mt-1 text-sm text-blue-100">Ask the AI Study Assistant for learning support.</p>
                </div>
              </div>
              <ChevronRight size={20} className="transition group-hover:translate-x-1" />
            </button>
          </section>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900">
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[88px] items-center gap-3 px-5">
          <img src="/images/njala-logo.jpg" alt="Njala University" className="h-11 w-11 rounded-full border border-slate-200 object-contain" />
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-tight text-[#173e78]">NJALA UNIVERSITY</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Nursing &amp; Midwifery</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto rounded-lg p-2 text-slate-500 lg:hidden" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.label;
            return (
              <button
                key={item.label}
                onClick={() => {
                  setActivePage(item.label);
                  setNotice("");
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[#edf3fb] text-[#173e78]"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }`}
              >
                <Icon size={19} strokeWidth={active ? 2.4 : 2} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="m-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-bold text-slate-700">Student account</p>
          <p className="mt-1 text-xs text-slate-400">{student.programme}</p>
          <button onClick={handleLogout} className="mt-4 flex items-center gap-2 text-xs font-bold text-red-600">
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur md:px-7">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden" aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div>
              <p className="hidden text-xs font-medium text-slate-400 sm:block">Student portal</p>
              <h1 className="text-lg font-bold text-slate-900">{activePage}</h1>
            </div>
          </div>
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={handleNotificationsClick}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50"
            >
              <Bell size={19} />
              {notifications.some((item) => !item.readAt) && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500" />
              )}
            </button>
            {notificationsOpen && (
              <section
                aria-label="Notifications"
                className="absolute right-0 top-full z-50 mt-2 max-h-[min(70vh,28rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
              >
                <h2 className="px-2 py-1 text-sm font-bold text-slate-800">
                  Notifications
                </h2>
                {notificationsError ? (
                  <p role="alert" className="p-3 text-sm text-red-700">
                    {notificationsError}
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="p-3 text-sm text-slate-500">
                    You have no notifications yet.
                  </p>
                ) : (
                  <ul className="mt-1 divide-y divide-slate-100">
                    {notifications.map((item) => (
                      <li key={item._id}>
                        <button
                          type="button"
                          onClick={() => {
                            setActivePage("My Modules");
                            setNotificationsOpen(false);
                          }}
                          className="w-full rounded-lg px-2 py-3 text-left hover:bg-slate-50"
                        >
                          <span className="flex items-start gap-2">
                            {!item.readAt && (
                              <span
                                aria-label="Unread"
                                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600"
                              />
                            )}
                            <span>
                              <span className="block text-sm font-semibold text-slate-800">
                                {item.title}
                              </span>
                              <span className="mt-1 block text-xs text-slate-600">
                                {item.message}
                              </span>
                              <span className="mt-1 block text-xs text-slate-400">
                                {new Date(item.createdAt).toLocaleString()}
                              </span>
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
            <button onClick={() => setActivePage("My Profile")} className="flex items-center gap-2 rounded-xl border border-slate-200 p-1.5 pr-3 transition hover:bg-slate-50">
              {student.profilePicture ? (
                <img
                  src={student.profilePicture}
                  alt=""
                  className="h-8 w-8 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#173e78] text-xs font-bold text-white">
                  NU
                </div>
              )}
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold text-slate-700">{student.name}</p>
                <p className="text-[10px] text-slate-400">{student.programme}</p>
              </div>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-7 md:py-8">
          {notice && (
            <div className="mb-5 flex items-center rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800">
              {notice}
            </div>
          )}
          {renderContent()}
          {pdfPreview && (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-3 sm:p-6"
              role="dialog"
              aria-modal="true"
              aria-label={`PDF preview: ${pdfPreview.title}`}
            >
              <div className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-3">
                  <h2 className="truncate font-semibold text-slate-900">
                    {pdfPreview.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setPdfPreview(null)}
                    aria-label="Close PDF preview"
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                  >
                    <X size={20} />
                  </button>
                </div>
                <iframe
                  src={pdfPreview.url}
                  title={`PDF preview: ${pdfPreview.title}`}
                  className="min-h-0 flex-1"
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
