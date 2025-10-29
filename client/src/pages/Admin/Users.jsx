import React, { useEffect, useState } from "react";
import { apiListUsers } from "../../api/users";

export default function Users(){
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let on=true;
    (async () => {
      try{
        const res = await apiListUsers();
        if(on) setItems(res?.items || []);
      }catch(e){
        if(on) setMsg("⚠️ Route not found: GET /api/admin/users");
      }
    })();
    return ()=>{ on=false; };
  }, []);

  return (
    <div className="container">
      <h2 className="h2">Users</h2>
      {msg && <p className="p-muted">{msg}</p>}
      <div className="row">
        {items.map((u)=>(
          <div key={u._id || u.id} className="card" style={{ minWidth: 260 }}>
            <strong>{u.email}</strong>
            <div className="p-muted">{u.role}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
