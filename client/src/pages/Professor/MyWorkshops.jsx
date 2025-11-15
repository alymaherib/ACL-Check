import { useEffect, useState } from "react";
import * as prof from "../../api/prof.js";

export default function MyWorkshops(){
  const [data,set]=useState({requests:[],events:[]});
  const load=()=> prof.myWR().then(set).catch(()=>set({requests:[],events:[]}));
  useEffect(()=>{ load(); },[]);
  return (
    <div className="grid" style={{gap:12}}>
      <div className="card">
        <h3>My requests 📨</h3>
        <table className="table"><thead><tr><th>Title</th><th>Status</th></tr></thead>
          <tbody>{data.requests.map(r=><tr key={r._id}><td>{r.title}</td><td>{r.status}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="card">
        <h3>My accepted workshops 🎓</h3>
        <table className="table"><thead><tr><th>Title</th><th>Start</th></tr></thead>
          <tbody>{data.events.map(e=><tr key={e._id}><td>{e.title}</td><td>{new Date(e.startAt).toLocaleString()}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
