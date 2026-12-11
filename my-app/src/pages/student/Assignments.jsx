
import { useMemo, useState } from "react";
import {
  Search, ClipboardList, CalendarDays, Clock3,
  BookOpen, FileText, AlertCircle, X, Upload
} from "lucide-react";

const assignmentData = [
  {
    id: "A001",
    title: "Community Health Assessment",
    course: "Community Health Nursing",
    code: "PHN301",
    description: "Prepare a community health assessment identifying major health problems, available resources and possible interventions.",
    dueDate: "2026-12-18",
    totalMarks: 20,
    status: "Pending",
    instructions: "Submit your work as a PDF or DOCX document. Include references and your student details.",
  },
  {
    id: "A002",
    title: "Epidemiological Investigation",
    course: "Epidemiology and Disease Control",
    code: "PHN302",
    description: "Discuss the steps involved in investigating an outbreak of an infectious disease.",
    dueDate: "2026-12-22",
    totalMarks: 25,
    status: "Pending",
    instructions: "Use appropriate public health examples and include references.",
  },
  {
    id: "A003",
    title: "Environmental Health Report",
    course: "Environmental Health",
    code: "PHN303",
    description: "Discuss the effects of poor sanitation on community health.",
    dueDate: "2026-12-05",
    totalMarks: 15,
    status: "Submitted",
    instructions: "Submit a written report.",
  },
];

const statusStyle = {
  Pending: "bg-amber-100 text-amber-800",
  Submitted: "bg-blue-100 text-blue-800",
  Graded: "bg-green-100 text-green-800",
  Overdue: "bg-red-100 text-red-800",
};

export default function Assignment() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const assignments = useMemo(() => {
    return assignmentData.filter((item) => {
      const matchesSearch =
        `${item.title} ${item.course} ${item.code}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter = filter === "All" || item.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [search, filter]);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!file) {
      setMessage("Please select an assignment file first.");
      return;
    }

    setMessage(
      `Your selected file, ${file.name}, is ready. Connect the backend to upload and record this submission.`
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <p className="text-sm font-semibold text-blue-700">
            STUDENT PORTAL / ACADEMIC WORK
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
            Assignments
          </h1>
          <p className="mt-2 text-slate-500">
            View coursework, instructions and assignment deadlines.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total assignments", value: assignmentData.length, icon: ClipboardList },
            { label: "Pending", value: assignmentData.filter(a => a.status === "Pending").length, icon: Clock3 },
            { label: "Submitted", value: assignmentData.filter(a => a.status === "Submitted").length, icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <Icon size={21} className="text-blue-700" />
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">{item.value}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-slate-400" size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assignments or courses..."
              className="w-full rounded-lg border py-2.5 pl-10 pr-3 outline-none focus:border-blue-600"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border px-4 py-2.5 outline-none focus:border-blue-600"
          >
            <option>All</option>
            <option>Pending</option>
            <option>Submitted</option>
            <option>Graded</option>
            <option>Overdue</option>
          </select>
        </div>

        <div className="space-y-4">
          {assignments.map((assignment) => (
            <article key={assignment.id} className="rounded-xl border bg-white p-5 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row">
                <div className="flex gap-3">
                  <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                    <BookOpen size={23} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">{assignment.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {assignment.code} · {assignment.course}
                    </p>
                  </div>
                </div>
                <span className={`h-fit w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[assignment.status] || statusStyle.Pending}`}>
                  {assignment.status}
                </span>
              </div>

              <p className="my-4 text-sm leading-6 text-slate-600">
                {assignment.description}
              </p>

              <div className="flex flex-wrap gap-5 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  Due: {new Date(`${assignment.dueDate}T00:00:00`).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-2">
                  <ClipboardList size={16} />
                  {assignment.totalMarks} marks
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setSelected(assignment);
                    setFile(null);
                    setMessage("");
                  }}
                  className="rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900"
                >
                  View details
                </button>
              </div>
            </article>
          ))}

          {assignments.length === 0 && (
            <div className="rounded-xl border bg-white p-10 text-center text-slate-500">
              No assignments match your search.
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-blue-700">{selected.code}</p>
                <h2 className="mt-1 text-xl font-bold">{selected.title}</h2>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close">
                <X size={22} />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-slate-600">
              <p><strong>Course:</strong> {selected.course}</p>
              <p><strong>Deadline:</strong> {new Date(`${selected.dueDate}T00:00:00`).toLocaleDateString()}</p>
              <p><strong>Total marks:</strong> {selected.totalMarks}</p>
              <p><strong>Description:</strong> {selected.description}</p>
              <div className="rounded-lg bg-blue-50 p-4">
                <strong className="text-blue-900">Instructions</strong>
                <p className="mt-1">{selected.instructions}</p>
              </div>
            </div>

            {selected.status === "Pending" && (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <label className="block text-sm font-semibold text-slate-700">
                  Choose your assignment file
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="mt-2 block w-full rounded-lg border p-3 text-sm"
                  />
                </label>
                <p className="text-xs text-slate-500">Accepted formats: PDF, DOC and DOCX.</p>
                <button className="flex items-center gap-2 rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white">
                  <Upload size={17} /> Prepare submission
                </button>
                {message && (
                  <p className="flex gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                    <AlertCircle size={18} className="shrink-0" /> {message}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
