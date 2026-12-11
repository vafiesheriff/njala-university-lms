import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Users,
} from "lucide-react";

const courseCatalog = [
  {
    id: "PHN301",
    code: "PHN 301",
    title: "Community Health Nursing",
    description:
      "Learn community health nursing principles, community assessment, health promotion, disease prevention, and nursing interventions in community settings.",
    objectives: [
      "Explain the principles of community health nursing.",
      "Conduct community health assessments.",
      "Identify common community health problems.",
      "Plan health promotion and disease prevention strategies.",
    ],
  },
  {
    id: "PHN302",
    code: "PHN 302",
    title: "Epidemiology and Disease Control",
    description:
      "Study the distribution and determinants of disease in populations, including epidemiological methods, surveillance, and prevention.",
    objectives: [
      "Explain core epidemiological concepts.",
      "Describe patterns of disease occurrence.",
      "Interpret epidemiological information.",
      "Explain disease surveillance and prevention.",
    ],
  },
  {
    id: "PHN303",
    code: "PHN 303",
    title: "Environmental Health",
    description:
      "Explore environmental factors affecting health, including sanitation, safe water, and environmental disease prevention.",
    objectives: [
      "Explain environmental determinants of health.",
      "Identify environmental health risks.",
      "Discuss sanitation and safe water practices.",
    ],
  },
  {
    id: "PHN304",
    code: "PHN 304",
    title: "Primary Health Care",
    description:
      "Study primary health care principles, essential health services, and community participation in healthcare delivery.",
    objectives: [
      "Explain primary health care principles.",
      "Discuss community participation.",
      "Identify essential primary healthcare services.",
    ],
  },
  {
    id: "PHN305",
    code: "PHN 305",
    title: "Maternal and Child Health",
    description:
      "Learn maternal, newborn, and child health promotion, preventive services, and community-based care.",
    objectives: [
      "Discuss maternal health promotion.",
      "Explain essential newborn care.",
      "Describe child health preventive services.",
    ],
  },
  {
    id: "PHN306",
    code: "PHN 306",
    title: "Research Methods in Public Health",
    description:
      "Explore research methods, study design, data collection, analysis, and interpretation in public health.",
    objectives: [
      "Explain public health research methods.",
      "Identify appropriate research designs.",
      "Describe data collection methods.",
      "Interpret basic research findings.",
    ],
  },
];

export default function CourseDetails() {
  const { courseId } = useParams();
  const { state } = useLocation();
  const normalizedId = String(courseId || "").toLowerCase();
  const catalogCourse = courseCatalog.find(
    (course) => course.id.toLowerCase() === normalizedId
  );
  const stateCourse =
    state?.course?.id?.toLowerCase() === normalizedId ? state.course : null;
  const course = catalogCourse
    ? { ...catalogCourse, ...stateCourse }
    : stateCourse;

  if (!course) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <section className="max-w-md rounded-xl border bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Course not found</h1>
          <p className="mt-3 text-slate-600">
            This course is not available in your course list.
          </p>
          <Link
            to="/student/courses"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-950 px-4 py-3 font-semibold text-white hover:bg-blue-900"
          >
            <ArrowLeft size={17} />
            Back to My Courses
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/student/courses"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-900 hover:underline"
        >
          <ArrowLeft size={17} />
          My Courses
        </Link>

        <section className="rounded-2xl bg-[#101f42] p-6 text-white md:p-9">
          <p className="text-sm font-bold text-blue-200">{course.code}</p>
          <h1 className="mt-3 text-3xl font-bold md:text-4xl">{course.title}</h1>
          <p className="mt-4 max-w-3xl leading-7 text-blue-100">
            {course.description}
          </p>

          <div className="mt-7 grid gap-4 border-t border-white/20 pt-6 sm:grid-cols-3">
            <CourseFact
              icon={<GraduationCap size={19} />}
              label="Credits"
              value={course.credits}
            />
            <CourseFact
              icon={<CalendarDays size={19} />}
              label="Semester"
              value={course.semester}
            />
            <CourseFact
              icon={<Users size={19} />}
              label="Academic level"
              value={course.level}
            />
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <BookOpen className="text-blue-800" size={20} />
              <h2 className="text-lg font-bold text-slate-900">
                Course learning objectives
              </h2>
            </div>
            <ul className="mt-4 space-y-3">
              {course.objectives.map((objective) => (
                <li key={objective} className="flex gap-3 text-sm text-slate-700">
                  <CheckCircle2
                    className="mt-0.5 shrink-0 text-emerald-600"
                    size={17}
                  />
                  {objective}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Course progress</h2>
            <p className="mt-4 text-3xl font-bold text-blue-950">
              {course.progress ?? 0}%
            </p>
            <div className="mt-3 h-2.5 rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-700"
                style={{
                  width: `${Math.min(100, Math.max(0, course.progress ?? 0))}%`,
                }}
              />
            </div>
            <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm">
              <span className="flex items-center gap-2 text-slate-600">
                <ClipboardList size={17} />
                Assignments
              </span>
              <span className="font-semibold text-slate-900">
                {course.completedAssignments ?? 0} / {course.assignments ?? 0}
              </span>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Lecturer: {course.lecturer || "Department Lecturer"}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function CourseFact({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <span className="rounded-lg bg-white/10 p-3">{icon}</span>
      <div>
        <p className="text-xs text-blue-200">{label}</p>
        <p className="mt-1 text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}
