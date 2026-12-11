
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-6 py-4">
        <h1 className="font-bold text-blue-900">
          NJALA UNIVERSITY
        </h1>

        <p className="text-sm text-gray-600">
          Department of Public Health Nursing
        </p>

        <p className="text-xs text-gray-500">
          School of Nursing and Midwifery
        </p>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t bg-white px-6 py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Njala University. Public Health Nursing LMS.
      </footer>
    </div>
  );
};

export default MainLayout;
