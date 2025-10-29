import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as AuthAPI from "../../api/auth";
import { useAuth } from "../../context/AuthContext";

const ACADEMIC_ROLES = ["student", "staff", "ta", "professor"];

export default function Signup() {
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "student",
    academicId: "" // we’ll map this to the correct key
  });
  const [error, setError] = useState("");

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // Build payload
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        role: form.role
      };

      if (ACADEMIC_ROLES.includes(form.role)) {
        // Map to the server’s expected key
        const keyMap = {
          student: "studentId",
          staff: "staffId",
          ta: "taId",
          professor: "professorId"
        };
        payload[keyMap[form.role]] = form.academicId?.trim();
      }

      const res = await AuthAPI.signup(payload);
      // Server sends verification email; some backends also return token.
      // If you *do* return a token on signup, keep the two lines below;
      // otherwise, just navigate to /verify-gate or /login.
      if (res?.data?.token) {
        loginWithToken(res.data.token);
        navigate("/");
      } else {
        navigate("/verify-gate");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Could not create account. Please try again.";
      setError(msg);
    }
  };

  const needsAcademicId = ACADEMIC_ROLES.includes(form.role);
  const academicLabel =
    form.role === "student"
      ? "Student ID"
      : form.role === "staff"
      ? "Staff ID"
      : form.role === "ta"
      ? "TA ID"
      : "Professor ID";

  return (
    <div style={{ padding: 24, maxWidth: 560, margin: "0 auto" }}>
      <h1 style={{ fontSize: 36, color: "#eaf1ff", marginBottom: 18 }}>Sign up</h1>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
        <label>
          <div style={{ color: "#c8d9f3", marginBottom: 6 }}>First name</div>
          <input
            name="firstName"
            value={form.firstName}
            onChange={onChange}
            required
            style={inputStyle}
          />
        </label>

        <label>
          <div style={{ color: "#c8d9f3", marginBottom: 6 }}>Last name</div>
          <input
            name="lastName"
            value={form.lastName}
            onChange={onChange}
            required
            style={inputStyle}
          />
        </label>

        <label>
          <div style={{ color: "#c8d9f3", marginBottom: 6 }}>Email</div>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={onChange}
            required
            style={inputStyle}
          />
        </label>

        <label>
          <div style={{ color: "#c8d9f3", marginBottom: 6 }}>Password</div>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            required
            style={inputStyle}
          />
        </label>

        <label>
          <div style={{ color: "#c8d9f3", marginBottom: 6 }}>Role</div>
          <select name="role" value={form.role} onChange={onChange} style={inputStyle}>
            <option value="student">Student</option>
            <option value="staff">Staff</option>
            <option value="ta">TA</option>
            <option value="professor">Professor</option>
            <option value="vendor">Vendor</option>
          </select>
        </label>

        {needsAcademicId && (
          <label>
            <div style={{ color: "#c8d9f3", marginBottom: 6 }}>{academicLabel}</div>
            <input
              name="academicId"
              value={form.academicId}
              onChange={onChange}
              placeholder="e.g. 20251234"
              required
              style={inputStyle}
            />
          </label>
        )}

        {error && (
          <div
            style={{
              background: "#3a2330",
              border: "1px solid #6d3148",
              color: "#ffd6de",
              padding: 12,
              borderRadius: 8
            }}
          >
            {error}
          </div>
        )}

        <button type="submit" style={buttonStyle}>
          Create account
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  background: "#111827",
  color: "#eaf1ff",
  border: "1px solid #2a3a5c",
  borderRadius: 10,
  padding: "10px 12px",
  outline: "none"
};

const buttonStyle = {
  marginTop: 10,
  background: "#1f2a44",
  color: "#eaf1ff",
  border: "1px solid #2a3a5c",
  borderRadius: 12,
  padding: "12px 16px",
  cursor: "pointer"
};
