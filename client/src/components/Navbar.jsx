import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import StatusPill from "./StatusPill.jsx"; // <-- important: exact casing + .jsx

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "12px 16px",
        borderBottom: "1px solid #1e2a3f",
        background: "#0b1426"
      }}
    >
      <NavLink to="/" style={{ color: "#cfe1ff", fontWeight: 700 }}>
        CampusConnect3
      </NavLink>

      <NavLink to="/" style={linkStyle}>
        Home
      </NavLink>

      <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
        {user ? (
          <>
            <span style={{ color: "#bcd2ff" }}>{user.email}</span>
            <StatusPill role={user.role} />
            <button onClick={logout} style={logoutBtn}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" style={linkStyle}>
              Log in
            </NavLink>
            <NavLink to="/signup" style={linkStyle}>
              Sign up
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
}

const linkStyle = ({ isActive }) => ({
  color: isActive ? "#dfe9ff" : "#9dbaf2",
  textDecoration: "none"
});
const logoutBtn = {
  background: "#1e2a44",
  color: "#eaf1ff",
  border: "1px solid #2a3a5c",
  borderRadius: 10,
  padding: "6px 10px",
  cursor: "pointer"
};
