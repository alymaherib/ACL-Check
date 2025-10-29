import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as VendorAPI from "../../api/vendor";

export default function PlatformRequest() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    orgName: "",
    contactPhone: "",
    category: "booth",
    title: "",
    description: "",
    requestedDate: "",
    notes: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setMsg("");

    try {
      await VendorAPI.createPlatformRequest(form); // POST /api/vendor/request
      setMsg("Request submitted! Redirecting to My Requests…");
      setTimeout(() => navigate("/vendor/my-requests"), 800);
    } catch (err) {
      setMsg(
        err?.message ||
          "Failed to submit. If you see 'Route not found', confirm the server route /api/vendor/request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ color: "#dfe9ff", marginBottom: 16 }}>Platform Request</h1>

      {msg && (
        <div
          style={{
            marginBottom: 16,
            background: "#122038",
            border: "1px solid #263b63",
            color: "#cfe1ff",
            padding: "10px 12px",
            borderRadius: 10
          }}
        >
          {msg}
        </div>
      )}

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, maxWidth: 640 }}>
        <L label="Organization">
          <I name="orgName" value={form.orgName} onChange={onChange} required />
        </L>
        <L label="Phone">
          <I name="contactPhone" value={form.contactPhone} onChange={onChange} required />
        </L>
        <L label="Category">
          <select name="category" value={form.category} onChange={onChange} style={inputStyle}>
            <option value="booth">Booth</option>
            <option value="workshop">Workshop</option>
            <option value="bazaar">Bazaar</option>
            <option value="other">Other</option>
          </select>
        </L>
        <L label="Title">
          <I name="title" value={form.title} onChange={onChange} required />
        </L>
        <L label="Description">
          <T
            name="description"
            value={form.description}
            onChange={onChange}
            rows={4}
            required
            placeholder="What are you proposing?"
          />
        </L>
        <L label="Requested date (optional)">
          <input
            type="date"
            name="requestedDate"
            value={form.requestedDate}
            onChange={onChange}
            style={inputStyle}
          />
        </L>
        <L label="Notes">
          <T name="notes" value={form.notes} onChange={onChange} rows={3} />
        </L>

        <div style={{ display: "flex", gap: 12 }}>
          <button type="submit" disabled={submitting} style={primaryBtn}>
            {submitting ? "Submitting…" : "Submit request"}
          </button>
          <button type="button" onClick={() => navigate("/vendor")} style={ghostBtn}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function L({ label, children }) {
  return (
    <div>
      <label style={{ color: "#b7c9e8", display: "block", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}
function I(props) {
  return <input {...props} style={inputStyle} placeholder={props.placeholder || ""} />;
}
function T(props) {
  return (
    <textarea
      {...props}
      style={{ ...inputStyle, resize: "vertical" }}
      placeholder={props.placeholder || ""}
    />
  );
}

const inputStyle = {
  width: "100%",
  background: "#0d1628",
  color: "#eaf1ff",
  border: "1px solid #263b63",
  borderRadius: 10,
  padding: "10px 12px",
  outline: "none"
};
const primaryBtn = {
  background: "#1e2a44",
  color: "#eaf1ff",
  border: "1px solid #2a3a5c",
  borderRadius: 10,
  padding: "10px 16px",
  cursor: "pointer"
};
const ghostBtn = {
  background: "transparent",
  color: "#9ec1ff",
  border: "1px solid #2a3a5c",
  borderRadius: 10,
  padding: "10px 16px",
  cursor: "pointer"
};
