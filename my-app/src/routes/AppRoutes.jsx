
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Authentication pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Unauthorized from "../pages/auth/Unauthorized";

// Student pages
import MyCourses from "../pages/student/MyCourses";
import CourseDetails from "../pages/student/CourseDetails";
import Announcements from "../pages/student/Announcements";
import StudentDashboard from "../pages/student/StudentDashboard";
import LecturerDashboard from "../pages/lecturer/LecturerDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";

// Temporary page for routes not yet developed
function ComingSoon({ title }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-5">
      <div className="bg-white border rounded-xl p-8 text-center max-w-md w-full">

        <h1 className="text-2xl font-bold text-slate-800">
          {title}
        </h1>

        <p className="text-slate-500 mt-3">
          This page is under development.
        </p>

        <NavigateBack />

      </div>
    </div>
  );
}

function NavigateBack() {
  return (
    <a
      href="/login"
      className="inline-block mt-6 bg-[#17366f] text-white px-5 py-3 rounded-lg"
    >
      Return to Login
    </a>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-[#17366f]">
          404
        </h1>

        <h2 className="text-xl font-semibold mt-3">
          Page Not Found
        </h2>

        <p className="text-slate-500 mt-2">
          The page you requested does not exist.
        </p>

        <a
          href="/login"
          className="inline-block mt-6 bg-[#17366f] text-white px-5 py-3 rounded-lg"
        >
          Go to Login
        </a>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>

      {/* Default route */}

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Authentication */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/forgot-password"
        element={<ComingSoon title="Password Recovery" />}
      />

      <Route
        path="/unauthorized"
        element={<Unauthorized />}
      />

      {/* Student portal */}

      <Route
        path="/student"
        element={<Navigate to="/student/courses" replace />}
      />

      <Route
        path="/student/courses"
        element={<MyCourses />}
      />

      <Route
        path="/student/courses/:courseId"
        element={<CourseDetails />}
      />

      {/* Student pages to develop */}

      <Route
        path="/student/dashboard"
        element={<StudentDashboard />}
      />

      <Route
        path="/student/notes"
        element={<ComingSoon title="Lecture Notes" />}
      />

      <Route
        path="/student/assignments"
        element={<ComingSoon title="Assignments" />}
      />

      <Route
        path="/student/submissions"
        element={<ComingSoon title="My Submissions" />}
      />

      <Route
        path="/student/quizzes"
        element={<ComingSoon title="Online Quizzes" />}
      />

      <Route
        path="/student/grades"
        element={<ComingSoon title="My Grades" />}
      />

      <Route
        path="/student/attendance"
        element={<ComingSoon title="My Attendance" />}
      />

      <Route
        path="/student/announcements"
        element={<Announcements />}
      />

      <Route
        path="/student/profile"
        element={<ComingSoon title="Student Profile" />}
      />

      {/* Lecturer portal */}

      <Route
        path="/lecturer/:section?"
        element={<LecturerDashboard />}
      />

      {/* Administrator portal */}

      <Route
        path="/admin/*"
        element={<AdminDashboard />}
      />

      {/* 404 */}

      <Route
        path="*"
        element={<NotFound />}
      />

    </Routes>
  );
}

export default AppRoutes;
