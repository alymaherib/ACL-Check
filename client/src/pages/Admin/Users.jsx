import { useEffect, useState } from "react";
import * as api from "../../api/adminjs/admin.js";

export default function Users(){
  const [data,set]=useState({users:[],stats:{}});
  const load=()=> api.users().then(set).catch(()=>set({users:[],stats:{}}));
  useEffect(()=>{ load(); },[]);

  return (
    <div className="grid" style={{gap:12}}>
      <div className="card"><b>Users</b> — total {data.stats.total} • blocked {data.stats.blocked} • unverified {data.stats.unverified}</div>
      <table className="table">
        <thead><tr><th>Email</th><th>Role</th><th>State</th><th>Actions</th></tr></thead>
        <tbody>
        {data.users.map(u=><tr key={u._id}>
          <td>{u.email}</td>
          <td>{u.role}</td>
          <td>{u.blocked?'⛔ blocked':''} {u.verified?'✅ verified':'✉️ unverified'}</td>
          <td>
            <button onClick={()=>api.block(u._id).then(load)}>Block/Unblock</button>{' '}
            <button onClick={()=>api.verify(u._id).then(load)}>Verify/Unverify</button>{' '}
            {['student','staff','ta','professor'].includes(u.role) && <button onClick={()=>api.resend(u._id).then(load)}>Re/send mail</button>}{' '}
            {['staff','ta','professor'].includes(u.role) && <select defaultValue="" onChange={e=>e.target.value && api.changeRole(u._id,e.target.value).then(load)}>
              <option value="" disabled>Change role…</option><option value="staff">staff</option><option value="ta">ta</option><option value="professor">professor</option>
            </select>}{' '}
            <button onClick={()=>confirm('Delete user?')&&api.deleteUser(u._id).then(load)}>Delete</button>
          </td>
        </tr>)}
        </tbody>
      </table>
    </div>
  );
}
