import { useState } from "react";
import * as api from "../../api/adminjs/admin.js";
import { Roles } from "../../utils/role.js";

export default function CreateUser(){
  const [role,setRole]=useState(Roles.STUDENT);
  const [msg,setMsg]=useState('');
  async function submit(e){ e.preventDefault(); setMsg('');
    const b=Object.fromEntries(new FormData(e.currentTarget).entries());
    try{ await api.createUser(b); setMsg('✅ Created'); e.currentTarget.reset(); }catch(err){ setMsg(err?.response?.data?.message||'Failed'); }
  }
  return (
    <form className="card" onSubmit={submit}>
      <h3>Create user 👤</h3>
      {msg && <div className="toast">{msg}</div>}
      <label>Role</label>
      <select name="role" value={role} onChange={e=>setRole(e.target.value)}>
        {Object.values(Roles).map(r=><option key={r} value={r}>{r}</option>)}
      </select>
      <label>Email</label><input name="email" placeholder="user@guc.edu.eg / vendor@brand.com"/>
      <label>Password</label><input type="password" name="password" placeholder="••••••••"/>
      {role!=='vendor' && <>
        <label>First name</label><input name="firstName"/>
        <label>Last name</label><input name="lastName"/>
      </>}
      {role==='student' && (<><label>Student ID</label><input name="studentId"/></>)}
      {['staff','ta','professor'].includes(role) && (<><label>Staff ID</label><input name="staffId"/></>)}
      {role==='vendor' && (<><label>Company name</label><input name="companyName"/></>)}
      <button style={{marginTop:8}}>Create</button>
    </form>
  );
}
