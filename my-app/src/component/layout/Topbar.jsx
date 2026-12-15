
import { Menu, Bell, UserCircle, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../services/auth";

const Topbar = ({ onMenuClick, title = "Dashboard" }) => {
  const navigate = useNavigate();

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

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4 shadow-sm md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={23} />
        </button>

        <h1 className="text-lg font-bold text-gray-800">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <button
          className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100"
          aria-label="Notifications"
          onClick={() => navigate("/notifications")}
        >
          <Bell size={21} />
        </button>

        <div className="hidden items-center gap-2 sm:flex">
          <UserCircle size={32} className="text-blue-700" />

          <div>
            <p className="text-sm font-semibold text-gray-800">
              {user.name || "LMS User"}
            </p>
            <p className="text-xs capitalize text-gray-500">
              {user.role || "User"}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Logout"
          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
