import React, { useEffect, useState } from "react";
import { apiCourts } from "../../api/courts";

export default function Courts(){
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let on=true;
    (async () => {
      try{
        const res = await apiCourts();
        if(on) setItems(res?.items || []);
      }catch(e){
        if(on) setMsg("⚠️ Route not found: GET /api/courts");
      }
    })();
    return ()=>{ on=false; };
  }, []);

  return (
    <div className="container">
      <h2 className="h2">Student Courts</h2>
      {msg && <p className="p-muted">{msg}</p>}
      <div className="row">
        {items.map((c,i)=>(
          <div key={i} className="card" style={{ minWidth: 260 }}>
            <strong>{c.court || "Court"}</strong>
            <div className="p-muted">{c.slot || ""}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
