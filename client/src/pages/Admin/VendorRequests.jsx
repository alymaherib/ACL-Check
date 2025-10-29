import React, { useEffect, useState } from "react";
import * as VendorAPI from "../../api/vendor";

export default function VendorRequests() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await VendorAPI.listVendorRequests();
        setItems(Array.isArray(data?.items) ? data.items : data || []);
      } catch (e) {
        const msg = e?.response?.data?.message || e.message || "Failed to load vendor requests.";
        setErr(msg);
      }
    })();
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ fontSize: 42, color: "#eaf1ff", marginBottom: 16 }}>Vendor Requests</h1>

      {err && (
        <div style={{ color: "#ffd6de", background: "#3a2330", border: "1px solid #6d3148", padding: 12, borderRadius: 8, marginBottom: 12 }}>
          {err}
        </div>
      )}

      {items.length === 0 ? (
        <div style={{ color: "#c8d9f3" }}>No requests yet.</div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {items.map((r) => (
            <div key={r._id} style={{ border: "1px solid #2a3a5c", borderRadius: 12, padding: 12 }}>
              <div style={{ color: "#eaf1ff", fontWeight: 600 }}>{r.vendorName || r.company || "Vendor"}</div>
              <div style={{ color: "#b5c7e6", fontSize: 14 }}>Type: {r.type || "platform"}</div>
              <div style={{ color: "#b5c7e6", fontSize: 14 }}>Status: {r.status || "pending"}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
