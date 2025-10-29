import React, { useEffect, useState } from "react";
import { apiMyRegistrations } from "../../api/registrations";

export default function MyRegistrations(){
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const res = await apiMyRegistrations();
        if(on) setItems(res?.items || []);
      } catch (e) {
        if(on) setMsg("⚠️ Route not found: GET /api/registrations/my");
      }
    })();
    return ()=>{ on=false; };
  }, []);

  return (
    <div className="container">
      <h2 className="h2">My Registrations</h2>
      {msg && <p className="p-muted">{msg}</p>}
      {items.length === 0 && !msg && <p className="p-muted">No registrations yet.</p>}
      <div className="row">
        {items.map((x,i)=>(
          <div key={i} className="card" style={{ minWidth: 260 }}>
            <strong>{x.title || "Item"}</strong>
            <div className="p-muted">{x.date || ""}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
