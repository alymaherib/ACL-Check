import { useEffect, useState } from "react";
import * as api from "../../api/vendor.js";
import dayjs from "dayjs";

export default function Bazaars(){
  const [openOnly,setOpenOnly]=useState(true);
  const [items,setItems]=useState([]);
  const load=()=> api.bazaars(openOnly).then(r=>setItems(r.bazaars||[])).catch(()=>setItems([]));
  useEffect(()=>{ load(); },[openOnly]);

  const [msg,setMsg]=useState('');
  async function apply(e, id){ e.preventDefault(); setMsg('');
    const f=new FormData(e.currentTarget); const payload=Object.fromEntries(f.entries());
    payload.bazaarEvent=id;
    payload.people = Array.from({length:5}).map((_,i)=>({ name:f.get(`n${i}`), email:f.get(`e${i}`)}))
      .filter(p=>p.name&&p.email);
    try{ await api.createBazaarReq(payload); setMsg('✅ Applied'); load(); }
    catch(err){ setMsg(err?.response?.data?.message||'Failed'); }
  }

  return (
    <div className="grid" style={{gap:12}}>
      <div className="card">
        <label><input type="checkbox" checked={openOnly} onChange={e=>setOpenOnly(e.target.checked)}/> Show only open (registration deadline in future)</label>
      </div>
      {msg && <div className="toast">{msg}</div>}
      {items.map(e=><div key={e.id} className="card">
        <h3>🛍️ {e.title}</h3>
        <div className="small">{dayjs(e.startAt).format('YYYY-MM-DD')} → {dayjs(e.endAt).format('YYYY-MM-DD')}</div>
        <div>{e.description}</div>
        <div className="small">Deadline: {e.registrationDeadline? dayjs(e.registrationDeadline).format('YYYY-MM-DD'): '—'}</div>
        {(!e.myRequest || e.myRequest.status==='none') && (
          <form onSubmit={(ev)=>apply(ev,e.id)} className="row cols-2" style={{marginTop:8}}>
            <div>
              <label>Booth size</label>
              <select name="boothSize"><option value="2x2">2×2</option><option value="4x4">4×4</option></select>
            </div>
            <div className="small">Attendees (min 1, max 5)</div>
            {Array.from({length:5}).map((_,i)=>(
              <div key={i} className="row cols-2">
                <input name={`n${i}`} placeholder={`Name ${i+1}`}/>
                <input name={`e${i}`} placeholder={`email${i+1}@brand.com`}/>
              </div>
            ))}
            <button>Apply</button>
          </form>
        )}
        {e.myRequest && e.myRequest.status!=='none' &&
          <div className="toast">You already applied — status: <b>{e.myRequest.status}</b></div>}
      </div>)}
    </div>
  );
}
