import React, { useEffect, useState } from "react";
import { apiGymSchedule } from "../../api/gym";

export default function Gym(){
  const [msg, setMsg] = useState("");
  const [items, setItems] = useState([]);

  useEffect(() => {
    let on=true;
    (async () => {
      try{
        const today = new Date().toISOString().slice(0,10);
        const res = await apiGymSchedule(today);
        if(on) setItems(res?.items || []);
      }catch(e){
        if(on) setMsg("⚠️ Route not found: GET /api/gym/schedule?date=YYYY-MM-DD");
      }
    })();
    return ()=>{ on=false; };
  }, []);

  return (
    <div className="container">
      <h2 className="h2">Gym</h2>
      {msg && <p className="p-muted">{msg}</p>}
      <div className="row">
        {items.map((s,i)=>(
          <div key={i} className="card" style={{ minWidth: 260 }}>
            <strong>{s.name || "Session"}</strong>
            <div className="p-muted">{s.time || ""}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
