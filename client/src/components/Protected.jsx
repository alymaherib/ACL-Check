import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Wrap any route: <Protected allow={['admin','student']}><Page/></Protected> */
export default function Protected({ allow = [], children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: 24, color: "#c8d9f3" }}>
        Loading…
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const ok = allow.length === 0 || allow.includes(user.role);
  if (!ok) return <Navigate to="/" replace />;

  return <>{children}</>;
}
