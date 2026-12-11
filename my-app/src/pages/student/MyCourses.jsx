
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Search,
  GraduationCap,
  Clock,
  Users,
  ArrowRight,
  Filter,
  CalendarDays,
  BookMarked,
  ClipboardList,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";

// Temporary frontend demonstration data.
// Replace with API data when the backend is ready.

const coursesData = [
  {
    id: "PHN301",
    title: "Community Health Nursing",
    code: "PHN 301",
    lecturer: "Department Lecturer",
    credits: 3,
    semester: "First Semester",
    level: "Year 3",
    progress: 75,
    status: "In Progress",
    color: "blue",
    assignments: 3,
    completedAssignments: 2,
    materials: 12,
    quizzes: 4,
  },
  {
    id: "PHN302",
    title: "Epidemiology and Disease Control",
    code: "PHN 302",
    lecturer: "Department Lecturer",
    credits: 3,
    semester: "First Semester",
    level: "Year 3",
    progress: 60,
    status: "In Progress",
    color: "green",
    assignments: 4,
    completedAssignments: 2,
    materials: 10,
    quizzes: 3,
  },
  {
    id: "PHN303",
    title: "Environmental Health",
    code: "PHN 303",
    lecturer: "Department Lecturer",
    credits: 2,
    semester: "First Semester",
    level: "Year 3",
    progress: 100,
    status: "Completed",
    color: "purple",
    assignments: 3,
    completedAssignments: 3,
    materials: 8,
    quizzes: 3,
  },
  {
    id: "PHN304",
    title: "Primary Health Care",
    code: "PHN 304",
    lecturer: "Department Lecturer",
    credits: 3,
    semester: "Second Semester",
    level: "Year 3",
    progress: 35,
    status: "In Progress",
    color: "orange",
    assignments: 5,
    completedAssignments: 1,
    materials: 9,
    quizzes: 4,
  },
  {
    id: "PHN305",
    title: "Maternal and Child Health",
    code: "PHN 305",
    lecturer: "Department Lecturer",
    credits: 3,
    semester: "Second Semester",
    level: "Year 3",
    progress: 0,
    status: "Not Started",
    color: "pink",
    assignments: 3,
    completedAssignments: 0,
    materials: 7,
    quizzes: 2,
  },
  {
    id: "PHN306",
    title: "Research Methods in Public Health",
    code: "PHN 306",
    lecturer: "Department Lecturer",
    credits: 3,
    semester: "Second Semester",
    level: "Year 3",
    progress: 45,
    status: "In Progress",
    color: "indigo",
    assignments: 4,
    completedAssignments: 2,
    materials: 11,
    quizzes: 3,
  },
];

const colorStyles = {
  blue: "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  purple: "bg-purple-100 text-purple-700",
  orange: "bg-orange-100 text-orange-700",
  pink: "bg-pink-100 text-pink-700",
  indigo: "bg-indigo-100 text-indigo-700",
};

