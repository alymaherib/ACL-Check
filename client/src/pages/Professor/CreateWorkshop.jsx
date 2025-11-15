import { useState } from "react";
import * as prof from "../../api/prof.js";

export default function CreateWorkshop(){
  const [msg,setMsg]=useState('');
  async function submit(e){ e.preventDefault(); setMsg('');
    const f=new FormData(e.currentTarget); const b=Object.fromEntries(f.entries());
    b.professors = b.professors ? b.professors.split(',').map(s=>s.trim()) : [];
    try{ await prof.createWR(b); setMsg('✅ Request created'); e.currentTarget.reset(); }catch(err){ setMsg(err?.response?.data?.message||'Failed'); }
  }
  return (
    <form className="card" onSubmit={submit}>
      <h3>Create workshop request 🎓</h3>
      {msg && <div className="toast">{msg}</div>}
      <label>Title</label><input name="title" placeholder="AI for Everyone"/>
      <label>Location</label><select name="location"><option>GUC Cairo</option><option>GUC Berlin</option></select>
      <label>Start</label><input type="datetime-local" name="startAt"/>
      <label>End</label><input type="datetime-local" name="endAt"/>
      <label>Short description</label><textarea name="shortDescription" rows="3"/>
      <label>Full agenda</label><textarea name="fullAgenda" rows="5"/>
      <label>Faculty</label><input name="faculty" placeholder="MET / IET / ..."/>
      <label>Professor(s)</label><input name="professors" placeholder="Comma-separated last names (optional)"/>
      <label>Required budget</label><input type="number" name="requiredBudget" placeholder="0"/>
      <label>Funding source</label><select name="fundingSource"><option>external</option><option>GUC</option></select>
      <label>Extra resources</label><input name="extraResources" placeholder="Projector, lab, …"/>
      <label>Capacity</label><input type="number" name="capacity" min="1" defaultValue="50"/>
      <label>Registration deadline</label><input type="datetime-local" name="registrationDeadline"/>
      <button style={{marginTop:10}}>Submit</button>
    </form>
  );
}
