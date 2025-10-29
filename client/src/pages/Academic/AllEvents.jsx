import React, { useEffect, useState } from "react";
import * as API from "../../api/api";
import EventCard from "../../components/EventCard";

export default function AcademicAllEvents() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        // uses the aggregator; this maps to src/api/events.js → apiAllEvents()
        const res = await API.apiAllEvents();
        if (!on) return;
        setItems(Array.isArray(res?.items) ? res.items : []);
        setMsg(res?.message || "");
      } catch (e) {
        if (!on) return;
        const m =
          e?.response?.data?.message ||
          "⚠️ Route not found: GET /api/events (client tried to fetch all events)";
        setMsg(m);
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => {
      on = false;
    };
  }, []);

  return (
    <div className="container">
      <h2 className="h2">All Events</h2>
      {loading && <p className="p-muted">Loading…</p>}
      {msg && !loading && <p className="p-muted">{msg}</p>}

      {!loading && items.length === 0 && !msg && (
        <div className="card">No events yet.</div>
      )}

      <div className="row">
        {items.map((ev) => (
          <EventCard
            key={ev._id || ev.id || `${ev.title}-${ev.date}-${Math.random()}`}
            title={ev.title || "Untitled event"}
            date={ev.date || ev.startsAt || ""}
            location={ev.location || ev.venue || ""}
            status={ev.status || "scheduled"}
            description={ev.description || ""}
          />
        ))}
      </div>
    </div>
  );
}