function MyCourses() {
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("All");
  const [level, setLevel] = useState("All");
  const [status, setStatus] = useState("All");

  const filteredCourses = useMemo(() => {
    return coursesData.filter((course) => {
      const searchMatch =
        course.title.toLowerCase().includes(search.toLowerCase()) ||
        course.code.toLowerCase().includes(search.toLowerCase()) ||
        course.lecturer.toLowerCase().includes(search.toLowerCase());

      const semesterMatch =
        semester === "All" || course.semester === semester;

      const levelMatch =
        level === "All" || course.level === level;

      const statusMatch =
        status === "All" || course.status === status;

      return (
        searchMatch &&
        semesterMatch &&
        levelMatch &&
        statusMatch
      );
    });
  }, [search, semester, level, status]);

  const totalCourses = coursesData.length;

  const completedCourses = coursesData.filter(
    (course) => course.status === "Completed"
  ).length;

  const activeCourses = coursesData.filter(
    (course) => course.status === "In Progress"
  ).length;

  const averageProgress = Math.round(
    coursesData.reduce(
      (total, course) => total + course.progress,
      0
    ) / (totalCourses || 1)
  );

  const clearFilters = () => {
    setSearch("");
    setSemester("All");
    setLevel("All");
    setStatus("All");
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <main className="page-container">

        {/* Page heading */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
              <GraduationCap size={17} />
              Student Portal
              <span>/</span>
              <span className="text-blue-800">My Courses</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
              My Courses
            </h1>

            <p className="text-slate-500 mt-2">
              View and manage your enrolled Public Health Nursing courses.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm bg-white border rounded-lg px-4 py-3">
            <CalendarDays size={18} className="text-blue-700" />
            <span className="font-medium text-slate-700">
              Academic Session
            </span>
            <span className="text-slate-500">
              Current Session
            </span>
          </div>

        </div>

        {/* Summary cards */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

          <SummaryCard
            title="Total Courses"
            value={totalCourses}
            description="Enrolled courses"
            icon={<BookOpen size={23} />}
            color="blue"
          />

          <SummaryCard
            title="In Progress"
            value={activeCourses}
            description="Currently learning"
            icon={<Clock size={23} />}
            color="orange"
          />

          <SummaryCard
            title="Completed"
            value={completedCourses}
            description="Completed courses"
            icon={<CheckCircle2 size={23} />}
            color="green"
          />

          <SummaryCard
            title="Average Progress"
            value={`${averageProgress}%`}
            description="Overall course progress"
            icon={<GraduationCap size={23} />}
            color="purple"
          />

        </div>

        {/* Search and filters */}

        <section className="bg-white border border-slate-200 rounded-xl p-5 mb-7">

          <div className="flex items-center gap-2 mb-5">
            <Filter size={19} className="text-blue-800" />
            <h2 className="font-semibold text-slate-800">
              Find Your Courses
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <div className="relative xl:col-span-1">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search course..."
                className="w-full border border-slate-200 rounded-lg py-3 pl-10 pr-3 outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="All">All Semesters</option>
              <option value="First Semester">First Semester</option>
              <option value="Second Semester">Second Semester</option>
            </select>

            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="All">All Academic Levels</option>
              <option value="Year 1">Year 1</option>
              <option value="Year 2">Year 2</option>
              <option value="Year 3">Year 3</option>
              <option value="Year 4">Year 4</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="All">All Course Status</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Not Started">Not Started</option>
            </select>

          </div>

          <div className="flex justify-between items-center mt-4">

            <p className="text-sm text-slate-500">
              Showing {filteredCourses.length} of {totalCourses} courses
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-blue-800 hover:underline font-medium"
            >
              Clear filters
            </button>

          </div>

        </section>

        {/* Courses heading */}

        <div className="flex items-center justify-between mb-5">

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Enrolled Courses
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Select a course to access its learning materials.
            </p>
          </div>

          <BookMarked className="text-blue-800" size={25} />

        </div>

        {/* Courses grid */}

        {filteredCourses.length > 0 ? (

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

            {filteredCourses.map((course) => (

              <div
                key={course.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
              >

                {/* Card header */}

                <div className={`h-2 ${
                  course.color === "blue" ? "bg-blue-600" :
                  course.color === "green" ? "bg-green-600" :
                  course.color === "purple" ? "bg-purple-600" :
                  course.color === "orange" ? "bg-orange-500" :
                  course.color === "pink" ? "bg-pink-500" :
                  "bg-indigo-600"
                }`} />

                <div className="p-5">

                  <div className="flex justify-between items-start gap-3">

                    <div className={`p-3 rounded-xl ${colorStyles[course.color]}`}>
                      <BookOpen size={23} />
                    </div>

                    <span className={`text-xs font-semibold px-3 py-2 rounded-full ${
                      course.status === "Completed"
                        ? "bg-green-100 text-green-700"
                        : course.status === "In Progress"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-orange-100 text-orange-700"
                    }`}>
                      {course.status}
                    </span>

                  </div>

                  <p className="text-xs text-blue-800 font-bold mt-5">
                    {course.code}
                  </p>

                  <h3 className="text-lg font-bold text-slate-800 mt-2 min-h-14">
                    {course.title}
                  </h3>

                  <p className="text-sm text-slate-500 mt-2">
                    {course.lecturer}
                  </p>

                  {/* Course information */}

                  <div className="grid grid-cols-2 gap-3 mt-5 py-4 border-y border-slate-100">

                    <div className="flex items-center gap-2">
                      <GraduationCap size={17} className="text-blue-700" />
                      <span className="text-xs text-slate-600">
                        {course.credits} Credits
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users size={17} className="text-blue-700" />
                      <span className="text-xs text-slate-600">
                        {course.level}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 col-span-2">
                      <CalendarDays size={17} className="text-blue-700" />
                      <span className="text-xs text-slate-600">
                        {course.semester}
                      </span>
                    </div>

                  </div>

                  {/* Progress */}

                  <div className="mt-5">

                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium text-slate-600">
                        Learning Progress
                      </span>

                      <span className="text-sm font-bold text-blue-800">
                        {course.progress}%
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                      <div
                        className="h-2.5 rounded-full bg-blue-700 transition-all"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>

                  </div>

                  {/* Course statistics */}

                  <div className="grid grid-cols-3 gap-2 mt-5">

                    <MiniStat
                      icon={<BookOpen size={15} />}
                      value={course.materials}
                      label="Notes"
                    />

                    <MiniStat
                      icon={<ClipboardList size={15} />}
                      value={course.assignments}
                      label="Tasks"
                    />

                    <MiniStat
                      icon={<CheckCircle2 size={15} />}
                      value={course.quizzes}
                      label="Quizzes"
                    />

                  </div>

                  {/* Course details button */}

                  <Link
                    to={`/student/courses/${course.id}`}
                    state={{ course }}
                    className="flex items-center justify-center gap-2 w-full bg-[#17366f] hover:bg-blue-900 text-white font-semibold rounded-lg py-3 mt-6 transition"
                  >
                    View Course
                    <ArrowRight size={17} />
                  </Link>

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">

            <CircleAlert
              size={40}
              className="mx-auto text-slate-400"
            />

            <h3 className="font-bold text-slate-800 mt-4">
              No Courses Found
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 text-blue-800 font-semibold hover:underline"
            >
              Clear Filters
            </button>

          </div>

        )}

      </main>

    </div>
  );
}

// Summary card component

function SummaryCard({ title, value, description, icon, color }) {

  const styles = {
    blue: "bg-blue-100 text-blue-700",
    orange: "bg-orange-100 text-orange-700",
    green: "bg-green-100 text-green-700",
    purple: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm text-slate-500">{title}</p>

          <h3 className="text-2xl font-bold text-slate-800 mt-2">
            {value}
          </h3>

          <p className="text-xs text-slate-400 mt-1">
            {description}
          </p>
        </div>

        <div className={`p-3 rounded-xl ${styles[color]}`}>
          {icon}
        </div>

      </div>

    </div>
  );
}

// Small course statistics component

function MiniStat({ icon, value, label }) {
  return (
    <div className="bg-slate-50 rounded-lg p-3 text-center">

      <div className="flex justify-center text-blue-800 mb-1">
        {icon}
      </div>

      <p className="font-bold text-slate-800">
        {value}
      </p>

      <p className="text-xs text-slate-500">
        {label}
      </p>

    </div>
  );
}

export default MyCourses;
