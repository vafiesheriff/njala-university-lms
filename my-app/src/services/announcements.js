const announcements = [
  {
    id: 1,
    title: "Welcome to the Public Health Nursing LMS",
    category: "General",
    priority: "Normal",
    date: "2026-12-08",
    author: "Department Administration",
    message:
      "Welcome to the Public Health Nursing Learning Management System. Students should regularly check the portal for learning materials, assignments, attendance records and academic updates.",
  },
  {
    id: 2,
    title: "Assignment Submission Reminder",
    category: "Academic",
    priority: "Important",
    date: "2026-12-09",
    author: "Academic Office",
    message:
      "Students are reminded to check their assignment deadlines and submit their work according to the instructions provided by their lecturers.",
  },
  {
    id: 3,
    title: "Lecture Timetable Update",
    category: "Timetable",
    priority: "Important",
    date: "2026-12-10",
    author: "Department Administration",
    message:
      "Please check the official timetable for updates to lecture sessions. Contact the department if you need clarification.",
  },
];

export const listAnnouncements = () => announcements;
