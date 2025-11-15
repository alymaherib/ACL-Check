import { useEffect, useState } from "react";
import * as prof from "../../api/prof.js";

export default function EditWorkshops(){
  const [list,setList]=useState([]);
  const [msg,setMsg]=useState('');
  const load=()=> prof.myWR().then(r=>setList(r.events||[])).catch(()=>setList([]));
  useEffect(()=>{ load(); },[]);

  async function del(id){ if(!confirm('Delete accepted workshop?'))return;
    try{ await prof.deleteAccepted(id); setMsg('✅ Deleted'); load(); }catch(e){ setMsg(e?.response?.data?.message||'Failed'); } }

  return (
    <div className="card">
      <h3>Edit / delete accepted workshops</h3>
      {msg && <div className="toast">{msg}</div>}
      <table className="table"><thead><tr><th>Title</th><th>Start</th><th/></tr></thead>
        <tbody>{list.map(e=><tr key={e._id}><td>{e.title}</td><td>{new Date(e.startAt).toLocaleString()}</td>
          <td><button onClick={()=>del(e._id)}>Delete</button></td></tr>)}</tbody>
      </table>
      <div className="small">Editing converts to a new pending request (flow handled server-side).</div>
    </div>
  );
}
