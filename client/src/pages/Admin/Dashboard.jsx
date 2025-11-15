import { useEffect, useState } from "react";
import * as me from "../../api/me.js";
import Stat from "../../components/Stat.jsx";

export default function AdminDash(){
  const [data,set]=useState(null);
  useEffect(()=>{ me.dashboard().then(set); },[]);
  if(!data) return <div className="card small">Loading…</div>;
  const s=data.stats||{};
  return (
    <div className="row cols-3">
      <Stat label="Users total" value={s.usersTotal||0} emoji="👥"/>
      <Stat label="Blocked" value={s.usersBlocked||0} emoji="⛔"/>
      <Stat label="Unverified" value={s.usersUnverified||0} emoji="✉️"/>
      <Stat label="Upcoming events" value={s.upcomingEvents||0} emoji="📅"/>
      <Stat label="Registrations total" value={s.regsTotal||0} emoji="📝"/>
    </div>
  );
}
