import React from "react";

const bg = {
  admin:   "#283b66",
  event_office: "#355c3a",
  vendor:  "#5b3c2a",
  student: "#314c7a",
  staff:   "#4a3a6e",
  ta:      "#6e3a3a",
  professor: "#3a5e63"
};
const txt = "#eaf1ff";
const border = "#2a3a5c";

export default function StatusPill({ role }) {
  const r = String(role || "").toLowerCase();
  const label =
    r === "event_office" ? "event_office" : r; // keep underscore for clarity

  return (
    <span
      style={{
        background: bg[r] || "#1e2a44",
        color: txt,
        border: `1px solid ${border}`,
        borderRadius: 999,
        padding: "4px 10px",
        fontSize: 12,
        textTransform: "none",
        lineHeight: 1
      }}
      title={label}
    >
      {label}
    </span>
  );
}
