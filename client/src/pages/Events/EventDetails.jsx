import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as api from "../../api/events.js";
import * as reg from "../../api/registrations.js";
import { Academic } from "../../utils/role.js";
import PlatformGrid from "../../components/PlatformGrid.jsx";
import { fmtDT } from "../../utils/format.js";
import { useAuth } from "../../auth/AuthContext.jsx";

const typeEmoji = { workshop:'🎓', trip:'🚌', bazaar:'🛍️', platform:'🧱', conference:'🧪' };

export default function EventDetails(){
  const { id } = useParams();
  const [ev,setEv]=useState(null); const [msg,setMsg]=useState('');
  const { user } = useAuth();

  useEffect(()=>{ api.byId(id).then(setEv).catch(()=>setEv(null)); },[id]);

  async function register(){
    try{ await reg.create({ eventId:id }); setMsg('✅ Registered'); }
    catch(err){ setMsg(err?.response?.data?.message || 'Failed'); }
  }

  return !ev ? <div className="card small">Loading…</div> : (
    <div className="grid" style={{gap:12}}>
      <div className="card">
        <h2>{typeEmoji[ev.type]} {ev.title}</h2>
        <div className="small">{fmtDT(ev.startAt)} → {fmtDT(ev.endAt)} • {ev.location||'TBA'}</div>
        {ev.website && <div className="small">🔗 <a href={ev.website} target="_blank" rel="noreferrer">{ev.website}</a></div>}
        <p style={{whiteSpace:'pre-wrap'}}>{ev.description}</p>
        {ev.fullAgenda && <>
          <h4>Agenda</h4><pre style={{whiteSpace:'pre-wrap'}}>{ev.fullAgenda}</pre>
        </>}
        {ev.type==='bazaar' && ev.acceptedVendors?.length>0 && <>
          <h4>Accepted vendors 🛍️</h4>
          <ul>{ev.acceptedVendors.map((v,i)=><li key={i}>{v.companyName} ({v.vendorEmail||'—'})</li>)}</ul>
        </>}
        {ev.type==='platform' && <>
          <h4>Booth map 🧱</h4>
          <PlatformGrid startAt={ev.startAt} durationWeeks={Math.max(1, Math.ceil((new Date(ev.endAt)-new Date(ev.startAt))/(7*24*3600*1000)))} boothSize={ev.boothSize||'2x2'} onPick={()=>{}}/>
        </>}

        {Academic.has(user?.role) && ['workshop','trip'].includes(ev.type) && <button onClick={register}>Register</button>}
        {msg && <div className="toast">{msg}</div>}
      </div>
    </div>
  );
}
