import { useEffect, useState } from "react";
import * as api from "../../api/registrations.js";
import dayjs from "dayjs";

export default function MyRegistrations(){
  const [data,set]=useState({upcoming:[],past:[]}); const [msg,setMsg]=useState('');
  const load=()=> api.mine().then(set).catch(()=>set({upcoming:[],past:[]}));
  useEffect(()=>{ load(); },[]);
  async function unreg(id){ try{ await api.remove(id); setMsg('✅ Unregistered'); load(); }catch(err){ setMsg(err?.response?.data?.message||'Failed'); } }
  return (
    <div className="grid" style={{gap:12}}>
      {msg && <div className="toast">{msg}</div>}
      <div className="card">
        <h3>Upcoming 📅</h3>
        <table className="table"><thead><tr><th>Event</th><th>When</th><th/></tr></thead>
          <tbody>{data.upcoming.map(r=><tr key={r._id}><td>{r.event?.title}</td><td>{dayjs(r.event?.startAt).format('YYYY-MM-DD HH:mm')}</td><td><button onClick={()=>unreg(r._id)}>Unregister</button></td></tr>)}</tbody>
        </table>
      </div>
      <div className="card">
        <h3>Past / Ongoing ⏱️</h3>
        <table className="table"><thead><tr><th>Event</th><th>When</th></tr></thead>
          <tbody>{data.past.map(r=><tr key={r._id}><td>{r.event?.title}</td><td>{dayjs(r.event?.startAt).format('YYYY-MM-DD HH:mm')}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
