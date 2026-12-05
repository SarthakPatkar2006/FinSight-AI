import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p className="screen-message">Restoring your session…</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
