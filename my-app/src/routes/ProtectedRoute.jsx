import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  if (!token || !storedUser) {
    return <Navigate to="/login" replace />;
  }

  let user;

  try {
    user = JSON.parse(storedUser);
  } catch {
    user = null;
  }

  if (!user || typeof user !== "object" || !user.role) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
