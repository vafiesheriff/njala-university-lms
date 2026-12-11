
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./SideBar";
import Topbar from "./Topbar";
import Breadcrumb from "./Breadcrumb";

const DashboardLayout = ({ role = "student" }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const titles = {
    admin: "Administrator Dashboard",
    lecturer: "Lecturer Dashboard",
    student: "Student Dashboard",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:ml-64">
        <Topbar
          title={titles[role] || "Dashboard"}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-4 md:p-6">
          <Breadcrumb />
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
