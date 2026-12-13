import { Navigate } from "react-router";
import { useAuth } from "../../context/useAuth";
import Loading from "./Loading";

function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (user) {
    return <Navigate to="/boards" replace />;
  }

  return children;
}

export default PublicRoute;