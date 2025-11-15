import { useEffect, useState } from "react";
import PlatformGrid from "../../components/PlatformGrid.jsx";
import * as api from "../../api/vendor.js";
import dayjs from "dayjs";

export default function PlatformRequest(){
  const [startAt,setStart]=useState(dayjs().add(7,'day').format('YYYY-MM-DDT09:00'));
  const [weeks,setWeeks]=useState(2);
  const [size,setSize]=useState('2x2');
  const [people,setPeople]=useState([{name:'',email:''}]);
  const [cells,setCells]=useState([]);
  const [msg,setMsg]=useState('');

  function setAtt(i,k,v){ const arr=[...people]; arr[i]={...arr[i],[k]:v}; setPeople(arr); }
  function addAtt(){ if(people.length<5) setPeople([...people,{name:'',email:''}]); }

  async function submit(e){ e.preventDefault(); setMsg('');
    try{
      await api.createPlatformReq({
        startAt, durationWeeks: Number(weeks), boothSize:size,
        locationCells: cells, people: people.filter(p=>p.name&&p.email)
      });
      setMsg('✅ Platform request submitted');
    }catch(err){ setMsg(err?.response?.data?.message||'Failed'); }
  }

  const from = dayjs(startAt).format('YYYY-MM-DD');
  const to = dayjs(startAt).add(Number(weeks),'week').format('YYYY-MM-DD');

  return (
    <form className="grid" style={{gap:12}} onSubmit={submit}>
      {msg && <div className="toast">{msg}</div>}

      <div className="card">
        <h3>Platform request 🧱</h3>
        <label>Start</label><input type="datetime-local" value={startAt} onChange={e=>setStart(e.target.value)}/>
        <label>Duration (weeks)</label><select value={weeks} onChange={e=>setWeeks(e.target.value)}><option>1</option><option>2</option><option>3</option><option>4</option></select>
        <label>Booth size</label><select value={size} onChange={e=>setSize(e.target.value)}><option value="2x2">2×2</option><option value="4x4">4×4</option></select>
      </div>

      <PlatformGrid startAt={startAt} durationWeeks={Number(weeks)} boothSize={size} onPick={setCells}/>
      <div className="card">
        <h3>Attendees 👥</h3>
        {people.map((p,i)=>(
          <div key={i} className="row cols-2">
            <input value={p.name} onChange={e=>setAtt(i,'name',e.target.value)} placeholder={`Name ${i+1}`}/>
            <input value={p.email} onChange={e=>setAtt(i,'email',e.target.value)} placeholder={`email${i+1}@brand.com`}/>
          </div>
        ))}
        {people.length<5 && <button type="button" onClick={addAtt}>+ add</button>}
        <button disabled={cells.length===0} style={{marginTop:8}}>Submit</button>
        <div className="small">Window: {from} → {to}. Pick top-left anchor on the grid.</div>
      </div>
    </form>
  );
}
