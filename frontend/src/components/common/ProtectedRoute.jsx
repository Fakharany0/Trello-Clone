import { Navigate } from "react-router";
import { useAuth } from "../../context/useAuth";
import Loading from "./Loading";


function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;