import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Loading GreenShare...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
  const dashboardRoutes = {
    worker: "/worker",
    admin: "/admin",
    manager: "/manager"
  };

  return (
    <Navigate
      to={dashboardRoutes[user.role] || "/login"}
      replace
    />
  );
}

  return children;
}