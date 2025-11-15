import { useEffect, useState } from "react";
import * as gym from "../../api/gym.js";
import dayjs from "dayjs";

export default function GymPage(){
  const [month,setMonth]=useState(dayjs().format('YYYY-MM'));
  const [day,setDay]=useState('');
  const [items,setItems]=useState([]);

  useEffect(()=>{ gym.list(month?{month}:{})
      .then(setItems).catch(()=>setItems([])); },[month]);

  function loadDay(d){ setDay(d); gym.list({ day:d }).then(setItems).catch(()=>setItems([])); }

  return (
    <div className="grid" style={{gap:12}}>
      <div className="card">
        <label>Month 📅</label>
        <input type="month" value={month} onChange={e=>setMonth(e.target.value)}/>
        <div className="small">Or pick a specific day:</div>
        <input type="date" value={day} onChange={e=>loadDay(e.target.value)}/>
      </div>
      <div className="card">
        <h3>Sessions 💪</h3>
        {items.length===0 && <div className="empty">No sessions.</div>}
        <table className="table">
          <thead><tr><th>Date</th><th>Type</th><th>Duration</th><th>Max</th></tr></thead>
          <tbody>
            {items.map(s=><tr key={s._id}><td>{dayjs(s.date).format('YYYY-MM-DD HH:mm')}</td><td>{s.type}</td><td>{s.durationMinutes}m</td><td>{s.maxParticipants}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
