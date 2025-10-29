import React from "react";

export default function EventCard({ title, date, location, status, description }) {
  return (
    <div className="card" style={{ minWidth: 260, flex: "1 1 260px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <strong>{title}</strong>
        <span className="pill">{status}</span>
      </div>
      {date && <div className="p-muted" style={{ marginTop: 6 }}>{String(date)}</div>}
      {location && <div className="p-muted">{location}</div>}
      {description && <p style={{ marginTop: 10 }}>{description}</p>}
      <div style={{ marginTop: 10 }}>
        <button className="btn">Details</button>
      </div>
    </div>
  );
}
