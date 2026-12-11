
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  FileText,
  CalendarCheck,
  BarChart3,
  Settings,
  Megaphone,
  X,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = {
  admin: [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Students", path: "/admin/students", icon: Users },
    { name: "Lecturers", path: "/admin/lecturers", icon: GraduationCap },
    { name: "Courses", path: "/admin/courses", icon: BookOpen },
    { name: "Enrollments", path: "/admin/enrollments", icon: ClipboardList },
    { name: "Results", path: "/admin/results", icon: BarChart3 },
    { name: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
    { name: "Announcements", path: "/admin/announcements", icon: Megaphone },
    { name: "Reports", path: "/admin/reports", icon: FileText },
    { name: "Settings", path: "/admin/settings", icon: Settings },
  ],

  lecturer: [
    { name: "Dashboard", path: "/lecturer", icon: LayoutDashboard },
    { name: "My Courses", path: "/lecturer/courses", icon: BookOpen },
    { name: "Students", path: "/lecturer/students", icon: Users },
    { name: "Lecture Notes", path: "/lecturer/notes", icon: FileText },
    { name: "Assignments", path: "/lecturer/assignments", icon: ClipboardList },
    { name: "Quizzes", path: "/lecturer/quizzes", icon: ClipboardList },
    { name: "Attendance", path: "/lecturer/attendance", icon: CalendarCheck },
    { name: "Grades", path: "/lecturer/grades", icon: BarChart3 },
  ],

  student: [
    { name: "Dashboard", path: "/student", icon: LayoutDashboard },
    { name: "My Courses", path: "/student/courses", icon: BookOpen },
    { name: "Lecture Notes", path: "/student/notes", icon: FileText },
    { name: "Assignments", path: "/student/assignments", icon: ClipboardList },
    { name: "Quizzes", path: "/student/quizzes", icon: ClipboardList },
    { name: "My Attendance", path: "/student/attendance", icon: CalendarCheck },
    { name: "My Results", path: "/student/results", icon: BarChart3 },
    { name: "Announcements", path: "/student/announcements", icon: Megaphone },
  ],
};

const Sidebar = ({ role = "student", isOpen, onClose }) => {
  const items = menuItems[role] || menuItems.student;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-[#102A56] text-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h2 className="text-lg font-bold">NJALA UNIVERSITY</h2>
            <p className="mt-1 text-xs text-blue-200">
              Public Health Nursing
            </p>
            <p className="text-xs text-blue-200">
              Learning Management System
            </p>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            {role} portal
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {items.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === `/${role}`}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                    isActive
                      ? "bg-blue-600 font-semibold text-white"
                      : "text-blue-100 hover:bg-white/10"
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs text-blue-200">
          School of Nursing and Midwifery
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
