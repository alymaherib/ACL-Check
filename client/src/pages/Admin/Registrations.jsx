import { useState } from "react";
import * as api from "../../api/adminjs/admin.js";

export default function Registrations(){
  const [email,setEmail]=useState(''); const [list,setList]=useState([]);
  async function search(){ const r=await api.registrations(email||undefined); setList(r.registrations||[]); }
  async function remove(id){ await api.deleteRegistration(id).catch(()=>{}); search(); }
  return (
    <div className="grid" style={{gap:12}}>
      <div className="card">
        <label>Filter by user email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="user@guc.edu.eg"/>
        <button onClick={search}>Search</button>
      </div>
      <div className="card">
        <table className="table"><thead><tr><th>User</th><th>Event</th><th/></tr></thead>
          <tbody>{list.map(r=><tr key={r._id}><td>{r.user?.email}</td><td>{r.event?.title}</td><td><button onClick={()=>remove(r._id)}>Delete</button></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
