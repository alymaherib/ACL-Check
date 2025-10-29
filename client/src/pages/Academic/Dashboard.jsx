import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AcademicDashboard() {
  const { user } = useAuth();
  const isStudent = user?.role === "student";

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ fontSize: 42, color: "#eaf1ff", marginBottom: 16 }}>Academic Dashboard</h1>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Link className="cc3-btn" to="/academic/events">All Events</Link>
        <Link className="cc3-btn" to="/academic/gym">Gym</Link>
        <Link className="cc3-btn" to="/academic/my-registrations">My Registrations</Link>
        {isStudent && <Link className="cc3-btn" to="/academic/courts">Student Courts</Link>}
      </div>
    </div>
  );
}
