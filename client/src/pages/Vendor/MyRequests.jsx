import { useEffect, useState } from "react";
import * as me from "../../api/me.js";
import * as vendor from "../../api/vendor.js";
import dayjs from "dayjs";

export default function MyRequests(){
  const [acc,setAcc]=useState([]); const [rest,setRest]=useState([]);
  const load=()=> me.vendorMyReqs().then(r=>{ setAcc(r.accepted||[]); setRest(r.pendingOrRejected||[]); });
  useEffect(()=>{ load(); },[]);

  async function respond(id,action){ await vendor.respondSuggestion(id, action).catch(()=>{}); load(); }

  return (
    <div className="grid" style={{gap:12}}>
      <div className="card">
        <h3>Accepted ✅</h3>
        <ul>{acc.map(r=><li key={r._id}>{r.kind} — {r.companyName}</li>)}</ul>
      </div>
      <div className="card">
        <h3>Pending / Rejected ⏳/❌</h3>
        <table className="table"><thead><tr><th>Kind</th><th>Company</th><th>Suggested</th><th>Reply</th><th/></tr></thead>
          <tbody>{rest.map(r=><tr key={r._id}>
            <td>{r.kind}</td><td>{r.companyName}</td>
            <td>{r.lastSuggestedStartAt? dayjs(r.lastSuggestedStartAt).format('YYYY-MM-DD'): '—'} ({r.lastSuggestedDurationWeeks||'?' }w)</td>
            <td>{r.vendorSuggestionResponse||'—'}</td>
            <td>{r.lastSuggestedStartAt && <>
              <button onClick={()=>respond(r._id,'accept')}>Accept</button>{' '}
              <button onClick={()=>respond(r._id,'reject')}>Reject</button>
            </>}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
