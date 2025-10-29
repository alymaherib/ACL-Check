import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Login(){
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e){
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      const data = await login(email, password);
      setMsg(data?.message || "Logged in");
      nav("/");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Login failed");
    } finally { setBusy(false); }
  }

  return (
    <div className="container">
      <h2 className="h2">Log in</h2>
      <form onSubmit={submit} className="card" style={{ maxWidth:520 }}>
        <label>Email<input className="inp" value={email} onChange={e=>setEmail(e.target.value)} /></label>
        <label>Password<input className="inp" type="password" value={password} onChange={e=>setPassword(e.target.value)} /></label>
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : "Log in"}</button>
        {msg && <p className="p-muted">{msg}</p>}
      </form>
    </div>
  );
}
