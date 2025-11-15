import { useState } from "react";
import { useAuth } from "../../auth/AuthContext.jsx";

export default function Login(){
  const { login } = useAuth();
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [msg,setMsg]=useState('');
  async function onSubmit(e){ e.preventDefault(); setMsg('');
    try{ await login(email,password); }catch(err){ setMsg(err?.response?.data?.message || 'Login failed'); }
  }
  return (
    <form className="card" onSubmit={onSubmit}>
      <h2>Login 🔐</h2>
      {msg && <div className="toast">{msg}</div>}
      <label>Email</label>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@domain.com"/>
      <label>Password</label>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/>
      <button style={{marginTop:10}}>Sign in</button>
    </form>
  );
}
