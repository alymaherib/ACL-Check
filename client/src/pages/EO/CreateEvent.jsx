import { useState } from "react";
import * as eo from "../../api/eo.js";

export default function CreateEvent(){
  const [type,setType]=useState('trip');
  const [msg,setMsg]=useState('');

  async function submit(e){ e.preventDefault(); setMsg('');
    const b=Object.fromEntries(new FormData(e.currentTarget).entries());
    b.type=type;
    try{ await eo.createEvent(b); setMsg('✅ Created'); e.currentTarget.reset(); }catch(err){ setMsg(err?.response?.data?.message||'Failed'); }
  }

  return (
    <form className="grid" style={{gap:12}} onSubmit={submit}>
      {msg && <div className="toast">{msg}</div>}
      <div className="card">
        <h3>Create event 🛠️</h3>
        <label>Type</label>
        <select value={type} onChange={e=>setType(e.target.value)}><option>trip</option><option>bazaar</option><option>conference</option></select>
      </div>
      <div className="card">
        <label>Title</label><input name="title" placeholder="Event title"/>
        <label>Start</label><input type="datetime-local" name="startAt"/>
        <label>End</label><input type="datetime-local" name="endAt"/>
        <label>Location</label><input name="location" placeholder="Main Hall"/>
        <label>Description</label><textarea name="description" rows="3"></textarea>

        {type==='trip' && <>
          <label>Capacity</label><input type="number" name="capacity"/>
          <label>Registration deadline</label><input type="datetime-local" name="registrationDeadline"/>
          <label>Price</label><input type="number" name="price" step="0.01"/>
        </>}

        {type==='bazaar' && <>
          <label>Registration deadline (for vendors)</label><input type="datetime-local" name="registrationDeadline"/>
        </>}

        {type==='conference' && <>
          <label>Full agenda</label><textarea name="fullAgenda" rows="5"></textarea>
          <label>Website</label><input name="website" placeholder="https://..."/>
          <label>Required budget</label><input type="number" name="requiredBudget"/>
          <label>Funding source</label><input name="fundingSource" placeholder="external/GUC"/>
          <label>Extra resources</label><input name="extraResources" placeholder="Equipment…"/>
        </>}
        <button style={{marginTop:8}}>Create</button>
      </div>
    </form>
  );
}
