import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ModeratorRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ padding: 16 }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  // dozvoli i ADMIN (backend već dopušta moderator/admin)
  if (user.role !== "MODERATOR" && user.role !== "ADMIN")
    return <Navigate to="/me" replace />;

  return children;
}
