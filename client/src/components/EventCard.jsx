import { fmtDT } from "../utils/format.js";
import Tag from "./Tag.jsx";

const typeEmoji = { workshop:'🎓', trip:'🚌', bazaar:'🛍️', platform:'🧱', conference:'🧪' };

export default function EventCard({ ev, onOpen }){
  return (
    <div className="card" onClick={()=>onOpen?.(ev)} style={{cursor:'pointer'}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center'}}>
        <div style={{fontWeight:800,fontSize:18}}>{typeEmoji[ev.type]||'🎭'} {ev.title}</div>
        <Tag type={ev.status==='upcoming'?'ok':ev.status==='live'?'warn':'bad'}>{ev.status}</Tag>
      </div>
      <div className="small">{fmtDT(ev.startAt)} → {fmtDT(ev.endAt)} • {ev.location||'TBA'}</div>
      {ev.description && <div style={{marginTop:6,opacity:.9}}>{ev.description}</div>}
    </div>
  );
}
