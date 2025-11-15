import { useEffect, useState } from "react";
import * as api from "../../api/courts.js";
import dayjs from "dayjs";

const types=[['tennis','🎾'],['basketball','🏀'],['football','⚽']];

export default function CourtsPage(){
  const [date,setDate]=useState(dayjs().format('YYYY-MM-DD'));
  const [type,setType]=useState('tennis');
  const [occ,setOcc]=useState(null);
  const [mine,setMine]=useState([]);

  const load=()=> api.occupancy(type,date).then(setOcc).catch(()=>setOcc({slots:[],taken:[]}));
  useEffect(()=>{ load(); },[type,date]);
  useEffect(()=>{ api.myToday().then(r=>setMine(r.reservations||[])).catch(()=>setMine([])); },[]);

  async function reserve(slot){ try{ await api.reserve({type,date,slot}); load(); }catch(e){ alert(e?.response?.data?.message||'Failed'); } }
  async function cancel(id){ try{ await api.cancel(id); load(); }catch(e){ alert('Failed'); } }

  return (
    <div className="grid" style={{gap:12}}>
      <div className="card">
        <label>Date</label><input type="date" value={date} onChange={e=>setDate(e.target.value)}/>
        <label>Court</label><select value={type} onChange={e=>setType(e.target.value)}>{types.map(([t,em])=><option key={t} value={t}>{em} {t}</option>)}</select>
      </div>

      <div className="card">
        <h3>Slots for {types.find(x=>x[0]===type)[1]} {type}</h3>
        {occ?.note && <div className="toast">{occ.note}</div>}
        <div className="chips">
          {occ?.slots?.map(s=>{
            const r = occ.taken?.find(x=>x.slot===s);
            const mine = r?.byMe;
            const reserved = !!r;
            return <button key={s} disabled={reserved && !mine} onClick={()=>reserve(s)} className="chip"
              style={{background: mine?'#214a2b': reserved?'#5b2330':'#223056'}}>
              {s} {mine?'(mine)':''} {reserved&&!mine?'(taken)':''}
            </button>;
          })}
        </div>
      </div>

      <div className="card">
        <h3>My reservations today 📋</h3>
        {mine.length===0 && <div className="empty">None.</div>}
        <ul>
          {mine.map(r=><li key={r._id}>{r.type} • {dayjs(r.startAt).format('HH:mm')}–{dayjs(r.endAt).format('HH:mm')} <button onClick={()=>cancel(r._id)}>Cancel</button></li>)}
        </ul>
      </div>
    </div>
  );
}
