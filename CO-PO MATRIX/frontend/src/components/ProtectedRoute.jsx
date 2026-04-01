/**
 * ProtectedRoute.jsx — Redirects unauthenticated users to /login.
 *
 * Usage: wrap any <Route> element with <ProtectedRoute> in App.jsx.
 */

import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { token } = useAuth();

  if (!token) {
    // Not logged in → redirect to login page
    return <Navigate to="/login" replace />;
  }

  return children;
}
