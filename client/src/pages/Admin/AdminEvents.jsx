import { useEffect, useState } from "react";
import * as events from "../../api/events.js";
import * as admin from "../../api/adminjs/admin.js";
import { useNavigate } from "react-router-dom";

export default function AdminEvents(){
  const [items,set]=useState([]);
  const nav=useNavigate();
  const load=()=> events.list().then(set).catch(()=>set([]));
  useEffect(()=>{ load(); },[]);
  async function forceDel(id){ if(!confirm('Force delete event and notify users?'))return;
    await admin.forceDeleteEvent(id).catch(()=>{}); load(); }
  return (
    <div className="grid" style={{gap:12}}>
      {items.map(e=><div className="card" key={e._id}>
        <b>{e.title}</b> — {new Date(e.startAt).toLocaleString()}
        <div className="chips">
          <button onClick={()=>nav(`/events/${e._id}`)}>Details</button>
          <button onClick={()=>forceDel(e._id)} style={{background:'#5b2330'}}>Force delete</button>
        </div>
      </div>)}
    </div>
  );
}
