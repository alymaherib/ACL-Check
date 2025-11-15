import { useEffect, useState } from "react";
import * as api from "../../api/events.js";
import SearchBar from "../../components/SearchBar.jsx";
import EventCard from "../../components/EventCard.jsx";
import { useNavigate } from "react-router-dom";

export default function EventsList(){
  const [items,setItems]=useState(null);
  const nav = useNavigate();
  const load = (q)=> api.search(q?{q}:{})
    .then(setItems).catch(()=>setItems([]));

  useEffect(()=>{ load(); },[]);
  return (
    <div className="grid" style={{gap:12}}>
      <SearchBar on={(q)=>load({q})}/>
      {!items && <div className="card small">Loading events…</div>}
      {items?.length===0 && <div className="card empty">No events found.</div>}
      {items?.map(ev=> <EventCard key={ev._id} ev={ev} onOpen={(e)=>nav(`/events/${e._id}`)}/>)}
    </div>
  );
}
