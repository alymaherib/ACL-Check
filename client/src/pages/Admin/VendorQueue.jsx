import { useEffect, useState } from "react";
import * as admin from "../../api/adminjs/admin.js";
import dayjs from "dayjs";

export default function VendorQueue(){
  const [data,set]=useState({pending:[],accepted:[],rejected:[]});
  const load=()=> admin.vendorQueue().then(set).catch(()=>set({pending:[],accepted:[],rejected:[]}));
  useEffect(()=>{ load(); },[]);

  async function act(id,action, note){
    await admin.vendorDecision(id,{action, note}).catch(()=>{});
    load();
  }

  async function suggest(id){
    const s = prompt('Suggest start date (YYYY-MM-DD):','');
    const w = prompt('Duration weeks (1-4):','2');
    if(!s||!w) return;
    await admin.vendorDecision(id,{action:'suggest', suggestStartAt:s, suggestDurationWeeks:Number(w)}).catch(()=>{});
    load();
  }

  const Section=({title,items})=>(
    <div className="card">
      <h3>{title}</h3>
      <table className="table"><thead><tr><th>Kind</th><th>Company</th><th>Bazaar/Event</th><th>Info</th><th>Actions</th></tr></thead>
        <tbody>{items.map(r=><tr key={r.id}>
          <td>{r.kind}</td>
          <td>{r.companyName}</td>
          <td>{r.bazaar? r.bazaar.title : 'platform'}</td>
          <td className="small">
            {r.kind==='platform' ? <>Cells: {r.platform.locationCells.join(', ')} • Size {r.platform.boothSize} • Req: {r.platform.startAt? dayjs(r.platform.startAt).format('YYYY-MM-DD'):'—'} ({r.platform.durationWeeks||'?'}w)<br/>
              Last sug: {r.platform.lastSuggestedStartAt? dayjs(r.platform.lastSuggestedStartAt).format('YYYY-MM-DD'):'—'} ({r.platform.lastSuggestedDurationWeeks||'?'}w) • Vendor reply: {r.platform.vendorSuggestionResponse||'—'}</>
              : <>Attendees: {r.attendeesCount}</>}
          </td>
          <td>
            <button onClick={()=>act(r.id,'accept')}>Accept</button>{' '}
            <button onClick={()=>{ const note=prompt('Reason?'); act(r.id,'reject',note||'Rejected'); }} style={{background:'#5b2330'}}>Reject</button>{' '}
            {r.kind==='platform' && <button onClick={()=>suggest(r.id)}>Suggest date</button>}
          </td>
        </tr>)}</tbody>
      </table>
    </div>
  );

  return (
    <div className="grid" style={{gap:12}}>
      <Section title="Pending ⏳" items={data.pending}/>
      <Section title="Accepted ✅" items={data.accepted}/>
      <Section title="Rejected ❌" items={data.rejected}/>
    </div>
  );
}
