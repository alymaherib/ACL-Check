import { useEffect, useState } from "react";
import * as events from "../../api/events.js";
import * as eo from "../../api/eo.js";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

export default function EventsManage(){
  const [items,set]=useState([]); const nav=useNavigate();
  const load=()=> events.list().then(set).catch(()=>set([]));
  useEffect(()=>{ load(); },[]);
  async function remove(id){ if(!confirm('Delete upcoming event with 0 registrations?'))return; await eo.deleteEvent(id).catch(()=>{}); load(); }
  return (
    <div className="grid" style={{gap:12}}>
      {items.map(e=><div className="card" key={e._id}>
        <b>{e.title}</b> <span className="small">({e.type})</span>
        <div className="small">{dayjs(e.startAt).format('YYYY-MM-DD HH:mm')}</div>
        <div className="chips">
          <button onClick={()=>nav(`/events/${e._id}`)}>Details</button>
          <button onClick={()=>remove(e._id)} style={{background:'#5b2330'}}>Delete</button>
        </div>
      </div>)}
    </div>
  );
}
