import { useState } from "react";
import * as api from "../../api/auth.js";
import { Roles } from "../../utils/role.js";

export default function Signup(){
  const [role,setRole]=useState(Roles.STUDENT);
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [firstName,setFirst]=useState(''); const [lastName,setLast]=useState('');
  const [studentId,setStudentId]=useState(''); const [staffId,setStaffId]=useState('');
  const [companyName,setCompany]=useState('');
  const [msg,setMsg]=useState('');

  const isVendor = role===Roles.VENDOR;
  const needsStaffId = [Roles.STAFF,Roles.TA,Roles.PROFESSOR].includes(role);
  const needsName   = !isVendor;

  async function submit(e){ e.preventDefault(); setMsg('');
    try{
      const body = { role, email, password, firstName,lastName, studentId, staffId, companyName };
      await api.signup(body);
      setMsg('✅ Account created. If required, please verify via email.');
    }catch(err){ setMsg(err?.response?.data?.message || 'Signup failed'); }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Sign up ✍️</h2>
      {msg && <div className="toast">{msg}</div>}
      <label>Role</label>
      <select value={role} onChange={e=>setRole(e.target.value)}>
        <option value={Roles.STUDENT}>Student</option>
        <option value={Roles.STAFF}>Staff</option>
        <option value={Roles.TA}>TA</option>
        <option value={Roles.PROFESSOR}>Professor</option>
        <option value={Roles.VENDOR}>Vendor</option>
      </select>

      <label>Email</label>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="student@guc.edu.eg / vendor@any.com"/>
      <label>Password</label>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/>

      {needsName && <>
        <label>First name</label><input value={firstName} onChange={e=>setFirst(e.target.value)} placeholder="Aly"/>
        <label>Last name</label><input value={lastName} onChange={e=>setLast(e.target.value)} placeholder="Maher"/>
      </>}

      {role===Roles.STUDENT && <>
        <label>Student ID</label><input value={studentId} onChange={e=>setStudentId(e.target.value)} placeholder="e.g. 20180000"/>
      </>}

      {needsStaffId && <>
        <label>Staff ID</label><input value={staffId} onChange={e=>setStaffId(e.target.value)} placeholder="e.g. ST-1023"/>
      </>}

      {isVendor && <>
        <label>Company name</label><input value={companyName} onChange={e=>setCompany(e.target.value)} placeholder="My Great Brand LLC"/>
      </>}

      <button style={{marginTop:10}}>Create account</button>
      <p className="small">Students auto-get a verification email. Vendors are auto-verified.</p>
    </form>
  );
}
