import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicRoute = ({ redirectTo = "/courses" }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>loading...</div>;
  }

  return user ? <Navigate to={redirectTo} replace /> : <Outlet />;
};

export default PublicRoute;
