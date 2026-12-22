import { useEffect } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../../context/useAuth";
import { getMe } from "../../services/api";
import Loading from "./Loading";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const isLoggedIn = Boolean(user);

  useEffect(() => {
    if (isLoggedIn) getMe().catch(() => {});
  }, [pathname, isLoggedIn]);

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;

