import { Link } from "react-router-dom";

const Unauthorized = () => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
    <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
      Njala University
    </p>
    <h1 className="mt-3 text-3xl font-bold text-gray-900">Access denied</h1>
    <p className="mt-2 max-w-md text-gray-600">
      Your account does not have permission to view this page.
    </p>
    <Link
      to="/login"
      className="mt-6 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
    >
      Return to sign in
    </Link>
  </main>
);

export default Unauthorized;
