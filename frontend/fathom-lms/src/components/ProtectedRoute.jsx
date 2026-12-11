import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ requiredPermissions }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace />;
  }

  if (requiredPermissions) {
    return user.permissions.includes(requiredPermissions) ? (
      <Outlet />
    ) : (
      <Navigate to="/courses" replace />
    );
  }

  return <Outlet />;
}
