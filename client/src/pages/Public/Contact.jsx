import { useState } from "react";
import { post } from "../../api/http.js";

export default function Contact(){
  const [email,setEmail]=useState(''); const [message,setMsg]=useState('');
  const [ok,setOk]=useState('');
  async function send(e){ e.preventDefault(); setOk('');
    try{ const r=await post('/public/contact',{email,message}); setOk(r.delivered? '✅ Sent' : '✅ Submitted (dev preview)'); }
    catch(err){ setOk(err?.response?.data?.message || 'Send failed'); }
  }
  return (
    <form className="card" onSubmit={send}>
      <h2>Contact us ✉️</h2>
      {ok && <div className="toast">{ok}</div>}
      <label>Your email</label><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
      <label>Your question</label><textarea rows="5" value={message} onChange={e=>setMsg(e.target.value)} placeholder="Ask us anything…"></textarea>
      <button style={{marginTop:10}}>Send</button>
    </form>
  );
}
