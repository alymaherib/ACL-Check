import { useEffect, useState } from "react";
import * as api from "../../api/gym.js";
import dayjs from "dayjs";

export default function GymManage(){
  const [month,setMonth]=useState(dayjs().format('YYYY-MM'));
  const [items,setItems]=useState([]); const [msg,setMsg]=useState('');

  const load=()=> api.list({month}).then(setItems).catch(()=>setItems([]));
  useEffect(()=>{ load(); },[month]);

  async function create(e){ e.preventDefault(); setMsg('');
    const f=new FormData(e.currentTarget); const payload=Object.fromEntries(f.entries());
    try{ await api.create(payload); setMsg('✅ Created'); e.currentTarget.reset(); load(); }catch(err){ setMsg(err?.response?.data?.message||'Failed'); }
  }
  async function remove(id){ if(!confirm('Delete session?'))return; await api.remove(id).catch(()=>{}); load(); }

  return (
    <div className="grid" style={{gap:12}}>
      <form className="card" onSubmit={create}>
        <h3>Create session 🏋️</h3>
        {msg && <div className="toast">{msg}</div>}
        <label>Type</label><input name="type" placeholder="Yoga / Cardio / Weights"/>
        <label>Date & time</label><input type="datetime-local" name="date"/>
        <label>Duration (minutes)</label><input name="durationMinutes" type="number" min="15" max="240" defaultValue="60"/>
        <label>Max participants</label><input name="maxParticipants" type="number" min="1" defaultValue="20"/>
        <button style={{marginTop:8}}>Create</button>
      </form>

      <div className="card">
        <h3>Upcoming/Past</h3>
        <label>Month</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)}/>
        <table className="table">
          <thead><tr><th>Date</th><th>Type</th><th>Dur</th><th>Max</th><th/></tr></thead>
          <tbody>
          {items.map(s=><tr key={s._id}>
            <td>{dayjs(s.date).format('YYYY-MM-DD HH:mm')}</td><td>{s.type}</td><td>{s.durationMinutes}</td><td>{s.maxParticipants}</td>
            <td><button onClick={()=>remove(s._id)}>Delete</button></td>
          </tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
